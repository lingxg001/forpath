/**
 * 危急值管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 危急值查询参数
export interface CriticalValueQuery {
  keyword?: string
  status?: string
  page?: number
  size?: number
}

// 危急值表单
export interface CriticalValueForm {
  id?: string
  pathologyNo: string
  patientName: string
  cvType: string
  discoveryTime: string
  reportTime?: string
  recipientName?: string
  status?: string
  cvDescription: string
  reportMethod?: string
  remarks?: string
}

/**
 * 获取危急值列表
 */
export function getCriticalValueList(params?: CriticalValueQuery) {
  return request.get('/internal/critical-values', { params })
}

/**
 * 获取危急值统计
 */
export function getCriticalValueStatistics() {
  return request.get('/internal/critical-values/statistics')
}

/**
 * 获取危急值详情
 */
export function getCriticalValueById(id: string) {
  return request.get(`/internal/critical-values/${id}`)
}

/**
 * 创建危急值
 */
export function createCriticalValue(data: CriticalValueForm) {
  return request.post('/internal/critical-values', data)
}

/**
 * 报告危急值
 */
export function reportCriticalValue(id: string, data: { recipientName: string; reportMethod: string; reportTime?: string }) {
  return request.put(`/internal/critical-values/${id}/report`, data)
}

/**
 * 确认危急值
 */
export function confirmCriticalValue(id: string) {
  return request.put(`/internal/critical-values/${id}/confirm`, {})
}

/**
 * 删除危急值
 */
export function deleteCriticalValue(id: string) {
  return request.delete(`/internal/critical-values/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const criticalValueApi = {
  getList: async (params?: CriticalValueQuery) => {
    const res: any = await getCriticalValueList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        pathologyNo: item.pathologyNo,
        patientName: item.patientName,
        cvType: item.cvType,
        discoveryTime: item.discoveryTime?.replace('T', ' ').substring(0, 16) || '',
        reportTime: item.reportTime?.replace('T', ' ').substring(0, 16) || '',
        recipientName: item.recipientName || '',
        status: item.status,
        cvDescription: item.cvDescription,
        reportMethod: item.reportMethod || '',
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getCriticalValueStatistics()
    if (res.code === 200) {
      return {
        totalCV: res.data.totalCV,
        pendingReport: res.data.pendingReport,
        reportedCount: res.data.reportedCount,
        confirmedCount: res.data.confirmedCount,
      }
    }
    return { totalCV: 0, pendingReport: 0, reportedCount: 0, confirmedCount: 0 }
  },

  save: async (data: any) => {
    if (data.id) {
      return createCriticalValue(data)
    }
    return createCriticalValue(data)
  },

  report: reportCriticalValue,
  confirm: confirmCriticalValue,
  delete: deleteCriticalValue,
}
