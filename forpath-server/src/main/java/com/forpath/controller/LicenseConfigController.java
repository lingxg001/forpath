package com.forpath.controller;

import com.forpath.dto.LicenseFeatureConfigDTO;
import com.forpath.dto.Result;
import com.forpath.enums.LicenseType;
import com.forpath.service.LicenseConfigService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 授权配置控制器
 * 管理各授权版本的功能配置
 */
@Slf4j
@RestController
@RequestMapping("/api/license-config")
@RequiredArgsConstructor
public class LicenseConfigController {
    
    private final LicenseConfigService licenseConfigService;
    
    /**
     * 获取指定授权版本的功能配置
     */
    @GetMapping("/features/{licenseType}")
    public Result<LicenseFeatureConfigDTO> getFeatureConfig(@PathVariable String licenseType) {
        try {
            LicenseType type = LicenseType.valueOf(licenseType.toUpperCase());
            LicenseFeatureConfigDTO config = licenseConfigService.getLicenseFeatureConfig(type);
            return Result.success(config);
        } catch (Exception e) {
            log.error("获取授权功能配置失败", e);
            return Result.error(500, "获取配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 保存授权版本功能配置
     */
    @PostMapping("/features")
    public Result<Void> saveFeatureConfig(@RequestBody LicenseFeatureConfigDTO config) {
        try {
            licenseConfigService.saveLicenseFeatureConfig(config);
            return Result.success();
        } catch (Exception e) {
            log.error("保存授权功能配置失败", e);
            return Result.error(500, "保存配置失败: " + e.getMessage());
        }
    }
    
    /**
     * 初始化默认配置
     */
    @PostMapping("/init-default")
    public Result<Void> initDefaultConfig() {
        try {
            licenseConfigService.initDefaultFeatureConfig();
            return Result.success();
        } catch (Exception e) {
            log.error("初始化默认配置失败", e);
            return Result.error(500, "初始化失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取所有授权类型列表
     */
    @GetMapping("/license-types")
    public Result<List<Map<String, String>>> getLicenseTypes() {
        List<Map<String, String>> types = Arrays.stream(LicenseType.values())
            .map(type -> Map.of(
                "code", type.name(),
                "name", type.getDescription(),
                "defaultDays", String.valueOf(type.getDefaultDays()),
                "defaultMaxUsers", String.valueOf(type.getDefaultMaxUsers())
            ))
            .collect(Collectors.toList());
        return Result.success(types);
    }
}
