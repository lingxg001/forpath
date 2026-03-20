package com.forpath.enums;

import lombok.Getter;

/**
 * 授权类型枚举
 */
@Getter
public enum LicenseType {
    
    TRIAL("试用版", 30, 3),           // 试用版：30天，3个用户
    STANDARD("标准版", 365, 10),      // 标准版：1年，10个用户
    PROFESSIONAL("专业版", 365, 50),  // 专业版：1年，50个用户
    ENTERPRISE("企业版", -1, -1);     // 企业版：永久，无限用户
    
    private final String description;
    private final int defaultDays;     // -1 表示永久
    private final int defaultMaxUsers; // -1 表示无限
    
    LicenseType(String description, int defaultDays, int defaultMaxUsers) {
        this.description = description;
        this.defaultDays = defaultDays;
        this.defaultMaxUsers = defaultMaxUsers;
    }
    
    /**
     * 是否功能受限
     */
    public boolean isFeatureLimited() {
        return this == TRIAL || this == STANDARD;
    }
    
    /**
     * 是否支持高级功能
     */
    public boolean supportsAdvancedFeatures() {
        return this == PROFESSIONAL || this == ENTERPRISE;
    }
}
