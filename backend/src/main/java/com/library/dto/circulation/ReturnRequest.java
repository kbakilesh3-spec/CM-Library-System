package com.library.dto.circulation;

import com.library.entity.CopyCondition;
import com.library.entity.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReturnRequest {

    @NotNull(message = "Copy identifier or Transaction ID is required")
    private String identifier; // Copy Barcode, Accession number, or Transaction Number

    @Builder.Default
    private CopyCondition condition = CopyCondition.GOOD;

    private boolean isLost;
    private boolean isDamaged;
    private boolean waiveFine;
    private String waiverReason;
    private boolean collectFineNow;
    private BigDecimal amountCollected;
    private PaymentMethod paymentMethod;
    private String paymentReference;
    private String remarks;
}
