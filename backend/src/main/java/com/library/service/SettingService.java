package com.library.service;

import com.library.dto.setting.SettingDto;
import com.library.entity.LibrarySetting;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.LibrarySettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SettingService {

    private final LibrarySettingRepository settingRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<SettingDto> getAllSettings() {
        return settingRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SettingDto> getSettingsByCategory(String category) {
        return settingRepository.findByCategory(category).stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public String getSettingValue(String key, String defaultValue) {
        return settingRepository.findBySettingKey(key)
                .map(LibrarySetting::getSettingValue)
                .orElse(defaultValue);
    }

    @Transactional
    public SettingDto updateSetting(String key, String value) {
        LibrarySetting setting = settingRepository.findBySettingKey(key)
                .orElseThrow(() -> new ResourceNotFoundException("Setting not found with key: " + key));
        String oldValue = setting.getSettingValue();
        setting.setSettingValue(value);
        LibrarySetting saved = settingRepository.save(setting);

        auditLogService.logAction("UPDATE_SETTING", "LibrarySetting", key, "Updated setting value for " + key, oldValue, value);
        return mapToDto(saved);
    }

    // Typed Helpers for Business Rule Engine
    public BigDecimal getDailyFineAmount() {
        return new BigDecimal(getSettingValue("FINE_PER_DAY", "2.00"));
    }

    public BigDecimal getFacultyDailyFineAmount() {
        return new BigDecimal(getSettingValue("FACULTY_FINE_PER_DAY", "1.00"));
    }

    public int getGracePeriodDays() {
        return Integer.parseInt(getSettingValue("FINE_GRACE_PERIOD_DAYS", "1"));
    }

    public int getDefaultBorrowDurationDays() {
        return Integer.parseInt(getSettingValue("DEFAULT_BORROW_DAYS", "14"));
    }

    public int getFacultyBorrowDurationDays() {
        return Integer.parseInt(getSettingValue("FACULTY_BORROW_DAYS", "30"));
    }

    public int getMaxRenewalLimit() {
        return Integer.parseInt(getSettingValue("MAX_RENEWALS_ALLOWED", "2"));
    }

    public BigDecimal getMaxFineLimit() {
        return new BigDecimal(getSettingValue("MAX_FINE_LIMIT", "500.00"));
    }

    public BigDecimal getLostBookMultiplier() {
        return new BigDecimal(getSettingValue("LOST_BOOK_FINE_MULTIPLIER", "1.5"));
    }

    public String getLibraryName() {
        return getSettingValue("LIBRARY_NAME", "Enterprise Central Library");
    }

    private SettingDto mapToDto(LibrarySetting setting) {
        return SettingDto.builder()
                .id(setting.getId())
                .settingKey(setting.getSettingKey())
                .settingValue(setting.getSettingValue())
                .category(setting.getCategory())
                .description(setting.getDescription())
                .updatedAt(setting.getUpdatedAt())
                .build();
    }
}
