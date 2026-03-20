package com.forpath.repository;

import com.forpath.entity.UserTrial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * 用户试用记录 Repository
 */
@Repository
public interface UserTrialRepository extends JpaRepository<UserTrial, Long> {
    
    Optional<UserTrial> findByUserId(Long userId);
    
    List<UserTrial> findByTrialStatus(String trialStatus);
    
    /**
     * 查找即将过期的试用（3天内）
     */
    @Query("SELECT ut FROM UserTrial ut WHERE ut.trialStatus = 'ACTIVE' AND ut.trialEndDate BETWEEN :today AND :futureDate")
    List<UserTrial> findExpiringTrials(@Param("today") LocalDate today, @Param("futureDate") LocalDate futureDate);
    
    /**
     * 查找已过期但状态仍为试用中的记录
     */
    @Query("SELECT ut FROM UserTrial ut WHERE ut.trialStatus = 'ACTIVE' AND ut.trialEndDate < :today")
    List<UserTrial> findExpiredTrials(@Param("today") LocalDate today);
    
    /**
     * 统计试用状态数量
     */
    @Query("SELECT ut.trialStatus, COUNT(ut) FROM UserTrial ut GROUP BY ut.trialStatus")
    List<Object[]> countByTrialStatus();
    
    boolean existsByUserId(Long userId);
}
