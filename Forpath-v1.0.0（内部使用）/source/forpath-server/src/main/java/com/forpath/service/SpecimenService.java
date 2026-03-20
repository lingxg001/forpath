package com.forpath.service;

import com.forpath.dto.PageResult;
import com.forpath.dto.Result;
import com.forpath.entity.Specimen;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 标本服务接口
 */
public interface SpecimenService {

    /**
     * 分页查询标本
     */
    PageResult<Specimen> list(String specimenNo, String patientName, String department,
                               String type, String status, LocalDateTime startDate,
                               LocalDateTime endDate, Pageable pageable);

    /**
     * 根据ID查询标本
     */
    Specimen getById(Long id);

    /**
     * 根据编号查询标本
     */
    Specimen getBySpecimenNo(String specimenNo);

    /**
     * 新增标本
     */
    Specimen create(Specimen specimen);

    /**
     * 更新标本
     */
    Specimen update(Specimen specimen);

    /**
     * 删除标本
     */
    void delete(Long id);

    /**
     * 获取标本统计数据
     */
    Map<String, Object> getStatistics();

    /**
     * 获取标本状态分布
     */
    List<Map<String, Object>> getStatusDistribution();

    /**
     * 获取标本类型分布
     */
    List<Map<String, Object>> getTypeDistribution();

    /**
     * 生成标本编号
     */
    String generateSpecimenNo();

    /**
     * 获取最近接收的标本
     */
    List<Specimen> getRecentSpecimens(int limit);
}
