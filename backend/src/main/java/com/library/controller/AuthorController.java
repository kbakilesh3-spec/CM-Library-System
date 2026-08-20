package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.book.AuthorDto;
import com.library.service.AuthorService;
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
@RequestMapping("/api/v1/authors")
@RequiredArgsConstructor
@Tag(name = "Authors", description = "Author entity management")
public class AuthorController {

    private final AuthorService authorService;

    @GetMapping
    @Operation(summary = "Search authors with pagination")
    public ResponseEntity<ApiResponse<PageResponse<AuthorDto>>> getAuthors(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "name", direction = Sort.Direction.ASC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.success(authorService.getAuthors(search, pageable)));
    }

    @GetMapping("/all")
    @Operation(summary = "Get list of all authors")
    public ResponseEntity<ApiResponse<List<AuthorDto>>> getAllAuthors() {
        return ResponseEntity.ok(ApiResponse.success(authorService.getAllAuthorsList()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get author by ID")
    public ResponseEntity<ApiResponse<AuthorDto>> getAuthorById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(authorService.getAuthorById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Create author")
    public ResponseEntity<ApiResponse<AuthorDto>> createAuthor(@Valid @RequestBody AuthorDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Author created", authorService.createAuthor(dto)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update author")
    public ResponseEntity<ApiResponse<AuthorDto>> updateAuthor(@PathVariable Long id, @Valid @RequestBody AuthorDto dto) {
        return ResponseEntity.ok(ApiResponse.success("Author updated", authorService.updateAuthor(id, dto)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Delete author")
    public ResponseEntity<ApiResponse<Void>> deleteAuthor(@PathVariable Long id) {
        authorService.deleteAuthor(id);
        return ResponseEntity.ok(ApiResponse.success("Author deleted", null));
    }
}
