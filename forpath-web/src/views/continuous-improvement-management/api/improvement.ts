/**
 * 持续改进 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 持续改进查询参数
export interface ImprovementQuery {
  keyword?: string
  type?: string
  category?: string
  status?: string
  department?: string
  page?: number
  size?: number
}

// 持续改进表单
export interface ImprovementForm {
  id?: string
  code: string
  title: string
  type: string
  category: string
  department: string
  description: string
  currentSituation?: string
  targetSituation?: string
  improvementMeasures: string
  expectedBenefits?: string
  responsiblePerson: string
  teamMembers?: string
  plannedStartDate: string
  plannedEndDate: string
  actualStartDate?: string
  actualEndDate?: string
  status?: string
  actualBenefits?: string
  costSaving?: number
  remarks?: string
}

/**
 * 获取持续改进列表
 */
export function getImprovementList(params?: ImprovementQuery) {
  return request.get('/internal/improvements', { params })
}

/**
 * 获取持续改进统计
 */
export function getImprovementStatistics() {
  return request.get('/internal/improvements/statistics')
}

/**
 * 获取持续改进详情
 */
export function getImprovementById(id: string) {
  return request.get(`/internal/improvements/${id}`)
}

/**
 * 创建持续改进
 */
export function createImprovement(data: ImprovementForm) {
  return request.post('/internal/improvements', data)
}

/**
 * 更新持续改进
 */
export function updateImprovement(id: string, data: ImprovementForm) {
  return request.put(`/internal/improvements/${id}`, data)
}

/**
 * 删除持续改进
 */
export function deleteImprovement(id: string) {
  return request.delete(`/internal/improvements/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const improvementApi = {
  getList: async (params?: ImprovementQuery) => {
    const res: any = await getImprovementList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        title: item.title,
        type: item.type,
        category: item.category,
        department: item.department,
        description: item.description,
        currentSituation: item.currentSituation || '',
        targetSituation: item.targetSituation || '',
        improvementMeasures: item.improvementMeasures,
        expectedBenefits: item.expectedBenefits || '',
        responsiblePerson: item.responsiblePerson,
        teamMembers: item.teamMembers || '',
        plannedStartDate: item.plannedStartDate?.split('T')[0] || '',
        plannedEndDate: item.plannedEndDate?.split('T')[0] || '',
        actualStartDate: item.actualStartDate?.split('T')[0] || '',
        actualEndDate: item.actualEndDate?.split('T')[0] || '',
        status: item.status,
        actualBenefits: item.actualBenefits || '',
        costSaving: item.costSaving || 0,
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getImprovementStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        planned: res.data.planned,
        inProgress: res.data.inProgress,
        completed: res.data.completed,
        closed: res.data.closed,
        byType: res.data.byType || {},
        byCategory: res.data.byCategory || {},
      }
    }
    return { total: 0, planned: 0, inProgress: 0, completed: 0, closed: 0, byType: {}, byCategory: {} }
  },

  search: async (form: any) => {
    const res: any = await getImprovementList({
      keyword: form.keyword,
      type: form.type,
      category: form.category,
      status: form.status,
      department: form.department,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: any) => {
    if (data.id) {
      return updateImprovement(data.id, data)
    }
    return createImprovement(data)
  },

  delete: deleteImprovement,
}
