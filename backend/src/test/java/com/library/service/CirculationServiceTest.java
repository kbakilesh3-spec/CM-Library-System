package com.library.service;

import com.library.dto.circulation.IssueRequest;
import com.library.dto.circulation.CirculationReceiptDto;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CirculationServiceTest {

    @Mock
    private IssueTransactionRepository issueTransactionRepository;
    @Mock
    private ReturnTransactionRepository returnTransactionRepository;
    @Mock
    private RenewalRepository renewalRepository;
    @Mock
    private BookCopyRepository bookCopyRepository;
    @Mock
    private BookRepository bookRepository;
    @Mock
    private MemberRepository memberRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private MemberService memberService;
    @Mock
    private BookCopyService bookCopyService;
    @Mock
    private FineService fineService;
    @Mock
    private PaymentService paymentService;
    @Mock
    private HolidayService holidayService;
    @Mock
    private SettingService settingService;
    @Mock
    private NotificationService notificationService;
    @Mock
    private AuditLogService auditLogService;
    @Mock
    private ReservationRepository reservationRepository;

    @InjectMocks
    private CirculationService circulationService;

    private Member member;
    private Book book;
    private BookCopy copy;
    private User user;

    @BeforeEach
    void setUp() {
        Role role = Role.builder().name(RoleType.LIBRARIAN).build();
        user = User.builder().id(1L).email("librarian@library.com").firstName("Eleanor").lastName("Vance").role(role).build();

        member = Member.builder()
                .id(10L)
                .memberCode("MEM-2026-0001")
                .firstName("Aarav")
                .lastName("Sharma")
                .email("student@library.com")
                .maxBooksAllowed(3)
                .status(MemberStatus.ACTIVE)
                .expiryDate(LocalDate.now().plusMonths(6))
                .membershipType(MemberType.STUDENT)
                .build();

        book = Book.builder()
                .id(20L)
                .isbn("978-0132350884")
                .title("Clean Code")
                .totalCopies(3)
                .availableCopies(3)
                .issuedCopies(0)
                .build();

        copy = BookCopy.builder()
                .id(100L)
                .book(book)
                .accessionNumber("ACC-2026-1001")
                .barcode("BC1001")
                .status(CopyStatus.AVAILABLE)
                .build();
    }

    @Test
    void testIssueBookSuccess() {
        IssueRequest request = IssueRequest.builder()
                .memberIdentifier("MEM-2026-0001")
                .copyIdentifier("BC1001")
                .build();

        when(memberService.findMemberByIdentifier("MEM-2026-0001")).thenReturn(member);
        when(bookCopyService.findCopyByIdentifier("BC1001")).thenReturn(copy);
        when(userRepository.findAll()).thenReturn(Collections.singletonList(user));
        when(issueTransactionRepository.countByMemberIdAndStatus(10L, TransactionStatus.ISSUED)).thenReturn(0L);
        when(fineService.getPendingFineTotal(10L)).thenReturn(BigDecimal.ZERO);
        when(settingService.getMaxFineLimit()).thenReturn(BigDecimal.valueOf(500));
        when(settingService.getDefaultBorrowDurationDays()).thenReturn(14);
        when(settingService.getMaxRenewalLimit()).thenReturn(2);
        when(settingService.getLibraryName()).thenReturn("Central Library");
        when(holidayService.calculateDueDate(any(), eq(14))).thenReturn(LocalDateTime.now().plusDays(14));

        when(issueTransactionRepository.save(any())).thenAnswer(invocation -> {
            IssueTransaction tx = invocation.getArgument(0);
            tx.setId(1L);
            return tx;
        });

        CirculationReceiptDto receipt = circulationService.issueBook(request);

        assertNotNull(receipt);
        assertEquals("ISSUE", receipt.getReceiptType());
        assertEquals("Clean Code", receipt.getBookTitle());
        assertEquals("MEM-2026-0001", receipt.getMemberCode());
        assertEquals(CopyStatus.ISSUED, copy.getStatus());
        assertEquals(2, book.getAvailableCopies());
        assertEquals(1, book.getIssuedCopies());
    }

    @Test
    void testIssueBookExceedsQuotaThrowsException() {
        IssueRequest request = IssueRequest.builder()
                .memberIdentifier("MEM-2026-0001")
                .copyIdentifier("BC1001")
                .build();

        when(memberService.findMemberByIdentifier("MEM-2026-0001")).thenReturn(member);
        when(bookCopyService.findCopyByIdentifier("BC1001")).thenReturn(copy);
        when(userRepository.findAll()).thenReturn(Collections.singletonList(user));
        when(issueTransactionRepository.countByMemberIdAndStatus(10L, TransactionStatus.ISSUED)).thenReturn(3L); // Reached limit 3

        assertThrows(BadRequestException.class, () -> circulationService.issueBook(request));
    }
}
