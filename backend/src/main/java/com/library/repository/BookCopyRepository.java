package com.library.repository;

import com.library.entity.BookCopy;
import com.library.entity.CopyStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookCopyRepository extends JpaRepository<BookCopy, Long> {

    Optional<BookCopy> findByAccessionNumber(String accessionNumber);

    Optional<BookCopy> findByBarcode(String barcode);

    Optional<BookCopy> findByQrCode(String qrCode);

    boolean existsByAccessionNumber(String accessionNumber);

    boolean existsByBarcode(String barcode);

    List<BookCopy> findByBookId(Long bookId);

    List<BookCopy> findByBookIdAndStatus(Long bookId, CopyStatus status);

    Page<BookCopy> findByBookId(Long bookId, Pageable pageable);

    @Query("SELECT bc FROM BookCopy bc " +
           "JOIN bc.book b " +
           "WHERE (:search IS NULL OR " +
           "LOWER(bc.accessionNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(bc.barcode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:status IS NULL OR bc.status = :status) AND " +
           "(:branchId IS NULL OR bc.branch.id = :branchId)")
    Page<BookCopy> searchCopies(
            @Param("search") String search,
            @Param("status") CopyStatus status,
            @Param("branchId") Long branchId,
            Pageable pageable
    );

    long countByStatus(CopyStatus status);

    long countByBranchId(Long branchId);
}
