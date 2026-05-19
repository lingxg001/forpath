package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.Nonconformity;
import com.forpath.service.NonconformityService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internal/nonconformities")
@RequiredArgsConstructor
public class NonconformityController {

    private final NonconformityService service;

    @PostMapping
    public Result<Nonconformity> create(@RequestBody Nonconformity entity) {
        return Result.success(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<Nonconformity> update(@PathVariable Long id, @RequestBody Nonconformity entity) {
        return Result.success(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return Result.successMessage("删除成功");
    }

    @GetMapping("/{id}")
    public Result<Nonconformity> getById(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @GetMapping
    public Result<PageResult<Nonconformity>> getPage(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return Result.success(service.getPage(pageNum, pageSize, keyword));
    }

    @GetMapping("/all")
    public Result<List<Nonconformity>> getAll() {
        return Result.success(service.getAll());
    }
}
