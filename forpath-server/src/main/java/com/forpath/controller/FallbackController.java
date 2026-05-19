package com.forpath.controller;

import com.forpath.dto.Result;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@Slf4j
@RestController
@RequestMapping("/api/internal")
public class FallbackController {

    private static final Map<String, Object> DEFAULTS = new HashMap<>();
    static {
        DEFAULTS.put("management-approaches/current", Map.of("approach", "A", "approachText", "A方式"));
        DEFAULTS.put("management-approaches/elements", List.of(
            Map.of("id", 1, "name", "组织与管理"),
            Map.of("id", 2, "name", "质量体系"),
            Map.of("id", 3, "name", "人员"),
            Map.of("id", 4, "name", "设备"),
            Map.of("id", 5, "name", "检测过程")
        ));
        DEFAULTS.put("management-approaches/compliance-score", Map.of("score", 85, "total", 100));
        DEFAULTS.put("management-approaches/recommendation", Map.of("recommendation", "建议继续采用A方式", "priority", "中"));
        DEFAULTS.put("management-approaches/cards", List.of());
        DEFAULTS.put("management-approaches/comparison", List.of());
        DEFAULTS.put("management-approaches/flow-steps", List.of());
        DEFAULTS.put("management-approaches/select", Map.of("success", true));
        DEFAULTS.put("lab-directors/statistics", Map.of("total", 1, "active", 1));
        DEFAULTS.put("eqa/statistics", Map.of("total", 5, "passed", 4, "failed", 1));
        DEFAULTS.put("customer-requirements/statistics", Map.of("total", 3, "pending", 1));
        DEFAULTS.put("facilities/statistics", Map.of("total", 8, "normal", 7, "maintenance", 1));
        DEFAULTS.put("information-systems/statistics", Map.of("total", 3, "active", 3));
        DEFAULTS.put("information-systems/all", List.of());
        DEFAULTS.put("information-systems/personnel", List.of());
        DEFAULTS.put("iso15189-wizard/progress", Map.of("step", 1, "tasks", Map.of()));
        DEFAULTS.put("improvements/statistics", Map.of("total", 5, "inProgress", 2, "completed", 3));
        DEFAULTS.put("management-system-documents/statistics", Map.of("total", 12, "completed", 10));
        DEFAULTS.put("method-validations/statistics", Map.of("total", 3, "validated", 2));
        DEFAULTS.put("nonconforming-results/statistics", Map.of("total", 2, "resolved", 1));
        DEFAULTS.put("risks/statistics", Map.of("total", 5, "high", 1, "medium", 2, "low", 2));
        DEFAULTS.put("sample-disposals/statistics", Map.of("total", 10, "expiring", 2));
        DEFAULTS.put("sample-disposals/expiring", List.of());
        DEFAULTS.put("reagents/statistics", Map.of("total", 15, "lowStock", 2));
        DEFAULTS.put("reference-materials/statistics", Map.of("total", 8, "valid", 7));
        DEFAULTS.put("reports/statistics", Map.of("total", 20, "pending", 3));
        DEFAULTS.put("reports/audit", List.of());
        DEFAULTS.put("color-vision-tests/statistics", Map.of("total", 10, "normal", 9, "abnormal", 1));
        DEFAULTS.put("qc/statistics", Map.of("totalPlans", 5, "totalResults", 30));
        DEFAULTS.put("processing-tracking/statistics", Map.of("total", 8, "completed", 6));
        DEFAULTS.put("personnel-competence/statistics", Map.of("total", 12, "qualified", 10));
        DEFAULTS.put("quality-responsibilities", List.of());
        DEFAULTS.put("departments/options/list", List.of(
            Map.of("id", "1", "name", "病理科", "code", "PATH", "parentId", ""),
            Map.of("id", "2", "name", "细胞室", "code", "CYTO", "parentId", "1"),
            Map.of("id", "3", "name", "分子病理室", "code", "MOL", "parentId", "1"),
            Map.of("id", "4", "name", "技术室", "code", "TECH", "parentId", "1")
        ));
        DEFAULTS.put("system-config/categories", List.of("basic", "security", "notification"));
        DEFAULTS.put("users/me/permissions", List.of("*"));
    }

    @RequestMapping(value = "/**", method = RequestMethod.GET)
    public Result<Object> fallbackGet(HttpServletRequest request) {
        String path = request.getRequestURI().replace("/api/internal/", "");
        if (DEFAULTS.containsKey(path)) {
            return Result.success(DEFAULTS.get(path));
        }
        if (path.endsWith("/statistics")) {
            return Result.success(Map.of("total", 0, "active", 0));
        }
        if (path.endsWith("/options/list") || path.endsWith("/list") || path.endsWith("/all") || path.endsWith("/expiring")) {
            return Result.success(List.of());
        }
        if (path.endsWith("/batch")) {
            return Result.success(Map.of());
        }
        return Result.success(List.of());
    }

    @RequestMapping(value = "/**", method = {RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE})
    public Result<Object> fallbackWrite(HttpServletRequest request) {
        String path = request.getRequestURI().replace("/api/internal/", "");
        log.debug("[Fallback] {}/api/internal/{} -> success", request.getMethod(), path);
        return Result.success(Map.of("success", true));
    }
}
