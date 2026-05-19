/**
 * 方法学验证管理 API
 * 后端路由前缀: /internal/method-validations
 */
import request from '@/utils/request'
import type {
  ValidationItem,
  ValidationPlan,
  MethodComparison,
  ValidationReport,
  ValidationForm,
  PlanForm,
  ComparisonForm
} from '../types'
import type { ApiResponse, PageData } from '@/types/common'

// ==================== 验证项目 API ====================

/**
 * 获取验证项目列表
 */
export function getValidationList(params?: { keyword?: string; status?: string; type?: string; method?: string }): Promise<ApiResponse<PageData<ValidationItem>>> {
  return request.get('/internal/method-validations', { params })
}

/**
 * 获取验证项目统计
 */
export function getValidationStatistics(): Promise<ApiResponse<{ pending: number; inProgress: number; completed: number; expired: number }>> {
  return request.get('/internal/method-validations/statistics')
}

/**
 * 获取验证项目详情
 */
export function getValidationById(id: number): Promise<ApiResponse<ValidationItem>> {
  return request.get(`/internal/method-validations/${id}`)
}

/**
 * 创建验证项目
 */
export function createValidation(data: ValidationForm) {
  return request.post('/internal/method-validations', data)
}

/**
 * 更新验证项目
 */
export function updateValidation(id: number, data: ValidationForm) {
  return request.put(`/internal/method-validations/${id}`, data)
}

/**
 * 删除验证项目
 */
export function deleteValidation(id: number) {
  return request.delete(`/internal/method-validations/${id}`)
}

// ==================== 验证计划 API ====================

/**
 * 获取验证计划列表
 */
export function getValidationPlanList(params?: { keyword?: string; status?: string }): Promise<ApiResponse<PageData<ValidationPlan>>> {
  return request.get('/internal/method-validations/plans', { params })
}

/**
 * 获取验证计划详情
 */
export function getValidationPlanById(id: number): Promise<ApiResponse<ValidationPlan>> {
  return request.get(`/internal/method-validations/plans/${id}`)
}

/**
 * 创建验证计划
 */
export function createValidationPlan(data: PlanForm) {
  return request.post('/internal/method-validations/plans', data)
}

/**
 * 更新验证计划
 */
export function updateValidationPlan(id: number, data: PlanForm) {
  return request.put(`/internal/method-validations/plans/${id}`, data)
}

/**
 * 删除验证计划
 */
export function deleteValidationPlan(id: number) {
  return request.delete(`/internal/method-validations/plans/${id}`)
}

// ==================== 方法比对 API ====================

/**
 * 获取方法比对列表
 */
export function getMethodComparisonList(params?: { keyword?: string; status?: string }): Promise<ApiResponse<PageData<MethodComparison>>> {
  return request.get('/internal/method-validations/comparisons', { params })
}

/**
 * 获取方法比对详情
 */
export function getMethodComparisonById(id: number): Promise<ApiResponse<MethodComparison>> {
  return request.get(`/internal/method-validations/comparisons/${id}`)
}

/**
 * 创建方法比对
 */
export function createMethodComparison(data: ComparisonForm) {
  return request.post('/internal/method-validations/comparisons', data)
}

/**
 * 更新方法比对
 */
export function updateMethodComparison(id: number, data: ComparisonForm) {
  return request.put(`/internal/method-validations/comparisons/${id}`, data)
}

/**
 * 删除方法比对
 */
export function deleteMethodComparison(id: number) {
  return request.delete(`/internal/method-validations/comparisons/${id}`)
}

// ==================== 验证报告 API ====================

/**
 * 获取验证报告列表
 */
export function getValidationReportList(params?: { keyword?: string; status?: string }): Promise<ApiResponse<PageData<ValidationReport>>> {
  return request.get('/internal/method-validations/reports', { params })
}

/**
 * 获取验证报告详情
 */
export function getValidationReportById(id: number) {
  return request.get(`/internal/method-validations/reports/${id}`)
}

// ==================== 兼容旧代码的 API 对象 ====================

export const validationApi = {
  getList: async (params?: { keyword?: string; status?: string; type?: string; method?: string }) => {
    const res = await getValidationList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  getStatistics: async () => {
    const res = await getValidationStatistics()
    if (res.code === 200 && res.data) {
      return {
        pending: res.data.pending || 0,
        inProgress: res.data.inProgress || 0,
        completed: res.data.completed || 0,
        expired: res.data.expired || 0
      }
    }
    return { pending: 0, inProgress: 0, completed: 0, expired: 0 }
  },

  search: async (form: { keyword?: string; status?: string; type?: string; method?: string }) => {
    const res = await getValidationList({
      keyword: form.keyword,
      status: form.status,
      type: form.type,
      method: form.method
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: ValidationForm) => {
    if (data.id) {
      return updateValidation(data.id, data)
    }
    return createValidation(data)
  },

  delete: deleteValidation
}

export const validationPlanApi = {
  getList: async (params?: { keyword?: string; status?: string }) => {
    const res = await getValidationPlanList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  search: async (form: { keyword?: string; status?: string }) => {
    const res = await getValidationPlanList({
      keyword: form.keyword,
      status: form.status
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: PlanForm) => {
    if (data.id) {
      return updateValidationPlan(data.id, data)
    }
    return createValidationPlan(data)
  },

  delete: deleteValidationPlan
}

export const methodComparisonApi = {
  getList: async (params?: { keyword?: string; status?: string }) => {
    const res = await getMethodComparisonList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  search: async (form: { keyword?: string; status?: string }) => {
    const res = await getMethodComparisonList({
      keyword: form.keyword,
      status: form.status
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: ComparisonForm & { id?: number }) => {
    if (data.id) {
      return updateMethodComparison(data.id, data)
    }
    return createMethodComparison(data)
  },

  delete: deleteMethodComparison
}

export const validationReportApi = {
  getList: async (params?: { keyword?: string; status?: string }) => {
    const res = await getValidationReportList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  search: async (form: { keyword?: string; status?: string }) => {
    const res = await getValidationReportList({
      keyword: form.keyword,
      status: form.status
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  }
}
