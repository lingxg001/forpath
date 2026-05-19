/**
 * 设备设施管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 设备设施查询参数
export interface FacilityQuery {
  keyword?: string
  category?: string
  type?: string
  status?: string
  location?: string
  maintenanceStatus?: string
  page?: number
  size?: number
}

// 设备设施表单
export interface FacilityForm {
  id?: string
  code: string
  name: string
  category: string
  type: string
  model?: string
  manufacturer?: string
  serialNumber?: string
  location: string
  department?: string
  purchaseDate?: string
  warrantyDate?: string
  responsiblePerson?: string
  maintenanceCycle?: number
  lastMaintenanceDate?: string
  nextMaintenanceDate?: string
  maintenanceStatus?: string
  status?: string
  technicalParameters?: string
  remarks?: string
}

/**
 * 获取设备设施列表
 */
export function getFacilityList(params?: FacilityQuery) {
  return request.get('/internal/facilities', { params })
}

/**
 * 获取设备设施统计
 */
export function getFacilityStatistics() {
  return request.get('/internal/facilities/statistics')
}

/**
 * 获取设备设施详情
 */
export function getFacilityById(id: string) {
  return request.get(`/internal/facilities/${id}`)
}

/**
 * 创建设备设施
 */
export function createFacility(data: FacilityForm) {
  return request.post('/internal/facilities', data)
}

/**
 * 更新设备设施
 */
export function updateFacility(id: string, data: FacilityForm) {
  return request.put(`/internal/facilities/${id}`, data)
}

/**
 * 删除设备设施
 */
export function deleteFacility(id: string) {
  return request.delete(`/internal/facilities/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const facilityApi = {
  getList: async (params?: FacilityQuery) => {
    const res: any = await getFacilityList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        category: item.category,
        type: item.type,
        model: item.model || '',
        manufacturer: item.manufacturer || '',
        serialNumber: item.serialNumber || '',
        location: item.location,
        department: item.department || '',
        purchaseDate: item.purchaseDate?.split('T')[0] || '',
        warrantyDate: item.warrantyDate?.split('T')[0] || '',
        responsiblePerson: item.responsiblePerson || '',
        maintenanceCycle: item.maintenanceCycle || 0,
        lastMaintenanceDate: item.lastMaintenanceDate?.split('T')[0] || '',
        nextMaintenanceDate: item.nextMaintenanceDate?.split('T')[0] || '',
        maintenanceStatus: item.maintenanceStatus || '',
        status: item.status,
        technicalParameters: item.technicalParameters || '',
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getFacilityStatistics()
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        normal: res.data.normal || 0,
        maintenance: res.data.maintenance || 0,
        repair: res.data.repair || 0,
        retired: res.data.retired || 0,
        byCategory: res.data.byCategory || {},
        byStatus: res.data.byStatus || {},
        upcomingMaintenance: res.data.upcomingMaintenance || 0,
        overdueMaintenance: res.data.overdueMaintenance || 0,
      }
    }
    return { total: 0, normal: 0, maintenance: 0, repair: 0, retired: 0, byCategory: {}, byStatus: {}, upcomingMaintenance: 0, overdueMaintenance: 0 }
  },

  search: async (form: any) => {
    const res: any = await getFacilityList({
      keyword: form.keyword,
      category: form.category,
      type: form.type,
      status: form.status,
      location: form.location,
      maintenanceStatus: form.maintenanceStatus,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: any) => {
    if (data.id) {
      return updateFacility(data.id, data)
    }
    return createFacility(data)
  },

  delete: deleteFacility,
}
