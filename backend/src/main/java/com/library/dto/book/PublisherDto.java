package com.library.dto.book;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PublisherDto {
    private Long id;

    @NotBlank(message = "Publisher name is required")
    private String name;

    private String website;
    private String email;
    private String phone;
    private String address;
    private LocalDateTime createdAt;
}
