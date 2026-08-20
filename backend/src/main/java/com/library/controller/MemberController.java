package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.member.MemberDto;
import com.library.dto.member.MemberRequest;
import com.library.dto.member.MembershipCardDto;
import com.library.entity.MemberStatus;
import com.library.entity.MemberType;
import com.library.service.MemberService;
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
@RequestMapping("/api/v1/members")
@RequiredArgsConstructor
@Tag(name = "Member Management", description = "Member registration, profile management, and ID cards")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN', 'ASSISTANT_LIBRARIAN')")
public class MemberController {

    private final MemberService memberService;

    @GetMapping
    @Operation(summary = "Search members with filtering and pagination")
    public ResponseEntity<ApiResponse<PageResponse<MemberDto>>> searchMembers(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) MemberType type,
            @RequestParam(required = false) MemberStatus status,
            @PageableDefault(size = 10, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<MemberDto> response = memberService.searchMembers(search, type, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get member details by ID")
    public ResponseEntity<ApiResponse<MemberDto>> getMemberById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(memberService.getMemberById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Register a new library member")
    public ResponseEntity<ApiResponse<MemberDto>> createMember(@Valid @RequestBody MemberRequest request) {
        MemberDto member = memberService.createMember(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Member registered successfully", member));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Update member profile details")
    public ResponseEntity<ApiResponse<MemberDto>> updateMember(@PathVariable Long id, @Valid @RequestBody MemberRequest request) {
        MemberDto member = memberService.updateMember(id, request);
        return ResponseEntity.ok(ApiResponse.success("Member updated successfully", member));
    }

    @PostMapping("/{id}/renew-membership")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'LIBRARIAN')")
    @Operation(summary = "Extend/renew member membership validity")
    public ResponseEntity<ApiResponse<MemberDto>> renewMembership(
            @PathVariable Long id,
            @RequestParam(defaultValue = "12") int extendMonths
    ) {
        MemberDto member = memberService.renewMembership(id, extendMonths);
        return ResponseEntity.ok(ApiResponse.success("Membership renewed successfully", member));
    }

    @GetMapping("/{id}/card")
    @Operation(summary = "Generate printable membership ID card with photo, barcode & QR")
    public ResponseEntity<ApiResponse<MembershipCardDto>> getMembershipCard(@PathVariable Long id) {
        MembershipCardDto card = memberService.getMembershipCard(id);
        return ResponseEntity.ok(ApiResponse.success(card));
    }
}
