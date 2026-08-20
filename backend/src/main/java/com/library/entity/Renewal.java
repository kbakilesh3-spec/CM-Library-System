package com.library.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "renewals")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Renewal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "issue_transaction_id", nullable = false)
    private IssueTransaction issueTransaction;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "renewed_by_user_id", nullable = false)
    private User renewedBy;

    @Column(nullable = false)
    private LocalDateTime oldDueDate;

    @Column(nullable = false)
    private LocalDateTime newDueDate;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime renewalDate;
}
