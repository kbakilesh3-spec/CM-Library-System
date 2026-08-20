package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.book.PublisherDto;
import com.library.entity.Publisher;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.PublisherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PublisherService {

    private final PublisherRepository publisherRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<PublisherDto> getPublishers(String search, Pageable pageable) {
        Page<Publisher> page = publisherRepository.searchPublishers(search, pageable);
        List<PublisherDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public List<PublisherDto> getAllPublishersList() {
        return publisherRepository.findAll().stream().map(this::mapToDto).toList();
    }

    @Transactional(readOnly = true)
    public PublisherDto getPublisherById(Long id) {
        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Publisher not found with ID: " + id));
        return mapToDto(publisher);
    }

    @Transactional
    public PublisherDto createPublisher(PublisherDto dto) {
        Publisher publisher = Publisher.builder()
                .name(dto.getName().trim())
                .website(dto.getWebsite())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .address(dto.getAddress())
                .build();
        Publisher saved = publisherRepository.save(publisher);
        auditLogService.logAction("CREATE_PUBLISHER", "Publisher", saved.getId().toString(), "Created publisher " + saved.getName(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public PublisherDto updatePublisher(Long id, PublisherDto dto) {
        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Publisher not found with ID: " + id));
        publisher.setName(dto.getName().trim());
        publisher.setWebsite(dto.getWebsite());
        publisher.setEmail(dto.getEmail());
        publisher.setPhone(dto.getPhone());
        publisher.setAddress(dto.getAddress());
        Publisher saved = publisherRepository.save(publisher);
        auditLogService.logAction("UPDATE_PUBLISHER", "Publisher", id.toString(), "Updated publisher " + saved.getName(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public void deletePublisher(Long id) {
        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Publisher not found with ID: " + id));
        publisherRepository.delete(publisher);
        auditLogService.logAction("DELETE_PUBLISHER", "Publisher", id.toString(), "Deleted publisher " + publisher.getName(), null, null);
    }

    public PublisherDto mapToDto(Publisher p) {
        return PublisherDto.builder()
                .id(p.getId())
                .name(p.getName())
                .website(p.getWebsite())
                .email(p.getEmail())
                .phone(p.getPhone())
                .address(p.getAddress())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
