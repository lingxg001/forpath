package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.Specimen;
import com.forpath.service.SpecimenService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 标本管理控制器
 */
@RestController
@RequestMapping("/api/specimen")
@RequiredArgsConstructor
public class SpecimenController {

    private final SpecimenService specimenService;

    /**
     * 分页查询标本列表
     */
    @GetMapping
    public Result<PageResult<Specimen>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String specimenNo,
            @RequestParam(required = false) String patientName,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endDate) {
        Pageable pageable = PageRequest.of(page, size);
        return Result.success(specimenService.list(specimenNo, patientName, department, 
                type, status, startDate, endDate, pageable));
    }

    /**
     * 根据ID查询标本
     */
    @GetMapping("/{id}")
    public Result<Specimen> getById(@PathVariable Long id) {
        return Result.success(specimenService.getById(id));
    }

    /**
     * 根据编号查询标本
     */
    @GetMapping("/no/{specimenNo}")
    public Result<Specimen> getBySpecimenNo(@PathVariable String specimenNo) {
        return Result.success(specimenService.getBySpecimenNo(specimenNo));
    }

    /**
     * 新增标本
     */
    @PostMapping
    public Result<Specimen> create(@RequestBody Specimen specimen) {
        return Result.success(specimenService.create(specimen));
    }

    /**
     * 更新标本
     */
    @PutMapping("/{id}")
    public Result<Specimen> update(@PathVariable Long id, @RequestBody Specimen specimen) {
        specimen.setId(id);
        return Result.success(specimenService.update(specimen));
    }

    /**
     * 删除标本
     */
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        specimenService.delete(id);
        return Result.success();
    }

    /**
     * 获取标本统计
     */
    @GetMapping("/statistics")
    public Result<Map<String, Object>> getStatistics() {
        return Result.success(specimenService.getStatistics());
    }

    /**
     * 获取状态分布
     */
    @GetMapping("/status-distribution")
    public Result<List<Map<String, Object>>> getStatusDistribution() {
        return Result.success(specimenService.getStatusDistribution());
    }

    /**
     * 获取类型分布
     */
    @GetMapping("/type-distribution")
    public Result<List<Map<String, Object>>> getTypeDistribution() {
        return Result.success(specimenService.getTypeDistribution());
    }

    /**
     * 获取最近标本
     */
    @GetMapping("/recent")
    public Result<List<Specimen>> getRecentSpecimens(@RequestParam(defaultValue = "10") int limit) {
        return Result.success(specimenService.getRecentSpecimens(limit));
    }
}
