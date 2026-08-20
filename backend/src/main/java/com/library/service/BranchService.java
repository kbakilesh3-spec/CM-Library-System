package com.library.service;

import com.library.dto.book.BranchDto;
import com.library.entity.Branch;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookCopyRepository;
import com.library.repository.BranchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BranchService {

    private final BranchRepository branchRepository;
    private final BookCopyRepository bookCopyRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<BranchDto> getAllBranches() {
        return branchRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public BranchDto getBranchById(Long id) {
        Branch branch = branchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Branch not found with ID: " + id));
        return mapToDto(branch);
    }

    @Transactional
    public BranchDto createBranch(BranchDto dto) {
        if (branchRepository.existsByCode(dto.getCode().trim().toUpperCase())) {
            throw new BadRequestException("Branch with code " + dto.getCode() + " already exists");
        }

        Branch branch = Branch.builder()
                .name(dto.getName().trim())
                .code(dto.getCode().trim().toUpperCase())
                .address(dto.getAddress())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .managerName(dto.getManagerName())
                .openingTime(dto.getOpeningTime() != null ? dto.getOpeningTime() : "08:00 AM")
                .closingTime(dto.getClosingTime() != null ? dto.getClosingTime() : "08:00 PM")
                .status("ACTIVE")
                .build();

        Branch saved = branchRepository.save(branch);
        auditLogService.logAction("CREATE_BRANCH", "Branch", saved.getId().toString(), "Created branch " + saved.getName(), null, saved.getCode());
        return mapToDto(saved);
    }

    @Transactional
    public BranchDto updateBranch(Long id, BranchDto dto) {
        Branch branch = branchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Branch not found with ID: " + id));

        branch.setName(dto.getName());
        branch.setAddress(dto.getAddress());
        branch.setPhone(dto.getPhone());
        branch.setEmail(dto.getEmail());
        branch.setManagerName(dto.getManagerName());
        if (dto.getOpeningTime() != null) branch.setOpeningTime(dto.getOpeningTime());
        if (dto.getClosingTime() != null) branch.setClosingTime(dto.getClosingTime());
        if (dto.getStatus() != null) branch.setStatus(dto.getStatus());

        Branch saved = branchRepository.save(branch);
        auditLogService.logAction("UPDATE_BRANCH", "Branch", id.toString(), "Updated branch " + saved.getName(), null, null);
        return mapToDto(saved);
    }

    private BranchDto mapToDto(Branch b) {
        long bookCount = bookCopyRepository.countByBranchId(b.getId());
        return BranchDto.builder()
                .id(b.getId())
                .name(b.getName())
                .code(b.getCode())
                .address(b.getAddress())
                .phone(b.getPhone())
                .email(b.getEmail())
                .managerName(b.getManagerName())
                .openingTime(b.getOpeningTime())
                .closingTime(b.getClosingTime())
                .status(b.getStatus())
                .bookCount(bookCount)
                .createdAt(b.getCreatedAt())
                .build();
    }
}
