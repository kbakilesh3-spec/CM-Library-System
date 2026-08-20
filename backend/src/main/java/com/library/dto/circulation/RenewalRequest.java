package com.library.dto.circulation;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RenewalRequest {

    @NotNull(message = "Transaction ID or Copy identifier is required")
    private String identifier; // Transaction ID, transactionNumber, or Copy Barcode/Accession
}
