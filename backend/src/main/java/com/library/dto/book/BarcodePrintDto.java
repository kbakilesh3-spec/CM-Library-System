package com.library.dto.book;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BarcodePrintDto {
    private String title;
    private String author;
    private String accessionNumber;
    private String barcodeBase64;
    private String qrCodeBase64;
    private String shelfLocation;
    private String branchName;
}
