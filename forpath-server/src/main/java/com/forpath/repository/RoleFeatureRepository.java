package com.forpath.repository;

import com.forpath.entity.RoleFeature;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 角色功能权限 Repository
 */
@Repository
public interface RoleFeatureRepository extends JpaRepository<RoleFeature, Long> {
    
    List<RoleFeature> findByRoleId(Long roleId);
    
    Optional<RoleFeature> findByRoleIdAndFeatureId(Long roleId, Long featureId);
    
    boolean existsByRoleIdAndFeatureIdAndIsEnabledTrue(Long roleId, Long featureId);
    
    @Modifying
    @Query("DELETE FROM RoleFeature rf WHERE rf.role.id = :roleId")
    void deleteByRoleId(@Param("roleId") Long roleId);
    
    @Modifying
    @Query("DELETE FROM RoleFeature rf WHERE rf.role.id = :roleId AND rf.feature.id = :featureId")
    void deleteByRoleIdAndFeatureId(@Param("roleId") Long roleId, @Param("featureId") Long featureId);
    
    /**
     * 查询角色拥有的功能ID列表
     */
    @Query("SELECT rf.feature.id FROM RoleFeature rf WHERE rf.role.id = :roleId AND rf.isEnabled = true")
    List<Long> findFeatureIdsByRoleId(@Param("roleId") Long roleId);
}
