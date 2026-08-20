package com.library.service;

import com.library.dto.auth.*;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.exception.UnauthorizedException;
import com.library.repository.MemberRepository;
import com.library.repository.RefreshTokenRepository;
import com.library.repository.RoleRepository;
import com.library.repository.UserRepository;
import com.library.security.CustomUserDetails;
import com.library.security.JwtService;
import com.library.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuditLogService auditLogService;

    @Value("${app.security.max-failed-attempts:5}")
    private int maxFailedAttempts;

    @Value("${app.security.lock-time-duration-minutes:15}")
    private int lockDurationMinutes;

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailAndDeletedAtIsNull(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        // Check if account is locked
        if (user.getLockedUntil() != null) {
            if (LocalDateTime.now().isBefore(user.getLockedUntil())) {
                throw new LockedException("Your account is temporarily locked due to multiple failed login attempts. Please try again after " + user.getLockedUntil());
            } else {
                // Unlock account
                user.setLockedUntil(null);
                user.setFailedAttempts(0);
                user.setStatus(UserStatus.ACTIVE);
            }
        }

        if (user.getStatus() == UserStatus.SUSPENDED || user.getStatus() == UserStatus.INACTIVE) {
            throw new UnauthorizedException("Your account has been deactivated or suspended. Please contact the administrator.");
        }

        // Verify password
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            int attempts = user.getFailedAttempts() + 1;
            user.setFailedAttempts(attempts);
            if (attempts >= maxFailedAttempts) {
                user.setLockedUntil(LocalDateTime.now().plusMinutes(lockDurationMinutes));
                user.setStatus(UserStatus.LOCKED);
                userRepository.save(user);
                auditLogService.logAction("ACCOUNT_LOCKED", "User", user.getId().toString(), "Account locked for repeated failed attempts", null, null);
                throw new LockedException("Too many failed attempts. Your account has been locked for " + lockDurationMinutes + " minutes.");
            }
            userRepository.save(user);
            throw new BadCredentialsException("Invalid email or password");
        }

        // Reset failed attempts on success
        user.setFailedAttempts(0);
        user.setLockedUntil(null);
        user.setLastLoginAt(LocalDateTime.now());
        userRepository.save(user);

        // Generate Tokens
        CustomUserDetails userDetails = new CustomUserDetails(user);
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("role", user.getRole().getName().name());
        extraClaims.put("userId", user.getId());

        String accessToken = jwtService.generateToken(userDetails, extraClaims);
        String refreshTokenStr = UUID.randomUUID().toString();

        // Save refresh token
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(refreshTokenStr)
                .expiryDate(LocalDateTime.now().plusDays(7))
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshToken);

        // Check if user is linked to a Member
        Long memberId = null;
        String memberCode = null;
        var memberOpt = memberRepository.findByUserId(user.getId());
        if (memberOpt.isPresent()) {
            memberId = memberOpt.get().getId();
            memberCode = memberOpt.get().getMemberCode();
        }

        auditLogService.logAction("USER_LOGIN", "User", user.getId().toString(), "User logged in: " + user.getEmail(), null, null);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshTokenStr)
                .expiresIn(jwtService.getJwtExpiration() / 1000)
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().getName())
                .memberId(memberId)
                .memberCode(memberCode)
                .profileImage(user.getProfileImage())
                .lastLoginAt(user.getLastLoginAt())
                .build();
    }

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken token = refreshTokenRepository.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (token.getRevoked() || token.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new UnauthorizedException("Refresh token is expired or revoked. Please log in again.");
        }

        User user = token.getUser();
        CustomUserDetails userDetails = new CustomUserDetails(user);
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("role", user.getRole().getName().name());
        extraClaims.put("userId", user.getId());

        String newAccessToken = jwtService.generateToken(userDetails, extraClaims);

        Long memberId = null;
        String memberCode = null;
        var memberOpt = memberRepository.findByUserId(user.getId());
        if (memberOpt.isPresent()) {
            memberId = memberOpt.get().getId();
            memberCode = memberOpt.get().getMemberCode();
        }

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(token.getToken())
                .expiresIn(jwtService.getJwtExpiration() / 1000)
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().getName())
                .memberId(memberId)
                .memberCode(memberCode)
                .profileImage(user.getProfileImage())
                .lastLoginAt(user.getLastLoginAt())
                .build();
    }

    @Transactional
    public void logout(String refreshTokenStr) {
        if (refreshTokenStr != null) {
            refreshTokenRepository.findByToken(refreshTokenStr).ifPresent(t -> {
                t.setRevoked(true);
                refreshTokenRepository.save(t);
            });
        }
        auditLogService.logAction("USER_LOGOUT", "User", String.valueOf(SecurityUtils.getCurrentUserId()), "User logged out", null, null);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest request) {
        Long userId = SecurityUtils.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password does not match");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        auditLogService.logAction("CHANGE_PASSWORD", "User", user.getId().toString(), "Password changed for " + user.getEmail(), null, null);
    }

    @Transactional(readOnly = true)
    public UserProfileDto getCurrentUserProfile() {
        Long userId = SecurityUtils.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Long memberId = null;
        String memberCode = null;
        var memberOpt = memberRepository.findByUserId(user.getId());
        if (memberOpt.isPresent()) {
            memberId = memberOpt.get().getId();
            memberCode = memberOpt.get().getMemberCode();
        }

        return UserProfileDto.builder()
                .id(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .phone(user.getPhone())
                .role(user.getRole().getName())
                .status(user.getStatus())
                .profileImage(user.getProfileImage())
                .lastLoginAt(user.getLastLoginAt())
                .createdAt(user.getCreatedAt())
                .memberId(memberId)
                .memberCode(memberCode)
                .build();
    }
}
