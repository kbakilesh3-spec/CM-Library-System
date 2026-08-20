package com.library.repository;

import com.library.entity.Payment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByReceiptNumber(String receiptNumber);

    List<Payment> findByFineId(Long fineId);

    List<Payment> findByMemberId(Long memberId);

    Page<Payment> findByMemberId(Long memberId, Pageable pageable);

    @Query("SELECT p FROM Payment p " +
           "JOIN p.member m " +
           "WHERE (:search IS NULL OR " +
           "LOWER(p.receiptNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.memberCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.lastName) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Payment> searchPayments(@Param("search") String search, Pageable pageable);

    @Query("SELECT COALESCE(SUM(p.amountPaid), 0) FROM Payment p")
    BigDecimal sumTotalCollectedFines();

    @Query("SELECT COALESCE(SUM(p.amountPaid), 0) FROM Payment p WHERE p.paymentDate >= :since")
    BigDecimal sumCollectedSince(@Param("since") LocalDateTime since);

    @Query("SELECT FUNCTION('MONTH', p.paymentDate) as m, COALESCE(SUM(p.amountPaid), 0) " +
           "FROM Payment p " +
           "WHERE FUNCTION('YEAR', p.paymentDate) = :year " +
           "GROUP BY FUNCTION('MONTH', p.paymentDate) ORDER BY m")
    List<Object[]> sumFinesCollectedPerMonth(@Param("year") int year);
}
