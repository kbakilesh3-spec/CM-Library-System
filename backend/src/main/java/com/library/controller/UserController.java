package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.auth.RegisterRequest;
import com.library.dto.auth.UserProfileDto;
import com.library.entity.UserStatus;
import com.library.service.UserService;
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

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Tag(name = "User Management", description = "User administration for Super Admin")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class UserController {

    private final UserService userService;

    @GetMapping
    @Operation(summary = "Get list of users with search and pagination")
    public ResponseEntity<ApiResponse<PageResponse<UserProfileDto>>> getUsers(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<UserProfileDto> response = userService.getUsers(search, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    @Operation(summary = "Create a new administrative or librarian user")
    public ResponseEntity<ApiResponse<UserProfileDto>> createUser(@Valid @RequestBody RegisterRequest request) {
        UserProfileDto response = userService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("User created successfully", response));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update user status (ACTIVE, SUSPENDED, LOCKED)")
    public ResponseEntity<ApiResponse<UserProfileDto>> updateUserStatus(
            @PathVariable Long id,
            @RequestParam UserStatus status
    ) {
        UserProfileDto response = userService.updateUserStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("User status updated successfully", response));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Soft-delete a user account")
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
    }
}
