package com.forpath.repository;

import com.forpath.entity.License;
import com.forpath.enums.LicenseStatus;
import com.forpath.enums.LicenseType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * 系统授权 Repository
 */
@Repository
public interface LicenseRepository extends JpaRepository<License, Long> {
    
    Optional<License> findByLicenseKey(String licenseKey);
    
    List<License> findByStatus(LicenseStatus status);
    
    List<License> findByLicenseType(LicenseType licenseType);
    
    /**
     * 查找即将过期的授权（7天内）
     */
    @Query("SELECT l FROM License l WHERE l.status = 'ACTIVE' AND l.endDate BETWEEN :today AND :futureDate")
    List<License> findExpiringLicenses(LocalDate today, LocalDate futureDate);
    
    /**
     * 查找已过期但状态仍为有效的授权
     */
    @Query("SELECT l FROM License l WHERE l.status = 'ACTIVE' AND l.endDate < :today")
    List<License> findExpiredLicenses(LocalDate today);
    
    /**
     * 统计各状态的授权数量
     */
    @Query("SELECT l.status, COUNT(l) FROM License l GROUP BY l.status")
    List<Object[]> countByStatus();
    
    @Modifying
    @Query("UPDATE License l SET l.currentUsers = l.currentUsers + 1 WHERE l.id = :id")
    void incrementUserCount(Long id);
    
    @Modifying
    @Query("UPDATE License l SET l.currentUsers = l.currentUsers - 1 WHERE l.id = :id AND l.currentUsers > 0")
    void decrementUserCount(Long id);
}
