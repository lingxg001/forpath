package com.forpath.dto;

import lombok.Data;

import java.util.List;

@Data
public class PageResult<T> {
    private List<T> list;
    private Long total;
    private Integer pageNum;
    private Integer pageSize;
    private Integer totalPages;

    public PageResult(List<T> list, Long total, Integer pageNum, Integer pageSize) {
        this.list = list;
        this.total = total;
        this.pageNum = pageNum;
        this.pageSize = pageSize;
        this.totalPages = (int) Math.ceil((double) total / pageSize);
    }

    public PageResult(List<T> list, long total, int totalPages) {
        this.list = list;
        this.total = total;
        this.totalPages = totalPages;
    }

    public static <T> PageResult<T> of(List<T> list, long total, int totalPages) {
        return new PageResult<>(list, total, totalPages);
    }
}
