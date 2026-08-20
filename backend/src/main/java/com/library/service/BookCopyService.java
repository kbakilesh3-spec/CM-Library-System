package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.book.BarcodePrintDto;
import com.library.dto.book.BookCopyDto;
import com.library.dto.book.BookCopyRequest;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookCopyRepository;
import com.library.repository.BookRepository;
import com.library.repository.BranchRepository;
import com.library.repository.ShelfLocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookCopyService {

    private final BookCopyRepository bookCopyRepository;
    private final BookRepository bookRepository;
    private final BranchRepository branchRepository;
    private final ShelfLocationRepository shelfLocationRepository;
    private final BarcodeQrService barcodeQrService;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<BookCopyDto> getCopiesByBookId(Long bookId) {
        return bookCopyRepository.findByBookId(bookId).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<BookCopyDto> searchCopies(String search, CopyStatus status, Long branchId, Pageable pageable) {
        Page<BookCopy> page = bookCopyRepository.searchCopies(
                search != null && !search.trim().isEmpty() ? search.trim() : null,
                status,
                branchId,
                pageable
        );
        List<BookCopyDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public BookCopyDto getCopyById(Long id) {
        BookCopy copy = bookCopyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with ID: " + id));
        return mapToDto(copy);
    }

    @Transactional(readOnly = true)
    public BookCopy findCopyByIdentifier(String identifier) {
        String clean = identifier.trim();
        return bookCopyRepository.findByAccessionNumber(clean)
                .or(() -> bookCopyRepository.findByBarcode(clean))
                .or(() -> bookCopyRepository.findByQrCode(clean))
                .or(() -> {
                    try {
                        Long id = Long.parseLong(clean);
                        return bookCopyRepository.findById(id);
                    } catch (NumberFormatException e) {
                        return java.util.Optional.empty();
                    }
                })
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found for identifier: " + identifier));
    }

    @Transactional
    public List<BookCopyDto> addCopies(BookCopyRequest request) {
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + request.getBookId()));

        Branch branch = null;
        if (request.getBranchId() != null) {
            branch = branchRepository.findById(request.getBranchId()).orElse(book.getBranch());
        } else {
            branch = book.getBranch();
        }

        ShelfLocation shelfLocation = null;
        if (request.getShelfLocationId() != null) {
            shelfLocation = shelfLocationRepository.findById(request.getShelfLocationId()).orElse(null);
        }

        int count = request.getNumberOfCopiesToCreate() != null && request.getNumberOfCopiesToCreate() > 0
                ? request.getNumberOfCopiesToCreate()
                : 1;

        List<BookCopy> newCopies = new ArrayList<>();
        int currentTotal = book.getTotalCopies();

        for (int i = 1; i <= count; i++) {
            String accNo = request.getAccessionNumber() != null && count == 1
                    ? request.getAccessionNumber().trim()
                    : String.format("ACC-%d-%04d", LocalDate.now().getYear(), (book.getId() * 100) + currentTotal + i);

            if (bookCopyRepository.existsByAccessionNumber(accNo)) {
                throw new BadRequestException("Accession number " + accNo + " already exists");
            }

            String barcode = request.getBarcode() != null && count == 1
                    ? request.getBarcode().trim()
                    : "BC" + System.currentTimeMillis() % 1000000 + String.format("%03d", i);

            String qr = "QR-" + accNo;

            BookCopy copy = BookCopy.builder()
                    .book(book)
                    .accessionNumber(accNo)
                    .barcode(barcode)
                    .qrCode(qr)
                    .purchaseDate(request.getPurchaseDate() != null ? request.getPurchaseDate() : LocalDate.now())
                    .purchasePrice(request.getPurchasePrice() != null ? request.getPurchasePrice() : book.getPrice())
                    .shelfLocation(shelfLocation)
                    .condition(request.getCondition() != null ? request.getCondition() : CopyCondition.GOOD)
                    .status(CopyStatus.AVAILABLE)
                    .branch(branch)
                    .build();
            newCopies.add(copy);
        }

        List<BookCopy> savedCopies = bookCopyRepository.saveAll(newCopies);

        // Update book copy counters
        book.setTotalCopies(book.getTotalCopies() + count);
        book.setAvailableCopies(book.getAvailableCopies() + count);
        bookRepository.save(book);

        auditLogService.logAction("ADD_BOOK_COPIES", "Book", book.getId().toString(), "Added " + count + " physical copies to " + book.getTitle(), null, null);

        return savedCopies.stream().map(this::mapToDto).toList();
    }

    @Transactional
    public BookCopyDto updateCopyStatus(Long id, CopyStatus status, CopyCondition condition, Long shelfLocationId) {
        BookCopy copy = bookCopyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with ID: " + id));

        CopyStatus oldStatus = copy.getStatus();
        Book book = copy.getBook();

        if (status != null && status != oldStatus) {
            // Adjust Book counters
            if (oldStatus == CopyStatus.AVAILABLE) book.setAvailableCopies(Math.max(0, book.getAvailableCopies() - 1));
            if (oldStatus == CopyStatus.ISSUED) book.setIssuedCopies(Math.max(0, book.getIssuedCopies() - 1));
            if (oldStatus == CopyStatus.DAMAGED) book.setDamagedCopies(Math.max(0, book.getDamagedCopies() - 1));
            if (oldStatus == CopyStatus.LOST) book.setLostCopies(Math.max(0, book.getLostCopies() - 1));
            if (oldStatus == CopyStatus.RESERVED) book.setReservedCopies(Math.max(0, book.getReservedCopies() - 1));

            if (status == CopyStatus.AVAILABLE) book.setAvailableCopies(book.getAvailableCopies() + 1);
            if (status == CopyStatus.ISSUED) book.setIssuedCopies(book.getIssuedCopies() + 1);
            if (status == CopyStatus.DAMAGED) book.setDamagedCopies(book.getDamagedCopies() + 1);
            if (status == CopyStatus.LOST) book.setLostCopies(book.getLostCopies() + 1);
            if (status == CopyStatus.RESERVED) book.setReservedCopies(book.getReservedCopies() + 1);

            copy.setStatus(status);
            bookRepository.save(book);
        }

        if (condition != null) copy.setCondition(condition);

        if (shelfLocationId != null) {
            ShelfLocation location = shelfLocationRepository.findById(shelfLocationId)
                    .orElseThrow(() -> new ResourceNotFoundException("Shelf location not found with ID: " + shelfLocationId));
            copy.setShelfLocation(location);
        }

        BookCopy saved = bookCopyRepository.save(copy);
        auditLogService.logAction("UPDATE_COPY_STATUS", "BookCopy", id.toString(), "Updated copy status: " + copy.getAccessionNumber(), oldStatus != null ? oldStatus.name() : "", status != null ? status.name() : "");
        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public BarcodePrintDto getBarcodePrintLabel(Long copyId) {
        BookCopy copy = bookCopyRepository.findById(copyId)
                .orElseThrow(() -> new ResourceNotFoundException("Book copy not found with ID: " + copyId));

        String barcodeBase64 = barcodeQrService.generateBarcodeBase64(copy.getBarcode(), 300, 80);
        String qrCodeBase64 = barcodeQrService.generateQrCodeBase64(copy.getQrCode(), 150, 150);

        String shelfStr = copy.getShelfLocation() != null ? copy.getShelfLocation().getFullLocation() : "Unassigned";
        String branchStr = copy.getBranch() != null ? copy.getBranch().getName() : "";
        String authorStr = copy.getBook().getAuthors() != null && !copy.getBook().getAuthors().isEmpty()
                ? copy.getBook().getAuthors().iterator().next().getName()
                : "";

        return BarcodePrintDto.builder()
                .title(copy.getBook().getTitle())
                .author(authorStr)
                .accessionNumber(copy.getAccessionNumber())
                .barcodeBase64(barcodeBase64)
                .qrCodeBase64(qrCodeBase64)
                .shelfLocation(shelfStr)
                .branchName(branchStr)
                .build();
    }

    public BookCopyDto mapToDto(BookCopy c) {
        return BookCopyDto.builder()
                .id(c.getId())
                .bookId(c.getBook().getId())
                .bookTitle(c.getBook().getTitle())
                .bookIsbn(c.getBook().getIsbn())
                .accessionNumber(c.getAccessionNumber())
                .barcode(c.getBarcode())
                .qrCode(c.getQrCode())
                .purchaseDate(c.getPurchaseDate())
                .purchasePrice(c.getPurchasePrice())
                .shelfLocationId(c.getShelfLocation() != null ? c.getShelfLocation().getId() : null)
                .shelfLocationName(c.getShelfLocation() != null ? c.getShelfLocation().getFullLocation() : "Unassigned")
                .condition(c.getCondition())
                .status(c.getStatus())
                .branchId(c.getBranch() != null ? c.getBranch().getId() : null)
                .branchName(c.getBranch() != null ? c.getBranch().getName() : null)
                .createdAt(c.getCreatedAt())
                .build();
    }
}
