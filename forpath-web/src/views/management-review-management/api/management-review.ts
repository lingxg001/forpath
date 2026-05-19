/**
 * 管理评审 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 管理评审查询参数
export interface ManagementReviewQuery {
  keyword?: string
  reviewType?: string
  status?: string
  page?: number
  size?: number
}

// 管理评审表单
export interface ManagementReviewForm {
  id?: string
  code: string
  reviewDate: string
  chairPerson: string
  participants?: string[]
  reviewType: string
  policyReview?: string
  goalAchievement?: string
  auditResults?: string
  correctiveActions?: string
  customerFeedback?: string
  processPerformance?: string
  decisions?: string
  improvementItems?: any[]
  resourceNeeds?: string
  status?: string
  nextReviewDate?: string
  remarks?: string
}

/**
 * 获取管理评审列表
 */
export function getManagementReviewList(params?: ManagementReviewQuery) {
  return request.get('/internal/management-reviews', { params })
}

/**
 * 获取管理评审统计
 */
export function getManagementReviewStatistics() {
  return request.get('/internal/management-reviews/statistics')
}

/**
 * 获取管理评审详情
 */
export function getManagementReviewById(id: string) {
  return request.get(`/internal/management-reviews/${id}`)
}

/**
 * 创建管理评审
 */
export function createManagementReview(data: ManagementReviewForm) {
  return request.post('/internal/management-reviews', data)
}

/**
 * 更新管理评审
 */
export function updateManagementReview(id: string, data: ManagementReviewForm) {
  return request.put(`/internal/management-reviews/${id}`, data)
}

/**
 * 删除管理评审
 */
export function deleteManagementReview(id: string) {
  return request.delete(`/internal/management-reviews/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const managementReviewApi = {
  getList: async (params?: ManagementReviewQuery) => {
    const res: any = await getManagementReviewList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        reviewDate: item.reviewDate?.split('T')[0] || '',
        chairPerson: item.chairPerson,
        participants: item.participants ? JSON.parse(item.participants) : [],
        reviewType: item.reviewType === 'annual' ? '年度评审' : '临时评审',
        policyReview: item.policyReview || '',
        goalAchievement: item.goalAchievement || '',
        auditResults: item.auditResults || '',
        correctiveActions: item.correctiveActions || '',
        customerFeedback: item.customerFeedback || '',
        processPerformance: item.processPerformance || '',
        decisions: item.decisions || '',
        improvementItems: item.improvementItems ? JSON.parse(item.improvementItems) : [],
        resourceNeeds: item.resourceNeeds || '',
        status: mapStatusToFrontend(item.status),
        nextReviewDate: item.nextReviewDate?.split('T')[0] || '',
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getManagementReviewStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        planned: res.data.planned,
        completed: res.data.completed,
        closed: res.data.closed,
      }
    }
    return { total: 0, planned: 0, completed: 0, closed: 0 }
  },

  search: async (form: any) => {
    const res: any = await getManagementReviewList({
      keyword: form.code,
      reviewType: form.reviewType,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      reviewType: data.reviewType === '年度评审' ? 'annual' : 'temporary',
      status: mapStatusToBackend(data.status),
    }
    if (data.id) {
      return updateManagementReview(data.id, backendData)
    }
    return createManagementReview(backendData)
  },

  delete: deleteManagementReview,
}

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    planned: '计划中',
    completed: '已完成',
    closed: '已关闭',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    '计划中': 'planned',
    '已完成': 'completed',
    '已关闭': 'closed',
  }
  return map[status] || status
}
