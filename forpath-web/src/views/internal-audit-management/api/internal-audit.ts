/**
 * 内审管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 内审查询参数
export interface InternalAuditQuery {
  keyword?: string
  auditType?: string
  status?: string
  page?: number
  size?: number
}

// 内审表单
export interface InternalAuditForm {
  id?: string
  auditNo: string
  auditType: string
  scope: string
  auditDate: string
  leader: string
  auditors?: string
  status?: string
  ncCount?: number
  conclusion?: string
  remarks?: string
}

/**
 * 获取内审列表
 */
export function getInternalAuditList(params?: InternalAuditQuery) {
  return request.get('/internal/audits', { params })
}

/**
 * 获取内审统计
 */
export function getInternalAuditStatistics() {
  return request.get('/internal/audits/statistics')
}

/**
 * 获取内审详情
 */
export function getInternalAuditById(id: string) {
  return request.get(`/internal/audits/${id}`)
}

/**
 * 创建内审
 */
export function createInternalAudit(data: InternalAuditForm) {
  return request.post('/internal/audits', data)
}

/**
 * 更新内审
 */
export function updateInternalAudit(id: string, data: InternalAuditForm) {
  return request.put(`/internal/audits/${id}`, data)
}

/**
 * 删除内审
 */
export function deleteInternalAudit(id: string) {
  return request.delete(`/internal/audits/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const internalAuditApi = {
  getList: async (params?: InternalAuditQuery) => {
    const res: any = await getInternalAuditList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        auditNo: item.auditNo,
        auditType: mapAuditTypeToFrontend(item.auditType),
        scope: item.scope,
        auditDate: item.auditDate?.split('T')[0] || '',
        leader: item.leader,
        auditors: item.auditor || '',
        status: mapStatusToFrontend(item.status),
        ncCount: item.findings || 0,
        conclusion: item.conclusion || '',
        remarks: item.description || '',
        createTime: item.createdAt,
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getInternalAuditStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        done: res.data.completed,
        nc: res.data.totalFindings,
        rate: res.data.total > 0 ? Math.round((res.data.completed / res.data.total) * 100) : 0,
      }
    }
    return { total: 0, done: 0, nc: 0, rate: 0 }
  },

  search: async (form: any) => {
    const res: any = await getInternalAuditList({
      keyword: form.keyword,
      auditType: form.type,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        auditNo: item.auditNo,
        auditType: mapAuditTypeToFrontend(item.auditType),
        scope: item.scope,
        auditDate: item.auditDate?.split('T')[0] || '',
        leader: item.leader,
        auditors: item.auditor || '',
        status: mapStatusToFrontend(item.status),
        ncCount: item.findings || 0,
        conclusion: item.conclusion || '',
        remarks: item.description || '',
      }))
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      auditType: mapAuditTypeToBackend(data.auditType),
      status: mapStatusToBackend(data.status),
      auditor: data.auditors,
      description: data.remarks,
      findings: data.ncCount,
    }
    if (data.id) {
      return updateInternalAudit(data.id, backendData)
    }
    return createInternalAudit(backendData)
  },

  delete: deleteInternalAudit,
}

function mapAuditTypeToFrontend(type: string): string {
  const map: Record<string, string> = {
    annual: '年度计划',
    quarterly: '季度审核',
    monthly: '月度审核',
    special: '专项审核',
  }
  return map[type] || type
}

function mapAuditTypeToBackend(type: string): string {
  const map: Record<string, string> = {
    '年度计划': 'annual',
    '季度审核': 'quarterly',
    '月度审核': 'monthly',
    '专项审核': 'special',
  }
  return map[type] || type
}

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    pending: '计划中',
    in_progress: '实施中',
    reporting: '报告阶段',
    correcting: '整改中',
    completed: '已完成',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    '计划中': 'pending',
    '实施中': 'in_progress',
    '报告阶段': 'reporting',
    '整改中': 'correcting',
    '已完成': 'completed',
  }
  return map[status] || status
}
