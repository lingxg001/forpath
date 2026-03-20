package com.forpath.entity;

import com.forpath.enums.LicenseStatus;
import com.forpath.enums.LicenseType;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 系统授权实体
 * 管理系统试用期限和授权信息
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "sys_license")
public class License extends BaseEntity {
    
    @Column(unique = true, nullable = false, length = 255)
    private String licenseKey;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private LicenseType licenseType = LicenseType.TRIAL;
    
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private LicenseStatus status = LicenseStatus.ACTIVE;
    
    @Column(nullable = false)
    private LocalDate startDate;
    
    @Column(nullable = false)
    private LocalDate endDate;
    
    private Integer maxUsers = 1;
    
    private Integer currentUsers = 0;
    
    @Column(length = 100)
    private String hospitalName;
    
    @Column(length = 50)
    private String contactPerson;
    
    @Column(length = 20)
    private String contactPhone;
    
    @Column(columnDefinition = "TEXT")
    private String remarks;
    
    /**
     * 检查授权是否有效
     */
    public boolean isValid() {
        if (status != LicenseStatus.ACTIVE) {
            return false;
        }
        LocalDate today = LocalDate.now();
        return !today.isBefore(startDate) && !today.isAfter(endDate);
    }
    
    /**
     * 获取剩余天数
     */
    public long getRemainingDays() {
        if (status != LicenseStatus.ACTIVE) {
            return 0;
        }
        LocalDate today = LocalDate.now();
        if (today.isAfter(endDate)) {
            return 0;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(today, endDate);
    }
    
    /**
     * 是否即将过期（7天内）
     */
    public boolean isExpiringSoon() {
        return isValid() && getRemainingDays() <= 7;
    }
}
