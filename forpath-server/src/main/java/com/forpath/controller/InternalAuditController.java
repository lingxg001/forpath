package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.InternalAudit;
import com.forpath.service.InternalAuditService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internal/internal-audits")
@RequiredArgsConstructor
public class InternalAuditController {

    private final InternalAuditService service;

    @PostMapping
    public Result<InternalAudit> create(@RequestBody InternalAudit entity) {
        return Result.success(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<InternalAudit> update(@PathVariable Long id, @RequestBody InternalAudit entity) {
        return Result.success(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return Result.successMessage("删除成功");
    }

    @GetMapping("/{id}")
    public Result<InternalAudit> getById(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @GetMapping
    public Result<PageResult<InternalAudit>> getPage(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return Result.success(service.getPage(pageNum, pageSize, keyword));
    }

    @GetMapping("/all")
    public Result<List<InternalAudit>> getAll() {
        return Result.success(service.getAll());
    }
}
