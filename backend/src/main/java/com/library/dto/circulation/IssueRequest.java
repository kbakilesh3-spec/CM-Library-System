package com.library.dto.circulation;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IssueRequest {

    @NotNull(message = "Member ID or Code is required")
    private String memberIdentifier; // Can be member ID, memberCode, barcode or QR

    @NotNull(message = "Book Copy Accession or Barcode is required")
    private String copyIdentifier; // Can be copyId, accessionNumber, barcode or QR

    private LocalDateTime customDueDate; // Optional override by librarian
    private String remarks;
}
