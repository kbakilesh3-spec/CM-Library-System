package com.library.dto.fine;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FineWaiveRequest {

    @NotNull(message = "Fine ID is required")
    private Long fineId;

    @NotBlank(message = "Waiver reason is required")
    private String waiverReason;
}
