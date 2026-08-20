package com.library.dto.member;

import com.library.entity.MemberStatus;
import com.library.entity.MemberType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email format is invalid")
    private String email;

    private String phone;
    private String gender;
    private LocalDate dateOfBirth;
    private String address;
    private String department;
    private String course;
    private String yearOfStudy;
    private String semester;
    private String section;
    private MemberType membershipType;
    private LocalDate startDate;
    private LocalDate expiryDate;
    private Integer maxBooksAllowed;
    private MemberStatus status;
    private String profileImage;
    private Long branchId;
    private boolean createLoginAccount;
    private String initialPassword;
}
