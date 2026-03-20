import request from '@/utils/request';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LicenseInfo {
  licenseType: string;
  licenseTypeDesc: string;
  remainingDays: number;
  totalDays: number;
  endDate: string;
  enabledFeatures: string[];
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  userId: number;
  username: string;
  realName: string;
  role: string;
  avatar?: string;
  userInfo?: UserInfo;
  licenseInfo?: LicenseInfo;
}

export interface UserInfo {
  id: number;
  username: string;
  realName: string;
  avatar?: string;
  email?: string;
  phone?: string;
  department?: string;
  position?: string;
}

// 登录
export const login = (data: LoginRequest): Promise<LoginResponse> => {
  return request.post('/auth/login', data);
};

// 获取当前用户信息
export const getUserInfo = (): Promise<UserInfo> => {
  return request.get('/auth/info');
};

// 退出登录
export const logout = (): Promise<void> => {
  return request.post('/auth/logout');
};
