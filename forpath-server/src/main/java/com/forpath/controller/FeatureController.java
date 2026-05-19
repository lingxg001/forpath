package com.forpath.controller;

import com.forpath.annotation.RequireFeature;
import com.forpath.dto.Result;
import com.forpath.entity.Feature;
import com.forpath.service.FeatureService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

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
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            return Result.success(List.of());
        }
        
        // 从权限中提取角色ID
        Set<Long> roleIds = authentication.getAuthorities().stream()
                .map(grantedAuthority -> {
                    String authority = grantedAuthority.getAuthority();
                    if (authority.startsWith("ROLE_")) {
                        try {
                            return Long.parseLong(authority.substring(5));
                        } catch (NumberFormatException e) {
                            return null;
                        }
                    }
                    return null;
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());
        
        if (roleIds.isEmpty()) {
            return Result.success(List.of());
        }
        
        List<String> featureCodes = featureService.getUserFeatureCodes(roleIds);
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
