package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.book.BookDto;
import com.library.dto.circulation.IssueTransactionDto;
import com.library.dto.circulation.RenewalDto;
import com.library.dto.circulation.RenewalRequest;
import com.library.dto.fine.FineDto;
import com.library.dto.member.MemberDto;
import com.library.dto.member.MembershipCardDto;
import com.library.dto.reservation.ReservationDto;
import com.library.dto.reservation.ReservationRequest;
import com.library.entity.Member;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.MemberRepository;
import com.library.security.SecurityUtils;
import com.library.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/member-portal")
@RequiredArgsConstructor
@Tag(name = "Member Self-Service Portal", description = "Endpoints for logged-in students and faculty members")
@PreAuthorize("hasRole('MEMBER')")
public class MemberPortalController {

    private final MemberRepository memberRepository;
    private final MemberService memberService;
    private final CirculationService circulationService;
    private final ReservationService reservationService;
    private final FineService fineService;
    private final RecommendationService recommendationService;

    private Member getCurrentMember() {
        Long userId = SecurityUtils.getCurrentUserId();
        return memberRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("No member profile associated with this account."));
    }

    @GetMapping("/summary")
    @Operation(summary = "Get member dashboard statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMemberSummary() {
        Member member = getCurrentMember();
        List<IssueTransactionDto> activeLoans = circulationService.getMemberActiveIssues(member.getId());
        long overdueCount = activeLoans.stream().filter(IssueTransactionDto::isOverdue).count();
        BigDecimal pendingFine = fineService.getPendingFineTotal(member.getId());
        List<ReservationDto> reservations = reservationService.getMemberReservations(member.getId());

        Map<String, Object> summary = new HashMap<>();
        summary.put("memberId", member.getId());
        summary.put("memberCode", member.getMemberCode());
        summary.put("memberName", member.getFullName());
        summary.put("membershipType", member.getMembershipType().name());
        summary.put("expiryDate", member.getExpiryDate());
        summary.put("isExpired", member.isExpired());
        summary.put("activeLoansCount", activeLoans.size());
        summary.put("maxBooksAllowed", member.getMaxBooksAllowed());
        summary.put("overdueLoansCount", overdueCount);
        summary.put("pendingFines", pendingFine);
        summary.put("activeReservationsCount", reservations.size());

        return ResponseEntity.ok(ApiResponse.success(summary));
    }

    @GetMapping("/my-loans")
    @Operation(summary = "Get currently borrowed books")
    public ResponseEntity<ApiResponse<List<IssueTransactionDto>>> getMyLoans() {
        Member member = getCurrentMember();
        return ResponseEntity.ok(ApiResponse.success(circulationService.getMemberActiveIssues(member.getId())));
    }

    @PostMapping("/renew-loan")
    @Operation(summary = "Self-service renewal of an eligible borrowed book")
    public ResponseEntity<ApiResponse<RenewalDto>> renewMyLoan(@RequestBody RenewalRequest request) {
        RenewalDto result = circulationService.renewBook(request);
        return ResponseEntity.ok(ApiResponse.success("Loan renewed successfully", result));
    }

    @GetMapping("/my-reservations")
    @Operation(summary = "Get active reservations and waitlist position")
    public ResponseEntity<ApiResponse<List<ReservationDto>>> getMyReservations() {
        Member member = getCurrentMember();
        return ResponseEntity.ok(ApiResponse.success(reservationService.getMemberReservations(member.getId())));
    }

    @PostMapping("/reserve")
    @Operation(summary = "Place a new book reservation")
    public ResponseEntity<ApiResponse<ReservationDto>> placeReservation(@RequestParam Long bookId) {
        Member member = getCurrentMember();
        ReservationRequest request = ReservationRequest.builder()
                .bookId(bookId)
                .memberId(member.getId())
                .build();
        return ResponseEntity.ok(ApiResponse.success("Book reserved successfully", reservationService.placeReservation(request)));
    }

    @DeleteMapping("/cancel-reservation/{id}")
    @Operation(summary = "Cancel a reservation")
    public ResponseEntity<ApiResponse<Void>> cancelReservation(@PathVariable Long id) {
        reservationService.cancelReservation(id);
        return ResponseEntity.ok(ApiResponse.success("Reservation cancelled", null));
    }

    @GetMapping("/my-fines")
    @Operation(summary = "Get list of member fines")
    public ResponseEntity<ApiResponse<List<FineDto>>> getMyFines() {
        Member member = getCurrentMember();
        return ResponseEntity.ok(ApiResponse.success(fineService.getMemberFines(member.getId())));
    }

    @GetMapping("/my-card")
    @Operation(summary = "Get digital membership card with barcode and QR")
    public ResponseEntity<ApiResponse<MembershipCardDto>> getMyCard() {
        Member member = getCurrentMember();
        return ResponseEntity.ok(ApiResponse.success(memberService.getMembershipCard(member.getId())));
    }

    @GetMapping("/recommendations")
    @Operation(summary = "Get personalized book recommendations")
    public ResponseEntity<ApiResponse<List<BookDto>>> getMyRecommendations(@RequestParam(defaultValue = "6") int limit) {
        Member member = getCurrentMember();
        return ResponseEntity.ok(ApiResponse.success(recommendationService.getRecommendationsForMember(member.getId(), limit)));
    }
}
