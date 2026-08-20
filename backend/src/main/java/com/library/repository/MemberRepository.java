package com.library.repository;

import com.library.entity.Member;
import com.library.entity.MemberStatus;
import com.library.entity.MemberType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByMemberCode(String memberCode);

    Optional<Member> findByEmail(String email);

    Optional<Member> findByBarcode(String barcode);

    Optional<Member> findByQrCode(String qrCode);

    Optional<Member> findByUserId(Long userId);

    boolean existsByMemberCode(String memberCode);

    boolean existsByEmail(String email);

    @Query("SELECT m FROM Member m WHERE " +
           "(:search IS NULL OR " +
           "LOWER(m.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.memberCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.department) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:type IS NULL OR m.membershipType = :type) AND " +
           "(:status IS NULL OR m.status = :status)")
    Page<Member> searchMembers(
            @Param("search") String search,
            @Param("type") MemberType type,
            @Param("status") MemberStatus status,
            Pageable pageable
    );

    long countByStatus(MemberStatus status);

    long countByMembershipType(MemberType type);

    List<Member> findAllByExpiryDateBetweenAndStatus(LocalDate start, LocalDate end, MemberStatus status);

    @Query("SELECT COUNT(m) FROM Member m WHERE m.createdAt >= :since")
    long countNewMembersSince(@Param("since") java.time.LocalDateTime since);
}
