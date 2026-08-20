package com.library.repository;

import com.library.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    @Query("SELECT al FROM AuditLog al WHERE " +
           "(:search IS NULL OR " +
           "LOWER(al.userEmail) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(al.action) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(al.entityName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(al.description) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:action IS NULL OR al.action = :action) AND " +
           "(:entityName IS NULL OR al.entityName = :entityName) AND " +
           "(:startDate IS NULL OR al.timestamp >= :startDate) AND " +
           "(:endDate IS NULL OR al.timestamp <= :endDate)")
    Page<AuditLog> searchAuditLogs(
            @Param("search") String search,
            @Param("action") String action,
            @Param("entityName") String entityName,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable
    );
}
