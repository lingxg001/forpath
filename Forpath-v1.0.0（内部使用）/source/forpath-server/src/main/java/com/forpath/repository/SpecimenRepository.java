package com.forpath.repository;

import com.forpath.entity.Specimen;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * 标本数据仓库
 */
@Repository
public interface SpecimenRepository extends JpaRepository<Specimen, Long> {

    /**
     * 根据标本编号查找
     */
    Optional<Specimen> findBySpecimenNo(String specimenNo);

    /**
     * 分页查询标本列表
     */
    @Query("SELECT s FROM Specimen s WHERE " +
           "(:specimenNo IS NULL OR s.specimenNo LIKE %:specimenNo%) AND " +
           "(:patientName IS NULL OR s.patientName LIKE %:patientName%) AND " +
           "(:department IS NULL OR s.department = :department) AND " +
           "(:type IS NULL OR s.type = :type) AND " +
           "(:status IS NULL OR s.status = :status) AND " +
           "(:startDate IS NULL OR s.receiveTime >= :startDate) AND " +
           "(:endDate IS NULL OR s.receiveTime <= :endDate)")
    Page<Specimen> findByConditions(
            @Param("specimenNo") String specimenNo,
            @Param("patientName") String patientName,
            @Param("department") String department,
            @Param("type") String type,
            @Param("status") String status,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            Pageable pageable);

    /**
     * 统计本月标本总数
     */
    @Query("SELECT COUNT(s) FROM Specimen s WHERE s.receiveTime >= :startOfMonth")
    Long countByMonth(@Param("startOfMonth") LocalDateTime startOfMonth);

    /**
     * 统计待处理标本数
     */
    @Query("SELECT COUNT(s) FROM Specimen s WHERE s.status IN ('待接收', '已接收', '固定中', '包埋中', '切片中', '已染色', '待诊断')")
    Long countPending();

    /**
     * 统计不合格标本数
     */
    Long countByQualifiedFalse();

    /**
     * 计算标本固定率
     */
    @Query("SELECT CASE WHEN COUNT(s) > 0 THEN (SUM(CASE WHEN s.fixed = true THEN 1 ELSE 0 END) * 100.0 / COUNT(s)) ELSE 0 END FROM Specimen s WHERE s.receiveTime >= :startOfMonth")
    Double calculateFixationRate(@Param("startOfMonth") LocalDateTime startOfMonth);

    /**
     * 按状态统计标本数量
     */
    @Query("SELECT s.status, COUNT(s) FROM Specimen s GROUP BY s.status")
    List<Object[]> countByStatus();

    /**
     * 按类型统计标本数量
     */
    @Query("SELECT s.type, COUNT(s) FROM Specimen s WHERE s.receiveTime >= :startOfMonth GROUP BY s.type")
    List<Object[]> countByType(@Param("startOfMonth") LocalDateTime startOfMonth);

    /**
     * 查找最近的标本
     */
    List<Specimen> findTop10ByOrderByReceiveTimeDesc();
}
