package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.book.PublisherDto;
import com.library.service.PublisherService;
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
@RequestMapping("/api/v1/publishers")
@RequiredArgsConstructor
@Tag(name = "Publishers", description = "Publisher entity management")
public class PublisherController {

    private final PublisherService publisherService;

    @GetMapping
    @Operation(summary = "Search publishers with pagination")
    public ResponseEntity<ApiResponse<PageResponse<PublisherDto>>> getPublishers(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "name", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(publisherService.getPublishers(search, pageable)));
    }

    @GetMapping("/all")
    @Operation(summary = "Get list of all publishers")
    public ResponseEntity<ApiResponse<List<PublisherDto>>> getAllPublishers() {
        return ResponseEntity.ok(ApiResponse.success(publisherService.getAllPublishersList()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get publisher by ID")
    public ResponseEntity<ApiResponse<PublisherDto>> getPublisherById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(publisherService.getPublisherById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Create publisher")
    public ResponseEntity<ApiResponse<PublisherDto>> createPublisher(@Valid @RequestBody PublisherDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Publisher created", publisherService.createPublisher(dto)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update publisher")
    public ResponseEntity<ApiResponse<PublisherDto>> updatePublisher(@PathVariable Long id, @Valid @RequestBody PublisherDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Publisher updated", publisherService.updatePublisher(id, dto)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Delete publisher")
    public ResponseEntity<ApiResponse<Void>> deletePublisher(@PathVariable Long id) {
        publisherService.deletePublisher(id);
        return ResponseEntity.ok(ApiResponse.success("Publisher deleted", null));
    }
}
