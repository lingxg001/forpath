package com.forpath.enums;

import lombok.Getter;

/**
 * 授权状态枚举
 */
@Getter
public enum LicenseStatus {
    
    ACTIVE("有效", "正常使用中"),
    EXPIRED("已过期", "授权期限已到"),
    REVOKED("已撤销", "授权已被管理员撤销"),
    SUSPENDED("已暂停", "授权暂时停用");
    
    private final String label;
    private final String description;
    
    LicenseStatus(String label, String description) {
        this.label = label;
        this.description = description;
    }
}
