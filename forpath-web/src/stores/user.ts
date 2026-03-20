import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as loginApi, getUserInfo, logout as logoutApi, type LoginRequest, type LoginResponse, type UserInfo } from '@/api/auth';

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref<string>(localStorage.getItem('token') || '');
  const userInfo = ref<UserInfo | null>(null);
  const isLoggedIn = computed(() => !!token.value);

  // Actions
  const setToken = (value: string) => {
    token.value = value;
    localStorage.setItem('token', value);
  };

  const setUserInfo = (info: UserInfo | null) => {
    userInfo.value = info;
  };

  const clearToken = () => {
    token.value = '';
    userInfo.value = null;
    localStorage.removeItem('token');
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

  // 检查是否有某个功能权限
  const hasFeature = (featureCode: string): boolean => {
    // 简化实现，实际应从permissionStore或用户信息中获取
    return true;
  };

  return {
    token,
    userInfo,
    isLoggedIn,
    setToken,
    setUserInfo,
    clearToken,
    login,
    fetchUserInfo,
    logout,
    hasFeature
  };
});
