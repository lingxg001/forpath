package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.TrainingRecord;
import com.forpath.service.TrainingRecordService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internal/training-records")
@RequiredArgsConstructor
public class TrainingRecordController {

    private final TrainingRecordService service;

    @PostMapping
    public Result<TrainingRecord> create(@RequestBody TrainingRecord entity) {
        return Result.success(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<TrainingRecord> update(@PathVariable Long id, @RequestBody TrainingRecord entity) {
        return Result.success(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return Result.successMessage("删除成功");
    }

    @GetMapping("/{id}")
    public Result<TrainingRecord> getById(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @GetMapping
    public Result<PageResult<TrainingRecord>> getPage(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return Result.success(service.getPage(pageNum, pageSize, keyword));
    }

    @GetMapping("/all")
    public Result<List<TrainingRecord>> getAll() {
        return Result.success(service.getAll());
    }
}
