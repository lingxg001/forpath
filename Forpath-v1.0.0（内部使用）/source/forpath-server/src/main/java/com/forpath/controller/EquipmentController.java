package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.Equipment;
import com.forpath.enums.EquipmentStatus;
import com.forpath.service.EquipmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/equipment")
@RequiredArgsConstructor
public class EquipmentController {

    private final EquipmentService equipmentService;

    @PostMapping
    public Result<Equipment> create(@RequestBody Equipment equipment) {
        return Result.success(equipmentService.create(equipment));
    }

    @PutMapping("/{id}")
    public Result<Equipment> update(@PathVariable Long id, @RequestBody Equipment equipment) {
        return Result.success(equipmentService.update(id, equipment));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        equipmentService.delete(id);
        return Result.successMessage("删除成功");
    }

    @GetMapping("/{id}")
    public Result<Equipment> getById(@PathVariable Long id) {
        return Result.success(equipmentService.getById(id));
    }

    @GetMapping
    public Result<PageResult<Equipment>> getPage(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) EquipmentStatus status) {
        return Result.success(equipmentService.getPage(pageNum, pageSize, keyword, status));
    }

    @GetMapping("/all")
    public Result<List<Equipment>> getAll() {
        return Result.success(equipmentService.getAll());
    }

    @GetMapping("/statistics")
    public Result<Map<String, Object>> getStatistics() {
        List<Equipment> all = equipmentService.getAll();
        Map<String, Object> stats = new HashMap<>();
        
        stats.put("total", all.size());
        stats.put("inUse", all.stream().filter(e -> e.getStatus() == EquipmentStatus.IN_USE).count());
        stats.put("underMaintenance", all.stream().filter(e -> e.getStatus() == EquipmentStatus.UNDER_MAINTENANCE).count());
        stats.put("calibrationDue", equipmentService.getCalibrationAlert(LocalDate.now().plusDays(30)).size());
        
        return Result.success(stats);
    }
}
