package com.forpath.controller;

import com.forpath.annotation.RequireFeature;
import com.forpath.dto.Result;
import com.forpath.entity.Feature;
import com.forpath.service.FeatureService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 功能权限控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/features")
@RequiredArgsConstructor
public class FeatureController {
    
    private final FeatureService featureService;
    
    /**
     * 获取所有功能模块
     */
    @GetMapping
    public Result<List<Feature>> getAllFeatures() {
        List<Feature> features = featureService.getAllFeatures();
        return Result.success(features);
    }
    
    /**
     * 获取当前授权可用的功能列表
     */
    @GetMapping("/current")
    public Result<List<Feature>> getCurrentFeatures() {
        List<Feature> features = featureService.getCurrentFeatures();
        return Result.success(features);
    }
    
    /**
     * 获取用户的功能权限列表
     */
    @GetMapping("/my-features")
    public Result<List<String>> getMyFeatures() {
        // 从 SecurityContext 获取用户角色
        // 简化实现，实际应从 Token 或 SecurityContext 获取
        List<String> featureCodes = List.of(
            "DASHBOARD",
            "PERSONNEL_MANAGEMENT",
            "EQUIPMENT_MANAGEMENT",
            "QUALITY_CONTROL",
            "DOCUMENT_MANAGEMENT"
        );
        return Result.success(featureCodes);
    }
    
    /**
     * 检查功能是否可用
     */
    @GetMapping("/check/{featureCode}")
    public Result<Map<String, Boolean>> checkFeature(@PathVariable String featureCode) {
        boolean available = featureService.isFeatureAvailable(featureCode);
        return Result.success(Map.of("available", available));
    }
    
    /**
     * 初始化默认功能（管理员）
     */
    @PostMapping("/init")
    public Result<Void> initFeatures() {
        featureService.initDefaultFeatures();
        return Result.success();
    }
    
    /**
     * 分配角色功能权限（管理员）
     */
    @PostMapping("/role/{roleId}/assign")
    public Result<Void> assignRoleFeatures(
            @PathVariable Long roleId,
            @RequestBody List<Long> featureIds) {
        
        featureService.batchAssignRoleFeatures(roleId, featureIds);
        return Result.success();
    }
    
    /**
     * 受保护的功能示例 - 需要高级分析权限
     */
    @GetMapping("/advanced-analytics")
    @RequireFeature("ADVANCED_ANALYTICS")
    public Result<String> advancedAnalytics() {
        return Result.success("高级分析功能数据");
    }
}
