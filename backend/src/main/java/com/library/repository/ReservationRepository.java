package com.library.repository;

import com.library.entity.Reservation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByBookIdAndStatusOrderByPriorityQueueNoAsc(Long bookId, String status);

    Optional<Reservation> findFirstByBookIdAndStatusOrderByPriorityQueueNoAsc(Long bookId, String status);

    List<Reservation> findByMemberIdAndStatus(Long memberId, String status);

    Page<Reservation> findByMemberId(Long memberId, Pageable pageable);

    boolean existsByBookIdAndMemberIdAndStatus(Long bookId, Long memberId, String status);

    @Query("SELECT MAX(r.priorityQueueNo) FROM Reservation r WHERE r.book.id = :bookId AND r.status = 'PENDING'")
    Integer findMaxQueueNoForBook(@Param("bookId") Long bookId);

    @Query("SELECT r FROM Reservation r " +
           "JOIN r.book b " +
           "JOIN r.member m " +
           "WHERE (:search IS NULL OR " +
           "LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.memberCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.lastName) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:status IS NULL OR r.status = :status)")
    Page<Reservation> searchReservations(@Param("search") String search, @Param("status") String status, Pageable pageable);

    List<Reservation> findByStatusAndExpiryDateBefore(String status, LocalDateTime now);

    long countByStatus(String status);
}
