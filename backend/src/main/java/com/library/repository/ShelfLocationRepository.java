package com.library.repository;

import com.library.entity.ShelfLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShelfLocationRepository extends JpaRepository<ShelfLocation, Long> {
    List<ShelfLocation> findByBranchId(Long branchId);
    List<ShelfLocation> findByFloorAndSection(String floor, String section);
}
