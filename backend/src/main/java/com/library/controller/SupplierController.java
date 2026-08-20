package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.acquisition.SupplierDto;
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

import java.util.List;

@RestController
@RequestMapping("/api/v1/suppliers")
@RequiredArgsConstructor
@Tag(name = "Suppliers", description = "Vendor and book supplier management")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
public class SupplierController {

    private final AcquisitionService acquisitionService;

    @GetMapping
    @Operation(summary = "Search suppliers with pagination")
    public ResponseEntity<ApiResponse<PageResponse<SupplierDto>>> searchSuppliers(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "companyName", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(acquisitionService.searchSuppliers(search, pageable)));
    }

    @GetMapping("/active")
    @Operation(summary = "Get list of all active suppliers")
    public ResponseEntity<ApiResponse<List<SupplierDto>>> getAllActiveSuppliers() {
        return ResponseEntity.ok(ApiResponse.success(acquisitionService.getAllActiveSuppliers()));
    }

    @PostMapping
    @Operation(summary = "Register new supplier")
    public ResponseEntity<ApiResponse<SupplierDto>> createSupplier(@Valid @RequestBody SupplierDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Supplier registered", acquisitionService.createSupplier(dto)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update supplier details")
    public ResponseEntity<ApiResponse<SupplierDto>> updateSupplier(@PathVariable Long id, @Valid @RequestBody SupplierDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Supplier updated", acquisitionService.updateSupplier(id, dto)));
    }
}
