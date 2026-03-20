import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as loginApi, getUserInfo, logout as logoutApi, type LoginRequest, type LoginResponse, type UserInfo } from '@/api/auth';

export interface LicenseInfo {
  licenseType: string;
  licenseTypeDesc: string;
  remainingDays: number;
  totalDays: number;
  endDate: string;
  enabledFeatures: string[];
}

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref<string>(localStorage.getItem('token') || '');
  const userInfo = ref<UserInfo | null>(null);
  const licenseInfo = ref<LicenseInfo | null>(JSON.parse(localStorage.getItem('licenseInfo') || 'null'));
  const isLoggedIn = computed(() => !!token.value);

  // 授权相关计算属性
  const hasLicense = computed(() => !!licenseInfo.value);
  const isLicenseValid = computed(() => {
    if (!licenseInfo.value) return false;
    return licenseInfo.value.remainingDays > 0;
  });
  const isLicenseExpiring = computed(() => {
    if (!licenseInfo.value) return false;
    return licenseInfo.value.remainingDays <= 7;
  });
  const licenseType = computed(() => licenseInfo.value?.licenseType || '');
  
  // 检查是否有特定功能权限
  const hasFeature = (featureCode: string): boolean => {
    if (!licenseInfo.value) return false;
    // 企业版拥有所有功能
    if (licenseInfo.value.licenseType === 'ENTERPRISE') return true;
    return licenseInfo.value.enabledFeatures?.includes(featureCode) || false;
  };

  // Actions
  const setToken = (value: string) => {
    token.value = value;
    localStorage.setItem('token', value);
  };

  const setUserInfo = (info: UserInfo | null) => {
    userInfo.value = info;
  };

  const setLicenseInfo = (info: LicenseInfo | null) => {
    licenseInfo.value = info;
    if (info) {
      localStorage.setItem('licenseInfo', JSON.stringify(info));
    } else {
      localStorage.removeItem('licenseInfo');
    }
  };

  const clearToken = () => {
    token.value = '';
    userInfo.value = null;
    licenseInfo.value = null;
    localStorage.removeItem('token');
    localStorage.removeItem('licenseInfo');
  };

  const login = async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await loginApi(data);
    setToken(res.token);
    // 登录成功后获取用户信息
    await fetchUserInfo();
    return res;
  };

  const fetchUserInfo = async (): Promise<UserInfo> => {
    const res = await getUserInfo();
    userInfo.value = res;
    return res;
  };

  const logout = async (): Promise<void> => {
    try {
      await logoutApi();
    } finally {
      clearToken();
    }
  };

  return {
    token,
    userInfo,
    licenseInfo,
    isLoggedIn,
    hasLicense,
    isLicenseValid,
    isLicenseExpiring,
    licenseType,
    hasFeature,
    setToken,
    setUserInfo,
    setLicenseInfo,
    clearToken,
    login,
    fetchUserInfo,
    logout
  };
});
