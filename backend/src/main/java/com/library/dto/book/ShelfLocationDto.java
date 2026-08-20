package com.library.dto.book;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShelfLocationDto {
    private Long id;

    @NotNull(message = "Branch is required")
    private Long branchId;
    private String branchName;

    @NotBlank(message = "Floor is required")
    private String floor;

    @NotBlank(message = "Section is required")
    private String section;

    @NotBlank(message = "Rack is required")
    private String rack;

    @NotBlank(message = "Shelf is required")
    private String shelf;

    private String description;
    private Integer capacity;
    private String fullLocation;
    private LocalDateTime createdAt;
}
