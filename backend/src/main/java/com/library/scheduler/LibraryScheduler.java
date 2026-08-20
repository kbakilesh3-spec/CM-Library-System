package com.library.scheduler;

import com.library.entity.*;
import com.library.repository.BookCopyRepository;
import com.library.repository.IssueTransactionRepository;
import com.library.repository.RefreshTokenRepository;
import com.library.repository.ReservationRepository;
import com.library.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class LibraryScheduler {

    private final IssueTransactionRepository issueTransactionRepository;
    private final ReservationRepository reservationRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final BookCopyRepository bookCopyRepository;
    private final NotificationService notificationService;

    // Daily at 8:00 AM - Due Date Reminders
    @Scheduled(cron = "0 0 8 * * ?")
    @Transactional
    public void sendDueDateReminders() {
        log.info("Running scheduled due-date reminder job...");
        LocalDateTime start = LocalDate.now().plusDays(2).atStartOfDay();
        LocalDateTime end = LocalDate.now().plusDays(2).atTime(23, 59, 59);

        List<IssueTransaction> dueSoon = issueTransactionRepository.findDueSoonIssues(start, end);
        for (IssueTransaction tx : dueSoon) {
            notificationService.sendNotification(
                    tx.getMember().getUser(),
                    tx.getMember(),
                    "Due Date Reminder: " + tx.getBookCopy().getBook().getTitle(),
                    "The book '" + tx.getBookCopy().getBook().getTitle() + "' is due for return on " + tx.getDueDate().toLocalDate() + ". Please return or renew in time.",
                    NotificationType.DUE_REMINDER
            );
        }
        log.info("Sent {} due-date reminders", dueSoon.size());
    }

    // Daily at 9:00 AM - Overdue Alerts
    @Scheduled(cron = "0 0 9 * * ?")
    @Transactional
    public void processOverdueLoans() {
        log.info("Running scheduled overdue loan check job...");
        List<IssueTransaction> overdue = issueTransactionRepository.findOverdueIssues(LocalDateTime.now());
        for (IssueTransaction tx : overdue) {
            if (tx.getStatus() == TransactionStatus.ISSUED) {
                tx.setStatus(TransactionStatus.OVERDUE);
                issueTransactionRepository.save(tx);

                notificationService.sendNotification(
                        tx.getMember().getUser(),
                        tx.getMember(),
                        "Overdue Warning: " + tx.getBookCopy().getBook().getTitle(),
                        "Your borrowed book '" + tx.getBookCopy().getBook().getTitle() + "' is overdue since " + tx.getDueDate().toLocalDate() + ". Daily fines are accumulating. Please return immediately.",
                        NotificationType.OVERDUE
                );
            }
        }
        log.info("Processed {} overdue loans", overdue.size());
    }

    // Every 6 hours - Expire Unclaimed Holds & Cleanup Tokens
    @Scheduled(cron = "0 0 */6 * * ?")
    @Transactional
    public void processExpiredReservations() {
        log.info("Running scheduled reservation expiry check...");
        List<Reservation> expired = reservationRepository.findByStatusAndExpiryDateBefore("PENDING", LocalDateTime.now());
        for (Reservation res : expired) {
            res.setStatus("EXPIRED");
            if (res.getAllocatedCopy() != null) {
                BookCopy copy = res.getAllocatedCopy();
                copy.setStatus(CopyStatus.AVAILABLE);
                bookCopyRepository.save(copy);
            }
            reservationRepository.save(res);
        }

        // Cleanup expired refresh tokens
        refreshTokenRepository.deleteAllByExpiryDateBefore(LocalDateTime.now());
        log.info("Expired {} reservations and purged outdated tokens", expired.size());
    }
}
