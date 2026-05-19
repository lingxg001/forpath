/**
 * 纠正措施 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 纠正措施查询参数
export interface CorrectiveActionQuery {
  keyword?: string
  source?: string
  priority?: string
  status?: string
  responsiblePerson?: string
  page?: number
  size?: number
}

// 纠正措施表单
export interface CorrectiveActionForm {
  id?: string
  code: string
  title: string
  source: string
  description: string
  rootCause?: string
  correctiveAction: string
  preventiveAction?: string
  priority: string
  responsiblePerson: string
  plannedDate: string
  actualDate?: string
  status?: string
  verificationResult?: string
  effectiveness?: string
  remarks?: string
}

/**
 * 获取纠正措施列表
 */
export function getCorrectiveActionList(params?: CorrectiveActionQuery) {
  return request.get('/internal/corrective-actions', { params })
}

/**
 * 获取纠正措施统计
 */
export function getCorrectiveActionStatistics() {
  return request.get('/internal/corrective-actions/statistics')
}

/**
 * 获取纠正措施详情
 */
export function getCorrectiveActionById(id: string) {
  return request.get(`/internal/corrective-actions/${id}`)
}

/**
 * 创建纠正措施
 */
export function createCorrectiveAction(data: CorrectiveActionForm) {
  return request.post('/internal/corrective-actions', data)
}

/**
 * 更新纠正措施
 */
export function updateCorrectiveAction(id: string, data: CorrectiveActionForm) {
  return request.put(`/internal/corrective-actions/${id}`, data)
}

/**
 * 删除纠正措施
 */
export function deleteCorrectiveAction(id: string) {
  return request.delete(`/internal/corrective-actions/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const correctiveActionApi = {
  getList: async (params?: CorrectiveActionQuery) => {
    const res: any = await getCorrectiveActionList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        title: item.title,
        source: item.source,
        description: item.description,
        rootCause: item.rootCause || '',
        correctiveAction: item.correctiveAction,
        preventiveAction: item.preventiveAction || '',
        priority: item.priority,
        responsiblePerson: item.responsiblePerson,
        plannedDate: item.plannedDate?.split('T')[0] || '',
        actualDate: item.actualDate?.split('T')[0] || '',
        status: item.status,
        verificationResult: item.verificationResult || '',
        effectiveness: item.effectiveness || '',
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getCorrectiveActionStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        pending: res.data.pending,
        inProgress: res.data.inProgress,
        completed: res.data.completed,
        closed: res.data.closed,
        highPriority: res.data.highPriority,
        mediumPriority: res.data.mediumPriority,
        lowPriority: res.data.lowPriority,
      }
    }
    return { total: 0, pending: 0, inProgress: 0, completed: 0, closed: 0, highPriority: 0, mediumPriority: 0, lowPriority: 0 }
  },

  search: async (form: any) => {
    const res: any = await getCorrectiveActionList({
      keyword: form.keyword,
      source: form.source,
      priority: form.priority,
      status: form.status,
      responsiblePerson: form.responsiblePerson,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: any) => {
    if (data.id) {
      return updateCorrectiveAction(data.id, data)
    }
    return createCorrectiveAction(data)
  },

  delete: deleteCorrectiveAction,
}
