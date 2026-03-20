package com.forpath.controller;

import com.forpath.dto.LicenseCheckResult;
import com.forpath.dto.Result;
import com.forpath.entity.License;
import com.forpath.service.LicenseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 系统授权控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/license")
@RequiredArgsConstructor
public class LicenseController {
    
    private final LicenseService licenseService;
    
    /**
     * 检查系统授权状态
     */
    @GetMapping("/check")
    public Result<LicenseCheckResult> checkLicense() {
        LicenseCheckResult result = licenseService.checkLicense();
        return Result.success(result);
    }
    
    /**
     * 获取当前授权信息
     */
    @GetMapping("/info")
    public Result<Map<String, Object>> getLicenseInfo() {
        LicenseCheckResult checkResult = licenseService.checkLicense();
        
        Map<String, Object> info = new HashMap<>();
        info.put("valid", checkResult.isValid());
        info.put("warning", checkResult.isWarning());
        info.put("remainingDays", checkResult.getRemainingDays());
        info.put("message", checkResult.getMessage());
        
        if (checkResult.getLicense() != null) {
            License license = checkResult.getLicense();
            info.put("licenseType", license.getLicenseType());
            info.put("licenseTypeDesc", license.getLicenseType().getDescription());
            info.put("startDate", license.getStartDate());
            info.put("endDate", license.getEndDate());
            info.put("maxUsers", license.getMaxUsers());
            info.put("currentUsers", license.getCurrentUsers());
            info.put("hospitalName", license.getHospitalName());
        }
        
        return Result.success(info);
    }
    
    /**
     * 激活授权
     */
    @PostMapping("/activate")
    public Result<License> activateLicense(
            @RequestParam String licenseKey,
            @RequestParam String hospitalName) {
        
        try {
            License license = licenseService.activateLicense(licenseKey, hospitalName);
            return Result.success(license);
        } catch (Exception e) {
            log.error("授权激活失败", e);
            return Result.error(400, e.getMessage());
        }
    }
    
    /**
     * 创建试用授权（管理员）
     */
    @PostMapping("/trial")
    public Result<License> createTrialLicense(
            @RequestParam String hospitalName,
            @RequestParam String contactPerson,
            @RequestParam String contactPhone) {
        
        try {
            License license = licenseService.createTrialLicense(hospitalName, contactPerson, contactPhone);
            return Result.success(license);
        } catch (Exception e) {
            log.error("创建试用授权失败", e);
            return Result.error(500, e.getMessage());
        }
    }
    
    /**
     * 续期授权（管理员）
     */
    @PostMapping("/{id}/renew")
    public Result<License> renewLicense(
            @PathVariable Long id,
            @RequestParam int days) {
        
        try {
            License license = licenseService.renewLicense(id, days);
            return Result.success(license);
        } catch (Exception e) {
            log.error("授权续期失败", e);
            return Result.error(400, e.getMessage());
        }
    }
}
