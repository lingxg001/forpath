import request from '@/utils/request';
import type { SystemItem, PersonnelItem } from '../types';

export interface PageResult<T> {
  list: T[];
  total: number;
  pageNum: number;
  pageSize: number;
  totalPages: number;
}

export interface SystemQueryParams {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  type?: string;
  status?: string;
}

// 获取系统列表（分页）
export const getSystemPage = (params: SystemQueryParams): Promise<PageResult<SystemItem>> => {
  return request.get('/internal/information-systems', { params });
};

// 获取所有系统
export const getAllSystems = (): Promise<SystemItem[]> => {
  return request.get('/internal/information-systems/all');
};

// 获取系统详情
export const getSystemById = (id: number): Promise<SystemItem> => {
  return request.get(`/internal/information-systems/${id}`);
};

// 创建系统
export const createSystem = (data: SystemItem): Promise<SystemItem> => {
  return request.post('/internal/information-systems', data);
};

// 更新系统
export const updateSystem = (id: number, data: SystemItem): Promise<SystemItem> => {
  return request.put(`/internal/information-systems/${id}`, data);
};

// 删除系统
export const deleteSystemById = (id: number): Promise<void> => {
  return request.delete(`/internal/information-systems/${id}`);
};

// 获取系统统计
export const getSystemStatistics = (): Promise<{
  total: number;
  running: number;
  expiringSoon: number;
}> => {
  return request.get('/internal/information-systems/statistics');
};

// 获取人员列表
export const getPersonnelList = (): Promise<PersonnelItem[]> => {
  return request.get('/internal/information-systems/personnel');
};
