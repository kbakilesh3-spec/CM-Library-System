package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.book.*;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final CategoryRepository categoryRepository;
    private final BranchRepository branchRepository;
    private final ShelfLocationRepository shelfLocationRepository;
    private final AuditLogService auditLogService;
    private final AuthorService authorService;

    @Transactional(readOnly = true)
    public PageResponse<BookDto> searchBooks(String search, Long categoryId, Long branchId, String language, Boolean availableOnly, Pageable pageable) {
        Page<Book> page = bookRepository.searchBooks(
                search != null && !search.trim().isEmpty() ? search.trim() : null,
                categoryId,
                branchId,
                language != null && !language.trim().isEmpty() ? language.trim() : null,
                availableOnly,
                pageable
        );
        List<BookDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public BookDto getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .filter(b -> b.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + id));
        return mapToDto(book);
    }

    @Transactional(readOnly = true)
    public BookDto getBookByIsbn(String isbn) {
        Book book = bookRepository.findByIsbnAndDeletedAtIsNull(isbn.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ISBN: " + isbn));
        return mapToDto(book);
    }

    @Transactional
    public BookDto createBook(BookRequest request) {
        if (bookRepository.existsByIsbnAndDeletedAtIsNull(request.getIsbn().trim())) {
            throw new BadRequestException("Book with ISBN " + request.getIsbn() + " already exists");
        }

        Publisher publisher = null;
        if (request.getPublisherId() != null) {
            publisher = publisherRepository.findById(request.getPublisherId()).orElse(null);
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId()).orElse(null);
        }

        Branch branch = null;
        if (request.getBranchId() != null) {
            branch = branchRepository.findById(request.getBranchId()).orElse(null);
        } else {
            branch = branchRepository.findAll().stream().findFirst().orElse(null);
        }

        Set<Author> authors = new HashSet<>();
        if (request.getAuthorIds() != null && !request.getAuthorIds().isEmpty()) {
            authors.addAll(authorRepository.findAllById(request.getAuthorIds()));
        }

        Book book = Book.builder()
                .isbn(request.getIsbn().trim())
                .title(request.getTitle().trim())
                .subtitle(request.getSubtitle())
                .publisher(publisher)
                .publicationYear(request.getPublicationYear())
                .edition(request.getEdition())
                .language(request.getLanguage() != null ? request.getLanguage() : "English")
                .category(category)
                .subject(request.getSubject())
                .description(request.getDescription())
                .pages(request.getPages())
                .price(request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO)
                .coverImage(request.getCoverImage())
                .branch(branch)
                .authors(authors)
                .totalCopies(0)
                .availableCopies(0)
                .issuedCopies(0)
                .reservedCopies(0)
                .damagedCopies(0)
                .lostCopies(0)
                .status("ACTIVE")
                .build();

        Book savedBook = bookRepository.save(book);

        // Generate physical copies if requested
        int initialCopies = request.getInitialCopies() != null ? request.getInitialCopies() : 1;
        ShelfLocation shelfLocation = null;
        if (request.getDefaultShelfLocationId() != null) {
            shelfLocation = shelfLocationRepository.findById(request.getDefaultShelfLocationId()).orElse(null);
        }

        List<BookCopy> copies = new ArrayList<>();
        for (int i = 1; i <= initialCopies; i++) {
            String accNo = generateAccessionNumber(savedBook.getId(), i);
            String barcode = "BC" + System.currentTimeMillis() % 1000000 + String.format("%03d", i);
            String qr = "QR-" + accNo;

            BookCopy copy = BookCopy.builder()
                    .book(savedBook)
                    .accessionNumber(accNo)
                    .barcode(barcode)
                    .qrCode(qr)
                    .purchaseDate(LocalDate.now())
                    .purchasePrice(savedBook.getPrice())
                    .shelfLocation(shelfLocation)
                    .condition(CopyCondition.NEW)
                    .status(CopyStatus.AVAILABLE)
                    .branch(branch)
                    .build();
            copies.add(copy);
        }

        bookCopyRepository.saveAll(copies);
        savedBook.setTotalCopies(initialCopies);
        savedBook.setAvailableCopies(initialCopies);
        savedBook = bookRepository.save(savedBook);

        auditLogService.logAction("CREATE_BOOK", "Book", savedBook.getId().toString(), "Created book: " + savedBook.getTitle() + " with " + initialCopies + " copies", null, savedBook.getIsbn());
        return mapToDto(savedBook);
    }

    @Transactional
    public BookDto updateBook(Long id, BookRequest request) {
        Book book = bookRepository.findById(id)
                .filter(b -> b.getDeletedAt() == null)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + id));

        book.setTitle(request.getTitle().trim());
        book.setSubtitle(request.getSubtitle());
        book.setPublicationYear(request.getPublicationYear());
        book.setEdition(request.getEdition());
        if (request.getLanguage() != null) book.setLanguage(request.getLanguage());
        book.setSubject(request.getSubject());
        book.setDescription(request.getDescription());
        book.setPages(request.getPages());
        if (request.getPrice() != null) book.setPrice(request.getPrice());
        if (request.getCoverImage() != null) book.setCoverImage(request.getCoverImage());

        if (request.getPublisherId() != null) {
            book.setPublisher(publisherRepository.findById(request.getPublisherId()).orElse(null));
        }

        if (request.getCategoryId() != null) {
            book.setCategory(categoryRepository.findById(request.getCategoryId()).orElse(null));
        }

        if (request.getBranchId() != null) {
            book.setBranch(branchRepository.findById(request.getBranchId()).orElse(null));
        }

        if (request.getAuthorIds() != null) {
            book.setAuthors(new HashSet<>(authorRepository.findAllById(request.getAuthorIds())));
        }

        Book saved = bookRepository.save(book);
        auditLogService.logAction("UPDATE_BOOK", "Book", id.toString(), "Updated book: " + saved.getTitle(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + id));

        if (book.getIssuedCopies() > 0) {
            throw new BadRequestException("Cannot delete book while copies are currently issued to members");
        }

        book.setDeletedAt(LocalDateTime.now());
        book.setStatus("DELETED");
        bookRepository.save(book);
        auditLogService.logAction("DELETE_BOOK", "Book", id.toString(), "Soft-deleted book: " + book.getTitle(), book.getTitle(), null);
    }

    @Transactional(readOnly = true)
    public List<BookDto> getRecentlyAddedBooks(int limit) {
        return bookRepository.findRecentlyAddedBooks(PageRequest.of(0, limit)).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookDto> getMostBorrowedBooks(int limit) {
        return bookRepository.findMostBorrowedBooks(PageRequest.of(0, limit)).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<BookDto> getSimilarBooks(Long bookId, int limit) {
        Book book = bookRepository.findById(bookId).orElse(null);
        if (book == null || book.getCategory() == null) {
            return Collections.emptyList();
        }
        return bookRepository.findSimilarBooks(book.getCategory().getId(), bookId, PageRequest.of(0, limit)).stream()
                .map(this::mapToDto)
                .toList();
    }

    private String generateAccessionNumber(Long bookId, int index) {
        return String.format("ACC-%d-%04d", LocalDate.now().getYear(), (bookId * 100) + index);
    }

    public BookDto mapToDto(Book b) {
        Set<AuthorDto> authorDtos = b.getAuthors() != null
                ? b.getAuthors().stream().map(authorService::mapToDto).collect(Collectors.toSet())
                : Collections.emptySet();

        return BookDto.builder()
                .id(b.getId())
                .isbn(b.getIsbn())
                .title(b.getTitle())
                .subtitle(b.getSubtitle())
                .publisherId(b.getPublisher() != null ? b.getPublisher().getId() : null)
                .publisherName(b.getPublisher() != null ? b.getPublisher().getName() : null)
                .publicationYear(b.getPublicationYear())
                .edition(b.getEdition())
                .language(b.getLanguage())
                .categoryId(b.getCategory() != null ? b.getCategory().getId() : null)
                .categoryName(b.getCategory() != null ? b.getCategory().getName() : null)
                .subject(b.getSubject())
                .description(b.getDescription())
                .pages(b.getPages())
                .price(b.getPrice())
                .coverImage(b.getCoverImage())
                .branchId(b.getBranch() != null ? b.getBranch().getId() : null)
                .branchName(b.getBranch() != null ? b.getBranch().getName() : null)
                .authors(authorDtos)
                .totalCopies(b.getTotalCopies())
                .availableCopies(b.getAvailableCopies())
                .issuedCopies(b.getIssuedCopies())
                .reservedCopies(b.getReservedCopies())
                .damagedCopies(b.getDamagedCopies())
                .lostCopies(b.getLostCopies())
                .status(b.getStatus())
                .createdAt(b.getCreatedAt())
                .updatedAt(b.getUpdatedAt())
                .build();
    }
}
