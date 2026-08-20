package com.library.repository;

import com.library.entity.Renewal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RenewalRepository extends JpaRepository<Renewal, Long> {
    List<Renewal> findByIssueTransactionIdOrderByRenewalDateDesc(Long issueTransactionId);
}
