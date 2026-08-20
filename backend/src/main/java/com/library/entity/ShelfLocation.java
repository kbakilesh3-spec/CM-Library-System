package com.library.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "shelf_locations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShelfLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "branch_id", nullable = false)
    private Branch branch;

    @Column(nullable = false, length = 50)
    private String floor;

    @Column(nullable = false, length = 50)
    private String section;

    @Column(nullable = false, length = 50)
    private String rack;

    @Column(nullable = false, length = 50)
    private String shelf;

    @Column(length = 255)
    private String description;

    @Builder.Default
    private Integer capacity = 50;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public String getFullLocation() {
        return "Floor " + floor + " - Sec " + section + " - Rack " + rack + " - Shelf " + shelf;
    }
}
