/**
 * 室间质评 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 室间质评查询参数
export interface EqaQuery {
  year?: string | number
  organization?: string
  projectType?: string
  status?: string
  page?: number
  size?: number
}

// 室间质评表单
export interface EqaForm {
  id?: string
  year: number
  batch: string
  organization: string
  projectType: string
  projectName: string
  sampleCount: number
  result: string
  score?: number
  accuracy?: number
  status?: string
  reportDate?: string
  remark?: string
}

/**
 * 获取室间质评列表
 */
export function getEqaList(params?: EqaQuery) {
  return request.get('/internal/eqa', { params })
}

/**
 * 获取室间质评统计
 */
export function getEqaStatistics() {
  return request.get('/internal/eqa/statistics')
}

/**
 * 获取室间质评详情
 */
export function getEqaById(id: string) {
  return request.get(`/internal/eqa/${id}`)
}

/**
 * 创建室间质评
 */
export function createEqa(data: EqaForm) {
  return request.post('/internal/eqa', data)
}

/**
 * 更新室间质评
 */
export function updateEqa(id: string, data: EqaForm) {
  return request.put(`/internal/eqa/${id}`, data)
}

/**
 * 删除室间质评
 */
export function deleteEqa(id: string) {
  return request.delete(`/internal/eqa/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const eqaApi = {
  getList: async (params?: EqaQuery) => {
    const res: any = await getEqaList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        year: item.year,
        batch: item.batch,
        organization: item.organization,
        projectType: item.projectType,
        projectName: item.projectName,
        sampleCount: item.sampleCount,
        result: item.result,
        score: item.score,
        accuracy: item.accuracy,
        status: item.status,
        reportDate: item.reportDate?.split('T')[0] || '',
        remark: item.remark || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getEqaStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        passed: res.data.passed,
        pending: res.data.pending,
        failed: res.data.failed,
        passRate: res.data.passRate,
      }
    }
    return { total: 0, passed: 0, pending: 0, failed: 0, passRate: 0 }
  },

  search: async (form: any) => {
    const res: any = await getEqaList({
      year: form.year,
      organization: form.organization,
      projectType: form.projectType,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        year: item.year,
        batch: item.batch,
        organization: item.organization,
        projectType: item.projectType,
        projectName: item.projectName,
        sampleCount: item.sampleCount,
        result: item.result,
        score: item.score,
        accuracy: item.accuracy,
        status: item.status,
        reportDate: item.reportDate?.split('T')[0] || '',
        remark: item.remark || '',
      }))
    }
    return []
  },

  save: async (data: any) => {
    if (data.id) {
      return updateEqa(data.id, data)
    }
    return createEqa(data)
  },

  delete: deleteEqa,
}
