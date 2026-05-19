/**
 * 质量职责管理 API
 */
import request from '@/utils/request'

// 质量职责查询参数
export interface ResponsibilityQuery {
  keyword?: string
  responsibilityType?: string
  status?: string
  page?: number
  size?: number
}

// 质量职责表单
export interface ResponsibilityForm {
  id?: number
  responsibilityName: string
  responsibilityType: string
  description?: string
  departmentId?: number
  departmentName?: string
  personnelId?: number
  personnelName?: string
  basis?: string
  executionFrequency?: string
  kpiList?: string[]
  relatedClauses?: string
  status?: string
}

/**
 * 获取质量职责列表
 */
export function getResponsibilityList(params?: ResponsibilityQuery) {
  return request.get('/internal/quality-responsibilities', { params })
}

/**
 * 获取质量职责详情
 */
export function getResponsibilityById(id: string | number) {
  return request.get(`/internal/quality-responsibilities/${id}`)
}

/**
 * 创建质量职责
 */
export function createResponsibility(data: ResponsibilityForm) {
  return request.post('/internal/quality-responsibilities', data)
}

/**
 * 更新质量职责
 */
export function updateResponsibility(id: string | number, data: ResponsibilityForm) {
  return request.put(`/internal/quality-responsibilities/${id}`, data)
}

/**
 * 删除质量职责
 */
export function deleteResponsibility(id: string | number) {
  return request.delete(`/internal/quality-responsibilities/${id}`)
}

/**
 * 获取部门列表
 */
export function getDepartments() {
  return request.get('/internal/departments', { params: { size: 999 } })
}

/**
 * 获取人员列表
 */
export function getPersonnel() {
  return request.get('/internal/personnel', { params: { size: 999 } })
}

// ==================== API 对象导出（兼容旧代码） ====================

export const responsibilityApi = {
  getList: async (params?: ResponsibilityQuery) => {
    const res: any = await getResponsibilityList(params)
    if (res.code === 200) {
      return res.data.list || []
    }
    return []
  },

  getById: async (id: string | number) => {
    const res: any = await getResponsibilityById(id)
    if (res.code === 200) {
      return res.data
    }
    return null
  },

  save: async (data: ResponsibilityForm) => {
    if (data.id) {
      return updateResponsibility(data.id, data)
    }
    return createResponsibility(data)
  },

  delete: deleteResponsibility,
}

export const departmentApi = {
  getList: async () => {
    const res: any = await getDepartments()
    if (res.code === 200) {
      return res.data.list?.map((item: any) => ({
        id: item.id,
        name: item.name
      })) || []
    }
    return []
  }
}

export const personnelApi = {
  getList: async () => {
    const res: any = await getPersonnel()
    if (res.code === 200) {
      return res.data.list?.map((item: any) => ({
        id: item.id,
        name: item.name
      })) || []
    }
    return []
  }
}
