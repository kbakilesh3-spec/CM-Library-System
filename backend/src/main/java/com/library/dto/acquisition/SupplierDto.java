package com.library.dto.acquisition;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupplierDto {
    private Long id;

    @NotBlank(message = "Company name is required")
    private String companyName;

    private String contactPerson;
    private String email;
    private String phone;
    private String address;
    private String taxId;
    private String bankDetails;
    private String status;
    private LocalDateTime createdAt;
}
