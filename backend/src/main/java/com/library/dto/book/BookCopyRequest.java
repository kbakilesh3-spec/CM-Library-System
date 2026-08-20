package com.library.dto.book;

import com.library.entity.CopyCondition;
import com.library.entity.CopyStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookCopyRequest {

    @NotNull(message = "Book ID is required")
    private Long bookId;

    private String accessionNumber;
    private String barcode;
    private String qrCode;
    private LocalDate purchaseDate;
    private BigDecimal purchasePrice;
    private Long shelfLocationId;
    private CopyCondition condition;
    private CopyStatus status;
    private Long branchId;
    private Integer numberOfCopiesToCreate;
}
