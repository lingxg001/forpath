package com.forpath.dto;

import lombok.Data;
import java.util.List;

@Data
public class LoginResponse {
    private String token;
    private String tokenType = "Bearer";
    private Long userId;
    private String username;
    private String realName;
    private String role;
    private String avatar;
    
    // 授权信息
    private LicenseInfo licenseInfo;
    
    @Data
    public static class LicenseInfo {
        private String licenseType;
        private String licenseTypeDesc;
        private Integer remainingDays;
        private Integer totalDays;
        private String endDate;
        private List<String> enabledFeatures;
    }
}
