package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.CorrectiveAction;
import com.forpath.service.CorrectiveActionService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/internal/corrective-actions")
@RequiredArgsConstructor
public class CorrectiveActionController {

    private final CorrectiveActionService service;

    @PostMapping
    public Result<CorrectiveAction> create(@RequestBody CorrectiveAction entity) {
        return Result.success(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<CorrectiveAction> update(@PathVariable Long id, @RequestBody CorrectiveAction entity) {
        return Result.success(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return Result.successMessage("删除成功");
    }

    @GetMapping("/{id}")
    public Result<CorrectiveAction> getById(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @GetMapping
    public Result<PageResult<CorrectiveAction>> getPage(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return Result.success(service.getPage(pageNum, pageSize, keyword));
    }

    @GetMapping("/all")
    public Result<List<CorrectiveAction>> getAll() {
        return Result.success(service.getAll());
    }
}
