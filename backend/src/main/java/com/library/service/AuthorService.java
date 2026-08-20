package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.book.AuthorDto;
import com.library.entity.Author;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.AuthorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthorService {

    private final AuthorRepository authorRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<AuthorDto> getAuthors(String search, Pageable pageable) {
        Page<Author> page = authorRepository.searchAuthors(search, pageable);
        List<AuthorDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public List<AuthorDto> getAllAuthorsList() {
        return authorRepository.findAll().stream().map(this::mapToDto).toList();
    }

    @Transactional(readOnly = true)
    public AuthorDto getAuthorById(Long id) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with ID: " + id));
        return mapToDto(author);
    }

    @Transactional
    public AuthorDto createAuthor(AuthorDto dto) {
        Author author = Author.builder()
                .name(dto.getName().trim())
                .biography(dto.getBiography())
                .country(dto.getCountry())
                .photoUrl(dto.getPhotoUrl())
                .build();
        Author saved = authorRepository.save(author);
        auditLogService.logAction("CREATE_AUTHOR", "Author", saved.getId().toString(), "Created author " + saved.getName(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public AuthorDto updateAuthor(Long id, AuthorDto dto) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with ID: " + id));
        author.setName(dto.getName().trim());
        author.setBiography(dto.getBiography());
        author.setCountry(dto.getCountry());
        if (dto.getPhotoUrl() != null) author.setPhotoUrl(dto.getPhotoUrl());
        Author saved = authorRepository.save(author);
        auditLogService.logAction("UPDATE_AUTHOR", "Author", id.toString(), "Updated author " + saved.getName(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteAuthor(Long id) {
        Author author = authorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Author not found with ID: " + id));
        authorRepository.delete(author);
        auditLogService.logAction("DELETE_AUTHOR", "Author", id.toString(), "Deleted author " + author.getName(), null, null);
    }

    public AuthorDto mapToDto(Author a) {
        return AuthorDto.builder()
                .id(a.getId())
                .name(a.getName())
                .biography(a.getBiography())
                .country(a.getCountry())
                .photoUrl(a.getPhotoUrl())
                .createdAt(a.getCreatedAt())
                .build();
    }
}
