package com.library.repository;

import com.library.entity.AuditStatus;
import com.library.entity.InventoryAudit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InventoryAuditRepository extends JpaRepository<InventoryAudit, Long> {

    Optional<InventoryAudit> findByAuditCode(String auditCode);

    boolean existsByAuditCode(String auditCode);

    @Query("SELECT ia FROM InventoryAudit ia " +
           "JOIN ia.branch b " +
           "WHERE (:search IS NULL OR " +
           "LOWER(ia.auditCode) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(b.name) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:status IS NULL OR ia.status = :status)")
    Page<InventoryAudit> searchAudits(
            @Param("search") String search,
            @Param("status") AuditStatus status,
            Pageable pageable
    );
}
