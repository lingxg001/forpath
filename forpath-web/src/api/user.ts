/**
 * 用户管理 API（扩展版）
 * P0 核心基础模块
 */
import request from '@/utils/request';

// 类型定义
export interface User {
  id: string;
  username: string;
  name: string;
  role: string;
  department?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
  userRoles?: {
    id: string;
    role: {
      id: string;
      name: string;
      code: string;
    };
  }[];
}

export interface UserForm {
  username: string;
  password?: string;
  name: string;
  role?: string;
  department?: string;
  phone?: string;
  email?: string;
  roleIds?: string[];
}

export interface UserQuery {
  page?: number;
  size?: number;
  keyword?: string;
  role?: string;
  status?: string;
  department?: string;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

export interface UserPermissions {
  user: {
    id: string;
    username: string;
    name: string;
    role: string;
  };
  permissions: string[];
  roles: {
    id: string;
    name: string;
    code: string;
  }[];
}

/**
 * 获取用户列表
 */
export const getUserList = (params?: UserQuery) =>
  request.get<PageResult<User>>('/internal/users', { params });

/**
 * 获取用户详情
 */
export const getUserById = (id: string) =>
  request.get<User>(`/internal/users/${id}`);

/**
 * 创建用户
 */
export const createUser = (data: UserForm) =>
  request.post<User>('/internal/users', data);

/**
 * 更新用户
 */
export const updateUser = (id: string, data: Partial<UserForm>) =>
  request.put<User>(`/internal/users/${id}`, data);

/**
 * 重置密码
 */
export const resetPassword = (id: string, newPassword: string) =>
  request.put(`/internal/users/${id}/reset-password`, { newPassword });

/**
 * 删除用户
 */
export const deleteUser = (id: string) =>
  request.delete(`/internal/users/${id}`);

/**
 * 批量删除用户
 */
export const batchDeleteUsers = (ids: string[]) =>
  request.post('/internal/users/batch-delete', { ids });

/**
 * 获取当前用户权限
 */
export const getCurrentUserPermissions = () =>
  request.get<UserPermissions>('/internal/users/me/permissions');

/**
 * 兼容旧版 API 对象格式
 */
export const UserAPI = {
  getList: getUserList,
  getById: getUserById,
  create: createUser,
  update: updateUser,
  delete: deleteUser,
  batchDelete: batchDeleteUsers,
  resetPassword,
  getPermissions: getCurrentUserPermissions,
};
