package com.library.dto.reservation;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReservationDto {
    private Long id;
    private Long bookId;
    private String bookTitle;
    private String bookIsbn;
    private String bookCover;
    private Long memberId;
    private String memberCode;
    private String memberName;
    private LocalDateTime reservationDate;
    private LocalDateTime expiryDate;
    private Integer priorityQueueNo;
    private String status;
    private Long allocatedCopyId;
    private String allocatedCopyAccession;
    private LocalDateTime notifiedAt;
    private LocalDateTime createdAt;
}
