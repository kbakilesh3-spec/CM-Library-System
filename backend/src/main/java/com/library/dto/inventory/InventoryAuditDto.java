package com.library.dto.inventory;

import com.library.entity.AuditStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InventoryAuditDto {
    private Long id;
    private String auditCode;
    private Long branchId;
    private String branchName;
    private String initiatedByUserName;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Integer totalScanned;
    private Integer matchedCount;
    private Integer missingCount;
    private Integer damagedCount;
    private AuditStatus status;
    private String notes;
    private LocalDateTime createdAt;
}
