package com.library.service;

import com.library.dto.book.ShelfLocationDto;
import com.library.entity.Branch;
import com.library.entity.ShelfLocation;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BranchRepository;
import com.library.repository.ShelfLocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ShelfService {

    private final ShelfLocationRepository shelfLocationRepository;
    private final BranchRepository branchRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<ShelfLocationDto> getAllShelfLocations(Long branchId) {
        List<ShelfLocation> locations;
        if (branchId != null) {
            locations = shelfLocationRepository.findByBranchId(branchId);
        } else {
            locations = shelfLocationRepository.findAll();
        }
        return locations.stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional
    public ShelfLocationDto createShelfLocation(ShelfLocationDto dto) {
        Branch branch = branchRepository.findById(dto.getBranchId())
                .orElseThrow(() -> new ResourceNotFoundException("Branch not found with ID: " + dto.getBranchId()));

        ShelfLocation location = ShelfLocation.builder()
                .branch(branch)
                .floor(dto.getFloor().trim())
                .section(dto.getSection().trim())
                .rack(dto.getRack().trim())
                .shelf(dto.getShelf().trim())
                .description(dto.getDescription())
                .capacity(dto.getCapacity() != null ? dto.getCapacity() : 50)
                .build();

        ShelfLocation saved = shelfLocationRepository.save(location);
        auditLogService.logAction("CREATE_SHELF_LOCATION", "ShelfLocation", saved.getId().toString(), "Created shelf location: " + saved.getFullLocation(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteShelfLocation(Long id) {
        ShelfLocation location = shelfLocationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shelf location not found with ID: " + id));
        shelfLocationRepository.delete(location);
        auditLogService.logAction("DELETE_SHELF_LOCATION", "ShelfLocation", id.toString(), "Deleted shelf location", null, null);
    }

    private ShelfLocationDto mapToDto(ShelfLocation s) {
        return ShelfLocationDto.builder()
                .id(s.getId())
                .branchId(s.getBranch().getId())
                .branchName(s.getBranch().getName())
                .floor(s.getFloor())
                .section(s.getSection())
                .rack(s.getRack())
                .shelf(s.getShelf())
                .description(s.getDescription())
                .capacity(s.getCapacity())
                .fullLocation(s.getFullLocation())
                .createdAt(s.getCreatedAt())
                .build();
    }
}
