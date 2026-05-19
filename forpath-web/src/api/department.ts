/**
 * 部门管理 API
 * P0 核心基础模块
 */
import request from '@/utils/request';

// 类型定义
export interface Department {
  id: string;
  name: string;
  code: string;
  parentId?: string;
  description?: string;
  sortOrder: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  children?: Department[];
}

export interface DepartmentForm {
  name: string;
  code: string;
  parentId?: string;
  description?: string;
  sortOrder?: number;
  status?: string;
}

/**
 * 获取部门树形列表
 */
export const getDepartmentTree = (params?: { keyword?: string; status?: string }) =>
  request.get<Department[]>('/internal/departments', { params });

/**
 * 获取部门详情
 */
export const getDepartmentById = (id: string) =>
  request.get<Department>(`/internal/departments/${id}`);

/**
 * 创建部门
 */
export const createDepartment = (data: DepartmentForm) =>
  request.post<Department>('/internal/departments', data);

/**
 * 更新部门
 */
export const updateDepartment = (id: string, data: Partial<DepartmentForm>) =>
  request.put<Department>(`/internal/departments/${id}`, data);

/**
 * 删除部门
 */
export const deleteDepartment = (id: string) =>
  request.delete(`/internal/departments/${id}`);

/**
 * 获取部门选项列表（用于下拉选择）
 */
export const getDepartmentOptions = () =>
  request.get<{ id: string; name: string; code: string; parentId?: string }[]>('/internal/departments/options/list');
