package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.circulation.*;
import com.library.entity.TransactionStatus;
import com.library.service.CirculationService;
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

import java.util.List;

@RestController
@RequestMapping("/api/v1/circulation")
@RequiredArgsConstructor
@Tag(name = "Circulation Desk", description = "Book issue, return, renewal, and circulation desk transactions")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN', 'ASSISTANT_LIBRARIAN')")
public class CirculationController {

    private final CirculationService circulationService;

    @PostMapping("/issue")
    @Operation(summary = "Issue a book copy to a library member with barcode/QR verification")
    public ResponseEntity<ApiResponse<CirculationReceiptDto>> issueBook(@Valid @RequestBody IssueRequest request) {
        CirculationReceiptDto receipt = circulationService.issueBook(request);
        return ResponseEntity.ok(ApiResponse.success("Book issued successfully", receipt));
    }

    @PostMapping("/return")
    @Operation(summary = "Return an issued book with condition check, damage assessment, and fine collection")
    public ResponseEntity<ApiResponse<CirculationReceiptDto>> returnBook(@Valid @RequestBody ReturnRequest request) {
        CirculationReceiptDto receipt = circulationService.returnBook(request);
        return ResponseEntity.ok(ApiResponse.success("Book returned successfully", receipt));
    }

    @PostMapping("/renew")
    @Operation(summary = "Renew an active book issue")
    public ResponseEntity<ApiResponse<RenewalDto>> renewBook(@Valid @RequestBody RenewalRequest request) {
        RenewalDto renewal = circulationService.renewBook(request);
        return ResponseEntity.ok(ApiResponse.success("Book renewed successfully", renewal));
    }

    @GetMapping("/transactions")
    @Operation(summary = "Search circulation transactions with filtering and pagination")
    public ResponseEntity<ApiResponse<PageResponse<IssueTransactionDto>>> searchTransactions(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) TransactionStatus status,
            @RequestParam(required = false) Long memberId,
            @PageableDefault(size = 10, sort = "issueDate", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<IssueTransactionDto> response = circulationService.searchTransactions(search, status, memberId, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/member/{memberId}/active-issues")
    @Operation(summary = "Get currently active issues for a member")
    public ResponseEntity<ApiResponse<List<IssueTransactionDto>>> getMemberActiveIssues(@PathVariable Long memberId) {
        return ResponseEntity.ok(ApiResponse.success(circulationService.getMemberActiveIssues(memberId)));
    }
}
