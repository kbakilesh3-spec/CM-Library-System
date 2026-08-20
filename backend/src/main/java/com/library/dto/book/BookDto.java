package com.library.dto.book;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookDto {
    private Long id;
    private String isbn;
    private String title;
    private String subtitle;
    private Long publisherId;
    private String publisherName;
    private Integer publicationYear;
    private String edition;
    private String language;
    private Long categoryId;
    private String categoryName;
    private String subject;
    private String description;
    private Integer pages;
    private BigDecimal price;
    private String coverImage;
    private Long branchId;
    private String branchName;
    private Set<AuthorDto> authors;
    private List<BookCopyDto> copies;
    private Integer totalCopies;
    private Integer availableCopies;
    private Integer issuedCopies;
    private Integer reservedCopies;
    private Integer damagedCopies;
    private Integer lostCopies;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
