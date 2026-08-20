package com.library.dto.audit;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuditLogDto {
    private Long id;
    private Long userId;
    private String userEmail;
    private String action;
    private String entityName;
    private String entityId;
    private String description;
    private String ipAddress;
    private String oldValue;
    private String newValue;
    private LocalDateTime timestamp;
}
