package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.book.CategoryDto;
import com.library.entity.Category;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<CategoryDto> getCategories(String search, Pageable pageable) {
        Page<Category> page = categoryRepository.searchCategories(search, pageable);
        List<CategoryDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getAllActiveCategories() {
        return categoryRepository.findAllByActiveTrue().stream().map(this::mapToDto).toList();
    }

    @Transactional(readOnly = true)
    public CategoryDto getCategoryById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
        return mapToDto(category);
    }

    @Transactional
    public CategoryDto createCategory(CategoryDto dto) {
        if (categoryRepository.existsByCode(dto.getCode().trim().toUpperCase())) {
            throw new BadRequestException("Category code " + dto.getCode() + " already exists");
        }

        Category parent = null;
        if (dto.getParentId() != null) {
            parent = categoryRepository.findById(dto.getParentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent category not found with ID: " + dto.getParentId()));
        }

        Category category = Category.builder()
                .name(dto.getName().trim())
                .code(dto.getCode().trim().toUpperCase())
                .description(dto.getDescription())
                .parent(parent)
                .active(dto.getActive() != null ? dto.getActive() : true)
                .build();

        Category saved = categoryRepository.save(category);
        auditLogService.logAction("CREATE_CATEGORY", "Category", saved.getId().toString(), "Created category " + saved.getName(), null, saved.getCode());
        return mapToDto(saved);
    }

    @Transactional
    public CategoryDto updateCategory(Long id, CategoryDto dto) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));

        category.setName(dto.getName().trim());
        category.setDescription(dto.getDescription());
        if (dto.getActive() != null) category.setActive(dto.getActive());

        if (dto.getParentId() != null) {
            Category parent = categoryRepository.findById(dto.getParentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent category not found with ID: " + dto.getParentId()));
            category.setParent(parent);
        } else {
            category.setParent(null);
        }

        Category saved = categoryRepository.save(category);
        auditLogService.logAction("UPDATE_CATEGORY", "Category", id.toString(), "Updated category " + saved.getName(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
        categoryRepository.delete(category);
        auditLogService.logAction("DELETE_CATEGORY", "Category", id.toString(), "Deleted category " + category.getName(), null, null);
    }

    public CategoryDto mapToDto(Category c) {
        return CategoryDto.builder()
                .id(c.getId())
                .name(c.getName())
                .code(c.getCode())
                .description(c.getDescription())
                .parentId(c.getParent() != null ? c.getParent().getId() : null)
                .parentName(c.getParent() != null ? c.getParent().getName() : null)
                .active(c.getActive())
                .createdAt(c.getCreatedAt())
                .build();
    }
}
