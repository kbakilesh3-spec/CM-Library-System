package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.fine.FinePaymentRequest;
import com.library.dto.fine.PaymentDto;
import com.library.service.PaymentService;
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
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Tag(name = "Payments & Receipts", description = "Fine collections and payment receipt history")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN', 'ASSISTANT_LIBRARIAN')")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @Operation(summary = "Collect fine payment and generate payment receipt")
    public ResponseEntity<ApiResponse<PaymentDto>> processPayment(@Valid @RequestBody FinePaymentRequest request) {
        PaymentDto payment = paymentService.processPayment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Payment collected successfully", payment));
    }

    @GetMapping
    @Operation(summary = "Search payment history with pagination")
    public ResponseEntity<ApiResponse<PageResponse<PaymentDto>>> searchPayments(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "paymentDate", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<PaymentDto> response = paymentService.searchPayments(search, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
