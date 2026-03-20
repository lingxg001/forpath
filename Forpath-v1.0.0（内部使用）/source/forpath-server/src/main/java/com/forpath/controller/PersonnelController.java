package com.forpath.controller;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.Personnel;
import com.forpath.service.PersonnelService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/personnel")
@RequiredArgsConstructor
public class PersonnelController {

    private final PersonnelService personnelService;

    @PostMapping
    public Result<Personnel> create(@RequestBody Personnel personnel) {
        return Result.success(personnelService.create(personnel));
    }

    @PutMapping("/{id}")
    public Result<Personnel> update(@PathVariable Long id, @RequestBody Personnel personnel) {
        return Result.success(personnelService.update(id, personnel));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        personnelService.delete(id);
        return Result.successMessage("删除成功");
    }

    @GetMapping("/{id}")
    public Result<Personnel> getById(@PathVariable Long id) {
        return Result.success(personnelService.getById(id));
    }

    @GetMapping
    public Result<PageResult<Personnel>> getPage(
            @RequestParam(defaultValue = "1") int pageNum,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String keyword) {
        return Result.success(personnelService.getPage(pageNum, pageSize, keyword));
    }

    @GetMapping("/all")
    public Result<List<Personnel>> getAll() {
        return Result.success(personnelService.getAll());
    }
}
