package com.library.dto.book;

import com.library.entity.CopyCondition;
import com.library.entity.CopyStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookCopyDto {
    private Long id;
    private Long bookId;
    private String bookTitle;
    private String bookIsbn;
    private String accessionNumber;
    private String barcode;
    private String qrCode;
    private LocalDate purchaseDate;
    private BigDecimal purchasePrice;
    private Long shelfLocationId;
    private String shelfLocationName;
    private CopyCondition condition;
    private CopyStatus status;
    private Long branchId;
    private String branchName;
    private LocalDateTime createdAt;
}
