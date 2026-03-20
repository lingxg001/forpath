package com.forpath.entity;

import com.forpath.enums.LicenseType;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 授权功能关联实体
 * 定义哪些授权类型包含哪些功能
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "sys_license_feature",
       uniqueConstraints = @UniqueConstraint(columnNames = {"license_type", "feature_id"}))
public class LicenseFeature extends BaseEntity {
    
    @Enumerated(EnumType.STRING)
    @Column(name = "license_type", nullable = false, length = 20)
    private LicenseType licenseType;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "feature_id", nullable = false)
    private Feature feature;
    
    private Boolean isEnabled = true;
}
