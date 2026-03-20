package com.forpath.repository;

import com.forpath.entity.Feature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 功能模块 Repository
 */
@Repository
public interface FeatureRepository extends JpaRepository<Feature, Long> {
    
    Optional<Feature> findByFeatureCode(String featureCode);
    
    List<Feature> findByFeatureGroup(String featureGroup);
    
    List<Feature> findByIsEnabledTrue();
    
    List<Feature> findByIsEnabledTrueOrderBySortOrderAsc();
    
    /**
     * 根据授权类型查询可用功能
     */
    @Query("SELECT f FROM Feature f JOIN LicenseFeature lf ON f.id = lf.feature.id " +
           "WHERE lf.licenseType = :licenseType AND lf.isEnabled = true AND f.isEnabled = true " +
           "ORDER BY f.sortOrder")
    List<Feature> findByLicenseType(@Param("licenseType") String licenseType);
    
    /**
     * 根据角色ID查询可用功能
     */
    @Query("SELECT f FROM Feature f JOIN RoleFeature rf ON f.id = rf.feature.id " +
           "WHERE rf.role.id = :roleId AND rf.isEnabled = true AND f.isEnabled = true " +
           "ORDER BY f.sortOrder")
    List<Feature> findByRoleId(@Param("roleId") Long roleId);
    
    /**
     * 查询多个角色的功能并集
     */
    @Query("SELECT DISTINCT f FROM Feature f JOIN RoleFeature rf ON f.id = rf.feature.id " +
           "WHERE rf.role.id IN :roleIds AND rf.isEnabled = true AND f.isEnabled = true " +
           "ORDER BY f.sortOrder")
    List<Feature> findByRoleIds(@Param("roleIds") List<Long> roleIds);
}
