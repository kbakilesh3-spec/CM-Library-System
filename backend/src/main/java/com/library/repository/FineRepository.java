package com.library.repository;

import com.library.entity.Fine;
import com.library.entity.FineStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface FineRepository extends JpaRepository<Fine, Long> {

    List<Fine> findByMemberIdAndStatusNot(Long memberId, FineStatus status);

    List<Fine> findByMemberIdAndStatus(Long memberId, FineStatus status);

    Page<Fine> findByMemberId(Long memberId, Pageable pageable);

    @Query("SELECT f FROM Fine f " +
           "JOIN f.member m " +
           "WHERE (:search IS NULL OR " +
           "LOWER(m.memberCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.lastName) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:status IS NULL OR f.status = :status)")
    Page<Fine> searchFines(@Param("search") String search, @Param("status") FineStatus status, Pageable pageable);

    @Query("SELECT COALESCE(SUM(f.balance), 0) FROM Fine f WHERE f.member.id = :memberId AND f.status IN ('PENDING', 'PARTIALLY_PAID')")
    BigDecimal sumPendingFineByMemberId(@Param("memberId") Long memberId);

    @Query("SELECT COALESCE(SUM(f.amount), 0) FROM Fine f")
    BigDecimal sumTotalFines();

    @Query("SELECT COALESCE(SUM(f.balance), 0) FROM Fine f WHERE f.status IN ('PENDING', 'PARTIALLY_PAID')")
    BigDecimal sumPendingFines();

    long countByStatus(FineStatus status);
}
