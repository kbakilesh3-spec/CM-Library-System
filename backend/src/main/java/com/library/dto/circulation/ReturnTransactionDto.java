package com.library.dto.circulation;

import com.library.entity.CopyCondition;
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
public class ReturnTransactionDto {
    private Long id;
    private Long issueTransactionId;
    private String transactionNumber;
    private String memberName;
    private String memberCode;
    private String bookTitle;
    private String accessionNumber;
    private String returnedByUserName;
    private LocalDateTime returnDate;
    private Integer overdueDays;
    private BigDecimal fineAmount;
    private CopyCondition bookCondition;
    private String remarks;
    private LocalDateTime createdAt;
}
