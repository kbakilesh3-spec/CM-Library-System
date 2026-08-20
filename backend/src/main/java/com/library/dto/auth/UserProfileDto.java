package com.library.dto.auth;

import com.library.entity.RoleType;
import com.library.entity.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserProfileDto {

    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private RoleType role;
    private UserStatus status;
    private String profileImage;
    private LocalDateTime lastLoginAt;
    private LocalDateTime createdAt;
    private Long memberId;
    private String memberCode;
}
