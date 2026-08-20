package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.fine.FineDto;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.FineRepository;
import com.library.repository.UserRepository;
import com.library.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class FineService {

    private final FineRepository fineRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public Fine createFine(Member member, IssueTransaction issueTransaction, BigDecimal amount, FineReason reason) {
        Fine fine = Fine.builder()
                .member(member)
                .issueTransaction(issueTransaction)
                .amount(amount)
                .balance(amount)
                .reason(reason)
                .status(FineStatus.PENDING)
                .build();

        Fine saved = fineRepository.save(fine);

        notificationService.sendNotification(
                member.getUser(),
                member,
                "Fine Generated: ₹" + amount,
                "A library fine of ₹" + amount + " has been recorded for " + reason + (issueTransaction != null ? " (" + issueTransaction.getBookCopy().getBook().getTitle() + ")" : "") + ".",
                NotificationType.FINE_GENERATED
        );

        auditLogService.logAction("CREATE_FINE", "Fine", saved.getId().toString(), "Generated fine of ₹" + amount + " for " + member.getMemberCode(), null, "₹" + amount);
        return saved;
    }

    @Transactional
    public FineDto waiveFine(Long fineId, String waiverReason) {
        Fine fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new ResourceNotFoundException("Fine not found with ID: " + fineId));

        if (fine.getStatus() == FineStatus.PAID || fine.getStatus() == FineStatus.WAIVED) {
            throw new BadRequestException("Fine is already " + fine.getStatus());
        }

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User currentUser = currentUserId != null
                ? userRepository.findById(currentUserId).orElse(null)
                : null;

        BigDecimal oldBalance = fine.getBalance();
        fine.setBalance(BigDecimal.ZERO);
        fine.setStatus(FineStatus.WAIVED);
        fine.setWaivedBy(currentUser);
        fine.setWaiverReason(waiverReason);
        Fine saved = fineRepository.save(fine);

        notificationService.sendNotification(
                fine.getMember().getUser(),
                fine.getMember(),
                "Fine Waived: ₹" + oldBalance,
                "Your fine of ₹" + oldBalance + " was waived. Reason: " + waiverReason,
                NotificationType.SYSTEM
        );

        auditLogService.logAction("WAIVE_FINE", "Fine", fineId.toString(), "Waived fine of ₹" + oldBalance + " for " + fine.getMember().getMemberCode(), oldBalance.toString(), "Reason: " + waiverReason);
        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<FineDto> searchFines(String search, FineStatus status, Pageable pageable) {
        Page<Fine> page = fineRepository.searchFines(
                search != null && !search.trim().isEmpty() ? search.trim() : null,
                status,
                pageable
        );
        List<FineDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public List<FineDto> getMemberFines(Long memberId) {
        return fineRepository.findByMemberIdAndStatusNot(memberId, FineStatus.WAIVED).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public BigDecimal getPendingFineTotal(Long memberId) {
        BigDecimal sum = fineRepository.sumPendingFineByMemberId(memberId);
        return sum != null ? sum : BigDecimal.ZERO;
    }

    public FineDto mapToDto(Fine f) {
        return FineDto.builder()
                .id(f.getId())
                .memberId(f.getMember().getId())
                .memberCode(f.getMember().getMemberCode())
                .memberName(f.getMember().getFullName())
                .memberEmail(f.getMember().getEmail())
                .issueTransactionId(f.getIssueTransaction() != null ? f.getIssueTransaction().getId() : null)
                .transactionNumber(f.getIssueTransaction() != null ? f.getIssueTransaction().getTransactionNumber() : null)
                .bookTitle(f.getIssueTransaction() != null ? f.getIssueTransaction().getBookCopy().getBook().getTitle() : null)
                .amount(f.getAmount())
                .balance(f.getBalance())
                .reason(f.getReason())
                .status(f.getStatus())
                .waivedByUserName(f.getWaivedBy() != null ? f.getWaivedBy().getFullName() : null)
                .waiverReason(f.getWaiverReason())
                .createdAt(f.getCreatedAt())
                .updatedAt(f.getUpdatedAt())
                .build();
    }
}
