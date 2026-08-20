package com.library.service;

import com.library.dto.setting.HolidayDto;
import com.library.entity.Holiday;
import com.library.exception.BadRequestException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.HolidayRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class HolidayService {

    private final HolidayRepository holidayRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<HolidayDto> getAllHolidays() {
        return holidayRepository.findAll().stream()
                .map(this::mapToDto)
                .toList();
    }

    @Transactional
    public HolidayDto createHoliday(HolidayDto dto) {
        if (holidayRepository.existsByHolidayDate(dto.getHolidayDate())) {
            throw new BadRequestException("Holiday already exists on date: " + dto.getHolidayDate());
        }
        Holiday holiday = Holiday.builder()
                .name(dto.getName())
                .holidayDate(dto.getHolidayDate())
                .isRecurring(dto.getIsRecurring() != null && dto.getIsRecurring())
                .description(dto.getDescription())
                .build();
        Holiday saved = holidayRepository.save(holiday);
        auditLogService.logAction("CREATE_HOLIDAY", "Holiday", saved.getId().toString(), "Created holiday " + saved.getName(), null, saved.getHolidayDate().toString());
        return mapToDto(saved);
    }

    @Transactional
    public void deleteHoliday(Long id) {
        Holiday holiday = holidayRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Holiday not found with id: " + id));
        holidayRepository.delete(holiday);
        auditLogService.logAction("DELETE_HOLIDAY", "Holiday", id.toString(), "Deleted holiday " + holiday.getName(), holiday.getName(), null);
    }

    @Transactional(readOnly = true)
    public LocalDateTime calculateDueDate(LocalDateTime startDateTime, int durationDays) {
        LocalDate current = startDateTime.toLocalDate();
        int addedDays = 0;

        List<Holiday> holidays = holidayRepository.findAll();
        Set<LocalDate> holidayDates = holidays.stream().map(Holiday::getHolidayDate).collect(Collectors.toSet());

        while (addedDays < durationDays) {
            current = current.plusDays(1);
            // Skip Sunday
            if (current.getDayOfWeek() == DayOfWeek.SUNDAY) {
                continue;
            }
            // Skip recognized holidays
            if (holidayDates.contains(current)) {
                continue;
            }
            addedDays++;
        }
        return current.atTime(23, 59, 59);
    }

    private HolidayDto mapToDto(Holiday h) {
        return HolidayDto.builder()
                .id(h.getId())
                .name(h.getName())
                .holidayDate(h.getHolidayDate())
                .isRecurring(h.getIsRecurring())
                .description(h.getDescription())
                .createdAt(h.getCreatedAt())
                .build();
    }
}
