package com.library.repository;

import com.library.entity.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {

    Optional<Book> findByIsbnAndDeletedAtIsNull(String isbn);

    boolean existsByIsbnAndDeletedAtIsNull(String isbn);

    @Query("SELECT DISTINCT b FROM Book b " +
           "LEFT JOIN b.authors a " +
           "LEFT JOIN b.category c " +
           "LEFT JOIN b.publisher p " +
           "WHERE b.deletedAt IS NULL AND " +
           "(:search IS NULL OR " +
           "LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.isbn) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.subject) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(a.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:categoryId IS NULL OR c.id = :categoryId) AND " +
           "(:branchId IS NULL OR b.branch.id = :branchId) AND " +
           "(:language IS NULL OR LOWER(b.language) = LOWER(:language)) AND " +
           "(:availableOnly IS NULL OR (:availableOnly = true AND b.availableCopies > 0))")
    Page<Book> searchBooks(
            @Param("search") String search,
            @Param("categoryId") Long categoryId,
            @Param("branchId") Long branchId,
            @Param("language") String language,
            @Param("availableOnly") Boolean availableOnly,
            Pageable pageable
    );

    @Query("SELECT b FROM Book b WHERE b.deletedAt IS NULL ORDER BY b.createdAt DESC")
    List<Book> findRecentlyAddedBooks(Pageable pageable);

    @Query("SELECT b FROM Book b WHERE b.deletedAt IS NULL ORDER BY b.issuedCopies DESC")
    List<Book> findMostBorrowedBooks(Pageable pageable);

    @Query("SELECT b FROM Book b WHERE b.deletedAt IS NULL AND b.category.id = :categoryId AND b.id <> :excludeBookId")
    List<Book> findSimilarBooks(@Param("categoryId") Long categoryId, @Param("excludeBookId") Long excludeBookId, Pageable pageable);

    @Query("SELECT SUM(b.totalCopies) FROM Book b WHERE b.deletedAt IS NULL")
    Long sumTotalCopies();

    @Query("SELECT SUM(b.availableCopies) FROM Book b WHERE b.deletedAt IS NULL")
    Long sumAvailableCopies();

    @Query("SELECT SUM(b.issuedCopies) FROM Book b WHERE b.deletedAt IS NULL")
    Long sumIssuedCopies();

    @Query("SELECT SUM(b.damagedCopies) FROM Book b WHERE b.deletedAt IS NULL")
    Long sumDamagedCopies();

    @Query("SELECT SUM(b.lostCopies) FROM Book b WHERE b.deletedAt IS NULL")
    Long sumLostCopies();

    @Query("SELECT c.name, COUNT(b) FROM Book b JOIN b.category c WHERE b.deletedAt IS NULL GROUP BY c.name")
    List<Object[]> countBooksByCategory();
}
