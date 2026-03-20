package com.forpath.dto;

import com.forpath.entity.License;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 授权检查结果 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LicenseCheckResult {
    
    private boolean valid;
    private boolean warning;
    private long remainingDays;
    private String message;
    private License license;
    
    public static LicenseCheckResult success(License license) {
        return LicenseCheckResult.builder()
                .valid(true)
                .warning(false)
                .remainingDays(license.getRemainingDays())
                .message("授权有效")
                .license(license)
                .build();
    }
    
    public static LicenseCheckResult fail(String message) {
        return LicenseCheckResult.builder()
                .valid(false)
                .warning(false)
                .remainingDays(0)
                .message(message)
                .build();
    }
    
    public static LicenseCheckResult warning(long remainingDays, String message) {
        return LicenseCheckResult.builder()
                .valid(true)
                .warning(true)
                .remainingDays(remainingDays)
                .message(message)
                .build();
    }
}
