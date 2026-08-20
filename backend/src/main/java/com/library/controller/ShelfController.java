package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.book.ShelfLocationDto;
import com.library.service.ShelfService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/shelves")
@RequiredArgsConstructor
@Tag(name = "Shelf Locations", description = "Physical shelf and rack location management")
public class ShelfController {

    private final ShelfService shelfService;

    @GetMapping
    @Operation(summary = "Get shelf locations optionally filtered by branch")
    public ResponseEntity<ApiResponse<List<ShelfLocationDto>>> getShelfLocations(@RequestParam(required = false) Long branchId) {
        return ResponseEntity.ok(ApiResponse.success(shelfService.getAllShelfLocations(branchId)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Create a new shelf/rack location")
    public ResponseEntity<ApiResponse<ShelfLocationDto>> createShelfLocation(@Valid @RequestBody ShelfLocationDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Shelf location created", shelfService.createShelfLocation(dto)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Delete shelf location")
    public ResponseEntity<ApiResponse<Void>> deleteShelfLocation(@PathVariable Long id) {
        shelfService.deleteShelfLocation(id);
        return ResponseEntity.ok(ApiResponse.success("Shelf location deleted", null));
    }
}
