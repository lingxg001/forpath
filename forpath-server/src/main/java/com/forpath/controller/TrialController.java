package com.forpath.controller;

import com.forpath.dto.Result;
import com.forpath.entity.License;
import com.forpath.service.LicenseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 试用控制器
 * 简化的一键试用功能
 */
@Slf4j
@RestController
@RequestMapping("/api/trial")
@RequiredArgsConstructor
public class TrialController {
    
    private final LicenseService licenseService;
    
    /**
     * 检查是否可以试用
     */
    @GetMapping("/check")
    public Result<Map<String, Object>> checkTrial() {
        Map<String, Object> result = new HashMap<>();
        
        // 检查是否已有授权
        var licenseOpt = licenseService.getCurrentLicense();
        
        if (licenseOpt.isPresent()) {
            License license = licenseOpt.get();
            result.put("canTrial", false);
            result.put("message", "已有授权: " + license.getLicenseType().getDescription());
            result.put("hasLicense", true);
        } else {
            result.put("canTrial", true);
            result.put("message", "可以开始试用");
            result.put("hasLicense", false);
        }
        
        return Result.success(result);
    }
    
    /**
     * 一键开始试用
     * 支持指定试用天数：3天体验、7天试用、30天完整
     */
    @PostMapping("/start")
    public Result<Map<String, Object>> startTrial(@RequestParam(defaultValue = "30") int days) {
        try {
            // 限制试用天数范围
            if (days < 1 || days > 90) {
                return Result.error(400, "试用天数必须在1-90天之间");
            }
            
            // 检查是否已有授权
            var licenseOpt = licenseService.getCurrentLicense();
            if (licenseOpt.isPresent()) {
                License existing = licenseOpt.get();
                return Result.success(Map.of(
                    "success", true,
                    "message", "您已有授权: " + existing.getLicenseType().getDescription(),
                    "remainingDays", existing.getRemainingDays(),
                    "licenseType", existing.getLicenseType()
                ));
            }
            
            // 创建试用授权
            License license = licenseService.createTrialLicense(
                "试用机构",
                "试用用户",
                "",
                days
            );
            
            log.info("试用授权创建成功: {}, 有效期{}天", license.getLicenseKey(), days);
            
            return Result.success(Map.of(
                "success", true,
                "message", "试用已开始，有效期" + days + "天",
                "remainingDays", days,
                "licenseKey", license.getLicenseKey(),
                "endDate", license.getEndDate(),
                "trialDays", days
            ));
            
        } catch (Exception e) {
            log.error("创建试用授权失败", e);
            return Result.error(500, "创建试用授权失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取试用状态
     */
    @GetMapping("/status")
    public Result<Map<String, Object>> getTrialStatus() {
        Map<String, Object> result = new HashMap<>();
        
        var licenseOpt = licenseService.getCurrentLicense();
        
        if (licenseOpt.isEmpty()) {
            result.put("status", "NO_LICENSE");
            result.put("message", "未激活");
            return Result.success(result);
        }
        
        License license = licenseOpt.get();
        
        if (!license.isValid()) {
            result.put("status", "EXPIRED");
            result.put("message", "已过期");
            return Result.success(result);
        }
        
        result.put("status", "ACTIVE");
        result.put("licenseType", license.getLicenseType());
        result.put("licenseTypeDesc", license.getLicenseType().getDescription());
        result.put("remainingDays", license.getRemainingDays());
        result.put("isTrial", license.getLicenseType().name().equals("TRIAL"));
        result.put("message", license.isExpiringSoon() ? "即将过期" : "正常使用");
        
        return Result.success(result);
    }
}
