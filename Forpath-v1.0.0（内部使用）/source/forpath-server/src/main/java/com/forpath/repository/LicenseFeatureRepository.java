package com.forpath.repository;

import com.forpath.entity.LicenseFeature;
import com.forpath.enums.LicenseType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * 授权功能关联 Repository
 */
@Repository
public interface LicenseFeatureRepository extends JpaRepository<LicenseFeature, Long> {
    
    List<LicenseFeature> findByLicenseType(LicenseType licenseType);
    
    Optional<LicenseFeature> findByLicenseTypeAndFeatureId(LicenseType licenseType, Long featureId);
    
    boolean existsByLicenseTypeAndFeatureIdAndIsEnabledTrue(LicenseType licenseType, Long featureId);
    
    void deleteByLicenseTypeAndFeatureId(LicenseType licenseType, Long featureId);
}
