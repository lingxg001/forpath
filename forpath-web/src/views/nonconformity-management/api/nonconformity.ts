/**
 * 不符合项管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 不符合项查询参数
export interface NonconformityQuery {
  keyword?: string
  source?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

// 不符合项表单
export interface NonconformityForm {
  id?: string
  code: string
  discoveryDate: string
  source: string
  type: string
  department: string
  description: string
  severity: string
  deadline: string
  status?: string
  correctiveAction?: string
  remarks?: string
  investigator?: string
  investigateDate?: string
  impactAssessment?: string
  rootCause?: string
  responsiblePerson?: string
  completionDate?: string
  verificationResult?: string
  closeDate?: string
}

/**
 * 获取不符合项列表
 */
export function getNonconformityList(params?: NonconformityQuery) {
  return request.get('/internal/nonconformities', { params })
}

/**
 * 获取不符合项统计
 */
export function getNonconformityStatistics() {
  return request.get('/internal/nonconformities/statistics')
}

/**
 * 获取不符合项详情
 */
export function getNonconformityById(id: string) {
  return request.get(`/internal/nonconformities/${id}`)
}

/**
 * 创建不符合项
 */
export function createNonconformity(data: NonconformityForm) {
  return request.post('/internal/nonconformities', data)
}

/**
 * 更新不符合项
 */
export function updateNonconformity(id: string, data: NonconformityForm) {
  return request.put(`/internal/nonconformities/${id}`, data)
}

/**
 * 删除不符合项
 */
export function deleteNonconformity(id: string) {
  return request.delete(`/internal/nonconformities/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const nonconformityApi = {
  getList: async (params?: NonconformityQuery) => {
    const res: any = await getNonconformityList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        discoveryDate: item.discoveryDate?.split('T')[0] || '',
        source: item.source,
        type: item.type,
        department: item.department,
        description: item.description,
        severity: item.severity,
        deadline: item.deadline?.split('T')[0] || '',
        status: item.status,
        correctiveAction: item.correctiveAction || '',
        remarks: item.remarks || '',
        investigator: item.investigator || '',
        investigateDate: item.investigateDate?.split('T')[0] || '',
        impactAssessment: item.impactAssessment || '',
        rootCause: item.rootCause || '',
        responsiblePerson: item.responsiblePerson || '',
        completionDate: item.completionDate?.split('T')[0] || '',
        verificationResult: item.verificationResult || '',
        closeDate: item.closeDate?.split('T')[0] || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getNonconformityStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        pending: res.data.pending,
        processing: res.data.processing,
        closed: res.data.closed,
      }
    }
    return { total: 0, pending: 0, processing: 0, closed: 0 }
  },

  search: async (form: any) => {
    const res: any = await getNonconformityList({
      keyword: form.code,
      source: form.source,
      type: form.type,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: any) => {
    if (data.id) {
      return updateNonconformity(data.id, data)
    }
    return createNonconformity(data)
  },

  delete: deleteNonconformity,
}
