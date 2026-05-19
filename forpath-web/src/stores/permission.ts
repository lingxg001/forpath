import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { checkLicense, getLicenseInfo, type LicenseInfo } from '@/api/license';
import { getCurrentFeatures, getMyFeatures, type Feature } from '@/api/feature';
import { unwrapResponse } from '@/utils/request';

export const usePermissionStore = defineStore('permission', () => {
  // ===== State =====
  // 授权信息
  const licenseInfo = ref<LicenseInfo | null>(null);
  const licenseLoading = ref(false);
  
  // 功能权限
  const availableFeatures = ref<Feature[]>([]);
  const userFeatures = ref<string[]>([]);
  const featuresLoading = ref(false);
  
  // ===== Getters =====
  // 授权是否有效
  const isLicenseValid = computed(() => licenseInfo.value?.valid ?? false);
  
  // 授权是否即将过期
  const isLicenseExpiring = computed(() => licenseInfo.value?.warning ?? false);
  
  // 授权剩余天数
  const remainingDays = computed(() => licenseInfo.value?.remainingDays ?? 0);
  
  // 授权类型
  const licenseType = computed(() => licenseInfo.value?.licenseType ?? 'TRIAL');
  
  // 授权类型描述
  const licenseTypeDesc = computed(() => licenseInfo.value?.licenseTypeDesc ?? '试用版');
  
  // 可用功能编码列表
  const availableFeatureCodes = computed(() => {
    if (!Array.isArray(availableFeatures.value)) return [];
    return availableFeatures.value.map(f => f.featureCode).filter(Boolean);
  });
  
  // 用户有权限的功能编码列表
  const permittedFeatureCodes = computed(() => userFeatures.value);
  
  // ===== Actions =====
  
  /**
   * 获取授权信息
   */
  const fetchLicenseInfo = async () => {
    licenseLoading.value = true;
    try {
      const res = await getLicenseInfo();
      licenseInfo.value = unwrapResponse<LicenseInfo>(res);
      return licenseInfo.value;
    } finally {
      licenseLoading.value = false;
    }
  };
  
  /**
   * 检查授权状态
   */
  const checkLicenseStatus = async () => {
    try {
      const res = await checkLicense();
      if (licenseInfo.value) {
        licenseInfo.value.valid = res.valid;
        licenseInfo.value.warning = res.warning;
        licenseInfo.value.remainingDays = res.remainingDays;
        licenseInfo.value.message = res.message;
      }
      return res;
    } catch (error) {
      console.error('授权检查失败:', error);
      return null;
    }
  };
  
  /**
   * 获取可用功能列表
   */
  const fetchAvailableFeatures = async () => {
    featuresLoading.value = true;
    try {
      const res = await getCurrentFeatures();
      const features = unwrapResponse<Feature[]>(res) || [];
      availableFeatures.value = Array.isArray(features) ? features : [];
      return availableFeatures.value;
    } finally {
      featuresLoading.value = false;
    }
  };
  
  /**
   * 获取用户功能权限
   */
  const fetchUserFeatures = async () => {
    try {
      const res = await getMyFeatures();
      const features = unwrapResponse<string[]>(res) || [];
      userFeatures.value = Array.isArray(features) ? features : [];
      return userFeatures.value;
    } catch (error) {
      console.error('获取用户功能权限失败:', error);
      userFeatures.value = [];
      return [];
    }
  };
  
  /**
   * 检查是否有权限访问功能
   */
  const hasFeature = (featureCode: string): boolean => {
    // 检查功能是否在授权范围内
    const inLicense = availableFeatureCodes.value.includes(featureCode);
    // 检查用户是否有该功能的权限
    const hasPermission = permittedFeatureCodes.value.includes(featureCode);
    
    return inLicense && hasPermission;
  };
  
  /**
   * 检查多个功能是否有任意权限（用于菜单显示）
   */
  const hasAnyFeature = (featureCodes: string[]): boolean => {
    return featureCodes.some(code => hasFeature(code));
  };
  
  /**
   * 检查是否是试用版
   */
  const isTrial = computed(() => licenseType.value === 'TRIAL');
  
  /**
   * 检查是否支持高级功能
   */
  const supportsAdvanced = computed(() => {
    return ['PROFESSIONAL', 'ENTERPRISE'].includes(licenseType.value);
  });
  
  /**
   * 清除权限数据
   */
  const clearPermission = () => {
    licenseInfo.value = null;
    availableFeatures.value = [];
    userFeatures.value = [];
  };
  
  /**
   * 初始化权限数据
   */
  const initPermissions = async () => {
    await Promise.all([
      fetchLicenseInfo(),
      fetchAvailableFeatures(),
      fetchUserFeatures()
    ]);
  };
  
  return {
    // State
    licenseInfo,
    licenseLoading,
    availableFeatures,
    userFeatures,
    featuresLoading,
    
    // Getters
    isLicenseValid,
    isLicenseExpiring,
    remainingDays,
    licenseType,
    licenseTypeDesc,
    availableFeatureCodes,
    permittedFeatureCodes,
    isTrial,
    supportsAdvanced,
    
    // Actions
    fetchLicenseInfo,
    checkLicenseStatus,
    fetchAvailableFeatures,
    fetchUserFeatures,
    hasFeature,
    hasAnyFeature,
    clearPermission,
    initPermissions
  };
});
