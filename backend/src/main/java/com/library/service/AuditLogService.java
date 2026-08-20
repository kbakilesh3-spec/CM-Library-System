package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.audit.AuditLogDto;
import com.library.entity.AuditLog;
import com.library.repository.AuditLogRepository;
import com.library.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Transactional
    public void logAction(String action, String entityName, String entityId, String description, String oldValue, String newValue) {
        try {
            AuditLog auditLog = AuditLog.builder()
                    .userId(SecurityUtils.getCurrentUserId())
                    .userEmail(SecurityUtils.getCurrentUserEmail())
                    .action(action)
                    .entityName(entityName)
                    .entityId(entityId)
                    .description(description)
                    .oldValue(oldValue)
                    .newValue(newValue)
                    .timestamp(LocalDateTime.now())
                    .build();
            auditLogRepository.save(auditLog);
        } catch (Exception e) {
            log.error("Failed to write audit log: {}", e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogDto> getAuditLogs(String search, String action, String entityName, LocalDateTime startDate, LocalDateTime endDate, Pageable pageable) {
        Page<AuditLog> page = auditLogRepository.searchAuditLogs(search, action, entityName, startDate, endDate, pageable);
        List<AuditLogDto> dtoList = page.getContent().stream()
                .map(this::mapToDto)
                .toList();
        return PageResponse.of(page, dtoList);
    }

    private AuditLogDto mapToDto(AuditLog log) {
        return AuditLogDto.builder()
                .id(log.getId())
                .userId(log.getUserId())
                .userEmail(log.getUserEmail())
                .action(log.getAction())
                .entityName(log.getEntityName())
                .entityId(log.getEntityId())
                .description(log.getDescription())
                .ipAddress(log.getIpAddress())
                .oldValue(log.getOldValue())
                .newValue(log.getNewValue())
                .timestamp(log.getTimestamp())
                .build();
    }
}
