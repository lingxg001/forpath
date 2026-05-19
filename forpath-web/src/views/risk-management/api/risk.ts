/**
 * 风险管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 风险查询参数
export interface RiskQuery {
  keyword?: string
  category?: string
  riskLevel?: string
  status?: string
  page?: number
  size?: number
}

// 风险表单
export interface RiskForm {
  id?: string
  code: string
  name: string
  category: string
  department: string
  description: string
  probability: number
  severity: number
  riskLevel?: string
  controlMeasures?: string
  responsiblePerson?: string
  targetDate?: string
  status?: string
  actualDate?: string
  effectiveness?: string
  remarks?: string
}

/**
 * 获取风险列表
 */
export function getRiskList(params?: RiskQuery) {
  return request.get('/internal/risks', { params })
}

/**
 * 获取风险统计
 */
export function getRiskStatistics() {
  return request.get('/internal/risks/statistics')
}

/**
 * 获取风险详情
 */
export function getRiskById(id: string) {
  return request.get(`/internal/risks/${id}`)
}

/**
 * 创建风险
 */
export function createRisk(data: RiskForm) {
  return request.post('/internal/risks', data)
}

/**
 * 更新风险
 */
export function updateRisk(id: string, data: RiskForm) {
  return request.put(`/internal/risks/${id}`, data)
}

/**
 * 删除风险
 */
export function deleteRisk(id: string) {
  return request.delete(`/internal/risks/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const riskApi = {
  getList: async (params?: RiskQuery) => {
    const res: any = await getRiskList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        category: item.category,
        department: item.department,
        description: item.description,
        probability: item.probability,
        severity: item.severity,
        riskLevel: item.riskLevel,
        controlMeasures: item.controlMeasures || '',
        responsiblePerson: item.responsiblePerson || '',
        targetDate: item.targetDate?.split('T')[0] || '',
        status: item.status,
        actualDate: item.actualDate?.split('T')[0] || '',
        effectiveness: item.effectiveness || '',
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getRiskStatistics()
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        high: res.data.high || 0,
        medium: res.data.medium || 0,
        low: res.data.low || 0,
        identified: res.data.identified || 0,
        controlling: res.data.controlling || 0,
        controlled: res.data.controlled || 0,
        closed: res.data.closed || 0,
      }
    }
    return { total: 0, high: 0, medium: 0, low: 0, identified: 0, controlling: 0, controlled: 0, closed: 0 }
  },

  search: async (form: any) => {
    const res: any = await getRiskList({
      keyword: form.keyword,
      category: form.category,
      riskLevel: form.riskLevel,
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
      return updateRisk(data.id, data)
    }
    return createRisk(data)
  },

  delete: deleteRisk,
}
