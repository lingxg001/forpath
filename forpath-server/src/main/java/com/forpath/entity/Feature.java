package com.forpath.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

/**
 * 功能模块实体
 * 定义系统的功能模块，用于功能权限控制
 */
@Data
@EqualsAndHashCode(callSuper = true)
@Entity
@Table(name = "sys_feature")
public class Feature extends BaseEntity {
    
    @Column(unique = true, nullable = false, length = 50)
    private String featureCode;
    
    @Column(nullable = false, length = 50)
    private String featureName;
    
    @Column(length = 50)
    private String featureGroup;
    
    @Column(length = 255)
    private String description;
    
    @Column(length = 50)
    private String icon;
    
    private Integer sortOrder = 0;
    
    private Boolean isEnabled = true;
    
    /**
     * 是否需要高级授权
     */
    @Transient
    public boolean isAdvancedFeature() {
        // 根据功能编码判断是否需要高级授权
        return featureCode != null && (
            featureCode.startsWith("ADVANCED_") ||
            featureCode.contains("REPORT_ADVANCED") ||
            featureCode.contains("ANALYSIS") ||
            featureCode.contains("INTEGRATION")
        );
    }
}
