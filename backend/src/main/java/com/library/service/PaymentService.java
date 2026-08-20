package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.fine.FinePaymentRequest;
import com.library.dto.fine.PaymentDto;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.FineRepository;
import com.library.repository.PaymentRepository;
import com.library.repository.UserRepository;
import com.library.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final FineRepository fineRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public PaymentDto processPayment(FinePaymentRequest request) {
        Fine fine = fineRepository.findById(request.getFineId())
                .orElseThrow(() -> new ResourceNotFoundException("Fine not found with ID: " + request.getFineId()));

        if (fine.getStatus() == FineStatus.PAID || fine.getStatus() == FineStatus.WAIVED) {
            throw new BadRequestException("Fine is already settled (Status: " + fine.getStatus() + ")");
        }

        BigDecimal payAmount = request.getAmount();
        if (payAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Payment amount must be greater than zero");
        }

        if (payAmount.compareTo(fine.getBalance()) > 0) {
            throw new BadRequestException("Payment amount (₹" + payAmount + ") exceeds remaining balance (₹" + fine.getBalance() + ")");
        }

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User currentUser = currentUserId != null
                ? userRepository.findById(currentUserId).orElseThrow(() -> new ResourceNotFoundException("Operator not found"))
                : userRepository.findAll().get(0);

        String receiptNo = "RCP-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Payment payment = Payment.builder()
                .fine(fine)
                .member(fine.getMember())
                .amountPaid(payAmount)
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : PaymentMethod.CASH)
                .transactionReference(request.getTransactionReference())
                .receiptNumber(receiptNo)
                .collectedBy(currentUser)
                .paymentDate(LocalDateTime.now())
                .build();

        Payment savedPayment = paymentRepository.save(payment);

        // Update Fine Balance
        BigDecimal newBalance = fine.getBalance().subtract(payAmount);
        fine.setBalance(newBalance);
        if (newBalance.compareTo(BigDecimal.ZERO) == 0) {
            fine.setStatus(FineStatus.PAID);
        } else {
            fine.setStatus(FineStatus.PARTIALLY_PAID);
        }
        fineRepository.save(fine);

        notificationService.sendNotification(
                fine.getMember().getUser(),
                fine.getMember(),
                "Fine Payment Received: ₹" + payAmount,
                "Payment of ₹" + payAmount + " received for fine #" + fine.getId() + ". Receipt No: " + receiptNo + ". Remaining balance: ₹" + newBalance,
                NotificationType.FINE_PAID
        );

        auditLogService.logAction("PROCESS_PAYMENT", "Payment", savedPayment.getId().toString(), "Collected payment of ₹" + payAmount + " for " + fine.getMember().getMemberCode(), null, receiptNo);

        return mapToDto(savedPayment);
    }

    @Transactional(readOnly = true)
    public PageResponse<PaymentDto> searchPayments(String search, Pageable pageable) {
        Page<Payment> page = paymentRepository.searchPayments(
                search != null && !search.trim().isEmpty() ? search.trim() : null,
                pageable
        );
        List<PaymentDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public List<PaymentDto> getPaymentsByMemberId(Long memberId) {
        return paymentRepository.findByMemberId(memberId).stream()
                .map(this::mapToDto)
                .toList();
    }

    public PaymentDto mapToDto(Payment p) {
        return PaymentDto.builder()
                .id(p.getId())
                .fineId(p.getFine().getId())
                .memberId(p.getMember().getId())
                .memberCode(p.getMember().getMemberCode())
                .memberName(p.getMember().getFullName())
                .amountPaid(p.getAmountPaid())
                .paymentMethod(p.getPaymentMethod())
                .transactionReference(p.getTransactionReference())
                .receiptNumber(p.getReceiptNumber())
                .collectedByUserName(p.getCollectedBy().getFullName())
                .paymentDate(p.getPaymentDate())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
