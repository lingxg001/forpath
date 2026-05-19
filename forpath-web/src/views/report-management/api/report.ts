/**
 * 报告管理 API - 真实后端接口
 */
import request from '@/utils/request'
import type { ReportRecord, Statistics, GenerateForm, AuditForm } from '../types'

// 报告查询参数
export interface ReportQuery {
  keyword?: string
  status?: string
  reportType?: string
  startDate?: string
  endDate?: string
  page?: number
  size?: number
}

// 报告表单
export interface ReportForm {
  id?: number
  reportNo?: string
  patientName: string
  patientId: string
  gender: string
  age: number
  reportType: string
  testItems: string
  result: string
  referenceRange?: string
  reporter: string
  auditor?: string
  status?: string
  remarks?: string
}

// 审核请求
export interface AuditRequest {
  reportId: number
  result: 'APPROVE' | 'REJECT'
  comment: string
}

/**
 * 获取报告列表
 */
export function getReportList(params?: ReportQuery) {
  return request.get('/internal/reports', { params })
}

/**
 * 获取报告统计
 */
export function getReportStatistics() {
  return request.get('/internal/reports/statistics')
}

/**
 * 获取报告详情
 */
export function getReportById(id: number) {
  return request.get(`/internal/reports/${id}`)
}

/**
 * 创建报告
 */
export function createReport(data: ReportForm) {
  return request.post('/internal/reports', data)
}

/**
 * 更新报告
 */
export function updateReport(id: number, data: ReportForm) {
  return request.put(`/internal/reports/${id}`, data)
}

/**
 * 作废报告
 */
export function cancelReport(id: number) {
  return request.put(`/internal/reports/${id}/cancel`)
}

/**
 * 审核报告
 */
export function auditReport(data: AuditRequest) {
  return request.post('/internal/reports/audit', data)
}

// ==================== API 对象导出（兼容 composable 使用方式） ====================

/**
 * 后端数据 -> 前端格式
 */
function convertBackendToFrontend(item: any): ReportRecord {
  return {
    id: item.id,
    reportNo: item.reportNo,
    patientName: item.patientName,
    patientId: item.patientId,
    gender: item.gender,
    age: item.age,
    reportType: item.reportType,
    testItems: item.testItems,
    result: item.result,
    referenceRange: item.referenceRange || '',
    reporter: item.reporter,
    auditor: item.auditor || '',
    status: item.status,
    reportTime: item.reportTime?.replace('T', ' ').substring(0, 19) || item.createdAt?.replace('T', ' ').substring(0, 19) || '',
    remarks: item.remarks || '',
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: any): ReportForm {
  const [gender, ageStr] = (data.genderAge || '').split('/')
  return {
    id: data.id,
    patientName: data.patientName,
    patientId: data.patientId,
    gender: gender || '男',
    age: parseInt(ageStr) || 30,
    reportType: data.reportType,
    testItems: data.testItems,
    result: data.result,
    referenceRange: data.referenceRange,
    reporter: data.reporter,
    auditor: data.auditor,
    remarks: data.remarks,
  }
}

export const reportApi = {
  /**
   * 获取报告列表（带分页）
   */
  getList: async (params?: ReportQuery): Promise<{ list: ReportRecord[]; total: number }> => {
    const res: any = await getReportList(params)
    if (res.code === 200 && res.data) {
      return {
        list: (res.data.list || res.data.records || []).map(convertBackendToFrontend),
        total: res.data.total || 0,
      }
    }
    return { list: [], total: 0 }
  },

  /**
   * 获取统计数据
   */
  getStatistics: async (): Promise<Statistics> => {
    const res: any = await getReportStatistics()
    if (res.code === 200 && res.data) {
      return {
        todayCount: res.data.todayCount || 0,
        pendingReview: res.data.pendingReview || 0,
        published: res.data.published || 0,
        archived: res.data.archived || 0,
      }
    }
    return { todayCount: 0, pendingReview: 0, published: 0, archived: 0 }
  },

  /**
   * 搜索报告
   */
  search: async (form: any, pagination: any): Promise<{ list: ReportRecord[]; total: number }> => {
    const params: ReportQuery = {
      keyword: form.keyword,
      status: form.status,
      reportType: form.reportType,
      page: pagination.current,
      size: pagination.size,
    }
    if (form.dateRange && form.dateRange.length === 2) {
      params.startDate = form.dateRange[0]
      params.endDate = form.dateRange[1]
    }
    return reportApi.getList(params)
  },

  /**
   * 保存报告（创建或更新）
   */
  save: async (data: any): Promise<any> => {
    const backendData = convertFrontendToBackend(data)
    if (data.id) {
      return updateReport(data.id, backendData)
    }
    return createReport(backendData)
  },

  /**
   * 作废报告
   */
  cancel: async (id: number): Promise<any> => {
    return cancelReport(id)
  },

  /**
   * 审核报告
   */
  audit: async (data: AuditForm): Promise<any> => {
    if (!data.reportId) {
      throw new Error('报告ID不能为空')
    }
    const request: AuditRequest = {
      reportId: data.reportId,
      result: data.result,
      comment: data.comment,
    }
    return auditReport(request)
  },
}
