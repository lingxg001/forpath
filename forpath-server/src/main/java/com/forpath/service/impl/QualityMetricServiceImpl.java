package com.forpath.service.impl;

import com.forpath.entity.QualityMetric;
import com.forpath.repository.QualityMetricRepository;
import com.forpath.service.QualityMetricService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

/**
 * 质控指标服务实现类
 */
@Service
@RequiredArgsConstructor
public class QualityMetricServiceImpl implements QualityMetricService {

    private final QualityMetricRepository qualityMetricRepository;

    @Override
    public List<QualityMetric> listAll() {
        return qualityMetricRepository.findByEnabledTrueOrderBySortOrderAsc();
    }

    @Override
    public QualityMetric getById(Long id) {
        return qualityMetricRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("指标不存在"));
    }

    @Override
    public QualityMetric getByCode(String metricCode) {
        return qualityMetricRepository.findByMetricCode(metricCode)
                .orElseThrow(() -> new RuntimeException("指标不存在"));
    }

    @Override
    public List<QualityMetric> listByCategory(String category) {
        return qualityMetricRepository.findByCategoryAndEnabledTrueOrderBySortOrderAsc(category);
    }

    @Override
    @Transactional
    public void initializeMetrics() {
        // 如果已有数据则不初始化
        if (qualityMetricRepository.count() > 0) {
            return;
        }

        List<QualityMetric> metrics = new ArrayList<>();

        // PATH-01: 每百张床位病理医师数
        metrics.add(createMetric("PATH-01", "每百张床位病理医师数", "资源配置", "purple",
                "反映病理科医师人力资源配置的指标", "病理科医师数/同期医院实际开放床位数×100", "≥2人",
                new BigDecimal("2.5"), "人", "success", "持平", "UserFilled"));

        // PATH-02: 每百张床位病理技术人员数
        metrics.add(createMetric("PATH-02", "每百张床位病理技术人员数", "资源配置", "purple",
                "反映病理科技术人员人力资源配置的指标", "病理科技术人员数/同期医院实际开放床位数×100", "≥3人",
                new BigDecimal("3.2"), "人", "success", "+0.1人", "User"));

        // PATH-03: 标本规范化固定率
        metrics.add(createMetric("PATH-03", "标本规范化固定率", "标本质量", "success",
                "反映病理标本固定质量的指标", "规范化固定标本数/同期标本总数×100%", "≥95%",
                new BigDecimal("98.5"), "%", "success", "+0.3%", "Collection"));

        // PATH-04: HE染色切片优良率
        metrics.add(createMetric("PATH-04", "HE染色切片优良率", "制片质量", "success",
                "反映HE染色制片质量的指标", "HE染色优良切片数/同期HE染色切片总数×100%", "≥95%",
                new BigDecimal("97.2"), "%", "success", "+0.5%", "Picture"));

        // PATH-05: 免疫组化染色切片优良率
        metrics.add(createMetric("PATH-05", "免疫组化染色切片优良率", "制片质量", "success",
                "反映免疫组化染色制片质量的指标", "免疫组化染色优良切片数/同期免疫组化染色切片总数×100%", "≥95%",
                new BigDecimal("96.8"), "%", "success", "+0.8%", "Droplet"));

        // PATH-06: 术中快速诊断及时率
        metrics.add(createMetric("PATH-06", "术中快速诊断及时率", "诊断及时性", "warning",
                "反映术中快速病理诊断及时性的指标", "术中快速诊断及时完成例数/同期术中快速诊断总例数×100%", "≥95%",
                new BigDecimal("94.5"), "%", "danger", "-2.1%", "Snowflake"));

        // PATH-07: 组织病理诊断及时率
        metrics.add(createMetric("PATH-07", "组织病理诊断及时率", "诊断及时性", "warning",
                "反映组织病理诊断及时性的指标", "组织病理诊断及时完成例数/同期组织病理诊断总例数×100%", "≥95%",
                new BigDecimal("91.2"), "%", "danger", "-1.5%", "Document"));

        // PATH-08: 细胞病理诊断及时率
        metrics.add(createMetric("PATH-08", "细胞病理诊断及时率", "诊断及时性", "info",
                "反映细胞病理诊断及时性的指标", "细胞病理诊断及时完成例数/同期细胞病理诊断总例数×100%", "≥95%",
                new BigDecimal("95.8"), "%", "success", "+0.6%", "View"));

        // PATH-09: 分子病理检测室内质控合格率
        metrics.add(createMetric("PATH-09", "分子病理检测室内质控合格率", "分子病理", "info",
                "反映分子病理检测室内质控执行情况的指标", "分子病理检测室内质控合格数/同期分子病理检测室内质控总数×100%", "≥95%",
                new BigDecimal("98.2"), "%", "success", "+0.4%", "Check"));

        // PATH-10: 免疫组化染色室间质评合格率
        metrics.add(createMetric("PATH-10", "免疫组化染色室间质评合格率", "室间质评", "purple",
                "反映免疫组化染色室间质评结果的指标", "免疫组化染色室间质评合格次数/同期免疫组化染色室间质评总次数×100%", "100%",
                new BigDecimal("100"), "%", "success", "连续4次", "Trophy"));

        // PATH-11: 分子病理室间质评合格率
        metrics.add(createMetric("PATH-11", "分子病理室间质评合格率", "室间质评", "purple",
                "反映分子病理室间质评结果的指标", "分子病理室间质评合格次数/同期分子病理室间质评总次数×100%", "100%",
                new BigDecimal("100"), "%", "success", "连续3次", "Medal"));

        // PATH-12: 细胞学病理诊断质控符合率
        metrics.add(createMetric("PATH-12", "细胞学病理诊断质控符合率", "诊断准确性", "pink",
                "反映细胞学病理诊断质量的指标", "细胞学病理诊断质控符合例数/同期细胞学病理诊断质控总例数×100%", "≥95%",
                new BigDecimal("96.5"), "%", "success", "+1.2%", "Search"));

        // PATH-13: 术中快速诊断与石蜡诊断符合率
        metrics.add(createMetric("PATH-13", "术中快速诊断与石蜡诊断符合率", "诊断准确性", "success",
                "反映术中快速病理诊断准确性的指标", "术中快速诊断与石蜡诊断符合例数/同期术中快速诊断总例数×100%", "≥97%",
                new BigDecimal("98.9"), "%", "success", "+0.4%", "CircleCheck"));

        qualityMetricRepository.saveAll(metrics);
    }

    private QualityMetric createMetric(String code, String name, String category, String color,
                                       String definition, String formula, String target,
                                       BigDecimal current, String unit, String status, String trend, String icon) {
        QualityMetric metric = new QualityMetric();
        metric.setMetricCode(code);
        metric.setMetricName(name);
        metric.setCategory(category);
        metric.setCategoryColor(color);
        metric.setDefinition(definition);
        metric.setFormula(formula);
        metric.setTargetValue(target);
        metric.setCurrentValue(current);
        metric.setUnit(unit);
        metric.setStatus(status.equals("success") ? "达标" : (status.equals("danger") ? "未达标" : "需关注"));
        metric.setStatusType(status);
        metric.setTrend(trend);
        metric.setIcon(icon);
        metric.setIconClass("text-" + color);
        metric.setSortOrder(Integer.parseInt(code.replace("PATH-", "")));
        metric.setEnabled(true);
        return metric;
    }

    @Override
    @Transactional
    public QualityMetric updateCurrentValue(Long id, BigDecimal currentValue, Long numerator, Long denominator) {
        QualityMetric metric = getById(id);
        metric.setCurrentValue(currentValue);
        metric.setNumerator(numerator);
        metric.setDenominator(denominator);
        
        // 自动更新状态
        updateMetricStatus(metric);
        
        return qualityMetricRepository.save(metric);
    }

    private void updateMetricStatus(QualityMetric metric) {
        BigDecimal value = metric.getCurrentValue();
        String targetStr = metric.getTargetValue();
        
        // 简单的状态判断逻辑
        if (targetStr.contains("≥")) {
            BigDecimal target = new BigDecimal(targetStr.replaceAll("[^0-9.]", ""));
            if (value.compareTo(target) >= 0) {
                metric.setStatus("达标");
                metric.setStatusType("success");
            } else if (value.compareTo(target.subtract(new BigDecimal("2"))) >= 0) {
                metric.setStatus("需关注");
                metric.setStatusType("warning");
            } else {
                metric.setStatus("未达标");
                metric.setStatusType("danger");
            }
        }
    }

    @Override
    public Map<String, Object> getOverviewStatistics() {
        Map<String, Object> stats = new HashMap<>();
        List<QualityMetric> metrics = listAll();
        
        long total = metrics.size();
        long passed = metrics.stream().filter(m -> "success".equals(m.getStatusType())).count();
        long warning = metrics.stream().filter(m -> "warning".equals(m.getStatusType())).count();
        long failed = metrics.stream().filter(m -> "danger".equals(m.getStatusType())).count();
        
        stats.put("total", total);
        stats.put("passed", passed);
        stats.put("warning", warning);
        stats.put("failed", failed);
        
        return stats;
    }

    @Override
    public List<Map<String, Object>> getCategoryStatistics() {
        List<Map<String, Object>> result = new ArrayList<>();
        List<Object[]> data = qualityMetricRepository.countByCategory();
        for (Object[] item : data) {
            Map<String, Object> map = new HashMap<>();
            map.put("category", item[0]);
            map.put("count", item[1]);
            result.add(map);
        }
        return result;
    }

    @Override
    public void calculateAndUpdateAllMetrics() {
        // 实际项目中这里会根据标本数据自动计算各项指标
        // 简化版直接返回
    }

    @Override
    public Map<String, Object> getTrendData(String metricCode, int months) {
        Map<String, Object> trend = new HashMap<>();
        QualityMetric metric = getByCode(metricCode);
        
        trend.put("metricName", metric.getMetricName());
        trend.put("metricCode", metricCode);
        
        // 基于当前值生成确定性趋势数据（因暂无历史数据表，基于当前值估算）
        List<String> labels = new ArrayList<>();
        List<BigDecimal> data = new ArrayList<>();
        
        double baseValue = metric.getCurrentValue().doubleValue();
        int seed = metricCode.hashCode();
        
        for (int i = months - 1; i >= 0; i--) {
            labels.add((i + 1) + "月");
            // 使用确定性算法生成围绕当前值的合理波动（±3%）
            double variation = Math.sin(seed + i * 0.7) * baseValue * 0.03;
            double value = baseValue + variation;
            // 限制在合理范围内（当前值的90%~110%）
            value = Math.max(value, baseValue * 0.9);
            value = Math.min(value, baseValue * 1.1);
            data.add(BigDecimal.valueOf(value).setScale(1, RoundingMode.HALF_UP));
        }
        
        trend.put("labels", labels);
        trend.put("data", data);
        
        return trend;
    }
}
