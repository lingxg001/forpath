import request from '@/utils/request';

export interface Equipment {
  id?: number;
  equipmentCode: string;
  name: string;
  model?: string;
  manufacturer?: string;
  serialNumber?: string;
  purchaseDate?: string;
  warrantyExpiryDate?: string;
  price?: number;
  location?: string;
  status: string;
  description?: string;
  nextCalibrationDate?: string;
  nextMaintenanceDate?: string;
  responsiblePerson?: string;
  createTime?: string;
  updateTime?: string;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  pageNum: number;
  pageSize: number;
  totalPages: number;
}

// 获取设备列表
export const getEquipmentPage = (params: {
  pageNum?: number;
  pageSize?: number;
  keyword?: string;
  status?: string;
}): Promise<PageResult<Equipment>> => {
  return request.get('/equipment', { params });
};

// 获取所有设备
export const getAllEquipment = (): Promise<Equipment[]> => {
  return request.get('/equipment/all');
};

// 获取设备详情
export const getEquipmentById = (id: number): Promise<Equipment> => {
  return request.get(`/equipment/${id}`);
};

// 创建设备
export const createEquipment = (data: Equipment): Promise<Equipment> => {
  return request.post('/equipment', data);
};

// 更新设备
export const updateEquipment = (id: number, data: Equipment): Promise<Equipment> => {
  return request.put(`/equipment/${id}`, data);
};

// 删除设备
export const deleteEquipment = (id: number): Promise<void> => {
  return request.delete(`/equipment/${id}`);
};

// 获取设备统计
export const getEquipmentStatistics = (): Promise<{
  total: number;
  inUse: number;
  underMaintenance: number;
  calibrationDue: number;
}> => {
  return request.get('/equipment/statistics');
};
