package com.library.service;

import com.library.dto.dashboard.ChartSeriesDto;
import com.library.dto.dashboard.DashboardStatsDto;
import com.library.entity.MemberStatus;
import com.library.entity.TransactionStatus;
import com.library.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Month;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final IssueTransactionRepository issueTransactionRepository;
    private final ReturnTransactionRepository returnTransactionRepository;
    private final ReservationRepository reservationRepository;
    private final FineRepository fineRepository;
    private final PaymentRepository paymentRepository;
    private final BranchRepository branchRepository;

    @Transactional(readOnly = true)
    public DashboardStatsDto getDashboardStatistics() {
        Long totalCopies = bookRepository.sumTotalCopies();
        Long availCopies = bookRepository.sumAvailableCopies();
        Long issuedCopies = bookRepository.sumIssuedCopies();
        Long damagedCopies = bookRepository.sumDamagedCopies();
        Long lostCopies = bookRepository.sumLostCopies();

        long totalMembers = memberRepository.count();
        long activeMembers = memberRepository.countByStatus(MemberStatus.ACTIVE);
        long overdueCount = issueTransactionRepository.countOverdue(LocalDateTime.now());
        long pendingRes = reservationRepository.countByStatus("PENDING");
        long totalBranches = branchRepository.count();

        BigDecimal totalFines = fineRepository.sumTotalFines();
        BigDecimal collectedFines = paymentRepository.sumTotalCollectedFines();
        BigDecimal pendingFines = fineRepository.sumPendingFines();

        int currentYear = LocalDate.now().getYear();

        // Monthly circulation (Issues vs Returns)
        List<ChartSeriesDto> monthlyCirculation = getMonthlyCirculationData(currentYear);

        // Category distribution
        List<Map<String, Object>> categoryDistribution = new ArrayList<>();
        List<Object[]> catCounts = bookRepository.countBooksByCategory();
        for (Object[] row : catCounts) {
            Map<String, Object> map = new HashMap<>();
            map.put("name", row[0]);
            map.put("value", row[1]);
            categoryDistribution.add(map);
        }

        // Most borrowed books
        List<Map<String, Object>> mostBorrowed = new ArrayList<>();
        var topBooks = bookRepository.findMostBorrowedBooks(PageRequest.of(0, 5));
        for (var b : topBooks) {
            Map<String, Object> map = new HashMap<>();
            map.put("title", b.getTitle());
            map.put("isbn", b.getIsbn());
            map.put("borrowCount", b.getIssuedCopies() != null ? b.getIssuedCopies() : 0);
            map.put("available", b.getAvailableCopies() != null ? b.getAvailableCopies() : 0);
            mostBorrowed.add(map);
        }

        // Monthly Fine collection trend
        List<ChartSeriesDto> fineTrend = getMonthlyFineTrend(currentYear);

        return DashboardStatsDto.builder()
                .totalBooks(totalCopies != null ? totalCopies : 0)
                .availableBooks(availCopies != null ? availCopies : 0)
                .issuedBooks(issuedCopies != null ? issuedCopies : 0)
                .overdueBooks(overdueCount)
                .totalMembers(totalMembers)
                .activeMembers(activeMembers)
                .totalReservations(pendingRes)
                .pendingReturns(issuedCopies != null ? issuedCopies : 0)
                .totalFines(totalFines != null ? totalFines : BigDecimal.ZERO)
                .collectedFines(collectedFines != null ? collectedFines : BigDecimal.ZERO)
                .pendingFines(pendingFines != null ? pendingFines : BigDecimal.ZERO)
                .lostBooks(lostCopies != null ? lostCopies : 0)
                .damagedBooks(damagedCopies != null ? damagedCopies : 0)
                .totalBranches(totalBranches)
                .monthlyCirculation(monthlyCirculation)
                .categoryDistribution(categoryDistribution)
                .mostBorrowedBooks(mostBorrowed)
                .fineCollectionTrend(fineTrend)
                .build();
    }

    private List<ChartSeriesDto> getMonthlyCirculationData(int year) {
        Map<Integer, Long> issueMap = new HashMap<>();
        Map<Integer, Long> returnMap = new HashMap<>();

        try {
            List<Object[]> issueRows = issueTransactionRepository.countIssuesPerMonth(year);
            for (Object[] row : issueRows) {
                if (row[0] != null && row[1] != null) {
                    issueMap.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
                }
            }
        } catch (Exception ignored) {}

        try {
            List<Object[]> returnRows = returnTransactionRepository.countReturnsPerMonth(year);
            for (Object[] row : returnRows) {
                if (row[0] != null && row[1] != null) {
                    returnMap.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
                }
            }
        } catch (Exception ignored) {}

        List<ChartSeriesDto> series = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            String monthName = Month.of(m).name().substring(0, 3);
            long issues = issueMap.getOrDefault(m, 0L);
            long returns = returnMap.getOrDefault(m, 0L);
            series.add(ChartSeriesDto.builder()
                    .name(monthName)
                    .value(issues)
                    .secondaryValue(returns)
                    .build());
        }
        return series;
    }

    private List<ChartSeriesDto> getMonthlyFineTrend(int year) {
        Map<Integer, BigDecimal> fineMap = new HashMap<>();
        try {
            List<Object[]> rows = paymentRepository.sumFinesCollectedPerMonth(year);
            for (Object[] row : rows) {
                if (row[0] != null && row[1] != null) {
                    fineMap.put(((Number) row[0]).intValue(), (BigDecimal) row[1]);
                }
            }
        } catch (Exception ignored) {}

        List<ChartSeriesDto> series = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            String monthName = Month.of(m).name().substring(0, 3);
            BigDecimal amount = fineMap.getOrDefault(m, BigDecimal.ZERO);
            series.add(ChartSeriesDto.builder()
                    .name(monthName)
                    .value(amount)
                    .build());
        }
        return series;
    }
}
