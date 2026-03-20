package com.forpath.dto;

import lombok.Data;

import java.util.List;

/**
 * 授权版本功能配置DTO
 */
@Data
public class LicenseFeatureConfigDTO {
    
    private String licenseType;
    private List<FeatureConfigItem> features;
    
    @Data
    public static class FeatureConfigItem {
        private Long featureId;
        private String featureCode;
        private String featureName;
        private Boolean enabled;
    }
}
