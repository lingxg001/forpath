/**
 * 法人主体管理 API - 真实后端接口
 */
import request from '@/utils/request'

// 法人主体查询参数
export interface LegalEntityQuery {
  keyword?: string
  status?: string
  type?: string
  page?: number
  size?: number
}

// 法人主体表单数据
export interface LegalEntityForm {
  id?: string
  code: string
  name: string
  type: string
  creditCode: string
  legalRepresentative?: string
  registeredCapital?: number
  establishmentDate?: string
  businessScope?: string
  address?: string
  contactPhone?: string
  contactEmail?: string
  status?: string
  remarks?: string
}

/**
 * 获取法人主体列表
 */
export function getLegalEntityList(params?: LegalEntityQuery) {
  return request.get('/internal/legal-entities', { params })
}

/**
 * 获取法人主体统计
 */
export function getLegalEntityStatistics() {
  return request.get('/internal/legal-entities/statistics')
}

/**
 * 获取法人主体详情
 */
export function getLegalEntityById(id: string) {
  return request.get(`/internal/legal-entities/${id}`)
}

/**
 * 创建法人主体
 */
export function createLegalEntity(data: LegalEntityForm) {
  return request.post('/internal/legal-entities', data)
}

/**
 * 更新法人主体
 */
export function updateLegalEntity(id: string, data: LegalEntityForm) {
  return request.put(`/internal/legal-entities/${id}`, data)
}

/**
 * 删除法人主体
 */
export function deleteLegalEntity(id: string) {
  return request.delete(`/internal/legal-entities/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const legalEntityApi = {
  getList: async (params?: LegalEntityQuery) => {
    const res: any = await getLegalEntityList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getLegalEntityStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total || 0,
        active: res.data.active || 0,
        inactive: res.data.inactive || 0,
        pending: res.data.pending || 0,
      }
    }
    return { total: 0, active: 0, inactive: 0, pending: 0 }
  },

  getById: async (id: string) => {
    const res: any = await getLegalEntityById(id)
    if (res.code === 200 && res.data) {
      return convertBackendToFrontend(res.data)
    }
    return null
  },

  create: async (data: any) => {
    const backendData = convertFrontendToBackend(data)
    return createLegalEntity(backendData)
  },

  update: async (id: string, data: any) => {
    const backendData = convertFrontendToBackend(data)
    return updateLegalEntity(id, backendData)
  },

  delete: deleteLegalEntity,
}

// ==================== 数据转换函数 ====================

/**
 * 后端数据 -> 前端格式
 */
function convertBackendToFrontend(item: any) {
  return {
    id: item.id,
    code: item.code,
    name: item.name,
    type: item.type,
    creditCode: item.creditCode,
    legalRepresentative: item.legalRepresentative || '',
    registeredCapital: item.registeredCapital || 0,
    establishmentDate: item.establishmentDate?.split('T')[0] || '',
    businessScope: item.businessScope || '',
    address: item.address || '',
    contactPhone: item.contactPhone || '',
    contactEmail: item.contactEmail || '',
    status: item.status || 'ACTIVE',
    remarks: item.remarks || '',
    createTime: item.createdAt,
    updateTime: item.updatedAt,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: any): LegalEntityForm {
  return {
    id: data.id,
    code: data.code,
    name: data.name,
    type: data.type,
    creditCode: data.creditCode,
    legalRepresentative: data.legalRepresentative,
    registeredCapital: data.registeredCapital,
    establishmentDate: data.establishmentDate,
    businessScope: data.businessScope,
    address: data.address,
    contactPhone: data.contactPhone,
    contactEmail: data.contactEmail,
    status: data.status,
    remarks: data.remarks,
  }
}
