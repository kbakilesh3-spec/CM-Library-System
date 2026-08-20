package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.circulation.IssueTransactionDto;
import com.library.dto.fine.FineDto;
import com.library.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
@Tag(name = "Reports & Analytics", description = "Circulation, overdue, and financial reports with PDF/CSV exports")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/daily-issues")
    @Operation(summary = "Get daily issue transactions report")
    public ResponseEntity<ApiResponse<List<IssueTransactionDto>>> getDailyIssues(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        LocalDate queryDate = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(ApiResponse.success(reportService.getDailyIssueReport(queryDate)));
    }

    @GetMapping("/overdue")
    @Operation(summary = "Get overdue circulation report")
    public ResponseEntity<ApiResponse<List<IssueTransactionDto>>> getOverdueReport() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getOverdueBooksReport()));
    }

    @GetMapping("/overdue/csv")
    @Operation(summary = "Export overdue books report to CSV")
    public ResponseEntity<byte[]> exportOverdueCsv() {
        byte[] bytes = reportService.generateOverdueReportCsv();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=overdue_report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(bytes);
    }

    @GetMapping("/overdue/pdf")
    @Operation(summary = "Export overdue books report to professional PDF")
    public ResponseEntity<byte[]> exportOverduePdf() {
        byte[] bytes = reportService.generateOverdueReportPdf();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=overdue_report.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(bytes);
    }

    @GetMapping("/fines")
    @Operation(summary = "Get outstanding fines report")
    public ResponseEntity<ApiResponse<List<FineDto>>> getOutstandingFines() {
        return ResponseEntity.ok(ApiResponse.success(reportService.getOutstandingFinesReport()));
    }
}
