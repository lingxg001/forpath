/**
 * 客户需求管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 客户需求查询参数
export interface CustomerRequirementQuery {
  keyword?: string
  customerName?: string
  status?: string
  priority?: string
  page?: number
  size?: number
}

// 客户需求表单
export interface CustomerRequirementForm {
  id?: string
  code: string
  customerName: string
  contactPerson?: string
  contactPhone?: string
  requirementType?: string
  description: string
  priority?: string
  expectedDate?: string
  status?: string
  handler?: string
  solution?: string
  completionDate?: string
  satisfaction?: string
  remarks?: string
}

/**
 * 获取客户需求列表
 */
export function getCustomerRequirementList(params?: CustomerRequirementQuery) {
  return request.get('/internal/customer-requirements', { params })
}

/**
 * 获取客户需求统计
 */
export function getCustomerRequirementStatistics() {
  return request.get('/internal/customer-requirements/statistics')
}

/**
 * 获取客户需求详情
 */
export function getCustomerRequirementById(id: string) {
  return request.get(`/internal/customer-requirements/${id}`)
}

/**
 * 创建客户需求
 */
export function createCustomerRequirement(data: CustomerRequirementForm) {
  return request.post('/internal/customer-requirements', data)
}

/**
 * 更新客户需求
 */
export function updateCustomerRequirement(id: string, data: CustomerRequirementForm) {
  return request.put(`/internal/customer-requirements/${id}`, data)
}

/**
 * 删除客户需求
 */
export function deleteCustomerRequirement(id: string) {
  return request.delete(`/internal/customer-requirements/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const customerRequirementApi = {
  getList: async (params?: CustomerRequirementQuery) => {
    const res: any = await getCustomerRequirementList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        customerName: item.customerName,
        contactPerson: item.contactPerson || '',
        contactPhone: item.contactPhone || '',
        requirementType: item.requirementType || '',
        description: item.description,
        priority: mapPriorityToFrontend(item.priority),
        expectedDate: item.expectedDate?.split('T')[0] || '',
        status: mapStatusToFrontend(item.status),
        handler: item.handler || '',
        solution: item.solution || '',
        completionDate: item.completionDate?.split('T')[0] || '',
        satisfaction: item.satisfaction || '',
        remarks: item.remarks || '',
        createTime: item.createdAt,
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getCustomerRequirementStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total || 0,
        pending: res.data.pending || 0,
        processing: res.data.processing || 0,
        completed: res.data.completed || 0,
        highPriority: res.data.highPriority || 0,
        mediumPriority: res.data.mediumPriority || 0,
        lowPriority: res.data.lowPriority || 0,
      }
    }
    return { total: 0, pending: 0, processing: 0, completed: 0, highPriority: 0, mediumPriority: 0, lowPriority: 0 }
  },

  search: async (form: any) => {
    const res: any = await getCustomerRequirementList({
      keyword: form.keyword,
      customerName: form.customerName,
      status: form.status,
      priority: form.priority,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        customerName: item.customerName,
        requirementType: item.requirementType || '',
        priority: mapPriorityToFrontend(item.priority),
        status: mapStatusToFrontend(item.status),
        expectedDate: item.expectedDate?.split('T')[0] || '',
      }))
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      status: mapStatusToBackend(data.status),
      priority: mapPriorityToBackend(data.priority),
    }
    if (data.id) {
      return updateCustomerRequirement(data.id, backendData)
    }
    return createCustomerRequirement(backendData)
  },

  delete: deleteCustomerRequirement,
}

// ==================== 数据映射函数 ====================

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    completed: '已完成',
    cancelled: '已取消',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    '待处理': 'pending',
    '处理中': 'processing',
    '已完成': 'completed',
    '已取消': 'cancelled',
  }
  return map[status] || status
}

function mapPriorityToFrontend(priority: string): string {
  const map: Record<string, string> = {
    high: '高',
    medium: '中',
    low: '低',
  }
  return map[priority] || priority
}

function mapPriorityToBackend(priority: string): string {
  const map: Record<string, string> = {
    '高': 'high',
    '中': 'medium',
    '低': 'low',
  }
  return map[priority] || priority
}
