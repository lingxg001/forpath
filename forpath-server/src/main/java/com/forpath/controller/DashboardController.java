package com.forpath.controller;

import com.forpath.dto.Result;
import com.forpath.service.EquipmentService;
import com.forpath.service.PersonnelService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final EquipmentService equipmentService;
    private final PersonnelService personnelService;

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        // 设备统计
        stats.put("equipment", equipmentService.getAll().size());
        
        // 人员统计
        stats.put("personnel", personnelService.getAll().size());
        
        // 模拟数据（后续从实际表获取）
        stats.put("specimens", 45);
        stats.put("pending", 20);
        stats.put("critical", 3);
        stats.put("documents", 128);
        
        return Result.success(stats);
    }

    @GetMapping("/todos")
    public Result<List<Map<String, Object>>> getTodos() {
        List<Map<String, Object>> todos = new ArrayList<>();
        
        // 模拟待办数据
        todos.add(createTodo(1, "质控失控处理", "今日有2项质控失控需要处理", 
                "exclamation-triangle", "warning", "high", "2024-03-05"));
        todos.add(createTodo(2, "设备校准提醒", "3台设备即将到期校准", 
                "tools", "info", "medium", "2024-03-07"));
        todos.add(createTodo(3, "待审核报告", "5份病理报告待审核", 
                "file-earmark-text", "success", "high", "2024-03-05"));
        todos.add(createTodo(4, "文件复审", "5份体系文件待复审", 
                "folder-check", "info", "low", "2024-03-10"));
        todos.add(createTodo(5, "危急值未处理", "1条危急值报告待确认", 
                "heart-pulse", "danger", "urgent", "2024-03-05"));
        
        return Result.success(todos);
    }

    @GetMapping("/chart-data")
    public Result<Map<String, Object>> getChartData() {
        Map<String, Object> data = new HashMap<>();
        
        data.put("months", Arrays.asList("1月", "2月", "3月", "4月", "5月", "6月"));
        data.put("qcPassRates", Arrays.asList(98.5, 99.2, 98.8, 99.5, 99.1, 99.3));
        data.put("eqaPassRates", Arrays.asList(95.0, 96.0, 97.0, 98.0, 97.0, 98.0));
        data.put("tats", Arrays.asList(24, 22, 23, 21, 22, 20));
        data.put("errorRates", Arrays.asList(0.5, 0.3, 0.4, 0.2, 0.3, 0.2));
        
        return Result.success(data);
    }

    private Map<String, Object> createTodo(int id, String title, String desc, 
            String icon, String iconClass, String priority, String dueDate) {
        Map<String, Object> todo = new HashMap<>();
        todo.put("id", id);
        todo.put("title", title);
        todo.put("desc", desc);
        todo.put("icon", icon);
        todo.put("iconClass", iconClass);
        todo.put("priority", priority);
        todo.put("dueDate", dueDate);
        return todo;
    }
}
