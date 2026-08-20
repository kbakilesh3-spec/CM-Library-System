package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.fine.FineDto;
import com.library.dto.fine.FineWaiveRequest;
import com.library.entity.FineStatus;
import com.library.service.FineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/fines")
@RequiredArgsConstructor
@Tag(name = "Fines Management", description = "Overdue and penalty fines management and waivers")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
public class FineController {

    private final FineService fineService;

    @GetMapping
    @Operation(summary = "Search library fines with status filter and pagination")
    public ResponseEntity<ApiResponse<PageResponse<FineDto>>> searchFines(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) FineStatus status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<FineDto> response = fineService.searchFines(search, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping("/waive")
    @Operation(summary = "Waive an outstanding fine with audit authorization")
    public ResponseEntity<ApiResponse<FineDto>> waiveFine(@Valid @RequestBody FineWaiveRequest request) {
        FineDto fine = fineService.waiveFine(request.getFineId(), request.getWaiverReason());
        return ResponseEntity.ok(ApiResponse.success("Fine waived successfully", fine));
    }
}
