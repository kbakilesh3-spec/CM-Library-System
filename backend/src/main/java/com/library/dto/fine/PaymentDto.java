package com.library.dto.fine;

import com.library.entity.PaymentMethod;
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
public class PaymentDto {
    private Long id;
    private Long fineId;
    private Long memberId;
    private String memberCode;
    private String memberName;
    private BigDecimal amountPaid;
    private PaymentMethod paymentMethod;
    private String transactionReference;
    private String receiptNumber;
    private String collectedByUserName;
    private LocalDateTime paymentDate;
    private LocalDateTime createdAt;
}
