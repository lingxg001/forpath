package com.forpath.controller;

import com.forpath.dto.Result;
import com.forpath.entity.Personnel;
import com.forpath.entity.QualityMetric;
import com.forpath.repository.EquipmentRepository;
import com.forpath.repository.PersonnelRepository;
import com.forpath.repository.SpecimenRepository;
import com.forpath.service.QualityMetricService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 仪表盘数据聚合接口
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final QualityMetricService qualityMetricService;
    private final PersonnelRepository personnelRepository;
    private final EquipmentRepository equipmentRepository;
    private final SpecimenRepository specimenRepository;

    @GetMapping("/pathology")
    public Result<Map<String, Object>> getPathologyDashboard() {
        Map<String, Object> data = new HashMap<>();
        List<QualityMetric> allMetrics = qualityMetricService.listAll();

        // 1. 顶部统计卡片 - 基于真实质控指标数据
        long total = allMetrics.size();
        long passed = allMetrics.stream().filter(m -> "success".equals(m.getStatusType())).count();
        long warning = allMetrics.stream().filter(m -> "warning".equals(m.getStatusType())).count();
        long failed = allMetrics.stream().filter(m -> "danger".equals(m.getStatusType())).count();

        data.put("stats", List.of(
            mapOf("v", (int) total, "l", "质控指标总数", "b", "全面监控", "bc", "stat-badge success", "t", "primary", "i", "DocumentChecked"),
            mapOf("v", (int) passed, "l", "达标指标", "b", total > 0 ? String.format("%.1f%%", passed * 100.0 / total) : "0%", "bc", "stat-badge success up", "t", "success", "i", "CircleCheck"),
            mapOf("v", (int) warning, "l", "需关注指标", "b", "需改进", "bc", "stat-badge warning", "t", "warning", "i", "Warning"),
            mapOf("v", (int) failed, "l", "未达标指标", "b", "紧急", "bc", "stat-badge danger", "t", "danger", "i", "CircleClose")
        ));

        // 2. 指标分组数据 - 按 category 动态分组
        data.put("metricGroups", buildMetricGroups(allMetrics));

        // 3. 预警列表 - 基于未达标指标动态生成
        data.put("alerts", buildAlerts(allMetrics));

        // 4. 表格数据
        data.put("tableData", buildTableData(allMetrics));

        // 5. 图表数据 - 基于关键指标当前值生成确定性趋势（暂无历史数据表）
        data.put("chartData", buildChartData(allMetrics));

        // 6. 人员配置饼图 - 基于 Personnel 真实数据
        data.put("staffChart", buildStaffChart());

        return Result.success(data);
    }

    /**
     * 构建指标分组展示数据
     */
    private List<Map<String, Object>> buildMetricGroups(List<QualityMetric> allMetrics) {
        List<Map<String, Object>> groups = new ArrayList<>();

        // 分组1: 资源配置
        addMetricGroup(groups, allMetrics, "资源配置", "资源配置指标", "", "two-cols", true);

        // 分组2: 标本处理与制片质量（合并标本质量和制片质量）
        addMergedMetricGroup(groups, allMetrics,
                List.of("标本质量", "制片质量"),
                "标本处理与制片质量指标", "success", "three-cols");

        // 分组3: 诊断及时性
        addMetricGroup(groups, allMetrics, "诊断及时性", "诊断及时性指标", "warning", "three-cols", false);

        // 分组4: 分子病理与室间质评（合并分子病理和室间质评）
        addMergedMetricGroup(groups, allMetrics,
                List.of("分子病理", "室间质评"),
                "分子病理与室间质评指标", "info", "three-cols");

        // 分组5: 诊断准确性
        addMetricGroup(groups, allMetrics, "诊断准确性", "诊断准确性指标", "pink", "two-cols", false);

        return groups;
    }

    private void addMetricGroup(List<Map<String, Object>> groups, List<QualityMetric> allMetrics,
                                 String category, String titlePrefix, String type, String layout, boolean chart) {
        List<QualityMetric> metrics = allMetrics.stream()
                .filter(m -> category.equals(m.getCategory()))
                .sorted(Comparator.comparingInt(m -> m.getSortOrder() != null ? m.getSortOrder() : 999))
                .collect(Collectors.toList());
        if (metrics.isEmpty()) return;

        Map<String, Object> group = new HashMap<>();
        group.put("t", titlePrefix + "（" + formatCodeRange(metrics) + "）");
        group.put("type", type);
        group.put("layout", layout);
        if (chart) group.put("chart", true);
        group.put("items", metrics.stream().map(this::toMetricItem).collect(Collectors.toList()));
        groups.add(group);
    }

    private void addMergedMetricGroup(List<Map<String, Object>> groups, List<QualityMetric> allMetrics,
                                       List<String> categories, String titlePrefix, String type, String layout) {
        List<QualityMetric> metrics = allMetrics.stream()
                .filter(m -> categories.contains(m.getCategory()))
                .sorted(Comparator.comparingInt(m -> m.getSortOrder() != null ? m.getSortOrder() : 999))
                .collect(Collectors.toList());
        if (metrics.isEmpty()) return;

        Map<String, Object> group = new HashMap<>();
        group.put("t", titlePrefix + "（" + formatCodeRange(metrics) + "）");
        group.put("type", type);
        group.put("layout", layout);
        group.put("items", metrics.stream().map(this::toMetricItem).collect(Collectors.toList()));
        groups.add(group);
    }

    private String formatCodeRange(List<QualityMetric> metrics) {
        if (metrics.isEmpty()) return "";
        List<String> codes = metrics.stream()
                .map(QualityMetric::getMetricCode)
                .sorted()
                .collect(Collectors.toList());
        if (codes.size() == 1) return codes.get(0);
        return codes.get(0) + "~" + codes.get(codes.size() - 1).replace("PATH-", "");
    }

    private Map<String, Object> toMetricItem(QualityMetric m) {
        Map<String, Object> item = new HashMap<>();
        item.put("c", m.getMetricCode());
        item.put("n", m.getMetricName());
        item.put("v", formatValue(m.getCurrentValue(), m.getUnit()));
        item.put("ta", m.getTargetValue());
        item.put("s", m.getStatus());
        item.put("st", m.getStatusType());
        item.put("i", m.getIcon());
        if (m.getCategoryColor() != null) {
            item.put("ic", m.getCategoryColor());
        }
        if (m.getTrend() != null) {
            item.put("tr", m.getTrend());
            // 根据趋势文本推断趋势方向和图标
            if (m.getTrend().contains("↑") || m.getTrend().contains("+")) {
                item.put("tt", "up");
                item.put("ti", "ArrowUp");
            } else if (m.getTrend().contains("↓") || m.getTrend().contains("-")) {
                item.put("tt", "down");
                item.put("ti", "ArrowDown");
            }
        }
        return item;
    }

    private String formatValue(BigDecimal value, String unit) {
        if (value == null) return "-";
        String val = value.setScale(1, RoundingMode.HALF_UP).toPlainString();
        // 去除末尾的 .0
        if (val.endsWith(".0")) {
            val = val.substring(0, val.length() - 2);
        }
        return val + (unit != null ? unit : "");
    }

    /**
     * 构建预警列表 - 基于未达标和需关注指标动态生成
     */
    private List<Map<String, Object>> buildAlerts(List<QualityMetric> allMetrics) {
        List<Map<String, Object>> alerts = new ArrayList<>();
        int id = 1;

        for (QualityMetric m : allMetrics) {
            if ("danger".equals(m.getStatusType())) {
                String desc = String.format("当前 %s，目标 %s，%s，建议立即优化相关流程",
                        formatValue(m.getCurrentValue(), m.getUnit()),
                        m.getTargetValue(),
                        m.getTrend() != null ? "趋势" + m.getTrend() : "持续未达标");
                alerts.add(mapOf("id", id++, "t", m.getMetricName() + "低于目标",
                        "d", desc, "i", "WarningFilled", "type", "danger"));
            } else if ("warning".equals(m.getStatusType())) {
                String desc = String.format("当前 %s，目标 %s，%s，建议加强质控检查",
                        formatValue(m.getCurrentValue(), m.getUnit()),
                        m.getTargetValue(),
                        m.getTrend() != null ? "趋势" + m.getTrend() : "接近临界值");
                alerts.add(mapOf("id", id++, "t", m.getMetricName() + "需关注",
                        "d", desc, "i", "Warning", "type", "warning"));
            }
        }

        return alerts;
    }

    /**
     * 构建表格数据
     */
    private List<Map<String, Object>> buildTableData(List<QualityMetric> allMetrics) {
        return allMetrics.stream()
                .sorted(Comparator.comparingInt(m -> m.getSortOrder() != null ? m.getSortOrder() : 999))
                .map(m -> {
                    String trendArrow = "→";
                    if (m.getTrend() != null) {
                        if (m.getTrend().contains("↑") || m.getTrend().contains("+")) trendArrow = "↑";
                        else if (m.getTrend().contains("↓") || m.getTrend().contains("-")) trendArrow = "↓";
                    }
                    return mapOf(
                            "c", m.getMetricCode(),
                            "n", m.getMetricName(),
                            "ca", m.getCategory(),
                            "v", formatValue(m.getCurrentValue(), m.getUnit()),
                            "ta", m.getTargetValue(),
                            "s", m.getStatus(),
                            "tr", trendArrow
                    );
                })
                .collect(Collectors.toList());
    }

    /**
     * 构建图表数据 - 基于关键指标当前值生成确定性趋势
     * 注：因暂无历史数据表，趋势基于当前值估算生成
     */
    private Map<String, Object> buildChartData(List<QualityMetric> allMetrics) {
        // 选取3个关键指标用于图表展示
        List<String> keyCodes = List.of("PATH-03", "PATH-04", "PATH-07");
        List<String> keyNames = List.of("标本规范化固定率", "HE染色优良率", "诊断及时率");
        List<String> keyColors = List.of("#22c55e", "#0ea5e9", "#f59e0b");

        Map<String, QualityMetric> metricMap = allMetrics.stream()
                .collect(Collectors.toMap(QualityMetric::getMetricCode, m -> m, (a, b) -> a));

        List<Map<String, Object>> monthlySeries = new ArrayList<>();
        List<Map<String, Object>> quarterSeries = new ArrayList<>();
        List<Map<String, Object>> yearSeries = new ArrayList<>();

        for (int i = 0; i < keyCodes.size(); i++) {
            String code = keyCodes.get(i);
            QualityMetric metric = metricMap.get(code);
            if (metric == null || metric.getCurrentValue() == null) continue;

            double baseValue = metric.getCurrentValue().doubleValue();
            int seed = code.hashCode();

            // 月度数据（6个月）
            List<Double> monthData = new ArrayList<>();
            for (int m = 5; m >= 0; m--) {
                monthData.add(generateTrendValue(baseValue, seed, m));
            }

            // 季度数据（基于月度平均值）
            List<Double> quarterData = new ArrayList<>();
            quarterData.add(calcAverage(monthData, 0, 3));
            quarterData.add(calcAverage(monthData, 3, 6));
            quarterData.add(0.0); // 第三季度暂无数据

            // 年度数据（12个月，后6个月暂无数据）
            List<Double> yearData = new ArrayList<>();
            for (Double v : monthData) yearData.add(v);
            for (int m = 0; m < 6; m++) {
                yearData.add(0.0);
            }

            monthlySeries.add(mapOf("name", keyNames.get(i), "data", monthData, "color", keyColors.get(i)));
            quarterSeries.add(mapOf("name", keyNames.get(i), "data", quarterData, "color", keyColors.get(i)));
            yearSeries.add(mapOf("name", keyNames.get(i), "data", yearData, "color", keyColors.get(i)));
        }

        return mapOf(
                "month", mapOf("labels", List.of("1月", "2月", "3月", "4月", "5月", "6月"), "series", monthlySeries),
                "quarter", mapOf("labels", List.of("第一季度", "第二季度", "第三季度"), "series", quarterSeries),
                "year", mapOf("labels", List.of("1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"), "series", yearSeries)
        );
    }

    private double generateTrendValue(double baseValue, int seed, int monthIndex) {
        // 使用确定性算法生成围绕当前值的合理波动（±3%）
        double variation = Math.sin(seed + monthIndex * 0.7) * baseValue * 0.03;
        double value = baseValue + variation;
        value = Math.max(value, baseValue * 0.9);
        value = Math.min(value, baseValue * 1.1);
        return BigDecimal.valueOf(value).setScale(1, RoundingMode.HALF_UP).doubleValue();
    }

    private double calcAverage(List<Double> data, int start, int end) {
        if (start >= data.size()) return 0.0;
        end = Math.min(end, data.size());
        double sum = 0;
        int count = 0;
        for (int i = start; i < end; i++) {
            if (data.get(i) != null && data.get(i) > 0) {
                sum += data.get(i);
                count++;
            }
        }
        return count > 0 ? BigDecimal.valueOf(sum / count).setScale(1, RoundingMode.HALF_UP).doubleValue() : 0.0;
    }

    /**
     * 构建人员配置饼图 - 基于 Personnel 真实数据
     */
    private List<Map<String, Object>> buildStaffChart() {
        List<Personnel> allPersonnel = personnelRepository.findAll();
        if (allPersonnel.isEmpty()) {
            // 无人员数据时返回空结构
            return List.of();
        }

        Map<String, Long> positionCount = allPersonnel.stream()
                .filter(p -> p.getPosition() != null && !p.getPosition().isEmpty())
                .collect(Collectors.groupingBy(Personnel::getPosition, Collectors.counting()));

        if (positionCount.isEmpty()) {
            return List.of();
        }

        // 预定义颜色映射
        Map<String, String> colorMap = Map.of(
                "病理医师", "#0ea5e9",
                "技术人员", "#22c55e",
                "诊断医师", "#8b5cf6",
                "技师", "#f59e0b",
                "管理员", "#ef4444"
        );
        String defaultColor = "#94a3b8";

        List<Map<String, Object>> chartData = new ArrayList<>();
        for (Map.Entry<String, Long> entry : positionCount.entrySet()) {
            chartData.add(mapOf(
                    "value", entry.getValue().intValue(),
                    "name", entry.getKey(),
                    "itemStyle", mapOf("color", colorMap.getOrDefault(entry.getKey(), defaultColor))
            ));
        }
        return chartData;
    }

    @SafeVarargs
    private static Map<String, Object> mapOf(Object... kvs) {
        Map<String, Object> map = new HashMap<>();
        for (int i = 0; i < kvs.length; i += 2) {
            map.put((String) kvs[i], kvs[i + 1]);
        }
        return map;
    }
}
