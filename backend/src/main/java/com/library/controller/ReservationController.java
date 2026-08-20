package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.PageResponse;
import com.library.dto.reservation.ReservationDto;
import com.library.dto.reservation.ReservationRequest;
import com.library.service.ReservationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reservations")
@RequiredArgsConstructor
@Tag(name = "Book Reservations", description = "Book reservation and waitlist queue management")
public class ReservationController {

    private final ReservationService reservationService;

    @GetMapping
    @Operation(summary = "Search reservations queue with pagination")
    public ResponseEntity<ApiResponse<PageResponse<ReservationDto>>> searchReservations(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @PageableDefault(size = 10, sort = "reservationDate", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        PageResponse<ReservationDto> response = reservationService.searchReservations(search, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @PostMapping
    @Operation(summary = "Place a new book reservation / waitlist entry")
    public ResponseEntity<ApiResponse<ReservationDto>> placeReservation(@Valid @RequestBody ReservationRequest request) {
        ReservationDto reservation = reservationService.placeReservation(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Reservation placed successfully", reservation));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Cancel an active reservation")
    public ResponseEntity<ApiResponse<Void>> cancelReservation(@PathVariable Long id) {
        reservationService.cancelReservation(id);
        return ResponseEntity.ok(ApiResponse.success("Reservation cancelled successfully", null));
    }
}
