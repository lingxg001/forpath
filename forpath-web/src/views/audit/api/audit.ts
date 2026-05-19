/**
 * 内审管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 内审查询参数
export interface AuditQuery {
  keyword?: string
  auditType?: string
  status?: string
  page?: number
  size?: number
}

// 内审表单
export interface AuditForm {
  id?: string
  auditNo: string
  auditType: string
  scope: string
  auditDate: string
  leader: string
  auditor?: string
  status?: string
  findings?: number
  correctiveAction?: string
  description?: string
  conclusion?: string
}

/**
 * 获取内审列表
 */
export function getAuditList(params?: AuditQuery) {
  return request.get('/internal/audits', { params })
}

/**
 * 获取内审统计
 */
export function getAuditStatistics() {
  return request.get('/internal/audits/statistics')
}

/**
 * 获取内审详情
 */
export function getAuditById(id: string) {
  return request.get(`/internal/audits/${id}`)
}

/**
 * 创建内审
 */
export function createAudit(data: AuditForm) {
  return request.post('/internal/audits', data)
}

/**
 * 更新内审
 */
export function updateAudit(id: string, data: AuditForm) {
  return request.put(`/internal/audits/${id}`, data)
}

/**
 * 删除内审
 */
export function deleteAudit(id: string) {
  return request.delete(`/internal/audits/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const auditApi = {
  getList: async (params?: AuditQuery) => {
    const res: any = await getAuditList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        auditNo: item.auditNo,
        auditType: item.auditType === 'annual' ? '年度审核' : '专项审核',
        scope: item.scope,
        auditDate: item.auditDate?.split('T')[0] || '',
        auditor: item.auditor || item.leader || '',
        status: mapStatusToFrontend(item.status),
        findings: item.findings || 0,
        correctiveAction: item.correctiveAction || '',
        leader: item.leader || '',
        ncCount: item.findings || 0,
        description: item.description || '',
        conclusion: item.conclusion || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getAuditStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        annual: res.data.annual,
        monthly: res.data.monthly,
        special: res.data.special,
        pending: res.data.pending,
        inprogress: res.data.inprogress,
        completed: res.data.completed,
        totalFindings: res.data.totalFindings,
      }
    }
    return { total: 0, annual: 0, monthly: 0, special: 0, pending: 0, inprogress: 0, completed: 0, totalFindings: 0 }
  },

  search: async (form: any) => {
    const res: any = await getAuditList({
      keyword: form.keyword,
      auditType: form.auditType,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        auditNo: item.auditNo,
        auditType: item.auditType === 'annual' ? '年度审核' : '专项审核',
        scope: item.scope,
        auditDate: item.auditDate?.split('T')[0] || '',
        auditor: item.auditor || item.leader || '',
        status: mapStatusToFrontend(item.status),
        findings: item.findings || 0,
        correctiveAction: item.correctiveAction || '',
        leader: item.leader || '',
        ncCount: item.findings || 0,
        description: item.description || '',
        conclusion: item.conclusion || '',
      }))
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      auditType: data.auditType === '年度审核' ? 'annual' : 'special',
      status: mapStatusToBackend(data.status),
    }
    if (data.id) {
      return updateAudit(data.id, backendData)
    }
    return createAudit(backendData)
  },

  delete: deleteAudit,
}

/**
 * 状态映射：后端 -> 前端
 */
function mapStatusToFrontend(status: string): string {
  const statusMap: Record<string, string> = {
    pending: '待执行',
    in_progress: '进行中',
    completed: '已完成',
  }
  return statusMap[status] || status
}

/**
 * 状态映射：前端 -> 后端
 */
function mapStatusToBackend(status: string): string {
  const statusMap: Record<string, string> = {
    '待执行': 'pending',
    '进行中': 'in_progress',
    '已完成': 'completed',
  }
  return statusMap[status] || status
}
