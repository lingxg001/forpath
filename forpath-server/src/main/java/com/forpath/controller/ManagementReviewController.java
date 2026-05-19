package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.ManagementReview;
import com.forpath.service.ManagementReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internal/management-reviews")
@RequiredArgsConstructor
public class ManagementReviewController {

    private final ManagementReviewService service;

    @PostMapping
    public Result<ManagementReview> create(@RequestBody ManagementReview entity) {
        return Result.success(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<ManagementReview> update(@PathVariable Long id, @RequestBody ManagementReview entity) {
        return Result.success(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return Result.successMessage("删除成功");
    }

    @GetMapping("/{id}")
    public Result<ManagementReview> getById(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @GetMapping
    public Result<PageResult<ManagementReview>> getPage(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return Result.success(service.getPage(pageNum, pageSize, keyword));
    }

    @GetMapping("/all")
    public Result<List<ManagementReview>> getAll() {
        return Result.success(service.getAll());
    }
}
