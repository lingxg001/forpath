package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * 质控指标实体类
 * 《病理专业医疗质量控制指标（2024版）》13项核心指标
 */
@Data
@Entity
@EqualsAndHashCode(callSuper = true)
@Table(name = "quality_metrics")
public class QualityMetric extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 指标编号：PATH-01 ~ PATH-13
     */
    @Column(name = "metric_code", nullable = false, unique = true, length = 20)
    private String metricCode;

    /**
     * 指标名称
     */
    @Column(name = "metric_name", nullable = false, length = 200)
    private String metricName;

    /**
     * 指标分类
     * 资源配置/标本质量/制片质量/诊断及时性/分子病理/室间质评/诊断准确性
     */
    @Column(nullable = false, length = 50)
    private String category;

    /**
     * 指标分类颜色标识
     * purple/success/warning/info/pink
     */
    @Column(name = "category_color", length = 20)
    private String categoryColor;

    /**
     * 指标定义
     */
    @Column(length = 1000)
    private String definition;

    /**
     * 计算公式
     */
    @Column(length = 500)
    private String formula;

    /**
     * 目标值
     */
    @Column(name = "target_value", length = 50)
    private String targetValue;

    /**
     * 当前值
     */
    @Column(name = "current_value", precision = 10, scale = 2)
    private BigDecimal currentValue;

    /**
     * 当前值单位
     */
    @Column(name = "unit", length = 20)
    private String unit;

    /**
     * 统计周期类型：月/季/年
     */
    @Column(name = "period_type", length = 20)
    private String periodType = "月";

    /**
     * 统计周期值，如：2024-06
     */
    @Column(name = "period_value", length = 20)
    private String periodValue;

    /**
     * 状态：达标/未达标/需关注
     */
    @Column(length = 20)
    private String status;

    /**
     * 状态类型：success/danger/warning
     */
    @Column(name = "status_type", length = 20)
    private String statusType;

    /**
     * 趋势：上升/下降/持平
     */
    @Column(length = 20)
    private String trend;

    /**
     * 趋势值（变化百分比）
     */
    @Column(name = "trend_value", precision = 5, scale = 2)
    private BigDecimal trendValue;

    /**
     * 分子值（计算公式中的分子）
     */
    @Column(name = "numerator")
    private Long numerator;

    /**
     * 分母值（计算公式中的分母）
     */
    @Column(name = "denominator")
    private Long denominator;

    /**
     * 备注说明
     */
    @Column(length = 500)
    private String remarks;

    /**
     * 数据来源
     */
    @Column(name = "data_source", length = 200)
    private String dataSource;

    /**
     * 是否启用
     */
    @Column(name = "is_enabled")
    private Boolean enabled = true;

    /**
     * 排序序号
     */
    @Column(name = "sort_order")
    private Integer sortOrder;

    /**
     * 图标名称（前端展示用）
     */
    @Column(length = 50)
    private String icon;

    /**
     * 指标图标颜色样式
     */
    @Column(name = "icon_class", length = 50)
    private String iconClass;
}
