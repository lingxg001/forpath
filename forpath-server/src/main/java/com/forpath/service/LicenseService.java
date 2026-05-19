package com.forpath.service;

import com.forpath.dto.LicenseCheckResult;
import com.forpath.entity.License;
import com.forpath.enums.LicenseStatus;
import com.forpath.enums.LicenseType;
import com.forpath.repository.LicenseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * 系统授权服务
 * 管理系统试用期限和授权验证
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LicenseService {
    
    private final LicenseRepository licenseRepository;

    @Value("${app.license.permanent-license-end-date:2099-12-31}")
    private String permanentLicenseEndDate;
    
    /**
     * 检查系统授权是否有效
     */
    public LicenseCheckResult checkLicense() {
        // 获取当前激活的授权
        List<License> activeLicenses = licenseRepository.findByStatus(LicenseStatus.ACTIVE);
        
        if (activeLicenses.isEmpty()) {
            return LicenseCheckResult.fail("系统未授权，请联系管理员");
        }
        
        License license = activeLicenses.get(0);
        
        // 检查是否过期
        if (!license.isValid()) {
            return LicenseCheckResult.fail("授权已过期，请联系管理员续期");
        }
        
        // 检查用户数限制
        if (license.getMaxUsers() > 0 && license.getCurrentUsers() >= license.getMaxUsers()) {
            return LicenseCheckResult.fail("已达到最大用户数量限制，请联系管理员升级授权");
        }
        
        // 检查是否即将过期
        if (license.isExpiringSoon()) {
            return LicenseCheckResult.warning(license.getRemainingDays(), 
                "授权即将过期，还剩 " + license.getRemainingDays() + " 天，请及时续期");
        }
        
        return LicenseCheckResult.success(license);
    }
    
    /**
     * 获取当前授权信息
     */
    public Optional<License> getCurrentLicense() {
        List<License> licenses = licenseRepository.findByStatus(LicenseStatus.ACTIVE);
        return licenses.isEmpty() ? Optional.empty() : Optional.of(licenses.get(0));
    }
    
    /**
     * 创建试用授权（默认30天）
     */
    @Transactional
    public License createTrialLicense(String hospitalName, String contactPerson, String contactPhone) {
        return createTrialLicense(hospitalName, contactPerson, contactPhone, 
            LicenseType.TRIAL.getDefaultDays());
    }
    
    /**
     * 创建试用授权（指定天数）
     * 支持 3天体验、7天试用、30天完整等灵活时长
     */
    @Transactional
    public License createTrialLicense(String hospitalName, String contactPerson, String contactPhone, 
            int trialDays) {
        // 限制试用天数范围
        if (trialDays < 1 || trialDays > 90) {
            throw new IllegalArgumentException("试用天数必须在1-90天之间");
        }
        
        License license = new License();
        license.setLicenseKey(generateLicenseKey());
        license.setLicenseType(LicenseType.TRIAL);
        license.setStatus(LicenseStatus.ACTIVE);
        license.setStartDate(LocalDate.now());
        license.setEndDate(LocalDate.now().plusDays(trialDays));
        license.setMaxUsers(LicenseType.TRIAL.getDefaultMaxUsers());
        license.setCurrentUsers(0);
        license.setHospitalName(hospitalName);
        license.setContactPerson(contactPerson);
        license.setContactPhone(contactPhone);
        
        return licenseRepository.save(license);
    }
    
    /**
     * 验证并激活授权密钥
     */
    @Transactional
    public License activateLicense(String licenseKey, String hospitalName) {
        Optional<License> optional = licenseRepository.findByLicenseKey(licenseKey);
        
        if (optional.isEmpty()) {
            throw new RuntimeException("无效的授权密钥");
        }
        
        License license = optional.get();
        
        if (license.getStatus() != LicenseStatus.ACTIVE) {
            throw new RuntimeException("授权密钥已被使用或已过期");
        }
        
        license.setHospitalName(hospitalName);
        license.setStartDate(LocalDate.now());
        
        // 根据授权类型设置到期日期
        if (license.getLicenseType().getDefaultDays() > 0) {
            license.setEndDate(LocalDate.now().plusDays(license.getLicenseType().getDefaultDays()));
        } else {
            // 永久授权
            license.setEndDate(LocalDate.parse(permanentLicenseEndDate));
        }
        
        return licenseRepository.save(license);
    }
    
    /**
     * 生成授权密钥
     */
    private String generateLicenseKey() {
        return "FP-" + UUID.randomUUID().toString().toUpperCase().replace("-", "").substring(0, 20);
    }
    
    /**
     * 增加当前用户计数
     */
    @Transactional
    public void incrementUserCount() {
        getCurrentLicense().ifPresent(license -> {
            licenseRepository.incrementUserCount(license.getId());
        });
    }
    
    /**
     * 减少当前用户计数
     */
    @Transactional
    public void decrementUserCount() {
        getCurrentLicense().ifPresent(license -> {
            if (license.getCurrentUsers() > 0) {
                licenseRepository.decrementUserCount(license.getId());
            }
        });
    }
    
    /**
     * 定时任务：检查并更新过期授权
     * 每天凌晨执行
     */
    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void checkExpiredLicenses() {
        log.info("开始检查过期授权...");
        
        List<License> expiredLicenses = licenseRepository.findExpiredLicenses(LocalDate.now());
        
        for (License license : expiredLicenses) {
            license.setStatus(LicenseStatus.EXPIRED);
            licenseRepository.save(license);
            log.info("授权已过期: {}", license.getLicenseKey());
        }
        
        log.info("检查完成，共处理 {} 条过期授权", expiredLicenses.size());
    }
    
    /**
     * 续期授权
     */
    @Transactional
    public License renewLicense(Long licenseId, int days) {
        License license = licenseRepository.findById(licenseId)
            .orElseThrow(() -> new RuntimeException("授权不存在"));
        
        LocalDate newEndDate = license.getEndDate().plusDays(days);
        license.setEndDate(newEndDate);
        license.setStatus(LicenseStatus.ACTIVE);
        
        return licenseRepository.save(license);
    }
}
