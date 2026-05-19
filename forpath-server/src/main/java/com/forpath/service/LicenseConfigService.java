package com.forpath.service;

import com.forpath.constants.FeatureConstants;
import com.forpath.dto.LicenseFeatureConfigDTO;
import com.forpath.entity.Feature;
import com.forpath.entity.LicenseFeature;
import com.forpath.enums.LicenseType;
import com.forpath.repository.FeatureRepository;
import com.forpath.repository.LicenseFeatureRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * 授权配置服务
 * 管理各授权版本的功能配置
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class LicenseConfigService {
    
    private final LicenseFeatureRepository licenseFeatureRepository;
    private final FeatureRepository featureRepository;
    
    /**
     * 获取指定授权版本的功能配置
     * 注：Feature 表数据量固定且很小（通常 < 100 条），findAll 不会导致性能问题
     */
    @Transactional(readOnly = true)
    public LicenseFeatureConfigDTO getLicenseFeatureConfig(LicenseType licenseType) {
        LicenseFeatureConfigDTO config = new LicenseFeatureConfigDTO();
        config.setLicenseType(licenseType.name());
        
        List<Feature> allFeatures = featureRepository.findAll();
        List<LicenseFeature> enabledFeatures = licenseFeatureRepository.findByLicenseType(licenseType);
        
        List<LicenseFeatureConfigDTO.FeatureConfigItem> items = new ArrayList<>();
        
        for (Feature feature : allFeatures) {
            LicenseFeatureConfigDTO.FeatureConfigItem item = new LicenseFeatureConfigDTO.FeatureConfigItem();
            item.setFeatureId(feature.getId());
            item.setFeatureCode(feature.getFeatureCode());
            item.setFeatureName(feature.getFeatureName());
            
            // 检查该功能是否已启用
            boolean enabled = enabledFeatures.stream()
                .anyMatch(lf -> lf.getFeature() != null && Objects.equals(lf.getFeature().getId(), feature.getId()) && Boolean.TRUE.equals(lf.getIsEnabled()));
            item.setEnabled(enabled);
            
            items.add(item);
        }
        
        config.setFeatures(items);
        return config;
    }
    
    /**
     * 保存授权版本功能配置
     */
    @Transactional
    public void saveLicenseFeatureConfig(LicenseFeatureConfigDTO config) {
        LicenseType licenseType = LicenseType.valueOf(config.getLicenseType());
        
        // 删除旧的配置
        List<LicenseFeature> existing = licenseFeatureRepository.findByLicenseType(licenseType);
        licenseFeatureRepository.deleteAll(existing);
        
        // 保存新的配置
        for (LicenseFeatureConfigDTO.FeatureConfigItem item : config.getFeatures()) {
            if (item.getEnabled()) {
                Feature feature = featureRepository.findById(item.getFeatureId())
                    .orElseThrow(() -> new RuntimeException("功能不存在: " + item.getFeatureId()));
                
                LicenseFeature licenseFeature = new LicenseFeature();
                licenseFeature.setLicenseType(licenseType);
                licenseFeature.setFeature(feature);
                licenseFeature.setIsEnabled(true);
                
                licenseFeatureRepository.save(licenseFeature);
            }
        }
        
        log.info("授权版本 [{}] 功能配置已更新", licenseType);
    }
    
    /**
     * 初始化默认的功能配置
     * 为每种授权类型设置默认功能
     */
    @Transactional
    public void initDefaultFeatureConfig() {
        List<Feature> allFeatures = featureRepository.findAll();
        
        // 为每种授权类型初始化
        for (LicenseType type : LicenseType.values()) {
            // 检查是否已有配置
            List<LicenseFeature> existing = licenseFeatureRepository.findByLicenseType(type);
            if (!existing.isEmpty()) {
                continue; // 已初始化，跳过
            }
            
            for (Feature feature : allFeatures) {
                boolean shouldEnable = shouldEnableForType(type, feature);
                
                if (shouldEnable) {
                    LicenseFeature licenseFeature = new LicenseFeature();
                    licenseFeature.setLicenseType(type);
                    licenseFeature.setFeature(feature);
                    licenseFeature.setIsEnabled(true);
                    licenseFeatureRepository.save(licenseFeature);
                }
            }
        }
        
        log.info("默认授权功能配置初始化完成");
    }
    
    /**
     * 判断某功能是否应该对某授权类型启用
     */
    private boolean shouldEnableForType(LicenseType type, Feature feature) {
        String code = feature.getFeatureCode();
        
        switch (type) {
            case TRIAL:
                // 试用版：基础功能 + 部分高级功能（用于展示）
                return !FeatureConstants.API_ACCESS.equals(code) && !FeatureConstants.MULTI_ORG.equals(code);

            case STANDARD:
                // 标准版：基础功能
                return !FeatureConstants.ANALYSIS.equals(code) && !FeatureConstants.AI_ASSIST.equals(code)
                    && !FeatureConstants.API_ACCESS.equals(code) && !FeatureConstants.MULTI_ORG.equals(code);

            case PROFESSIONAL:
                // 专业版：除企业专属外全部
                return !FeatureConstants.API_ACCESS.equals(code) && !FeatureConstants.MULTI_ORG.equals(code);
                
            case ENTERPRISE:
                // 企业版：全部功能
                return true;
                
            default:
                return false;
        }
    }
    
    /**
     * 检查某功能是否对某授权类型启用
     */
    @Transactional(readOnly = true)
    public boolean isFeatureEnabledForType(LicenseType licenseType, Long featureId) {
        return licenseFeatureRepository.existsByLicenseTypeAndFeatureIdAndIsEnabledTrue(licenseType, featureId);
    }
}
