package com.library.config;

import com.library.entity.*;
import com.library.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final MemberRepository memberRepository;
    private final BranchRepository branchRepository;
    private final ShelfLocationRepository shelfLocationRepository;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final CategoryRepository categoryRepository;
    private final BookRepository bookRepository;
    private final BookCopyRepository bookCopyRepository;
    private final IssueTransactionRepository issueTransactionRepository;
    private final ReturnTransactionRepository returnTransactionRepository;
    private final FineRepository fineRepository;
    private final PaymentRepository paymentRepository;
    private final ReservationRepository reservationRepository;
    private final SupplierRepository supplierRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final LibrarySettingRepository settingRepository;
    private final HolidayRepository holidayRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        log.info("Checking if database seeding is required...");
        if (roleRepository.count() > 0 && userRepository.count() > 0 && bookRepository.count() > 0) {
            log.info("Database already seeded. Skipping initial seeding.");
            return;
        }

        log.info("Starting comprehensive LMS enterprise seed data generation...");

        // 1. Roles
        Role superAdminRole = roleRepository.findByName(RoleType.SUPER_ADMIN).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.SUPER_ADMIN).description("Complete system control and administration").build()));
        Role librarianRole = roleRepository.findByName(RoleType.LIBRARIAN).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.LIBRARIAN).description("Full circulation, catalog, fines, and acquisition management").build()));
        Role assistantRole = roleRepository.findByName(RoleType.ASSISTANT_LIBRARIAN).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.ASSISTANT_LIBRARIAN).description("Circulation desk search, issue, return and reservations").build()));
        Role memberRole = roleRepository.findByName(RoleType.MEMBER).orElseGet(() ->
                roleRepository.save(Role.builder().name(RoleType.MEMBER).description("Library student / faculty member").build()));

        // 2. Settings
        seedSettings();

        // 3. Holidays
        seedHolidays();

        // 4. Branches & Shelves
        Branch mainBranch = branchRepository.save(Branch.builder()
                .name("CM Central Library")
                .code("CM-01")
                .address("CM University Campus, Central Block")
                .phone("+91-9876543210")
                .email("library@cminstitute.edu")
                .managerName("Dr. Alistair Vance")
                .openingTime("08:00 AM")
                .closingTime("10:00 PM")
                .status("ACTIVE")
                .build());

        Branch engBranch = branchRepository.save(Branch.builder()
                .name("Engineering & Technology Library")
                .code("ENG-02")
                .address("Engineering Block 3, Tech Park")
                .phone("+91-9876543211")
                .email("englibrary@university.edu")
                .managerName("Prof. Sarah Jenkins")
                .openingTime("08:30 AM")
                .closingTime("08:00 PM")
                .status("ACTIVE")
                .build());

        ShelfLocation shelfCS = shelfLocationRepository.save(ShelfLocation.builder().branch(mainBranch).floor("2nd").section("CS").rack("R-01").shelf("S-01").description("Algorithms & Architecture").capacity(60).build());
        ShelfLocation shelfSE = shelfLocationRepository.save(ShelfLocation.builder().branch(mainBranch).floor("2nd").section("CS").rack("R-02").shelf("S-03").description("Software Design & Patterns").capacity(60).build());
        ShelfLocation shelfMath = shelfLocationRepository.save(ShelfLocation.builder().branch(mainBranch).floor("1st").section("MATH").rack("R-05").shelf("S-02").description("Applied Mathematics & Probability").capacity(50).build());
        ShelfLocation shelfLit = shelfLocationRepository.save(ShelfLocation.builder().branch(mainBranch).floor("3rd").section("LIT").rack("R-10").shelf("S-04").description("World Literature & Classics").capacity(40).build());

        // 5. Users
        User adminUser = userRepository.save(User.builder()
                .email("admin@library.com")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .firstName("Alexander")
                .lastName("Pierce")
                .phone("+91-9988776655")
                .role(superAdminRole)
                .status(UserStatus.ACTIVE)
                .build());

        User librarianUser = userRepository.save(User.builder()
                .email("librarian@library.com")
                .passwordHash(passwordEncoder.encode("Librarian@123"))
                .firstName("Eleanor")
                .lastName("Vance")
                .phone("+91-9988776656")
                .role(librarianRole)
                .status(UserStatus.ACTIVE)
                .build());

        User assistantUser = userRepository.save(User.builder()
                .email("assistant@library.com")
                .passwordHash(passwordEncoder.encode("Assistant@123"))
                .firstName("Marcus")
                .lastName("Brody")
                .phone("+91-9988776657")
                .role(assistantRole)
                .status(UserStatus.ACTIVE)
                .build());

        User studentUser = userRepository.save(User.builder()
                .email("student@library.com")
                .passwordHash(passwordEncoder.encode("Student@123"))
                .firstName("Aarav")
                .lastName("Sharma")
                .phone("+91-9123456780")
                .role(memberRole)
                .status(UserStatus.ACTIVE)
                .build());

        User facultyUser = userRepository.save(User.builder()
                .email("faculty@library.com")
                .passwordHash(passwordEncoder.encode("Faculty@123"))
                .firstName("Dr. Ramesh")
                .lastName("Gupta")
                .phone("+91-9123456781")
                .role(memberRole)
                .status(UserStatus.ACTIVE)
                .build());

        // 6. Members
        Member studentMember = memberRepository.save(Member.builder()
                .user(studentUser)
                .memberCode("MEM-2026-0001")
                .firstName("Aarav")
                .lastName("Sharma")
                .email("student@library.com")
                .phone("+91-9123456780")
                .gender("Male")
                .dateOfBirth(LocalDate.of(2003, 5, 14))
                .address("Hostel Block 4, Room 302, University Campus")
                .department("Computer Science and Engineering")
                .course("B.Tech CSE")
                .yearOfStudy("3rd")
                .semester("6th")
                .section("A")
                .membershipType(MemberType.STUDENT)
                .startDate(LocalDate.now().minusMonths(6))
                .expiryDate(LocalDate.now().plusMonths(6))
                .maxBooksAllowed(3)
                .status(MemberStatus.ACTIVE)
                .barcode("MB100001")
                .qrCode("QR-MEM-2026-0001")
                .branch(mainBranch)
                .build());

        Member facultyMember = memberRepository.save(Member.builder()
                .user(facultyUser)
                .memberCode("MEM-2026-0002")
                .firstName("Dr. Ramesh")
                .lastName("Gupta")
                .email("faculty@library.com")
                .phone("+91-9123456781")
                .gender("Male")
                .dateOfBirth(LocalDate.of(1978, 11, 23))
                .address("Faculty Quarter F-12, Green Enclave")
                .department("Information Technology")
                .course("Professor & Head")
                .yearOfStudy("Faculty")
                .membershipType(MemberType.FACULTY)
                .startDate(LocalDate.now().minusYears(1))
                .expiryDate(LocalDate.now().plusYears(4))
                .maxBooksAllowed(10)
                .status(MemberStatus.ACTIVE)
                .barcode("MB100002")
                .qrCode("QR-MEM-2026-0002")
                .branch(mainBranch)
                .build());

        Member member3 = memberRepository.save(Member.builder()
                .memberCode("MEM-2026-0003")
                .firstName("Priya")
                .lastName("Nair")
                .email("priya.nair@student.edu")
                .phone("+91-9123456782")
                .gender("Female")
                .dateOfBirth(LocalDate.of(2004, 2, 10))
                .address("Girls Hostel 2, Room 104")
                .department("Data Science & AI")
                .course("B.Tech AI")
                .yearOfStudy("2nd")
                .semester("4th")
                .membershipType(MemberType.STUDENT)
                .startDate(LocalDate.now().minusMonths(4))
                .expiryDate(LocalDate.now().plusMonths(8))
                .maxBooksAllowed(3)
                .status(MemberStatus.ACTIVE)
                .barcode("MB100003")
                .qrCode("QR-MEM-2026-0003")
                .branch(mainBranch)
                .build());

        // 7. Authors
        Author knuth = authorRepository.save(Author.builder().name("Donald E. Knuth").country("USA").biography("Legendary computer scientist, mathematician and author of The Art of Computer Programming.").build());
        Author uncleBob = authorRepository.save(Author.builder().name("Robert C. Martin").country("USA").biography("Software engineer, co-author of Agile Manifesto, author of Clean Code and Clean Architecture.").build());
        Author bloch = authorRepository.save(Author.builder().name("Joshua Bloch").country("USA").biography("Software engineer, formerly chief Java architect at Google and author of Effective Java.").build());
        Author fowler = authorRepository.save(Author.builder().name("Martin Fowler").country("UK").biography("Software author, chief scientist at Thoughtworks, pioneer in refactoring and microservices.").build());
        Author cormen = authorRepository.save(Author.builder().name("Thomas H. Cormen").country("USA").biography("Professor of computer science and co-author of Introduction to Algorithms (CLRS).").build());
        Author orwell = authorRepository.save(Author.builder().name("George Orwell").country("UK").biography("Renowned novelist and essayist, author of 1984 and Animal Farm.").build());
        Author harari = authorRepository.save(Author.builder().name("Yuval Noah Harari").country("Israel").biography("Historian, philosopher and author of international bestsellers Sapiens and Homo Deus.").build());
        Author rowling = authorRepository.save(Author.builder().name("J.K. Rowling").country("UK").biography("British author, creator of the Harry Potter fantasy universe.").build());
        Author feynman = authorRepository.save(Author.builder().name("Richard P. Feynman").country("USA").biography("Nobel Prize-winning theoretical physicist and extraordinary educator.").build());

        // 8. Publishers
        Publisher oreilly = publisherRepository.save(Publisher.builder().name("O'Reilly Media").website("https://oreilly.com").email("info@oreilly.com").phone("+1-707-827-7000").address("Sebastopol, CA, USA").build());
        Publisher pearson = publisherRepository.save(Publisher.builder().name("Pearson Education").website("https://pearson.com").email("support@pearson.com").phone("+1-800-848-9500").address("London, UK").build());
        Publisher mitPress = publisherRepository.save(Publisher.builder().name("The MIT Press").website("https://mitpress.mit.edu").email("mitpress-orders@mit.edu").phone("+1-617-253-5646").address("Cambridge, MA, USA").build());
        Publisher addison = publisherRepository.save(Publisher.builder().name("Addison-Wesley Professional").website("https://informit.com").email("contact@informit.com").phone("+1-800-428-5331").address("Boston, MA, USA").build());
        Publisher penguin = publisherRepository.save(Publisher.builder().name("Penguin Random House").website("https://penguinrandomhouse.com").email("queries@penguin.com").phone("+1-212-782-9000").address("New York, NY, USA").build());

        // 9. Categories
        Category cs = categoryRepository.save(Category.builder().name("Computer Science").code("CS").description("Software, Algorithms, Networking and Hardware").build());
        Category algorithms = categoryRepository.save(Category.builder().name("Algorithms & Data Structures").code("CS-ALGO").parent(cs).build());
        Category se = categoryRepository.save(Category.builder().name("Software Engineering").code("CS-SE").parent(cs).build());
        Category lit = categoryRepository.save(Category.builder().name("Literature & Classics").code("LIT").description("Fiction, Novels and World Classics").build());
        Category science = categoryRepository.save(Category.builder().name("Physics & Pure Sciences").code("SCI").description("Theoretical and Applied Sciences").build());
        Category history = categoryRepository.save(Category.builder().name("History & Philosophy").code("HIST").description("World History, Civilization and Culture").build());

        // 10. Books & Physical Copies
        List<BookSeedData> seedBooks = List.of(
                new BookSeedData("978-0132350884", "Clean Code: A Handbook of Agile Software Craftsmanship", "A handbook of agile craftsmanship", uncleBob, addison, se, 2008, 464, 599.00, shelfSE, 4, "https://images.unsplash.com/photo-1532012164546-f432f2e37b29?w=300"),
                new BookSeedData("978-0134685991", "Effective Java", "Best practices for the Java Platform", bloch, addison, se, 2018, 416, 750.00, shelfSE, 5, "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300"),
                new BookSeedData("978-0262033848", "Introduction to Algorithms (CLRS)", "Comprehensive foundation of modern algorithms", cormen, mitPress, algorithms, 2009, 1312, 1250.00, shelfCS, 4, "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300"),
                new BookSeedData("978-0201633610", "Design Patterns: Elements of Reusable Object-Oriented Software", "Gang of Four Software Patterns", fowler, addison, se, 1994, 416, 680.00, shelfSE, 3, "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300"),
                new BookSeedData("978-0321125217", "Domain-Driven Design: Tackling Complexity in the Heart of Software", "Tackling software complexity", uncleBob, addison, se, 2003, 560, 890.00, shelfSE, 3, "https://images.unsplash.com/photo-1507842229451-79b1be88688a?w=300"),
                new BookSeedData("978-0062316097", "Sapiens: A Brief History of Humankind", "From ancient ancestors to modern masters", harari, penguin, history, 2014, 464, 450.00, shelfLit, 4, "https://images.unsplash.com/photo-1495640388908-05fa85288e61?w=300"),
                new BookSeedData("978-0451524935", "1984", "Classic dystopian masterpiece", orwell, penguin, lit, 1949, 328, 299.00, shelfLit, 5, "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300"),
                new BookSeedData("978-0465023820", "Six Easy Pieces: Essentials of Physics", "Fundamentals explained by its most brilliant teacher", feynman, pearson, science, 1995, 176, 350.00, shelfMath, 3, "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=300"),
                new BookSeedData("978-0439708180", "Harry Potter and the Sorcerer's Stone", "Book 1 of the magical saga", rowling, penguin, lit, 1997, 309, 399.00, shelfLit, 4, "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=300"),
                new BookSeedData("978-0201896831", "The Art of Computer Programming, Vol 1: Fundamental Algorithms", "The definitive treatise on computing algorithms", knuth, addison, algorithms, 1997, 672, 1499.00, shelfCS, 3, "https://images.unsplash.com/photo-1463320726281-696a485928c7?w=300")
        );

        List<Book> createdBooks = new ArrayList<>();
        List<BookCopy> allCreatedCopies = new ArrayList<>();

        long copyGlobalIdx = 1000;
        for (BookSeedData item : seedBooks) {
            Book book = Book.builder()
                    .isbn(item.isbn)
                    .title(item.title)
                    .subtitle(item.subtitle)
                    .publisher(item.publisher)
                    .publicationYear(item.year)
                    .category(item.category)
                    .pages(item.pages)
                    .price(BigDecimal.valueOf(item.price))
                    .coverImage(item.coverUrl)
                    .branch(mainBranch)
                    .authors(new HashSet<>(Collections.singletonList(item.author)))
                    .totalCopies(item.copiesCount)
                    .availableCopies(item.copiesCount)
                    .issuedCopies(0)
                    .reservedCopies(0)
                    .damagedCopies(0)
                    .lostCopies(0)
                    .status("ACTIVE")
                    .build();

            Book savedBook = bookRepository.save(book);
            createdBooks.add(savedBook);

            for (int i = 1; i <= item.copiesCount; i++) {
                copyGlobalIdx++;
                String acc = String.format("ACC-2026-%04d", copyGlobalIdx);
                String bc = "BC" + copyGlobalIdx;
                String qr = "QR-" + acc;

                BookCopy copy = BookCopy.builder()
                        .book(savedBook)
                        .accessionNumber(acc)
                        .barcode(bc)
                        .qrCode(qr)
                        .purchaseDate(LocalDate.now().minusMonths(2))
                        .purchasePrice(savedBook.getPrice())
                        .shelfLocation(item.shelfLocation)
                        .condition(CopyCondition.GOOD)
                        .status(CopyStatus.AVAILABLE)
                        .branch(mainBranch)
                        .build();
                allCreatedCopies.add(copy);
            }
        }
        bookCopyRepository.saveAll(allCreatedCopies);

        // 11. Create sample Circulation Transactions (Active loans, Overdue loans, Returns)
        if (!allCreatedCopies.isEmpty()) {
            // Loan 1: Active on-time loan to Student
            BookCopy copy1 = allCreatedCopies.get(0);
            copy1.setStatus(CopyStatus.ISSUED);
            bookCopyRepository.save(copy1);
            Book book1 = copy1.getBook();
            book1.setAvailableCopies(book1.getAvailableCopies() - 1);
            book1.setIssuedCopies(book1.getIssuedCopies() + 1);
            bookRepository.save(book1);

            IssueTransaction tx1 = issueTransactionRepository.save(IssueTransaction.builder()
                    .transactionNumber("ISS-2026-0001")
                    .member(studentMember)
                    .bookCopy(copy1)
                    .issuedBy(librarianUser)
                    .issueDate(LocalDateTime.now().minusDays(5))
                    .dueDate(LocalDateTime.now().plusDays(9))
                    .renewalCount(0)
                    .maxRenewals(2)
                    .status(TransactionStatus.ISSUED)
                    .build());

            // Loan 2: Overdue loan to Student
            BookCopy copy2 = allCreatedCopies.get(1);
            copy2.setStatus(CopyStatus.ISSUED);
            bookCopyRepository.save(copy2);
            Book book2 = copy2.getBook();
            book2.setAvailableCopies(book2.getAvailableCopies() - 1);
            book2.setIssuedCopies(book2.getIssuedCopies() + 1);
            bookRepository.save(book2);

            IssueTransaction tx2 = issueTransactionRepository.save(IssueTransaction.builder()
                    .transactionNumber("ISS-2026-0002")
                    .member(studentMember)
                    .bookCopy(copy2)
                    .issuedBy(librarianUser)
                    .issueDate(LocalDateTime.now().minusDays(20))
                    .dueDate(LocalDateTime.now().minusDays(6)) // 6 days overdue
                    .renewalCount(1)
                    .maxRenewals(2)
                    .status(TransactionStatus.OVERDUE)
                    .build());

            // Create fine for overdue loan 2 (6 days * ₹2 = ₹12)
            Fine fine1 = fineRepository.save(Fine.builder()
                    .member(studentMember)
                    .issueTransaction(tx2)
                    .amount(BigDecimal.valueOf(12.00))
                    .balance(BigDecimal.valueOf(12.00))
                    .reason(FineReason.OVERDUE)
                    .status(FineStatus.PENDING)
                    .build());

            // Loan 3: Returned loan with settled payment
            BookCopy copy3 = allCreatedCopies.get(2);
            IssueTransaction tx3 = issueTransactionRepository.save(IssueTransaction.builder()
                    .transactionNumber("ISS-2026-0003")
                    .member(facultyMember)
                    .bookCopy(copy3)
                    .issuedBy(librarianUser)
                    .issueDate(LocalDateTime.now().minusDays(40))
                    .dueDate(LocalDateTime.now().minusDays(10))
                    .returnDate(LocalDateTime.now().minusDays(8))
                    .renewalCount(0)
                    .maxRenewals(2)
                    .status(TransactionStatus.RETURNED)
                    .build());

            returnTransactionRepository.save(ReturnTransaction.builder()
                    .issueTransaction(tx3)
                    .returnedBy(librarianUser)
                    .returnDate(LocalDateTime.now().minusDays(8))
                    .overdueDays(2)
                    .fineAmount(BigDecimal.valueOf(2.00))
                    .bookCondition(CopyCondition.GOOD)
                    .remarks("Returned in clean condition")
                    .build());

            Fine fine2 = fineRepository.save(Fine.builder()
                    .member(facultyMember)
                    .issueTransaction(tx3)
                    .amount(BigDecimal.valueOf(2.00))
                    .balance(BigDecimal.ZERO)
                    .reason(FineReason.OVERDUE)
                    .status(FineStatus.PAID)
                    .build());

            paymentRepository.save(Payment.builder()
                    .fine(fine2)
                    .member(facultyMember)
                    .amountPaid(BigDecimal.valueOf(2.00))
                    .paymentMethod(PaymentMethod.CASH)
                    .receiptNumber("RCP-2026-0001")
                    .collectedBy(librarianUser)
                    .paymentDate(LocalDateTime.now().minusDays(8))
                    .build());
        }

        // 12. Suppliers & Purchase Orders
        Supplier supplier1 = supplierRepository.save(Supplier.builder()
                .companyName("Eastern Book Distributors Pvt Ltd")
                .contactPerson("Virendra Swarup")
                .email("sales@easternbooks.com")
                .phone("+91-11-23274500")
                .address("Ansari Road, Daryaganj, New Delhi")
                .taxId("GSTIN07AAACE1234F1Z5")
                .bankDetails("HDFC Bank, Acc: 50200012345678, IFSC: HDFC0000001")
                .status("ACTIVE")
                .build());

        PurchaseOrder po = purchaseOrderRepository.save(PurchaseOrder.builder()
                .poNumber("PO-2026-0001")
                .supplier(supplier1)
                .orderDate(LocalDate.now().minusDays(15))
                .expectedDate(LocalDate.now().plusDays(10))
                .totalAmount(BigDecimal.valueOf(25000.00))
                .discount(BigDecimal.valueOf(2500.00))
                .tax(BigDecimal.valueOf(1125.00))
                .finalAmount(BigDecimal.valueOf(23625.00))
                .fundingSource("UGC Academic Grant 2026")
                .status(POStatus.APPROVED)
                .createdBy(adminUser)
                .build());

        purchaseItemRepository.save(PurchaseItem.builder()
                .purchaseOrder(po)
                .bookTitle("Designing Data-Intensive Applications")
                .isbn("978-1449373320")
                .quantity(10)
                .unitPrice(BigDecimal.valueOf(1250.00))
                .totalPrice(BigDecimal.valueOf(12500.00))
                .build());

        // 13. Audit Log entries
        auditLogRepository.save(AuditLog.builder()
                .userEmail("admin@library.com")
                .action("SYSTEM_INITIALIZATION")
                .entityName("System")
                .description("Initial enterprise schema and seed dataset loaded successfully")
                .timestamp(LocalDateTime.now())
                .build());

        log.info("Comprehensive LMS enterprise seed data generation completed successfully!");
    }

    private void seedSettings() {
        List<LibrarySetting> settings = List.of(
                new LibrarySetting(null, "LIBRARY_NAME", "CM Library", "General", "Official library institution name", null),
                new LibrarySetting(null, "FINE_PER_DAY", "2.00", "Fines", "Daily fine rate for student members in ₹", null),
                new LibrarySetting(null, "FACULTY_FINE_PER_DAY", "1.00", "Fines", "Daily fine rate for faculty members in ₹", null),
                new LibrarySetting(null, "FINE_GRACE_PERIOD_DAYS", "1", "Fines", "Grace period in days before fine applies", null),
                new LibrarySetting(null, "MAX_FINE_LIMIT", "500.00", "Fines", "Maximum fine threshold before borrowing is blocked", null),
                new LibrarySetting(null, "LOST_BOOK_FINE_MULTIPLIER", "1.5", "Fines", "Replacement charge multiplier for lost books", null),
                new LibrarySetting(null, "DEFAULT_BORROW_DAYS", "14", "Circulation", "Standard student loan duration in days", null),
                new LibrarySetting(null, "FACULTY_BORROW_DAYS", "30", "Circulation", "Faculty loan duration in days", null),
                new LibrarySetting(null, "MAX_RENEWALS_ALLOWED", "2", "Circulation", "Maximum renewals allowed per issue", null),
                new LibrarySetting(null, "RESERVATION_EXPIRY_HOURS", "48", "Reservations", "Pickup hold window for ready reservations in hours", null)
        );
        settingRepository.saveAll(settings);
    }

    private void seedHolidays() {
        int year = LocalDate.now().getYear();
        List<Holiday> holidays = List.of(
                new Holiday(null, "New Year's Day", LocalDate.of(year, 1, 1), true, "National Holiday", null),
                new Holiday(null, "Republic Day", LocalDate.of(year, 1, 26), true, "National Holiday", null),
                new Holiday(null, "Independence Day", LocalDate.of(year, 8, 15), true, "National Holiday", null),
                new Holiday(null, "Mahatma Gandhi Jayanti", LocalDate.of(year, 10, 2), true, "National Holiday", null),
                new Holiday(null, "Christmas Day", LocalDate.of(year, 12, 25), true, "Public Holiday", null)
        );
        holidayRepository.saveAll(holidays);
    }

    private record BookSeedData(
            String isbn, String title, String subtitle, Author author, Publisher publisher,
            Category category, int year, int pages, double price, ShelfLocation shelfLocation,
            int copiesCount, String coverUrl
    ) {}
}
