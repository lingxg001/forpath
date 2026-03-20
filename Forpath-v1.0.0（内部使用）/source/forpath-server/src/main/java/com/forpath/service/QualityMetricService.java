package com.forpath.service;

import com.forpath.entity.QualityMetric;

import java.util.List;
import java.util.Map;

/**
 * 质控指标服务接口
 */
public interface QualityMetricService {

    /**
     * 获取所有质控指标
     */
    List<QualityMetric> listAll();

    /**
     * 根据ID获取指标
     */
    QualityMetric getById(Long id);

    /**
     * 根据指标编号获取指标
     */
    QualityMetric getByCode(String metricCode);

    /**
     * 根据分类获取指标
     */
    List<QualityMetric> listByCategory(String category);

    /**
     * 初始化13项质控指标
     */
    void initializeMetrics();

    /**
     * 更新指标当前值
     */
    QualityMetric updateCurrentValue(Long id, java.math.BigDecimal currentValue, Long numerator, Long denominator);

    /**
     * 获取指标概览统计
     */
    Map<String, Object> getOverviewStatistics();

    /**
     * 获取分类统计
     */
    List<Map<String, Object>> getCategoryStatistics();

    /**
     * 计算并更新所有指标
     */
    void calculateAndUpdateAllMetrics();

    /**
     * 获取指标月度趋势数据
     */
    Map<String, Object> getTrendData(String metricCode, int months);
}
