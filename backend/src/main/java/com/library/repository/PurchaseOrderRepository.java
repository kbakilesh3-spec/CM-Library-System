package com.library.repository;

import com.library.entity.POStatus;
import com.library.entity.PurchaseOrder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {

    Optional<PurchaseOrder> findByPoNumber(String poNumber);

    boolean existsByPoNumber(String poNumber);

    @Query("SELECT po FROM PurchaseOrder po " +
           "JOIN po.supplier s " +
           "WHERE (:search IS NULL OR " +
           "LOWER(po.poNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(s.companyName) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:status IS NULL OR po.status = :status)")
    Page<PurchaseOrder> searchPurchaseOrders(
            @Param("search") String search,
            @Param("status") POStatus status,
            Pageable pageable
    );

    long countByStatus(POStatus status);
}
