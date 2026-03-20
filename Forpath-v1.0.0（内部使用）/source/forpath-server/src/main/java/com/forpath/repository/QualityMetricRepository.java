package com.forpath.repository;

import com.forpath.entity.QualityMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 质控指标数据仓库
 */
@Repository
public interface QualityMetricRepository extends JpaRepository<QualityMetric, Long> {

    /**
     * 根据指标编号查找
     */
    Optional<QualityMetric> findByMetricCode(String metricCode);

    /**
     * 查找所有启用的指标
     */
    List<QualityMetric> findByEnabledTrueOrderBySortOrderAsc();

    /**
     * 根据分类查找指标
     */
    List<QualityMetric> findByCategoryAndEnabledTrueOrderBySortOrderAsc(String category);

    /**
     * 根据周期查找指标
     */
    @Query("SELECT q FROM QualityMetric q WHERE q.periodType = :periodType AND q.periodValue = :periodValue AND q.enabled = true ORDER BY q.sortOrder")
    List<QualityMetric> findByPeriod(@Param("periodType") String periodType, @Param("periodValue") String periodValue);

    /**
     * 统计达标/未达标/需关注的指标数量
     */
    @Query("SELECT q.status, COUNT(q) FROM QualityMetric q WHERE q.enabled = true GROUP BY q.status")
    List<Object[]> countByStatus();

    /**
     * 统计各分类的指标数量
     */
    @Query("SELECT q.category, COUNT(q) FROM QualityMetric q WHERE q.enabled = true GROUP BY q.category")
    List<Object[]> countByCategory();
}
