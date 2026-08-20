package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.book.BarcodePrintDto;
import com.library.dto.book.BookCopyDto;
import com.library.dto.book.BookCopyRequest;
import com.library.entity.CopyCondition;
import com.library.entity.CopyStatus;
import com.library.service.BookCopyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/book-copies")
@RequiredArgsConstructor
@Tag(name = "Book Copies", description = "Physical book copy lifecycle, accession numbers, and barcode printing")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN', 'ASSISTANT_LIBRARIAN')")
public class BookCopyController {

    private final BookCopyService bookCopyService;

    @GetMapping("/book/{bookId}")
    @Operation(summary = "Get all physical copies for a specific book")
    public ResponseEntity<ApiResponse<List<BookCopyDto>>> getCopiesByBookId(@PathVariable Long bookId) {
        return ResponseEntity.ok(ApiResponse.success(bookCopyService.getCopiesByBookId(bookId)));
    }

    @GetMapping
    @Operation(summary = "Search physical copies with pagination and status filter")
    public ResponseEntity<ApiResponse<PageResponse<BookCopyDto>>> searchCopies(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) CopyStatus status,
            @RequestParam(required = false) Long branchId,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<BookCopyDto> response = bookCopyService.searchCopies(search, status, branchId, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get physical copy by ID")
    public ResponseEntity<ApiResponse<BookCopyDto>> getCopyById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(bookCopyService.getCopyById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Add one or multiple physical copies to a book")
    public ResponseEntity<ApiResponse<List<BookCopyDto>>> addCopies(@Valid @RequestBody BookCopyRequest request) {
        List<BookCopyDto> copies = bookCopyService.addCopies(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Copies added successfully", copies));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update physical copy status, condition, or shelf location")
    public ResponseEntity<ApiResponse<BookCopyDto>> updateCopyStatus(
            @PathVariable Long id,
            @RequestParam(required = false) CopyStatus status,
            @RequestParam(required = false) CopyCondition condition,
            @RequestParam(required = false) Long shelfLocationId
    ) {
        BookCopyDto copy = bookCopyService.updateCopyStatus(id, status, condition, shelfLocationId);
        return ResponseEntity.ok(ApiResponse.success("Copy updated successfully", copy));
    }

    @GetMapping("/{id}/barcode-label")
    @Operation(summary = "Get base64 barcode & QR code for thermal label printing")
    public ResponseEntity<ApiResponse<BarcodePrintDto>> getBarcodePrintLabel(@PathVariable Long id) {
        BarcodePrintDto label = bookCopyService.getBarcodePrintLabel(id);
        return ResponseEntity.ok(ApiResponse.success(label));
    }
}
