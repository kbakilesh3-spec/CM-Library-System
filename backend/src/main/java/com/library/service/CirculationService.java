package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.circulation.*;
import com.library.dto.fine.FinePaymentRequest;
import com.library.dto.fine.PaymentDto;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.*;
import com.library.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CirculationService {

    private final IssueTransactionRepository issueTransactionRepository;
    private final ReturnTransactionRepository returnTransactionRepository;
    private final RenewalRepository renewalRepository;
    private final BookCopyRepository bookCopyRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final UserRepository userRepository;
    private final MemberService memberService;
    private final BookCopyService bookCopyService;
    private final FineService fineService;
    private final PaymentService paymentService;
    private final HolidayService holidayService;
    private final SettingService settingService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final ReservationRepository reservationRepository;

    @Transactional
    public CirculationReceiptDto issueBook(IssueRequest request) {
        Member member = memberService.findMemberByIdentifier(request.getMemberIdentifier());
        BookCopy copy = bookCopyService.findCopyByIdentifier(request.getCopyIdentifier());
        Long currentUserId = SecurityUtils.getCurrentUserId();
        User currentUser = currentUserId != null
                ? userRepository.findById(currentUserId).orElseThrow(() -> new ResourceNotFoundException("Operator not found"))
                : userRepository.findAll().get(0);

        // Validation 1: Member Status
        if (member.getStatus() != MemberStatus.ACTIVE) {
            throw new BadRequestException("Member account is " + member.getStatus() + ". Cannot issue book.");
        }
        if (member.isExpired()) {
            throw new BadRequestException("Member membership expired on " + member.getExpiryDate() + ". Please renew membership.");
        }

        // Validation 2: Borrowing Limit
        long currentActiveIssues = issueTransactionRepository.countByMemberIdAndStatus(member.getId(), TransactionStatus.ISSUED);
        if (currentActiveIssues >= member.getMaxBooksAllowed()) {
            throw new BadRequestException("Member has reached maximum borrowing limit of " + member.getMaxBooksAllowed() + " books.");
        }

        // Validation 3: Pending Fines check
        BigDecimal pendingFine = fineService.getPendingFineTotal(member.getId());
        BigDecimal maxFineLimit = settingService.getMaxFineLimit();
        if (pendingFine.compareTo(maxFineLimit) > 0) {
            throw new BadRequestException("Member has unpaid fines of ₹" + pendingFine + " (exceeds limit of ₹" + maxFineLimit + "). Please clear fines before borrowing.");
        }

        // Validation 4: Book Copy Availability
        if (copy.getStatus() != CopyStatus.AVAILABLE) {
            // Check if reserved for this member
            boolean isReservedForThisMember = reservationRepository.findByBookIdAndStatusOrderByPriorityQueueNoAsc(copy.getBook().getId(), "PENDING")
                    .stream()
                    .anyMatch(r -> r.getMember().getId().equals(member.getId()) && copy.equals(r.getAllocatedCopy()));
            if (!isReservedForThisMember) {
                throw new BadRequestException("Book copy " + copy.getAccessionNumber() + " is currently " + copy.getStatus() + " and not available for issue.");
            }
        }

        // Calculate Due Date
        LocalDateTime dueDate;
        if (request.getCustomDueDate() != null) {
            dueDate = request.getCustomDueDate();
        } else {
            int durationDays = member.getMembershipType() == MemberType.FACULTY
                    ? settingService.getFacultyBorrowDurationDays()
                    : settingService.getDefaultBorrowDurationDays();
            dueDate = holidayService.calculateDueDate(LocalDateTime.now(), durationDays);
        }

        String txNumber = "ISS-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        int maxRenewals = settingService.getMaxRenewalLimit();

        IssueTransaction transaction = IssueTransaction.builder()
                .transactionNumber(txNumber)
                .member(member)
                .bookCopy(copy)
                .issuedBy(currentUser)
                .issueDate(LocalDateTime.now())
                .dueDate(dueDate)
                .renewalCount(0)
                .maxRenewals(maxRenewals)
                .status(TransactionStatus.ISSUED)
                .remarks(request.getRemarks())
                .build();

        IssueTransaction savedTx = issueTransactionRepository.save(transaction);

        // Update Copy & Book counters
        copy.setStatus(CopyStatus.ISSUED);
        bookCopyRepository.save(copy);

        Book book = copy.getBook();
        book.setAvailableCopies(Math.max(0, book.getAvailableCopies() - 1));
        book.setIssuedCopies(book.getIssuedCopies() + 1);
        bookRepository.save(book);

        // Fulfill reservation if applicable
        reservationRepository.findByBookIdAndStatusOrderByPriorityQueueNoAsc(book.getId(), "PENDING")
                .stream()
                .filter(r -> r.getMember().getId().equals(member.getId()))
                .findFirst()
                .ifPresent(res -> {
                    res.setStatus("FULFILLED");
                    reservationRepository.save(res);
                });

        // Notifications & Audit
        notificationService.sendNotification(
                member.getUser(),
                member,
                "Book Issued: " + book.getTitle(),
                "You have successfully borrowed '" + book.getTitle() + "' (Accession: " + copy.getAccessionNumber() + "). Due date is " + dueDate.toLocalDate() + ".",
                NotificationType.BOOK_ISSUED
        );

        auditLogService.logAction("ISSUE_BOOK", "IssueTransaction", String.valueOf(savedTx.getId()), "Issued " + copy.getAccessionNumber() + " to " + member.getMemberCode(), null, txNumber);

        return CirculationReceiptDto.builder()
                .receiptType("ISSUE")
                .transactionNumber(txNumber)
                .libraryName(settingService.getLibraryName())
                .branchName(copy.getBranch() != null ? copy.getBranch().getName() : "Central Library")
                .memberCode(member.getMemberCode())
                .memberName(member.getFullName())
                .memberEmail(member.getEmail())
                .bookTitle(book.getTitle())
                .bookIsbn(book.getIsbn())
                .accessionNumber(copy.getAccessionNumber())
                .issueDate(savedTx.getIssueDate())
                .dueDate(dueDate)
                .operatorName(currentUser.getFullName())
                .generatedAt(LocalDateTime.now())
                .build();
    }

    @Transactional
    public CirculationReceiptDto returnBook(ReturnRequest request) {
        IssueTransaction issueTx = findActiveIssueTransaction(request.getIdentifier());
        Member member = issueTx.getMember();
        BookCopy copy = issueTx.getBookCopy();
        Book book = copy.getBook();
        Long currentUserId = SecurityUtils.getCurrentUserId();
        User currentUser = currentUserId != null
                ? userRepository.findById(currentUserId).orElseThrow(() -> new ResourceNotFoundException("Operator not found"))
                : userRepository.findAll().get(0);

        LocalDateTime now = LocalDateTime.now();
        int overdueDays = 0;
        BigDecimal calculatedFine = BigDecimal.ZERO;

        if (now.isAfter(issueTx.getDueDate())) {
            long days = ChronoUnit.DAYS.between(issueTx.getDueDate().toLocalDate(), now.toLocalDate());
            int grace = settingService.getGracePeriodDays();
            if (days > grace) {
                overdueDays = (int) days;
                BigDecimal rate = member.getMembershipType() == MemberType.FACULTY
                        ? settingService.getFacultyDailyFineAmount()
                        : settingService.getDailyFineAmount();
                calculatedFine = rate.multiply(BigDecimal.valueOf(overdueDays));
            }
        }

        // Additional Damaged / Lost charges
        if (request.isLost()) {
            BigDecimal lostMultiplier = settingService.getLostBookMultiplier();
            BigDecimal lostFee = copy.getPurchasePrice() != null ? copy.getPurchasePrice().multiply(lostMultiplier) : BigDecimal.valueOf(200);
            calculatedFine = calculatedFine.add(lostFee);
        } else if (request.isDamaged()) {
            BigDecimal damageFee = copy.getPurchasePrice() != null ? copy.getPurchasePrice().multiply(BigDecimal.valueOf(0.5)) : BigDecimal.valueOf(100);
            calculatedFine = calculatedFine.add(damageFee);
        }

        BigDecimal fineCharged = calculatedFine;
        BigDecimal finePaid = BigDecimal.ZERO;
        BigDecimal fineWaived = BigDecimal.ZERO;

        Fine savedFine = null;
        if (calculatedFine.compareTo(BigDecimal.ZERO) > 0) {
            FineReason reason = request.isLost() ? FineReason.LOST_BOOK : (request.isDamaged() ? FineReason.DAMAGED_BOOK : FineReason.OVERDUE);
            savedFine = fineService.createFine(member, issueTx, calculatedFine, reason);

            if (request.isWaiveFine()) {
                fineService.waiveFine(savedFine.getId(), request.getWaiverReason() != null ? request.getWaiverReason() : "Authorized librarian waiver");
                fineWaived = calculatedFine;
            } else if (request.isCollectFineNow() && request.getAmountCollected() != null && request.getAmountCollected().compareTo(BigDecimal.ZERO) > 0) {
                FinePaymentRequest payReq = FinePaymentRequest.builder()
                        .fineId(savedFine.getId())
                        .amount(request.getAmountCollected())
                        .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : PaymentMethod.CASH)
                        .transactionReference(request.getPaymentReference())
                        .build();
                paymentService.processPayment(payReq);
                finePaid = request.getAmountCollected();
            }
        }

        // Update Issue Transaction
        issueTx.setReturnDate(now);
        issueTx.setStatus(request.isLost() ? TransactionStatus.LOST : (request.isDamaged() ? TransactionStatus.DAMAGED : TransactionStatus.RETURNED));
        issueTransactionRepository.save(issueTx);

        // Create Return Transaction record
        ReturnTransaction returnTx = ReturnTransaction.builder()
                .issueTransaction(issueTx)
                .returnedBy(currentUser)
                .returnDate(now)
                .overdueDays(overdueDays)
                .fineAmount(fineCharged)
                .bookCondition(request.getCondition() != null ? request.getCondition() : CopyCondition.GOOD)
                .remarks(request.getRemarks())
                .build();
        returnTransactionRepository.save(returnTx);

        // Update Book Copy status & Book quantities
        if (request.isLost()) {
            copy.setStatus(CopyStatus.LOST);
            book.setIssuedCopies(Math.max(0, book.getIssuedCopies() - 1));
            book.setLostCopies(book.getLostCopies() + 1);
        } else if (request.isDamaged()) {
            copy.setStatus(CopyStatus.DAMAGED);
            copy.setCondition(CopyCondition.DAMAGED);
            book.setIssuedCopies(Math.max(0, book.getIssuedCopies() - 1));
            book.setDamagedCopies(book.getDamagedCopies() + 1);
        } else {
            copy.setStatus(CopyStatus.AVAILABLE);
            copy.setCondition(request.getCondition() != null ? request.getCondition() : CopyCondition.GOOD);
            book.setIssuedCopies(Math.max(0, book.getIssuedCopies() - 1));
            book.setAvailableCopies(book.getAvailableCopies() + 1);
        }
        bookCopyRepository.save(copy);
        bookRepository.save(book);

        // Check Reservation Queue: Auto-allocate if pending
        if (!request.isLost() && !request.isDamaged()) {
            reservationRepository.findFirstByBookIdAndStatusOrderByPriorityQueueNoAsc(book.getId(), "PENDING")
                    .ifPresent(nextRes -> {
                        copy.setStatus(CopyStatus.RESERVED);
                        bookCopyRepository.save(copy);
                        book.setAvailableCopies(Math.max(0, book.getAvailableCopies() - 1));
                        book.setReservedCopies(book.getReservedCopies() + 1);
                        bookRepository.save(book);

                        nextRes.setAllocatedCopy(copy);
                        nextRes.setNotifiedAt(LocalDateTime.now());
                        nextRes.setExpiryDate(LocalDateTime.now().plusHours(48)); // 48-hour pickup window
                        reservationRepository.save(nextRes);

                        notificationService.sendNotification(
                                nextRes.getMember().getUser(),
                                nextRes.getMember(),
                                "Reserved Book Ready: " + book.getTitle(),
                                "The book you reserved '" + book.getTitle() + "' is now ready for pickup at the circulation desk. Hold expires in 48 hours.",
                                NotificationType.RESERVATION_READY
                        );
                    });
        }

        notificationService.sendNotification(
                member.getUser(),
                member,
                "Book Returned: " + book.getTitle(),
                "'" + book.getTitle() + "' has been recorded as returned. Thank you!",
                NotificationType.BOOK_RETURNED
        );

        auditLogService.logAction("RETURN_BOOK", "IssueTransaction", issueTx.getId().toString(), "Returned " + copy.getAccessionNumber() + " by " + member.getMemberCode(), null, "Overdue days: " + overdueDays);

        return CirculationReceiptDto.builder()
                .receiptType("RETURN")
                .transactionNumber(issueTx.getTransactionNumber())
                .libraryName(settingService.getLibraryName())
                .branchName(copy.getBranch() != null ? copy.getBranch().getName() : "Central Library")
                .memberCode(member.getMemberCode())
                .memberName(member.getFullName())
                .memberEmail(member.getEmail())
                .bookTitle(book.getTitle())
                .bookIsbn(book.getIsbn())
                .accessionNumber(copy.getAccessionNumber())
                .issueDate(issueTx.getIssueDate())
                .dueDate(issueTx.getDueDate())
                .returnDate(now)
                .overdueDays(overdueDays)
                .fineCharged(fineCharged)
                .finePaid(finePaid)
                .fineWaived(fineWaived)
                .operatorName(currentUser.getFullName())
                .generatedAt(now)
                .build();
    }

    @Transactional
    public RenewalDto renewBook(RenewalRequest request) {
        IssueTransaction issueTx = findActiveIssueTransaction(request.getIdentifier());
        Member member = issueTx.getMember();
        BookCopy copy = issueTx.getBookCopy();
        Book book = copy.getBook();
        Long currentUserId = SecurityUtils.getCurrentUserId();
        User currentUser = currentUserId != null
                ? userRepository.findById(currentUserId).orElseThrow(() -> new ResourceNotFoundException("Operator not found"))
                : userRepository.findAll().get(0);

        if (issueTx.getRenewalCount() >= issueTx.getMaxRenewals()) {
            throw new BadRequestException("Maximum renewal limit (" + issueTx.getMaxRenewals() + " renewals) reached for this book issue.");
        }

        if (reservationRepository.existsByBookIdAndMemberIdAndStatus(book.getId(), member.getId(), "PENDING")) {
            throw new BadRequestException("Cannot renew this book because another member has placed an active reservation on it.");
        }

        BigDecimal pendingFine = fineService.getPendingFineTotal(member.getId());
        if (pendingFine.compareTo(BigDecimal.ZERO) > 0) {
            throw new BadRequestException("Cannot renew while there are pending unpaid fines of ₹" + pendingFine + ". Please pay fines first.");
        }

        int durationDays = member.getMembershipType() == MemberType.FACULTY
                ? settingService.getFacultyBorrowDurationDays()
                : settingService.getDefaultBorrowDurationDays();

        LocalDateTime oldDueDate = issueTx.getDueDate();
        LocalDateTime newDueDate = holidayService.calculateDueDate(oldDueDate, durationDays);

        issueTx.setDueDate(newDueDate);
        issueTx.setRenewalCount(issueTx.getRenewalCount() + 1);
        issueTransactionRepository.save(issueTx);

        Renewal renewal = Renewal.builder()
                .issueTransaction(issueTx)
                .renewedBy(currentUser)
                .oldDueDate(oldDueDate)
                .newDueDate(newDueDate)
                .renewalDate(LocalDateTime.now())
                .build();
        Renewal saved = renewalRepository.save(renewal);

        auditLogService.logAction("RENEW_BOOK", "IssueTransaction", issueTx.getId().toString(), "Renewed book " + copy.getAccessionNumber() + " until " + newDueDate.toLocalDate(), oldDueDate.toString(), newDueDate.toString());

        return RenewalDto.builder()
                .id(saved.getId())
                .issueTransactionId(issueTx.getId())
                .transactionNumber(issueTx.getTransactionNumber())
                .renewedByUserName(currentUser.getFullName())
                .oldDueDate(oldDueDate)
                .newDueDate(newDueDate)
                .renewalDate(saved.getRenewalDate())
                .build();
    }

    @Transactional(readOnly = true)
    public PageResponse<IssueTransactionDto> searchTransactions(String search, TransactionStatus status, Long memberId, Pageable pageable) {
        Page<IssueTransaction> page = issueTransactionRepository.searchTransactions(
                search != null && !search.trim().isEmpty() ? search.trim() : null,
                status,
                memberId,
                pageable
        );
        List<IssueTransactionDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public List<IssueTransactionDto> getMemberActiveIssues(Long memberId) {
        return issueTransactionRepository.findByMemberIdAndStatus(memberId, TransactionStatus.ISSUED).stream()
                .map(this::mapToDto)
                .toList();
    }

    private IssueTransaction findActiveIssueTransaction(String identifier) {
        String clean = identifier.trim();

        // 1. Try transactionNumber
        var byTx = issueTransactionRepository.findByTransactionNumber(clean);
        if (byTx.isPresent()) return byTx.get();

        // 2. Try copy identifier
        try {
            BookCopy copy = bookCopyService.findCopyByIdentifier(clean);
            return issueTransactionRepository.findFirstByBookCopyIdAndStatus(copy.getId(), TransactionStatus.ISSUED)
                    .orElseThrow(() -> new BadRequestException("No active issue found for book copy " + copy.getAccessionNumber()));
        } catch (ResourceNotFoundException e) {
            // Try numeric ID
            try {
                Long id = Long.parseLong(clean);
                return issueTransactionRepository.findById(id)
                        .orElseThrow(() -> new ResourceNotFoundException("Transaction not found for: " + identifier));
            } catch (NumberFormatException nfe) {
                throw new ResourceNotFoundException("Transaction or active book copy not found for: " + identifier);
            }
        }
    }

    public IssueTransactionDto mapToDto(IssueTransaction t) {
        boolean isOverdue = t.isOverdue();
        int overdueDays = 0;
        BigDecimal estimatedFine = BigDecimal.ZERO;

        if (isOverdue && t.getStatus() == TransactionStatus.ISSUED) {
            long days = ChronoUnit.DAYS.between(t.getDueDate().toLocalDate(), LocalDate.now());
            if (days > settingService.getGracePeriodDays()) {
                overdueDays = (int) days;
                BigDecimal rate = t.getMember().getMembershipType() == MemberType.FACULTY
                        ? settingService.getFacultyDailyFineAmount()
                        : settingService.getDailyFineAmount();
                estimatedFine = rate.multiply(BigDecimal.valueOf(overdueDays));
            }
        }

        return IssueTransactionDto.builder()
                .id(t.getId())
                .transactionNumber(t.getTransactionNumber())
                .memberId(t.getMember().getId())
                .memberCode(t.getMember().getMemberCode())
                .memberName(t.getMember().getFullName())
                .memberEmail(t.getMember().getEmail())
                .memberPhone(t.getMember().getPhone())
                .bookCopyId(t.getBookCopy().getId())
                .bookTitle(t.getBookCopy().getBook().getTitle())
                .bookIsbn(t.getBookCopy().getBook().getIsbn())
                .accessionNumber(t.getBookCopy().getAccessionNumber())
                .barcode(t.getBookCopy().getBarcode())
                .shelfLocation(t.getBookCopy().getShelfLocation() != null ? t.getBookCopy().getShelfLocation().getFullLocation() : "Unassigned")
                .issuedByUserId(t.getIssuedBy().getId())
                .issuedByUserName(t.getIssuedBy().getFullName())
                .issueDate(t.getIssueDate())
                .dueDate(t.getDueDate())
                .returnDate(t.getReturnDate())
                .renewalCount(t.getRenewalCount())
                .maxRenewals(t.getMaxRenewals())
                .status(t.getStatus())
                .overdue(isOverdue)
                .overdueDays(overdueDays)
                .estimatedFine(estimatedFine)
                .remarks(t.getRemarks())
                .createdAt(t.getCreatedAt())
                .build();
    }
}
