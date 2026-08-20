package com.library.dto.book;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BookRequest {

    @NotBlank(message = "ISBN is required")
    private String isbn;

    @NotBlank(message = "Title is required")
    private String title;

    private String subtitle;
    private Long publisherId;
    private Integer publicationYear;
    private String edition;
    private String language;
    private Long categoryId;
    private String subject;
    private String description;
    private Integer pages;
    private BigDecimal price;
    private String coverImage;
    private Long branchId;
    private Set<Long> authorIds;
    private Integer initialCopies;
    private Long defaultShelfLocationId;
}
