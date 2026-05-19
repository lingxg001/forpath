package com.forpath.controller;

import com.forpath.dto.Result;
import com.forpath.entity.PageData;
import com.forpath.repository.PageDataRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.SneakyThrows;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

/**
 * 通用页面数据接口
 * 为所有静态页面提供动态数据持久化支持
 */
@RestController
@RequestMapping("/api/internal/page-data")
@RequiredArgsConstructor
public class PageDataController {

    private final PageDataRepository pageDataRepository;
    private final ObjectMapper objectMapper;

    @GetMapping("/{key}")
    @SneakyThrows
    @SuppressWarnings("unchecked")
    public Result<Object> getPageData(@PathVariable String key) {
        Optional<PageData> opt = pageDataRepository.findByPageKey(key);
        if (opt.isEmpty()) {
            return Result.success(null);
        }
        PageData pd = opt.get();
        try {
            Object data = objectMapper.readValue(pd.getJsonData(), Object.class);
            return Result.success(data);
        } catch (Exception e) {
            return Result.success(pd.getJsonData());
        }
    }

    @PostMapping("/{key}")
    @SneakyThrows
    public Result<Object> savePageData(@PathVariable String key, @RequestBody Object data) {
        PageData pd = pageDataRepository.findByPageKey(key).orElse(new PageData());
        pd.setPageKey(key);
        pd.setPageName(key);
        pd.setJsonData(objectMapper.writeValueAsString(data));
        pageDataRepository.save(pd);
        return Result.success(data);
    }

    @DeleteMapping("/{key}")
    public Result<Void> deletePageData(@PathVariable String key) {
        pageDataRepository.findByPageKey(key).ifPresent(pageDataRepository::delete);
        return Result.success(null);
    }
}
