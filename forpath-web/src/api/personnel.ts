/**
 * 人员档案管理 API
 * P0 核心基础模块
 */
import request from '@/utils/request';

// 类型定义
export interface Personnel {
  id: string;
  employeeNo: string;
  name: string;
  gender?: 'male' | 'female' | 'other';
  birthDate?: string;
  idCard?: string;
  phone?: string;
  email?: string;
  address?: string;
  education?: string;
  major?: string;
  title?: string;
  position?: string;
  departmentId?: string;
  department?: {
    id: string;
    name: string;
    code: string;
  };
  hireDate?: string;
  leaveDate?: string;
  status: 'active' | 'resigned' | 'suspended';
  certificates?: any[];
  createdAt: string;
  updatedAt: string;
}

export interface PersonnelForm {
  employeeNo: string;
  name: string;
  gender?: string;
  birthDate?: string;
  idCard?: string;
  phone?: string;
  email?: string;
  address?: string;
  education?: string;
  major?: string;
  title?: string;
  position?: string;
  departmentId?: string;
  hireDate?: string;
  certificates?: any[];
}

export interface PersonnelQuery {
  page?: number;
  size?: number;
  keyword?: string;
  departmentId?: string;
  status?: string;
  position?: string;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

/**
 * 获取人员列表
 */
export const getPersonnelList = (params: PersonnelQuery) =>
  request.get<PageResult<Personnel>>('/internal/personnel', { params });

/**
 * 获取人员详情
 */
export const getPersonnelById = (id: string) =>
  request.get<Personnel>(`/internal/personnel/${id}`);

/**
 * 创建人员
 */
export const createPersonnel = (data: PersonnelForm) =>
  request.post<Personnel>('/internal/personnel', data);

/**
 * 更新人员
 */
export const updatePersonnel = (id: string, data: Partial<PersonnelForm>) =>
  request.put<Personnel>(`/internal/personnel/${id}`, data);

/**
 * 删除人员
 */
export const deletePersonnel = (id: string) =>
  request.delete(`/internal/personnel/${id}`);

/**
 * 批量删除人员
 */
export const batchDeletePersonnel = (ids: string[]) =>
  request.post('/internal/personnel/batch-delete', { ids });

/**
 * 更新人员状态
 */
export const updatePersonnelStatus = (id: string, status: string) =>
  request.put(`/internal/personnel/${id}/status`, { status });

/**
 * 获取人员选项列表（用于下拉选择）
 */
export const getPersonnelOptions = (params?: { departmentId?: string; status?: string }) =>
  request.get<{ id: string; employeeNo: string; name: string; position?: string }[]>('/internal/personnel/options/list', { params });

/**
 * 兼容旧版 API 对象格式
 */
export const PersonnelAPI = {
  getList: getPersonnelList,
  getById: getPersonnelById,
  create: createPersonnel,
  update: updatePersonnel,
  delete: deletePersonnel,
  batchDelete: batchDeletePersonnel,
  updateStatus: updatePersonnelStatus,
  getOptions: getPersonnelOptions,
};
