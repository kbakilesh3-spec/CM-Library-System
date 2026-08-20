package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.acquisition.PurchaseOrderDto;
import com.library.dto.acquisition.PurchaseOrderRequest;
import com.library.entity.POStatus;
import com.library.service.AcquisitionService;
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
@RequestMapping("/api/v1/acquisitions")
@RequiredArgsConstructor
@Tag(name = "Acquisition & Orders", description = "Purchase orders and book acquisition workflow")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
public class AcquisitionController {

    private final AcquisitionService acquisitionService;

    @GetMapping("/orders")
    @Operation(summary = "Search purchase orders with pagination")
    public ResponseEntity<ApiResponse<PageResponse<PurchaseOrderDto>>> searchPurchaseOrders(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) POStatus status,
            @PageableDefault(size = 10, sort = "orderDate", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<PurchaseOrderDto> response = acquisitionService.searchPurchaseOrders(search, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/orders")
    @Operation(summary = "Create a new purchase order")
    public ResponseEntity<ApiResponse<PurchaseOrderDto>> createPurchaseOrder(@Valid @RequestBody PurchaseOrderRequest request) {
        PurchaseOrderDto response = acquisitionService.createPurchaseOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Purchase order created", response));
    }

    @PatchMapping("/orders/{id}/status")
    @Operation(summary = "Update purchase order status (SUBMITTED, APPROVED, CANCELLED)")
    public ResponseEntity<ApiResponse<PurchaseOrderDto>> updateOrderStatus(@PathVariable Long id, @RequestParam POStatus status) {
        return ResponseEntity.ok(ApiResponse.success("Status updated", acquisitionService.updatePoStatus(id, status)));
    }

    @PostMapping("/orders/{id}/receive")
    @Operation(summary = "Mark purchase order as received and auto-generate physical book copies & accession numbers")
    public ResponseEntity<ApiResponse<PurchaseOrderDto>> receiveOrder(@PathVariable Long id) {
        PurchaseOrderDto response = acquisitionService.receivePurchaseOrder(id);
        return ResponseEntity.ok(ApiResponse.success("Order received and copies created successfully", response));
    }
}
