package com.library.repository;

import com.library.entity.ReturnTransaction;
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
public interface ReturnTransactionRepository extends JpaRepository<ReturnTransaction, Long> {

    Optional<ReturnTransaction> findByIssueTransactionId(Long issueTransactionId);

    @Query("SELECT rt FROM ReturnTransaction rt " +
           "JOIN rt.issueTransaction it " +
           "JOIN it.member m " +
           "JOIN it.bookCopy bc " +
           "JOIN bc.book b " +
           "WHERE (:search IS NULL OR " +
           "LOWER(it.transactionNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.memberCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<ReturnTransaction> searchReturns(@Param("search") String search, Pageable pageable);

    @Query("SELECT COUNT(rt) FROM ReturnTransaction rt WHERE rt.returnDate >= :since")
    long countReturnsSince(@Param("since") LocalDateTime since);

    @Query("SELECT FUNCTION('MONTH', rt.returnDate) as m, COUNT(rt) " +
           "FROM ReturnTransaction rt " +
           "WHERE FUNCTION('YEAR', rt.returnDate) = :year " +
           "GROUP BY FUNCTION('MONTH', rt.returnDate) ORDER BY m")
    List<Object[]> countReturnsPerMonth(@Param("year") int year);
}
