package com.forpath.service;

import com.forpath.constants.FeatureConstants;
import com.forpath.entity.Feature;
import com.forpath.entity.Role;
import com.forpath.entity.RoleFeature;
import com.forpath.enums.LicenseType;
import com.forpath.repository.FeatureRepository;
import com.forpath.repository.LicenseFeatureRepository;
import com.forpath.repository.RoleFeatureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 功能权限服务
 * 管理功能模块和权限控制
 */
@Service
@RequiredArgsConstructor
public class FeatureService {
    
    private final FeatureRepository featureRepository;
    private final LicenseFeatureRepository licenseFeatureRepository;
    private final RoleFeatureRepository roleFeatureRepository;
    private final LicenseService licenseService;
    
    /**
     * 获取所有功能模块
     */
    public List<Feature> getAllFeatures() {
        return featureRepository.findByIsEnabledTrueOrderBySortOrderAsc();
    }
    
    /**
     * 根据授权类型获取可用功能
     */
    public List<Feature> getFeaturesByLicenseType(LicenseType licenseType) {
        return featureRepository.findByLicenseType(licenseType.name());
    }
    
    /**
     * 获取当前授权可用的功能列表
     */
    public List<Feature> getCurrentFeatures() {
        return licenseService.getCurrentLicense()
                .map(license -> getFeaturesByLicenseType(license.getLicenseType()))
                .orElseGet(() -> getFeaturesByLicenseType(LicenseType.TRIAL));
    }
    
    /**
     * 检查功能是否可用（基于授权类型）
     */
    public boolean isFeatureAvailable(String featureCode) {
        LicenseType licenseType = licenseService.getCurrentLicense()
                .map(license -> license.getLicenseType())
                .orElse(LicenseType.TRIAL);
        
        return featureRepository.findByFeatureCode(featureCode)
                .map(feature -> licenseFeatureRepository
                        .existsByLicenseTypeAndFeatureIdAndIsEnabledTrue(licenseType, feature.getId()))
                .orElse(false);
    }
    
    /**
     * 根据角色获取功能权限
     */
    public List<Feature> getFeaturesByRole(Long roleId) {
        return featureRepository.findByRoleId(roleId);
    }
    
    /**
     * 根据多个角色获取功能权限（并集）
     */
    public List<Feature> getFeaturesByRoles(Set<Long> roleIds) {
        if (roleIds == null || roleIds.isEmpty()) {
            return List.of();
        }
        return featureRepository.findByRoleIds(roleIds.stream().toList());
    }
    
    /**
     * 检查用户是否有权限访问功能
     */
    public boolean hasFeaturePermission(Long roleId, String featureCode) {
        return featureRepository.findByFeatureCode(featureCode)
                .map(feature -> roleFeatureRepository
                        .existsByRoleIdAndFeatureIdAndIsEnabledTrue(roleId, feature.getId()))
                .orElse(false);
    }
    
    /**
     * 检查用户是否有权限访问功能（多个角色）
     */
    public boolean hasFeaturePermission(Set<Long> roleIds, String featureCode) {
        if (roleIds == null || roleIds.isEmpty()) {
            return false;
        }
        
        Feature feature = featureRepository.findByFeatureCode(featureCode).orElse(null);
        if (feature == null) {
            return false;
        }
        
        // 检查任意角色是否有权限
        return roleIds.stream().anyMatch(roleId -> 
            roleFeatureRepository.existsByRoleIdAndFeatureIdAndIsEnabledTrue(roleId, feature.getId())
        );
    }
    
    /**
     * 获取用户的功能编码列表
     */
    public List<String> getUserFeatureCodes(Set<Long> roleIds) {
        return getFeaturesByRoles(roleIds).stream()
                .map(Feature::getFeatureCode)
                .collect(Collectors.toList());
    }
    
    /**
     * 分配角色功能权限
     */
    @Transactional
    public void assignRoleFeature(Long roleId, Long featureId) {
        if (!roleFeatureRepository.existsByRoleIdAndFeatureIdAndIsEnabledTrue(roleId, featureId)) {
            RoleFeature roleFeature = new RoleFeature();
            Role role = new Role();
            role.setId(roleId);
            roleFeature.setRole(role);
            
            Feature feature = new Feature();
            feature.setId(featureId);
            roleFeature.setFeature(feature);
            roleFeature.setIsEnabled(true);
            
            roleFeatureRepository.save(roleFeature);
        }
    }
    
    /**
     * 移除角色功能权限
     */
    @Transactional
    public void removeRoleFeature(Long roleId, Long featureId) {
        roleFeatureRepository.deleteByRoleIdAndFeatureId(roleId, featureId);
    }
    
