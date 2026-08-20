package com.library.dto.circulation;

import com.library.entity.TransactionStatus;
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
public class IssueTransactionDto {
    private Long id;
    private String transactionNumber;
    private Long memberId;
    private String memberCode;
    private String memberName;
    private String memberEmail;
    private String memberPhone;
    private Long bookCopyId;
    private String bookTitle;
    private String bookIsbn;
    private String accessionNumber;
    private String barcode;
    private String shelfLocation;
    private Long issuedByUserId;
    private String issuedByUserName;
    private LocalDateTime issueDate;
    private LocalDateTime dueDate;
    private LocalDateTime returnDate;
    private Integer renewalCount;
    private Integer maxRenewals;
    private TransactionStatus status;
    private boolean overdue;
    private Integer overdueDays;
    private BigDecimal estimatedFine;
    private String remarks;
    private LocalDateTime createdAt;
}
