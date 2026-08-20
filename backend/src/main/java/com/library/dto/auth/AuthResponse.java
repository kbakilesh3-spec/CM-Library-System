package com.library.dto.auth;

import com.library.entity.RoleType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String accessToken;
    private String refreshToken;
    @Builder.Default
    private String tokenType = "Bearer";
    private Long expiresIn;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private RoleType role;
    private Long memberId;
    private String memberCode;
    private String profileImage;
    private LocalDateTime lastLoginAt;
}
