package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.entity.DocumentHierarchy;

import java.util.List;
import java.util.Map;

public interface DocumentHierarchyService {

    /**
     * 初始化标准文档体系（CNAS-CL02:2023）
     */
    boolean initializeStandardHierarchy();

    /**
     * 获取文档层级树形结构
     */
    List<Map<String, Object>> getTree();

    /**
     * 获取文档层级统计
     */
    Map<String, Object> getStatistics();

    DocumentHierarchy create(DocumentHierarchy hierarchy);

    DocumentHierarchy update(Long id, DocumentHierarchy hierarchy);

    void delete(Long id);

    DocumentHierarchy getById(Long id);

    PageResult<DocumentHierarchy> getPage(int pageNum, int pageSize, String keyword);
}
