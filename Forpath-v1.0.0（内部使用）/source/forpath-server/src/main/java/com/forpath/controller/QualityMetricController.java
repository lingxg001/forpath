package com.forpath.controller;

import com.forpath.dto.Result;
import com.forpath.entity.QualityMetric;
import com.forpath.service.QualityMetricService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * 质控指标控制器
 */
@RestController
@RequestMapping("/api/quality")
@RequiredArgsConstructor
public class QualityMetricController {

    private final QualityMetricService qualityMetricService;

    /**
     * 获取所有质控指标
     */
    @GetMapping("/metrics")
    public Result<List<QualityMetric>> listAll() {
        return Result.success(qualityMetricService.listAll());
    }

    /**
     * 根据ID获取指标
     */
    @GetMapping("/metrics/{id}")
    public Result<QualityMetric> getById(@PathVariable Long id) {
        return Result.success(qualityMetricService.getById(id));
    }

    /**
     * 根据指标编号获取指标
     */
    @GetMapping("/metrics/code/{metricCode}")
    public Result<QualityMetric> getByCode(@PathVariable String metricCode) {
        return Result.success(qualityMetricService.getByCode(metricCode));
    }

    /**
     * 根据分类获取指标
     */
    @GetMapping("/metrics/category/{category}")
    public Result<List<QualityMetric>> listByCategory(@PathVariable String category) {
        return Result.success(qualityMetricService.listByCategory(category));
    }

    /**
     * 获取指标概览统计
     */
    @GetMapping("/overview")
    public Result<Map<String, Object>> getOverviewStatistics() {
        return Result.success(qualityMetricService.getOverviewStatistics());
    }

    /**
     * 获取分类统计
     */
    @GetMapping("/category-stats")
    public Result<List<Map<String, Object>>> getCategoryStatistics() {
        return Result.success(qualityMetricService.getCategoryStatistics());
    }

    /**
     * 获取指标趋势数据
     */
    @GetMapping("/trend/{metricCode}")
    public Result<Map<String, Object>> getTrendData(
            @PathVariable String metricCode,
            @RequestParam(defaultValue = "6") int months) {
        return Result.success(qualityMetricService.getTrendData(metricCode, months));
    }

    /**
     * 初始化指标数据（仅开发测试使用）
     */
    @PostMapping("/init")
    public Result<Void> initializeMetrics() {
        qualityMetricService.initializeMetrics();
        return Result.success();
    }

    /**
     * 更新指标当前值
     */
    @PutMapping("/metrics/{id}/value")
    public Result<QualityMetric> updateCurrentValue(
            @PathVariable Long id,
            @RequestParam BigDecimal currentValue,
            @RequestParam(required = false) Long numerator,
            @RequestParam(required = false) Long denominator) {
        return Result.success(qualityMetricService.updateCurrentValue(id, currentValue, numerator, denominator));
    }

    /**
     * 重新计算所有指标
     */
    @PostMapping("/recalculate")
    public Result<Void> recalculateAllMetrics() {
        qualityMetricService.calculateAndUpdateAllMetrics();
        return Result.success();
    }
}
