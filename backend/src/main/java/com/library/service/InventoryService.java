package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.inventory.InventoryAuditDto;
import com.library.dto.inventory.InventoryAuditRequest;
import com.library.entity.*;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookCopyRepository;
import com.library.repository.BranchRepository;
import com.library.repository.InventoryAuditRepository;
import com.library.repository.UserRepository;
import com.library.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryAuditRepository inventoryAuditRepository;
    private final BranchRepository branchRepository;
    private final BookCopyRepository bookCopyRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<InventoryAuditDto> searchAudits(String search, AuditStatus status, Pageable pageable) {
        Page<InventoryAudit> page = inventoryAuditRepository.searchAudits(search != null && !search.trim().isEmpty() ? search.trim() : null, status, pageable);
        List<InventoryAuditDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional
    public InventoryAuditDto startAudit(InventoryAuditRequest request) {
        Branch branch = branchRepository.findById(request.getBranchId())
                .orElseThrow(() -> new ResourceNotFoundException("Branch not found with ID: " + request.getBranchId()));

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User currentUser = currentUserId != null
                ? userRepository.findById(currentUserId).orElseThrow(() -> new ResourceNotFoundException("User not found"))
                : userRepository.findAll().get(0);

        String auditCode = "AUD-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        InventoryAudit audit = InventoryAudit.builder()
                .auditCode(auditCode)
                .branch(branch)
                .initiatedBy(currentUser)
                .startDate(LocalDateTime.now())
                .totalScanned(0)
                .matchedCount(0)
                .missingCount(0)
                .damagedCount(0)
                .status(AuditStatus.IN_PROGRESS)
                .notes(request.getNotes())
                .build();

        InventoryAudit saved = inventoryAuditRepository.save(audit);
        auditLogService.logAction("START_INVENTORY_AUDIT", "InventoryAudit", saved.getId().toString(), "Started inventory audit " + auditCode + " for " + branch.getName(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public InventoryAuditDto recordScan(Long auditId, String barcode) {
        InventoryAudit audit = inventoryAuditRepository.findById(auditId)
                .orElseThrow(() -> new ResourceNotFoundException("Audit not found with ID: " + auditId));

        audit.setTotalScanned(audit.getTotalScanned() + 1);
        var copyOpt = bookCopyRepository.findByBarcode(barcode.trim())
                .or(() -> bookCopyRepository.findByAccessionNumber(barcode.trim()));

        if (copyOpt.isPresent()) {
            BookCopy copy = copyOpt.get();
            if (copy.getStatus() == CopyStatus.DAMAGED) {
                audit.setDamagedCount(audit.getDamagedCount() + 1);
            } else {
                audit.setMatchedCount(audit.getMatchedCount() + 1);
            }
        } else {
            audit.setMissingCount(audit.getMissingCount() + 1);
        }

        InventoryAudit saved = inventoryAuditRepository.save(audit);
        return mapToDto(saved);
    }

    @Transactional
    public InventoryAuditDto completeAudit(Long auditId, String notes) {
        InventoryAudit audit = inventoryAuditRepository.findById(auditId)
                .orElseThrow(() -> new ResourceNotFoundException("Audit not found with ID: " + auditId));

        audit.setStatus(AuditStatus.COMPLETED);
        audit.setEndDate(LocalDateTime.now());
        if (notes != null) audit.setNotes(notes);

        InventoryAudit saved = inventoryAuditRepository.save(audit);
        auditLogService.logAction("COMPLETE_INVENTORY_AUDIT", "InventoryAudit", auditId.toString(), "Completed audit " + audit.getAuditCode(), null, "Scanned: " + audit.getTotalScanned());
        return mapToDto(saved);
    }

    private InventoryAuditDto mapToDto(InventoryAudit a) {
        return InventoryAuditDto.builder()
                .id(a.getId())
                .auditCode(a.getAuditCode())
                .branchId(a.getBranch().getId())
                .branchName(a.getBranch().getName())
                .initiatedByUserName(a.getInitiatedBy() != null ? a.getInitiatedBy().getFullName() : "Staff")
                .startDate(a.getStartDate())
                .endDate(a.getEndDate())
                .totalScanned(a.getTotalScanned())
                .matchedCount(a.getMatchedCount())
                .missingCount(a.getMissingCount())
                .damagedCount(a.getDamagedCount())
                .status(a.getStatus())
                .notes(a.getNotes())
                .createdAt(a.getCreatedAt())
                .build();
    }
}
