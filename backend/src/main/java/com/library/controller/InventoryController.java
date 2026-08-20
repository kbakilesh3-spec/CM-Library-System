package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.inventory.InventoryAuditDto;
import com.library.dto.inventory.InventoryAuditRequest;
import com.library.entity.AuditStatus;
import com.library.service.InventoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/inventory")
@RequiredArgsConstructor
@Tag(name = "Inventory & Stock Audit", description = "Physical library stock verification and audit tracking")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping("/audits")
    @Operation(summary = "Search inventory audits with pagination")
    public ResponseEntity<ApiResponse<PageResponse<InventoryAuditDto>>> searchAudits(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) AuditStatus status,
            @PageableDefault(size = 10, sort = "startDate", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(inventoryService.searchAudits(search, status, pageable)));
    }

    @PostMapping("/audits")
    @Operation(summary = "Start a new physical stock audit session")
    public ResponseEntity<ApiResponse<InventoryAuditDto>> startAudit(@Valid @RequestBody InventoryAuditRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Audit started", inventoryService.startAudit(request)));
    }

    @PostMapping("/audits/{id}/scan")
    @Operation(summary = "Record scanned barcode or accession number in current audit session")
    public ResponseEntity<ApiResponse<InventoryAuditDto>> recordScan(
            @PathVariable Long id,
            @RequestParam String barcode
    ) {
        return ResponseEntity.ok(ApiResponse.success("Scan recorded", inventoryService.recordScan(id, barcode)));
    }

    @PostMapping("/audits/{id}/complete")
    @Operation(summary = "Complete audit session and finalize discrepancy statistics")
    public ResponseEntity<ApiResponse<InventoryAuditDto>> completeAudit(
            @PathVariable Long id,
            @RequestParam(required = false) String notes
    ) {
        return ResponseEntity.ok(ApiResponse.success("Audit completed", inventoryService.completeAudit(id, notes)));
    }
}
