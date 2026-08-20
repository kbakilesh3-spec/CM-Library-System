package com.library.dto.circulation;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RenewalDto {
    private Long id;
    private Long issueTransactionId;
    private String transactionNumber;
    private String renewedByUserName;
    private LocalDateTime oldDueDate;
    private LocalDateTime newDueDate;
    private LocalDateTime renewalDate;
}