    /**
     * 批量分配角色功能权限
     */
    @Transactional
    public void batchAssignRoleFeatures(Long roleId, List<Long> featureIds) {
        // 先删除原有权限
        roleFeatureRepository.deleteByRoleId(roleId);
        
        // 添加新权限（内联实现，避免同类自调用导致事务注解失效）
        for (Long featureId : featureIds) {
            if (!roleFeatureRepository.existsByRoleIdAndFeatureIdAndIsEnabledTrue(roleId, featureId)) {
                RoleFeature roleFeature = new RoleFeature();
                Role role = new Role();
                role.setId(roleId);
                roleFeature.setRole(role);
                
                Feature feature = new Feature();
                feature.setId(featureId);
                roleFeature.setFeature(feature);
                roleFeature.setIsEnabled(true);
                
                roleFeatureRepository.save(roleFeature);
            }
        }
    }
    
    /**
     * 初始化默认功能模块
     */
    @Transactional
    public void initDefaultFeatures() {
        // 基础功能
        createFeatureIfNotExists(FeatureConstants.DASHBOARD, "工作台", "basic", "首页仪表盘", "House", 1);
        createFeatureIfNotExists(FeatureConstants.PERSONNEL_MANAGEMENT, "人员管理", "basic", "人员档案管理", "User", 2);
        createFeatureIfNotExists(FeatureConstants.EQUIPMENT_MANAGEMENT, "设备管理", "basic", "设备台账管理", "Box", 3);
        createFeatureIfNotExists(FeatureConstants.SPECIMEN_MANAGEMENT, "标本管理", "basic", "标本流程管理", "Folder", 4);

        // 质量管理功能
        createFeatureIfNotExists(FeatureConstants.QUALITY_CONTROL, "质控管理", "quality", "质量控制管理", "Trend", 10);
        createFeatureIfNotExists(FeatureConstants.NONCONFORMITY, "不符合项", "quality", "不符合项管理", "Warning", 11);
        createFeatureIfNotExists(FeatureConstants.CORRECTIVE_ACTION, "纠正措施", "quality", "纠正措施管理", "CircleCheck", 12);
        createFeatureIfNotExists(FeatureConstants.INTERNAL_AUDIT, "内部审核", "quality", "内部审核管理", "Search", 13);

        // 文档管理功能
        createFeatureIfNotExists(FeatureConstants.DOCUMENT_MANAGEMENT, "文档管理", "document", "体系文件管理", "Document", 20);
        createFeatureIfNotExists(FeatureConstants.DOCUMENT_HIERARCHY, "文件层级", "document", "文件体系构建", "FolderOpened", 21);
        createFeatureIfNotExists(FeatureConstants.RECORD_CONTROL, "记录控制", "document", "记录管理", "Files", 22);

        // ISO15189 功能
        createFeatureIfNotExists(FeatureConstants.ISO15189_WIZARD, "ISO15189向导", "iso", "ISO15189实施向导", "Guide", 30);
        createFeatureIfNotExists(FeatureConstants.LEGAL_ENTITY, "法律实体", "iso", "法律实体管理", "OfficeBuilding", 31);
        createFeatureIfNotExists(FeatureConstants.LAB_DIRECTOR, "实验室主任", "iso", "实验室主任管理", "UserFilled", 32);
        createFeatureIfNotExists(FeatureConstants.QUALITY_RESPONSIBILITY, "质量职责", "iso", "质量职责管理", "DocumentChecked", 33);
        createFeatureIfNotExists(FeatureConstants.COMMUNICATION, "沟通机制", "iso", "沟通机制管理", "ChatDotRound", 34);

        // 高级功能（专业版及以上）
        createFeatureIfNotExists(FeatureConstants.ADVANCED_ANALYTICS, "高级分析", "advanced", "数据高级分析", "DataAnalysis", 50);
        createFeatureIfNotExists(FeatureConstants.REPORT_ADVANCED, "高级报表", "advanced", "自定义报表", "Document", 51);
        createFeatureIfNotExists(FeatureConstants.INTEGRATION_API, "API集成", "advanced", "第三方系统集成", "Connection", 52);
    }
    
    private void createFeatureIfNotExists(String code, String name, String group, String desc, String icon, int sort) {
        if (!featureRepository.findByFeatureCode(code).isPresent()) {
            Feature feature = new Feature();
            feature.setFeatureCode(code);
            feature.setFeatureName(name);
            feature.setFeatureGroup(group);
            feature.setDescription(desc);
            feature.setIcon(icon);
            feature.setSortOrder(sort);
            feature.setIsEnabled(true);
            featureRepository.save(feature);
        }
    }
}
