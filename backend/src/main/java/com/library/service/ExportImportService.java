package com.library.service;

import com.library.dto.book.BookDto;
import com.library.dto.book.BookRequest;
import com.library.dto.member.MemberDto;
import com.library.dto.member.MemberRequest;
import com.library.entity.MemberStatus;
import com.library.entity.MemberType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportImportService {

    private final BookService bookService;
    private final MemberService memberService;

    // Excel Export for Books Catalog
    public byte[] exportBooksToExcel() {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Books Catalog");

            // Header Style
            CellStyle headerStyle = workbook.createCellStyle();
            org.apache.poi.ss.usermodel.Font font = workbook.createFont();
            font.setBold(true);
            headerStyle.setFont(font);

            Row headerRow = sheet.createRow(0);
            String[] columns = {"ID", "ISBN", "Title", "Category", "Publisher", "Year", "Language", "Price", "Total Copies", "Available", "Issued"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            var books = bookService.searchBooks(null, null, null, null, null, PageRequest.of(0, 1000)).getContent();
            int rowIdx = 1;
            for (BookDto b : books) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(b.getId());
                row.createCell(1).setCellValue(b.getIsbn());
                row.createCell(2).setCellValue(b.getTitle());
                row.createCell(3).setCellValue(b.getCategoryName() != null ? b.getCategoryName() : "");
                row.createCell(4).setCellValue(b.getPublisherName() != null ? b.getPublisherName() : "");
                row.createCell(5).setCellValue(b.getPublicationYear() != null ? b.getPublicationYear() : 0);
                row.createCell(6).setCellValue(b.getLanguage());
                row.createCell(7).setCellValue(b.getPrice() != null ? b.getPrice().doubleValue() : 0.0);
                row.createCell(8).setCellValue(b.getTotalCopies());
                row.createCell(9).setCellValue(b.getAvailableCopies());
                row.createCell(10).setCellValue(b.getIssuedCopies());
            }

            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return out.toByteArray();
        } catch (Exception e) {
            log.error("Failed to export books to Excel: {}", e.getMessage());
            return new byte[0];
        }
    }

    // CSV Import for Books
    public int importBooksFromCsv(MultipartFile file) {
        int count = 0;
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String line;
            boolean firstLine = true;
            while ((line = br.readLine()) != null) {
                if (firstLine) {
                    firstLine = false;
                    continue;
                }
                String[] tokens = line.split(",(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)");
                if (tokens.length >= 3) {
                    String isbn = tokens[0].replace("\"", "").trim();
                    String title = tokens[1].replace("\"", "").trim();
                    String subject = tokens.length > 2 ? tokens[2].replace("\"", "").trim() : "";

                    BookRequest request = BookRequest.builder()
                            .isbn(isbn)
                            .title(title)
                            .subject(subject)
                            .initialCopies(1)
                            .price(BigDecimal.valueOf(250.0))
                            .build();

                    try {
                        bookService.createBook(request);
                        count++;
                    } catch (Exception ex) {
                        log.warn("Skipping duplicate or invalid book import: {}", isbn);
                    }
                }
            }
        } catch (Exception e) {
            log.error("Error importing books from CSV: {}", e.getMessage());
        }
        return count;
    }
}
