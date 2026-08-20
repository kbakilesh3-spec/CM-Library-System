package com.library.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDto {
    private long totalBooks;
    private long availableBooks;
    private long issuedBooks;
    private long overdueBooks;
    private long totalMembers;
    private long activeMembers;
    private long totalReservations;
    private long pendingReturns;
    private BigDecimal totalFines;
    private BigDecimal collectedFines;
    private BigDecimal pendingFines;
    private long lostBooks;
    private long damagedBooks;
    private long totalBranches;

    // Circulation Trends
    private List<ChartSeriesDto> monthlyCirculation;
    private List<ChartSeriesDto> monthlyRegistrations;
    private List<ChartSeriesDto> fineCollectionTrend;
    private List<Map<String, Object>> categoryDistribution;
    private List<Map<String, Object>> mostBorrowedBooks;
    private List<Map<String, Object>> mostActiveMembers;
}
