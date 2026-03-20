package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

/**
 * 用户试用记录实体
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "sys_user_trial")
public class UserTrial extends BaseEntity {
    
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;
    
    @Column(name = "user_id", insertable = false, updatable = false)
    private Long userId;
    
    @Column(nullable = false)
    private LocalDate trialStartDate;
    
    @Column(nullable = false)
    private LocalDate trialEndDate;
    
    @Column(length = 20)
    private String trialStatus = "ACTIVE";
    
    private LocalDate convertedDate;
    
    @Column(columnDefinition = "TEXT")
    private String remarks;
    
    /**
     * 检查试用是否有效
     */
    public boolean isTrialValid() {
        if (!"ACTIVE".equals(trialStatus)) {
            return false;
        }
        LocalDate today = LocalDate.now();
        return !today.isBefore(trialStartDate) && !today.isAfter(trialEndDate);
    }
    
    /**
     * 获取试用剩余天数
     */
    public long getRemainingDays() {
        if (!"ACTIVE".equals(trialStatus)) {
            return 0;
        }
        LocalDate today = LocalDate.now();
        if (today.isAfter(trialEndDate)) {
            return 0;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(today, trialEndDate);
    }
}
