package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.acquisition.*;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.*;
import com.library.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AcquisitionService {

    private final SupplierRepository supplierRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final PublisherRepository publisherRepository;
    private final BranchRepository branchRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;

    // Supplier Management
    @Transactional(readOnly = true)
    public PageResponse<SupplierDto> searchSuppliers(String search, Pageable pageable) {
        Page<Supplier> page = supplierRepository.searchSuppliers(search != null && !search.trim().isEmpty() ? search.trim() : null, pageable);
        List<SupplierDto> dtoList = page.getContent().stream().map(this::mapSupplierToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public List<SupplierDto> getAllActiveSuppliers() {
        return supplierRepository.findAllByStatus("ACTIVE").stream().map(this::mapSupplierToDto).toList();
    }

    @Transactional
    public SupplierDto createSupplier(SupplierDto dto) {
        Supplier supplier = Supplier.builder()
                .companyName(dto.getCompanyName().trim())
                .contactPerson(dto.getContactPerson())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .address(dto.getAddress())
                .taxId(dto.getTaxId())
                .bankDetails(dto.getBankDetails())
                .status(dto.getStatus() != null ? dto.getStatus() : "ACTIVE")
                .build();
        Supplier saved = supplierRepository.save(supplier);
        auditLogService.logAction("CREATE_SUPPLIER", "Supplier", saved.getId().toString(), "Created supplier " + saved.getCompanyName(), null, null);
        return mapSupplierToDto(saved);
    }

    @Transactional
    public SupplierDto updateSupplier(Long id, SupplierDto dto) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with ID: " + id));
        supplier.setCompanyName(dto.getCompanyName().trim());
        supplier.setContactPerson(dto.getContactPerson());
        supplier.setEmail(dto.getEmail());
        supplier.setPhone(dto.getPhone());
        supplier.setAddress(dto.getAddress());
        supplier.setTaxId(dto.getTaxId());
        supplier.setBankDetails(dto.getBankDetails());
        if (dto.getStatus() != null) supplier.setStatus(dto.getStatus());
        Supplier saved = supplierRepository.save(supplier);
        auditLogService.logAction("UPDATE_SUPPLIER", "Supplier", id.toString(), "Updated supplier " + saved.getCompanyName(), null, null);
        return mapSupplierToDto(saved);
    }

    // Purchase Order Management
    @Transactional(readOnly = true)
    public PageResponse<PurchaseOrderDto> searchPurchaseOrders(String search, POStatus status, Pageable pageable) {
        Page<PurchaseOrder> page = purchaseOrderRepository.searchPurchaseOrders(search != null && !search.trim().isEmpty() ? search.trim() : null, status, pageable);
        List<PurchaseOrderDto> dtoList = page.getContent().stream().map(this::mapPoToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional
    public PurchaseOrderDto createPurchaseOrder(PurchaseOrderRequest request) {
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier not found with ID: " + request.getSupplierId()));

        Long currentUserId = SecurityUtils.getCurrentUserId();
        User currentUser = currentUserId != null
                ? userRepository.findById(currentUserId).orElseThrow(() -> new ResourceNotFoundException("User not found"))
                : userRepository.findAll().get(0);

        String poNumber = "PO-" + LocalDate.now().getYear() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        BigDecimal total = BigDecimal.ZERO;
        List<PurchaseItem> items = new ArrayList<>();

        for (PurchaseItemDto itemDto : request.getItems()) {
            BigDecimal itemTotal = itemDto.getUnitPrice().multiply(BigDecimal.valueOf(itemDto.getQuantity()));
            total = total.add(itemTotal);
        }

        BigDecimal discount = request.getDiscount() != null ? request.getDiscount() : BigDecimal.ZERO;
        BigDecimal tax = request.getTax() != null ? request.getTax() : BigDecimal.ZERO;
        BigDecimal finalAmount = total.subtract(discount).add(tax);

        PurchaseOrder po = PurchaseOrder.builder()
                .poNumber(poNumber)
                .supplier(supplier)
                .orderDate(request.getOrderDate())
                .expectedDate(request.getExpectedDate())
                .totalAmount(total)
                .discount(discount)
                .tax(tax)
                .finalAmount(finalAmount)
                .fundingSource(request.getFundingSource())
                .status(POStatus.DRAFT)
                .createdBy(currentUser)
                .build();

        PurchaseOrder savedPo = purchaseOrderRepository.save(po);

        for (PurchaseItemDto itemDto : request.getItems()) {
            Publisher publisher = null;
            if (itemDto.getPublisherId() != null) {
                publisher = publisherRepository.findById(itemDto.getPublisherId()).orElse(null);
            }
            BigDecimal itemTotal = itemDto.getUnitPrice().multiply(BigDecimal.valueOf(itemDto.getQuantity()));
            PurchaseItem item = PurchaseItem.builder()
                    .purchaseOrder(savedPo)
                    .bookTitle(itemDto.getBookTitle().trim())
                    .isbn(itemDto.getIsbn())
                    .publisher(publisher)
                    .quantity(itemDto.getQuantity())
                    .unitPrice(itemDto.getUnitPrice())
                    .receivedQuantity(0)
                    .totalPrice(itemTotal)
                    .build();
            items.add(item);
        }

        purchaseItemRepository.saveAll(items);
        savedPo.setItems(items);

        auditLogService.logAction("CREATE_PO", "PurchaseOrder", savedPo.getId().toString(), "Created PO " + poNumber + " for " + supplier.getCompanyName(), null, "₹" + finalAmount);
        return mapPoToDto(savedPo);
    }

    @Transactional
    public PurchaseOrderDto updatePoStatus(Long poId, POStatus newStatus) {
        PurchaseOrder po = purchaseOrderRepository.findById(poId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with ID: " + poId));

        po.setStatus(newStatus);
        PurchaseOrder saved = purchaseOrderRepository.save(po);
        auditLogService.logAction("UPDATE_PO_STATUS", "PurchaseOrder", poId.toString(), "Status changed to " + newStatus, null, newStatus.name());
        return mapPoToDto(saved);
    }

    @Transactional
    public PurchaseOrderDto receivePurchaseOrder(Long poId) {
        PurchaseOrder po = purchaseOrderRepository.findById(poId)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase order not found with ID: " + poId));

        if (po.getStatus() == POStatus.RECEIVED) {
            throw new BadRequestException("This purchase order has already been marked as received.");
        }

        Branch defaultBranch = branchRepository.findAll().stream().findFirst().orElse(null);

        // For each item in PO, create physical Book Copies
        for (PurchaseItem item : po.getItems()) {
            item.setReceivedQuantity(item.getQuantity());

            Book book = null;
            if (item.getIsbn() != null && !item.getIsbn().trim().isEmpty()) {
                book = bookRepository.findByIsbnAndDeletedAtIsNull(item.getIsbn().trim()).orElse(null);
            }

            if (book == null) {
                // Auto create new book title
                String isbn = item.getIsbn() != null && !item.getIsbn().isEmpty()
                        ? item.getIsbn().trim()
                        : "ISBN-" + System.currentTimeMillis() % 100000000;

                book = Book.builder()
                        .isbn(isbn)
                        .title(item.getBookTitle())
                        .publisher(item.getPublisher())
                        .price(item.getUnitPrice())
                        .branch(defaultBranch)
                        .totalCopies(0)
                        .availableCopies(0)
                        .issuedCopies(0)
                        .reservedCopies(0)
                        .damagedCopies(0)
                        .lostCopies(0)
                        .status("ACTIVE")
                        .build();
                book = bookRepository.save(book);
            }

            List<BookCopy> copies = new ArrayList<>();
            int currentTotal = book.getTotalCopies();
            for (int i = 1; i <= item.getQuantity(); i++) {
                String accNo = String.format("ACC-%d-%04d", LocalDate.now().getYear(), (book.getId() * 100) + currentTotal + i);
                String barcode = "BC" + System.currentTimeMillis() % 1000000 + String.format("%03d", i);
                String qr = "QR-" + accNo;

                BookCopy copy = BookCopy.builder()
                        .book(book)
                        .accessionNumber(accNo)
                        .barcode(barcode)
                        .qrCode(qr)
                        .purchaseDate(LocalDate.now())
                        .purchasePrice(item.getUnitPrice())
                        .condition(CopyCondition.NEW)
                        .status(CopyStatus.AVAILABLE)
                        .branch(defaultBranch)
                        .build();
                copies.add(copy);
            }

            bookCopyRepository.saveAll(copies);
            book.setTotalCopies(book.getTotalCopies() + item.getQuantity());
            book.setAvailableCopies(book.getAvailableCopies() + item.getQuantity());
            bookRepository.save(book);
        }

        po.setStatus(POStatus.RECEIVED);
        po.setReceivedDate(LocalDate.now());
        PurchaseOrder savedPo = purchaseOrderRepository.save(po);

        auditLogService.logAction("RECEIVE_PO", "PurchaseOrder", poId.toString(), "Received PO " + po.getPoNumber() + " and instantiated book copies", null, null);
        return mapPoToDto(savedPo);
    }

    private SupplierDto mapSupplierToDto(Supplier s) {
        return SupplierDto.builder()
                .id(s.getId())
                .companyName(s.getCompanyName())
                .contactPerson(s.getContactPerson())
                .email(s.getEmail())
                .phone(s.getPhone())
                .address(s.getAddress())
                .taxId(s.getTaxId())
                .bankDetails(s.getBankDetails())
                .status(s.getStatus())
                .createdAt(s.getCreatedAt())
                .build();
    }

    private PurchaseOrderDto mapPoToDto(PurchaseOrder po) {
        List<PurchaseItemDto> itemDtos = po.getItems() != null
                ? po.getItems().stream().map(i -> PurchaseItemDto.builder()
                .id(i.getId())
                .bookTitle(i.getBookTitle())
                .isbn(i.getIsbn())
                .publisherId(i.getPublisher() != null ? i.getPublisher().getId() : null)
                .publisherName(i.getPublisher() != null ? i.getPublisher().getName() : null)
                .quantity(i.getQuantity())
                .unitPrice(i.getUnitPrice())
                .receivedQuantity(i.getReceivedQuantity())
                .totalPrice(i.getTotalPrice())
                .build()).toList()
                : List.of();

        return PurchaseOrderDto.builder()
                .id(po.getId())
                .poNumber(po.getPoNumber())
                .supplierId(po.getSupplier().getId())
                .supplierName(po.getSupplier().getCompanyName())
                .orderDate(po.getOrderDate())
                .expectedDate(po.getExpectedDate())
                .receivedDate(po.getReceivedDate())
                .totalAmount(po.getTotalAmount())
                .discount(po.getDiscount())
                .tax(po.getTax())
                .finalAmount(po.getFinalAmount())
                .fundingSource(po.getFundingSource())
                .status(po.getStatus())
                .createdByUserName(po.getCreatedBy() != null ? po.getCreatedBy().getFullName() : "Admin")
                .items(itemDtos)
                .createdAt(po.getCreatedAt())
                .build();
    }
}
