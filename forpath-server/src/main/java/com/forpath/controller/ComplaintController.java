package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.Complaint;
import com.forpath.service.ComplaintService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internal/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService service;

    @PostMapping
    public Result<Complaint> create(@RequestBody Complaint entity) {
        return Result.success(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<Complaint> update(@PathVariable Long id, @RequestBody Complaint entity) {
        return Result.success(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return Result.successMessage("删除成功");
    }

    @GetMapping("/{id}")
    public Result<Complaint> getById(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @GetMapping
    public Result<PageResult<Complaint>> getPage(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return Result.success(service.getPage(pageNum, pageSize, keyword));
    }

    @GetMapping("/all")
    public Result<List<Complaint>> getAll() {
        return Result.success(service.getAll());
    }
}
