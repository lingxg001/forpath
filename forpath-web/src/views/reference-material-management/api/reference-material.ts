/**
 * 参考资料管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 参考资料查询参数
export interface ReferenceMaterialQuery {
  keyword?: string
  category?: string
  type?: string
  status?: string
  applicableScope?: string
  page?: number
  size?: number
}

// 参考资料表单
export interface ReferenceMaterialForm {
  id?: string
  code: string
  name: string
  category: string
  type: string
  description?: string
  version?: string
  applicableScope?: string
  effectiveDate?: string
  expiryDate?: string
  issuingAuthority?: string
  documentNo?: string
  storageLocation?: string
  accessLevel?: string
  status?: string
  remarks?: string
}

/**
 * 获取参考资料列表
 */
export function getReferenceMaterialList(params?: ReferenceMaterialQuery) {
  return request.get('/internal/reference-materials', { params })
}

/**
 * 获取参考资料统计
 */
export function getReferenceMaterialStatistics() {
  return request.get('/internal/reference-materials/statistics')
}

/**
 * 获取参考资料详情
 */
export function getReferenceMaterialById(id: string) {
  return request.get(`/internal/reference-materials/${id}`)
}

/**
 * 创建参考资料
 */
export function createReferenceMaterial(data: ReferenceMaterialForm) {
  return request.post('/internal/reference-materials', data)
}

/**
 * 更新参考资料
 */
export function updateReferenceMaterial(id: string, data: ReferenceMaterialForm) {
  return request.put(`/internal/reference-materials/${id}`, data)
}

/**
 * 删除参考资料
 */
export function deleteReferenceMaterial(id: string) {
  return request.delete(`/internal/reference-materials/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const referenceMaterialApi = {
  getList: async (params?: ReferenceMaterialQuery) => {
    const res: any = await getReferenceMaterialList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        category: item.category,
        type: item.type,
        description: item.description || '',
        version: item.version || '',
        applicableScope: item.applicableScope || '',
        effectiveDate: item.effectiveDate?.split('T')[0] || '',
        expiryDate: item.expiryDate?.split('T')[0] || '',
        issuingAuthority: item.issuingAuthority || '',
        documentNo: item.documentNo || '',
        storageLocation: item.storageLocation || '',
        accessLevel: item.accessLevel || '',
        status: item.status,
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getReferenceMaterialStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        active: res.data.active,
        expired: res.data.expired,
        pending: res.data.pending,
        obsolete: res.data.obsolete,
        byCategory: res.data.byCategory || {},
        byType: res.data.byType || {},
        expiringSoon: res.data.expiringSoon || 0,
      }
    }
    return { total: 0, active: 0, expired: 0, pending: 0, obsolete: 0, byCategory: {}, byType: {}, expiringSoon: 0 }
  },

  search: async (form: any) => {
    const res: any = await getReferenceMaterialList({
      keyword: form.keyword,
      category: form.category,
      type: form.type,
      status: form.status,
      applicableScope: form.applicableScope,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: any) => {
    if (data.id) {
      return updateReferenceMaterial(data.id, data)
    }
    return createReferenceMaterial(data)
  },

  delete: deleteReferenceMaterial,
}
