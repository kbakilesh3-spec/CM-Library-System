package com.library.dto.member;

import com.library.entity.MemberStatus;
import com.library.entity.MemberType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberDto {
    private Long id;
    private Long userId;
    private String memberCode;
    private String firstName;
    private String lastName;
    private String fullName;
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
    private String barcode;
    private String qrCode;
    private Long branchId;
    private String branchName;
    private Long activeLoansCount;
    private Long totalFinesPending;
    private LocalDateTime createdAt;
}
