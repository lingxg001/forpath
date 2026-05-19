import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { authApi } from '@/api/auth';
import { storage } from '@/utils/storage';
import { usePermissionStore } from './permission';

export interface UserInfo {
  id: string;
  username: string;
  name: string;
  role: string;
  department?: string;
  hospital: {
    id: string;
    name: string;
    code: string;
  };
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: UserInfo;
}

export const useUserStore = defineStore('user', () => {
  // State
  const token = ref<string>(storage.getString('token') || '');
  const userInfo = ref<UserInfo | null>(null);
  const isLoggedIn = computed(() => !!token.value);

  // Actions
  const setToken = (value: string) => {
    token.value = value;
    storage.setString('token', value);
  };

  const setUserInfo = (info: UserInfo | null) => {
    userInfo.value = info;
  };

  const clearToken = () => {
    token.value = '';
    userInfo.value = null;
    storage.remove('token');
  };

  const login = async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await authApi.login(data);
    setToken(res.token);
    // 登录成功后获取用户信息
    await fetchUserInfo();
    return res;
  };

  const fetchUserInfo = async (): Promise<UserInfo> => {
    const res = await authApi.getMe();
    userInfo.value = res;
    return res;
  };

  const logout = async (): Promise<void> => {
    try {
      // 可选：调用后端登出接口
    } finally {
      clearToken();
    }
  };

  // 检查是否有某个功能权限（委托给 permissionStore）
  const hasFeature = (featureCode: string): boolean => {
    const permissionStore = usePermissionStore();
    return permissionStore.hasFeature(featureCode);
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
