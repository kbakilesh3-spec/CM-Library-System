package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.auth.RegisterRequest;
import com.library.dto.auth.UserProfileDto;
import com.library.entity.Role;
import com.library.entity.RoleType;
import com.library.entity.User;
import com.library.entity.UserStatus;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.RoleRepository;
import com.library.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<UserProfileDto> getUsers(String search, Pageable pageable) {
        Page<User> page;
        if (search != null && !search.trim().isEmpty()) {
            page = userRepository.searchUsers(search.trim(), pageable);
        } else {
            page = userRepository.findAllByDeletedAtIsNull(pageable);
        }

        List<UserProfileDto> dtoList = page.getContent().stream()
                .map(this::mapToDto)
                .toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional
    public UserProfileDto createUser(RegisterRequest request) {
        if (userRepository.existsByEmailAndDeletedAtIsNull(request.getEmail().trim().toLowerCase())) {
            throw new BadRequestException("User with email " + request.getEmail() + " already exists");
        }

        RoleType roleType = request.getRole() != null ? request.getRole() : RoleType.LIBRARIAN;
        Role role = roleRepository.findByName(roleType)
                .orElseThrow(() -> new BadRequestException("Invalid role specified"));

        User user = User.builder()
                .email(request.getEmail().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phone(request.getPhone())
                .role(role)
                .status(UserStatus.ACTIVE)
                .build();

        User saved = userRepository.save(user);
        auditLogService.logAction("CREATE_USER", "User", saved.getId().toString(), "Created user: " + saved.getEmail() + " with role " + roleType, null, saved.getEmail());
        return mapToDto(saved);
    }

    @Transactional
    public UserProfileDto updateUserStatus(Long userId, UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        UserStatus oldStatus = user.getStatus();
        user.setStatus(status);
        if (status == UserStatus.ACTIVE) {
            user.setLockedUntil(null);
            user.setFailedAttempts(0);
        }
        User saved = userRepository.save(user);
        auditLogService.logAction("UPDATE_USER_STATUS", "User", userId.toString(), "Status changed to " + status, oldStatus.name(), status.name());
        return mapToDto(saved);
    }

    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        user.setDeletedAt(LocalDateTime.now());
        user.setStatus(UserStatus.INACTIVE);
        userRepository.save(user);
        auditLogService.logAction("DELETE_USER", "User", userId.toString(), "Soft deleted user: " + user.getEmail(), user.getEmail(), null);
    }

    private UserProfileDto mapToDto(User u) {
        return UserProfileDto.builder()
                .id(u.getId())
                .email(u.getEmail())
                .firstName(u.getFirstName())
                .lastName(u.getLastName())
                .phone(u.getPhone())
                .role(u.getRole().getName())
                .status(u.getStatus())
                .profileImage(u.getProfileImage())
                .lastLoginAt(u.getLastLoginAt())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
