package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.book.BookDto;
import com.library.dto.book.BookRequest;
import com.library.service.BookService;
import com.library.service.ExportImportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/books")
@RequiredArgsConstructor
@Tag(name = "Book Management", description = "Book title catalog, search, and inventory management")
public class BookController {

    private final BookService bookService;
    private final ExportImportService exportImportService;

    @GetMapping
    @Operation(summary = "Search books with multi-parameter filtering, sorting and pagination")
    public ResponseEntity<ApiResponse<PageResponse<BookDto>>> searchBooks(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long branchId,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) Boolean availableOnly,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<BookDto> response = bookService.searchBooks(search, categoryId, branchId, language, availableOnly, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed book information by ID")
    public ResponseEntity<ApiResponse<BookDto>> getBookById(@PathVariable Long id) {
        BookDto book = bookService.getBookById(id);
        return ResponseEntity.ok(ApiResponse.success(book));
    }

    @GetMapping("/isbn/{isbn}")
    @Operation(summary = "Get book by ISBN")
    public ResponseEntity<ApiResponse<BookDto>> getBookByIsbn(@PathVariable String isbn) {
        BookDto book = bookService.getBookByIsbn(isbn);
        return ResponseEntity.ok(ApiResponse.success(book));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Add a new book title and generate initial physical copies")
    public ResponseEntity<ApiResponse<BookDto>> createBook(@Valid @RequestBody BookRequest request) {
        BookDto book = bookService.createBook(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Book created successfully", book));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update book title details")
    public ResponseEntity<ApiResponse<BookDto>> updateBook(@PathVariable Long id, @Valid @RequestBody BookRequest request) {
        BookDto book = bookService.updateBook(id, request);
        return ResponseEntity.ok(ApiResponse.success("Book updated successfully", book));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Soft-delete a book title")
    public ResponseEntity<ApiResponse<Void>> deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.ok(ApiResponse.success("Book deleted successfully", null));
    }

    @GetMapping("/featured/recent")
    @Operation(summary = "Get recently added books")
    public ResponseEntity<ApiResponse<List<BookDto>>> getRecentlyAddedBooks(@RequestParam(defaultValue = "6") int limit) {
        return ResponseEntity.ok(ApiResponse.success(bookService.getRecentlyAddedBooks(limit)));
    }

    @GetMapping("/featured/popular")
    @Operation(summary = "Get most borrowed / popular books")
    public ResponseEntity<ApiResponse<List<BookDto>>> getPopularBooks(@RequestParam(defaultValue = "6") int limit) {
        return ResponseEntity.ok(ApiResponse.success(bookService.getMostBorrowedBooks(limit)));
    }

    @GetMapping("/{id}/similar")
    @Operation(summary = "Get similar book recommendations")
    public ResponseEntity<ApiResponse<List<BookDto>>> getSimilarBooks(@PathVariable Long id, @RequestParam(defaultValue = "4") int limit) {
        return ResponseEntity.ok(ApiResponse.success(bookService.getSimilarBooks(id, limit)));
    }

    @GetMapping("/export/excel")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Export entire book catalog to Excel")
    public ResponseEntity<byte[]> exportBooksExcel() {
        byte[] bytes = exportImportService.exportBooksToExcel();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=books_catalog.xlsx")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(bytes);
    }

    @PostMapping(value = "/import/csv", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Bulk import books from CSV")
    public ResponseEntity<ApiResponse<Integer>> importBooksCsv(@RequestParam("file") MultipartFile file) {
        int imported = exportImportService.importBooksFromCsv(file);
        return ResponseEntity.ok(ApiResponse.success("Imported " + imported + " books successfully", imported));
    }
}
