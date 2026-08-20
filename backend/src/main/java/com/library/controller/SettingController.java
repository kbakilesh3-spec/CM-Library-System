package com.library.controller;

import com.library.dto.ApiResponse;
import com.library.dto.setting.HolidayDto;
import com.library.dto.setting.SettingDto;
import com.library.service.HolidayService;
import com.library.service.SettingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/settings")
@RequiredArgsConstructor
@Tag(name = "Settings & Rules", description = "Configurable business rules, fine rates, limits, and holiday calendar")
public class SettingController {

    private final SettingService settingService;
    private final HolidayService holidayService;

    @GetMapping
    @Operation(summary = "Get all library settings")
    public ResponseEntity<ApiResponse<List<SettingDto>>> getAllSettings() {
        return ResponseEntity.ok(ApiResponse.success(settingService.getAllSettings()));
    }

    @PutMapping("/{key}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Update a specific setting value")
    public ResponseEntity<ApiResponse<SettingDto>> updateSetting(
            @PathVariable String key,
            @RequestParam String value
    ) {
        return ResponseEntity.ok(ApiResponse.success("Setting updated", settingService.updateSetting(key, value)));
    }

    // Holiday Management
    @GetMapping("/holidays")
    @Operation(summary = "Get list of library holidays")
    public ResponseEntity<ApiResponse<List<HolidayDto>>> getHolidays() {
        return ResponseEntity.ok(ApiResponse.success(holidayService.getAllHolidays()));
    }

    @PostMapping("/holidays")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Add a new holiday to calendar")
    public ResponseEntity<ApiResponse<HolidayDto>> createHoliday(@Valid @RequestBody HolidayDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("Holiday created", holidayService.createHoliday(dto)));
    }

    @DeleteMapping("/holidays/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @Operation(summary = "Delete a holiday from calendar")
    public ResponseEntity<ApiResponse<Void>> deleteHoliday(@PathVariable Long id) {
        holidayService.deleteHoliday(id);
        return ResponseEntity.ok(ApiResponse.success("Holiday deleted", null));
    }
}
