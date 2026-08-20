package com.library.dto.fine;

import com.library.entity.FineReason;
import com.library.entity.FineStatus;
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
public class FineDto {
    private Long id;
    private Long memberId;
    private String memberCode;
    private String memberName;
    private String memberEmail;
    private Long issueTransactionId;
    private String transactionNumber;
    private String bookTitle;
    private BigDecimal amount;
    private BigDecimal balance;
    private FineReason reason;
    private FineStatus status;
    private String waivedByUserName;
    private String waiverReason;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
