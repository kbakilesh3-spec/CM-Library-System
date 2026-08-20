package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.reservation.ReservationDto;
import com.library.dto.reservation.ReservationRequest;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookRepository;
import com.library.repository.MemberRepository;
import com.library.repository.ReservationRepository;
import com.library.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final BookRepository bookRepository;
    private final MemberRepository memberRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    @Transactional
    public ReservationDto placeReservation(ReservationRequest request) {
        Book book = bookRepository.findById(request.getBookId())
                .filter(b -> b.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + request.getBookId()));

        final Long targetMemberId;
        if (request.getMemberId() == null) {
            // Find member associated with current logged-in user
            Long userId = SecurityUtils.getCurrentUserId();
            Member currentMember = memberRepository.findByUserId(userId)
                    .orElseThrow(() -> new BadRequestException("No member profile associated with current user"));
            targetMemberId = currentMember.getId();
        } else {
            targetMemberId = request.getMemberId();
        }

        Member member = memberRepository.findById(targetMemberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + targetMemberId));

        if (member.getStatus() != MemberStatus.ACTIVE || member.isExpired()) {
            throw new BadRequestException("Cannot reserve book: Member account is not active.");
        }

        if (reservationRepository.existsByBookIdAndMemberIdAndStatus(book.getId(), member.getId(), "PENDING")) {
            throw new BadRequestException("You already have an active pending reservation for this book.");
        }

        Integer currentMaxQueue = reservationRepository.findMaxQueueNoForBook(book.getId());
        int nextQueueNo = currentMaxQueue != null ? currentMaxQueue + 1 : 1;

        Reservation reservation = Reservation.builder()
                .book(book)
                .member(member)
                .reservationDate(LocalDateTime.now())
                .expiryDate(LocalDateTime.now().plusDays(30)) // Active queue wait window 30 days
                .priorityQueueNo(nextQueueNo)
                .status("PENDING")
                .build();

        Reservation saved = reservationRepository.save(reservation);

        // Update book reserved copies counter
        book.setReservedCopies(book.getReservedCopies() + 1);
        bookRepository.save(book);

        notificationService.sendNotification(
                member.getUser(),
                member,
                "Reservation Placed: " + book.getTitle(),
                "Your reservation for '" + book.getTitle() + "' has been placed at Queue Position #" + nextQueueNo + ".",
                NotificationType.SYSTEM
        );

        auditLogService.logAction("PLACE_RESERVATION", "Reservation", saved.getId().toString(), "Placed reservation for " + member.getMemberCode() + " on " + book.getTitle(), null, "Queue #" + nextQueueNo);

        return mapToDto(saved);
    }

    @Transactional
    public void cancelReservation(Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found with ID: " + reservationId));

        reservation.setStatus("CANCELLED");
        reservationRepository.save(reservation);

        Book book = reservation.getBook();
        book.setReservedCopies(Math.max(0, book.getReservedCopies() - 1));
        bookRepository.save(book);

        auditLogService.logAction("CANCEL_RESERVATION", "Reservation", reservationId.toString(), "Cancelled reservation for " + reservation.getMember().getMemberCode(), null, null);
    }

    @Transactional(readOnly = true)
    public PageResponse<ReservationDto> searchReservations(String search, String status, Pageable pageable) {
        Page<Reservation> page = reservationRepository.searchReservations(
                search != null && !search.trim().isEmpty() ? search.trim() : null,
                status != null && !status.trim().isEmpty() ? status.trim() : null,
                pageable
        );
        List<ReservationDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public List<ReservationDto> getMemberReservations(Long memberId) {
        return reservationRepository.findByMemberIdAndStatus(memberId, "PENDING").stream()
                .map(this::mapToDto)
                .toList();
    }

    public ReservationDto mapToDto(Reservation r) {
        return ReservationDto.builder()
                .id(r.getId())
                .bookId(r.getBook().getId())
                .bookTitle(r.getBook().getTitle())
                .bookIsbn(r.getBook().getIsbn())
                .bookCover(r.getBook().getCoverImage())
                .memberId(r.getMember().getId())
                .memberCode(r.getMember().getMemberCode())
                .memberName(r.getMember().getFullName())
                .reservationDate(r.getReservationDate())
                .expiryDate(r.getExpiryDate())
                .priorityQueueNo(r.getPriorityQueueNo())
                .status(r.getStatus())
                .allocatedCopyId(r.getAllocatedCopy() != null ? r.getAllocatedCopy().getId() : null)
                .allocatedCopyAccession(r.getAllocatedCopy() != null ? r.getAllocatedCopy().getAccessionNumber() : null)
                .notifiedAt(r.getNotifiedAt())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
