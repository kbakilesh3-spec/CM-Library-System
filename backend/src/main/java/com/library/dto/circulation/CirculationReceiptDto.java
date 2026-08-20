package com.library.dto.circulation;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CirculationReceiptDto {
    private String receiptType; // ISSUE, RETURN, RENEWAL
    private String transactionNumber;
    private String libraryName;
    private String branchName;
    private String memberCode;
    private String memberName;
    private String memberEmail;
    private String bookTitle;
    private String bookIsbn;
    private String accessionNumber;
    private LocalDateTime issueDate;
    private LocalDateTime dueDate;
    private LocalDateTime returnDate;
    private Integer overdueDays;
    private BigDecimal fineCharged;
    private BigDecimal finePaid;
    private BigDecimal fineWaived;
    private String operatorName;
    private LocalDateTime generatedAt;
}
