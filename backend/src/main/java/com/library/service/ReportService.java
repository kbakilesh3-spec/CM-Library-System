package com.library.service;

import com.library.dto.circulation.IssueTransactionDto;
import com.library.dto.fine.FineDto;
import com.library.dto.member.MemberDto;
import com.library.entity.FineStatus;
import com.library.entity.TransactionStatus;
import com.library.repository.FineRepository;
import com.library.repository.IssueTransactionRepository;
import com.library.repository.MemberRepository;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReportService {

    private final IssueTransactionRepository issueTransactionRepository;
    private final FineRepository fineRepository;
    private final MemberRepository memberRepository;
    private final CirculationService circulationService;
    private final FineService fineService;
    private final MemberService memberService;
    private final SettingService settingService;

    @Transactional(readOnly = true)
    public List<IssueTransactionDto> getDailyIssueReport(LocalDate date) {
        LocalDateTime start = date.atStartOfDay();
        LocalDateTime end = date.atTime(23, 59, 59);
        return issueTransactionRepository.searchTransactions(null, TransactionStatus.ISSUED, null, PageRequest.of(0, 500)).getContent()
                .stream()
                .filter(t -> t.getIssueDate().isAfter(start) && t.getIssueDate().isBefore(end))
                .map(circulationService::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<IssueTransactionDto> getOverdueBooksReport() {
        return issueTransactionRepository.findOverdueIssues(LocalDateTime.now()).stream()
                .map(circulationService::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FineDto> getOutstandingFinesReport() {
        return fineRepository.searchFines(null, FineStatus.PENDING, PageRequest.of(0, 500)).getContent().stream()
                .map(fineService::mapToDto)
                .toList();
    }

    // CSV Export for Overdue Report
    public byte[] generateOverdueReportCsv() {
        List<IssueTransactionDto> overdues = getOverdueBooksReport();
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);

        pw.println("Transaction No,Member Code,Member Name,Book Title,Accession No,Issue Date,Due Date,Overdue Days,Est. Fine");
        for (var item : overdues) {
            pw.printf("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",%d,%.2f%n",
                    item.getTransactionNumber(),
                    item.getMemberCode(),
                    item.getMemberName(),
                    item.getBookTitle().replace("\"", "\"\""),
                    item.getAccessionNumber(),
                    item.getIssueDate().toLocalDate(),
                    item.getDueDate().toLocalDate(),
                    item.getOverdueDays() != null ? item.getOverdueDays() : 0,
                    item.getEstimatedFine() != null ? item.getEstimatedFine() : 0.0
            );
        }
        pw.flush();
        return sw.toString().getBytes();
    }

    // PDF Report Generator with OpenPDF
    public byte[] generateOverdueReportPdf() {
        try {
            List<IssueTransactionDto> overdues = getOverdueBooksReport();
            Document document = new Document(PageSize.A4.rotate());
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            PdfWriter.getInstance(document, out);

            document.open();

            // Header
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Paragraph title = new Paragraph(settingService.getLibraryName(), titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);

            Font subFont = FontFactory.getFont(FontFactory.HELVETICA, 12);
            Paragraph subtitle = new Paragraph("Overdue Circulation Report - Generated on " + LocalDate.now().format(DateTimeFormatter.ISO_DATE), subFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            subtitle.setSpacingAfter(20);
            document.add(subtitle);

            // Table
            PdfPTable table = new PdfPTable(7);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{3f, 2f, 3f, 4f, 2f, 2f, 1.5f});

            String[] headers = {"Tx Number", "Member ID", "Member Name", "Book Title", "Due Date", "Days Late", "Fine (₹)"};
            for (String h : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                cell.setPadding(6);
                table.addCell(cell);
            }

            for (var item : overdues) {
                table.addCell(new Phrase(item.getTransactionNumber(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
                table.addCell(new Phrase(item.getMemberCode(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
                table.addCell(new Phrase(item.getMemberName(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
                table.addCell(new Phrase(item.getBookTitle(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
                table.addCell(new Phrase(item.getDueDate().toLocalDate().toString(), FontFactory.getFont(FontFactory.HELVETICA, 9)));
                table.addCell(new Phrase(String.valueOf(item.getOverdueDays() != null ? item.getOverdueDays() : 0), FontFactory.getFont(FontFactory.HELVETICA, 9)));
                table.addCell(new Phrase("₹" + (item.getEstimatedFine() != null ? item.getEstimatedFine() : "0.00"), FontFactory.getFont(FontFactory.HELVETICA, 9)));
            }

            document.add(table);
            document.close();
            return out.toByteArray();
        } catch (Exception e) {
            log.error("Failed to generate PDF report: {}", e.getMessage());
            return new byte[0];
        }
    }
}
