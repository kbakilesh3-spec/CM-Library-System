package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.member.*;
import com.library.entity.*;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BranchRepository branchRepository;
    private final IssueTransactionRepository issueTransactionRepository;
    private final FineRepository fineRepository;
    private final BarcodeQrService barcodeQrService;
    private final SettingService settingService;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<MemberDto> searchMembers(String search, MemberType type, MemberStatus status, Pageable pageable) {
        Page<Member> page = memberRepository.searchMembers(
                search != null && !search.trim().isEmpty() ? search.trim() : null,
                type,
                status,
                pageable
        );
        List<MemberDto> dtoList = page.getContent().stream().map(this::mapToDto).toList();
        return PageResponse.of(page, dtoList);
    }

    @Transactional(readOnly = true)
    public MemberDto getMemberById(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + id));
        return mapToDto(member);
    }

    @Transactional(readOnly = true)
    public Member findMemberByIdentifier(String identifier) {
        String clean = identifier.trim();
        return memberRepository.findByMemberCode(clean)
                .or(() -> memberRepository.findByBarcode(clean))
                .or(() -> memberRepository.findByQrCode(clean))
                .or(() -> memberRepository.findByEmail(clean))
                .or(() -> {
                    try {
                        Long id = Long.parseLong(clean);
                        return memberRepository.findById(id);
                    } catch (NumberFormatException e) {
                        return java.util.Optional.empty();
                    }
                })
                .orElseThrow(() -> new ResourceNotFoundException("Member not found for identifier: " + identifier));
    }

    @Transactional
    public MemberDto createMember(MemberRequest request) {
        if (memberRepository.existsByEmail(request.getEmail().trim().toLowerCase())) {
            throw new BadRequestException("Member with email " + request.getEmail() + " already exists");
        }

        String memberCode = "MEM-" + LocalDate.now().getYear() + "-" + String.format("%04d", (memberRepository.count() + 1));
        String barcode = "MB" + System.currentTimeMillis() % 1000000;
        String qr = "QR-" + memberCode;

        Branch branch = null;
        if (request.getBranchId() != null) {
            branch = branchRepository.findById(request.getBranchId()).orElse(null);
        } else {
            branch = branchRepository.findAll().stream().findFirst().orElse(null);
        }

        User user = null;
        if (request.isCreateLoginAccount()) {
            if (userRepository.existsByEmailAndDeletedAtIsNull(request.getEmail().trim().toLowerCase())) {
                user = userRepository.findByEmailAndDeletedAtIsNull(request.getEmail().trim().toLowerCase()).orElse(null);
            } else {
                Role memberRole = roleRepository.findByName(RoleType.MEMBER)
                        .orElseThrow(() -> new BadRequestException("Member role not found"));
                String initialPwd = request.getInitialPassword() != null && !request.getInitialPassword().isEmpty()
                        ? request.getInitialPassword()
                        : "Library@123";
                user = User.builder()
                        .email(request.getEmail().trim().toLowerCase())
                        .passwordHash(passwordEncoder.encode(initialPwd))
                        .firstName(request.getFirstName().trim())
                        .lastName(request.getLastName().trim())
                        .phone(request.getPhone())
                        .role(memberRole)
                        .status(UserStatus.ACTIVE)
                        .build();
                user = userRepository.save(user);
            }
        }

        MemberType type = request.getMembershipType() != null ? request.getMembershipType() : MemberType.STUDENT;
        int maxBooks = request.getMaxBooksAllowed() != null ? request.getMaxBooksAllowed() : (type == MemberType.FACULTY ? 10 : 3);
        LocalDate start = request.getStartDate() != null ? request.getStartDate() : LocalDate.now();
        LocalDate expiry = request.getExpiryDate() != null ? request.getExpiryDate() : start.plusYears(1);

        Member member = Member.builder()
                .user(user)
                .memberCode(memberCode)
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(request.getEmail().trim().toLowerCase())
                .phone(request.getPhone())
                .gender(request.getGender())
                .dateOfBirth(request.getDateOfBirth())
                .address(request.getAddress())
                .department(request.getDepartment())
                .course(request.getCourse())
                .yearOfStudy(request.getYearOfStudy())
                .semester(request.getSemester())
                .section(request.getSection())
                .membershipType(type)
                .startDate(start)
                .expiryDate(expiry)
                .maxBooksAllowed(maxBooks)
                .status(MemberStatus.ACTIVE)
                .profileImage(request.getProfileImage())
                .barcode(barcode)
                .qrCode(qr)
                .branch(branch)
                .build();

        Member saved = memberRepository.save(member);
        auditLogService.logAction("CREATE_MEMBER", "Member", saved.getId().toString(), "Created member " + saved.getFullName() + " (" + saved.getMemberCode() + ")", null, saved.getMemberCode());
        return mapToDto(saved);
    }

    @Transactional
    public MemberDto updateMember(Long id, MemberRequest request) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + id));

        member.setFirstName(request.getFirstName().trim());
        member.setLastName(request.getLastName().trim());
        member.setPhone(request.getPhone());
        member.setGender(request.getGender());
        member.setDateOfBirth(request.getDateOfBirth());
        member.setAddress(request.getAddress());
        member.setDepartment(request.getDepartment());
        member.setCourse(request.getCourse());
        member.setYearOfStudy(request.getYearOfStudy());
        member.setSemester(request.getSemester());
        member.setSection(request.getSection());

        if (request.getMembershipType() != null) member.setMembershipType(request.getMembershipType());
        if (request.getMaxBooksAllowed() != null) member.setMaxBooksAllowed(request.getMaxBooksAllowed());
        if (request.getStatus() != null) member.setStatus(request.getStatus());
        if (request.getExpiryDate() != null) member.setExpiryDate(request.getExpiryDate());
        if (request.getProfileImage() != null) member.setProfileImage(request.getProfileImage());

        if (request.getBranchId() != null) {
            member.setBranch(branchRepository.findById(request.getBranchId()).orElse(member.getBranch()));
        }

        Member saved = memberRepository.save(member);
        auditLogService.logAction("UPDATE_MEMBER", "Member", id.toString(), "Updated member profile for " + saved.getFullName(), null, null);
        return mapToDto(saved);
    }

    @Transactional
    public MemberDto renewMembership(Long id, int extendMonths) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + id));

        LocalDate newExpiry = member.getExpiryDate().isBefore(LocalDate.now())
                ? LocalDate.now().plusMonths(extendMonths)
                : member.getExpiryDate().plusMonths(extendMonths);

        member.setExpiryDate(newExpiry);
        member.setStatus(MemberStatus.ACTIVE);
        Member saved = memberRepository.save(member);

        auditLogService.logAction("RENEW_MEMBERSHIP", "Member", id.toString(), "Renewed membership until " + newExpiry, null, newExpiry.toString());
        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public MembershipCardDto getMembershipCard(Long memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + memberId));

        String barcodeBase64 = barcodeQrService.generateBarcodeBase64(member.getBarcode(), 300, 80);
        String qrCodeBase64 = barcodeQrService.generateQrCodeBase64(member.getQrCode(), 150, 150);

        return MembershipCardDto.builder()
                .libraryName(settingService.getLibraryName())
                .memberCode(member.getMemberCode())
                .fullName(member.getFullName())
                .email(member.getEmail())
                .phone(member.getPhone())
                .department(member.getDepartment())
                .membershipType(member.getMembershipType().name())
                .validUntil(member.getExpiryDate())
                .profileImage(member.getProfileImage())
                .barcodeBase64(barcodeBase64)
                .qrCodeBase64(qrCodeBase64)
                .branchName(member.getBranch() != null ? member.getBranch().getName() : "Central Branch")
                .build();
    }

    public MemberDto mapToDto(Member m) {
        long activeLoans = issueTransactionRepository.countByMemberIdAndStatus(m.getId(), TransactionStatus.ISSUED);
        BigDecimal pendingFine = fineRepository.sumPendingFineByMemberId(m.getId());

        return MemberDto.builder()
                .id(m.getId())
                .userId(m.getUser() != null ? m.getUser().getId() : null)
                .memberCode(m.getMemberCode())
                .firstName(m.getFirstName())
                .lastName(m.getLastName())
                .fullName(m.getFullName())
                .email(m.getEmail())
                .phone(m.getPhone())
                .gender(m.getGender())
                .dateOfBirth(m.getDateOfBirth())
                .address(m.getAddress())
                .department(m.getDepartment())
                .course(m.getCourse())
                .yearOfStudy(m.getYearOfStudy())
                .semester(m.getSemester())
                .section(m.getSection())
                .membershipType(m.getMembershipType())
                .startDate(m.getStartDate())
                .expiryDate(m.getExpiryDate())
                .maxBooksAllowed(m.getMaxBooksAllowed())
                .status(m.getStatus())
                .profileImage(m.getProfileImage())
                .barcode(m.getBarcode())
                .qrCode(m.getQrCode())
                .branchId(m.getBranch() != null ? m.getBranch().getId() : null)
                .branchName(m.getBranch() != null ? m.getBranch().getName() : null)
                .activeLoansCount(activeLoans)
                .totalFinesPending(pendingFine != null ? pendingFine.longValue() : 0L)
                .createdAt(m.getCreatedAt())
                .build();
    }
}
