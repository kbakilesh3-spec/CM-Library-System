package com.library.dto.member;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MembershipCardDto {
    private String libraryName;
    private String memberCode;
    private String fullName;
    private String email;
    private String phone;
    private String department;
    private String membershipType;
    private LocalDate validUntil;
    private String profileImage;
    private String barcodeBase64;
    private String qrCodeBase64;
    private String branchName;
}
