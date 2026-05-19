/**
 * 外部服务管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 外部服务查询参数
export interface ExternalServiceQuery {
  keyword?: string
  serviceType?: string
  providerType?: string
  status?: string
  evaluationStatus?: string
  page?: number
  size?: number
}

// 外部服务表单
export interface ExternalServiceForm {
  id?: string
  code: string
  name: string
  serviceType: string
  providerType: string
  providerName: string
  providerContact?: string
  providerPhone?: string
  providerEmail?: string
  serviceDescription: string
  serviceScope?: string
  contractNo?: string
  contractStartDate?: string
  contractEndDate?: string
  qualityRequirements?: string
  evaluationCriteria?: string
  evaluationResult?: string
  evaluationDate?: string
  status?: string
  remarks?: string
}

/**
 * 获取外部服务列表
 */
export function getExternalServiceList(params?: ExternalServiceQuery) {
  return request.get('/internal/external-services', { params })
}

/**
 * 获取外部服务统计
 */
export function getExternalServiceStatistics() {
  return request.get('/internal/external-services/statistics')
}

/**
 * 获取外部服务详情
 */
export function getExternalServiceById(id: string) {
  return request.get(`/internal/external-services/${id}`)
}

/**
 * 创建外部服务
 */
export function createExternalService(data: ExternalServiceForm) {
  return request.post('/internal/external-services', data)
}

/**
 * 更新外部服务
 */
export function updateExternalService(id: string, data: ExternalServiceForm) {
  return request.put(`/internal/external-services/${id}`, data)
}

/**
 * 删除外部服务
 */
export function deleteExternalService(id: string) {
  return request.delete(`/internal/external-services/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const externalServiceApi = {
  getList: async (params?: ExternalServiceQuery) => {
    const res: any = await getExternalServiceList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        serviceType: item.serviceType,
        providerType: item.providerType,
        providerName: item.providerName,
        providerContact: item.providerContact || '',
        providerPhone: item.providerPhone || '',
        providerEmail: item.providerEmail || '',
        serviceDescription: item.serviceDescription,
        serviceScope: item.serviceScope || '',
        contractNo: item.contractNo || '',
        contractStartDate: item.contractStartDate?.split('T')[0] || '',
        contractEndDate: item.contractEndDate?.split('T')[0] || '',
        qualityRequirements: item.qualityRequirements || '',
        evaluationCriteria: item.evaluationCriteria || '',
        evaluationResult: item.evaluationResult || '',
        evaluationDate: item.evaluationDate?.split('T')[0] || '',
        status: item.status,
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getExternalServiceStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        active: res.data.active,
        inactive: res.data.inactive,
        pendingEvaluation: res.data.pendingEvaluation,
        evaluated: res.data.evaluated,
        qualified: res.data.qualified,
        unqualified: res.data.unqualified,
        byServiceType: res.data.byServiceType || {},
      }
    }
    return { total: 0, active: 0, inactive: 0, pendingEvaluation: 0, evaluated: 0, qualified: 0, unqualified: 0, byServiceType: {} }
  },

  search: async (form: any) => {
    const res: any = await getExternalServiceList({
      keyword: form.keyword,
      serviceType: form.serviceType,
      providerType: form.providerType,
      status: form.status,
      evaluationStatus: form.evaluationStatus,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: any) => {
    if (data.id) {
      return updateExternalService(data.id, data)
    }
    return createExternalService(data)
  },

  delete: deleteExternalService,
}
