package com.library.repository;

import com.library.entity.IssueTransaction;
import com.library.entity.TransactionStatus;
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
public interface IssueTransactionRepository extends JpaRepository<IssueTransaction, Long> {

    Optional<IssueTransaction> findByTransactionNumber(String transactionNumber);

    Optional<IssueTransaction> findFirstByBookCopyIdAndStatus(Long bookCopyId, TransactionStatus status);

    List<IssueTransaction> findByMemberIdAndStatus(Long memberId, TransactionStatus status);

    long countByMemberIdAndStatus(Long memberId, TransactionStatus status);

    Page<IssueTransaction> findByMemberId(Long memberId, Pageable pageable);

    @Query("SELECT it FROM IssueTransaction it " +
           "JOIN it.member m " +
           "JOIN it.bookCopy bc " +
           "JOIN bc.book b " +
           "WHERE (:search IS NULL OR " +
           "LOWER(it.transactionNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.memberCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(bc.accessionNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(bc.barcode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:status IS NULL OR it.status = :status) AND " +
           "(:memberId IS NULL OR m.id = :memberId)")
    Page<IssueTransaction> searchTransactions(
            @Param("search") String search,
            @Param("status") TransactionStatus status,
            @Param("memberId") Long memberId,
            Pageable pageable
    );

    @Query("SELECT it FROM IssueTransaction it WHERE it.status = 'ISSUED' AND it.dueDate < :now")
    List<IssueTransaction> findOverdueIssues(@Param("now") LocalDateTime now);

    @Query("SELECT it FROM IssueTransaction it WHERE it.status = 'ISSUED' AND it.dueDate BETWEEN :start AND :end")
    List<IssueTransaction> findDueSoonIssues(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    long countByStatus(TransactionStatus status);

    @Query("SELECT COUNT(it) FROM IssueTransaction it WHERE (it.status = 'ISSUED' OR it.status = 'OVERDUE') AND it.dueDate < :now")
    long countOverdue(@Param("now") LocalDateTime now);

    @Query("SELECT COUNT(it) FROM IssueTransaction it WHERE it.issueDate >= :since")
    long countIssuedSince(@Param("since") LocalDateTime since);

    @Query("SELECT FUNCTION('MONTH', it.issueDate) as m, COUNT(it) " +
           "FROM IssueTransaction it " +
           "WHERE FUNCTION('YEAR', it.issueDate) = :year " +
           "GROUP BY FUNCTION('MONTH', it.issueDate) ORDER BY m")
    List<Object[]> countIssuesPerMonth(@Param("year") int year);
}
