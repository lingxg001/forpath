/**
 * 投诉管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 投诉查询参数
export interface ComplaintQuery {
  keyword?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

// 投诉表单
export interface ComplaintForm {
  id?: string
  code: string
  source: string
  type: string
  complainant: string
  contact?: string
  content: string
  occurDate?: string
  status?: string
  handler?: string
  handleResult?: string
  handleDate?: string
  satisfaction?: string
  remarks?: string
}

/**
 * 获取投诉列表
 */
export function getComplaintList(params?: ComplaintQuery) {
  return request.get('/internal/complaints', { params })
}

/**
 * 获取投诉统计
 */
export function getComplaintStatistics() {
  return request.get('/internal/complaints/statistics')
}

/**
 * 获取投诉详情
 */
export function getComplaintById(id: string) {
  return request.get(`/internal/complaints/${id}`)
}

/**
 * 创建投诉
 */
export function createComplaint(data: ComplaintForm) {
  return request.post('/internal/complaints', data)
}

/**
 * 更新投诉
 */
export function updateComplaint(id: string, data: ComplaintForm) {
  return request.put(`/internal/complaints/${id}`, data)
}

/**
 * 删除投诉
 */
export function deleteComplaint(id: string) {
  return request.delete(`/internal/complaints/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const complaintApi = {
  getList: async (params?: ComplaintQuery) => {
    const res: any = await getComplaintList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        date: item.createdAt?.split('T')[0] || '',
        complainant: item.complainant,
        phone: item.contact || '',
        type: mapTypeToFrontend(item.type),
        source: mapSourceToFrontend(item.source),
        summary: item.content?.substring(0, 50) || '',
        description: item.content || '',
        department: '客服部',
        deadline: '',
        status: mapStatusToFrontend(item.status),
        handler: item.handler || '',
        investigation: item.handleResult || '',
        solution: item.handleResult || '',
        remarks: item.remarks || '',
        investigator: item.handler || '',
        investigateDate: item.handleDate?.split('T')[0] || '',
        investigationProcess: '',
        rootCause: '',
        result: '待跟进',
        customerFeedback: mapSatisfactionToFrontend(item.satisfaction),
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getComplaintStatistics()
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        pending: res.data.pending || 0,
        processing: res.data.processing || 0,
        resolved: (res.data.resolved || 0) + (res.data.closed || 0),
      }
    }
    return { total: 0, pending: 0, processing: 0, resolved: 0 }
  },

  search: async (form: any) => {
    const res: any = await getComplaintList({
      keyword: form.code || form.complainant,
      type: form.type,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        date: item.createdAt?.split('T')[0] || '',
        complainant: item.complainant,
        phone: item.contact || '',
        type: mapTypeToFrontend(item.type),
        source: mapSourceToFrontend(item.source),
        summary: item.content?.substring(0, 50) || '',
        description: item.content || '',
        department: '客服部',
        deadline: '',
        status: mapStatusToFrontend(item.status),
        handler: item.handler || '',
      }))
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      source: mapSourceToBackend(data.source),
      type: mapTypeToBackend(data.type),
      status: mapStatusToBackend(data.status),
      content: data.description || data.summary,
      contact: data.phone,
      satisfaction: mapSatisfactionToBackend(data.customerFeedback),
    }
    if (data.id) {
      return updateComplaint(data.id, backendData)
    }
    return createComplaint(backendData)
  },

  delete: deleteComplaint,
}

// ==================== 数据映射函数 ====================

function mapTypeToFrontend(type: string): string {
  const map: Record<string, string> = {
    service: '服务态度',
    quality: '检验质量',
    report: '报告差错',
    delay: '时间延误',
    other: '其他',
  }
  return map[type] || type
}

function mapTypeToBackend(type: string): string {
  const map: Record<string, string> = {
    '服务态度': 'service',
    '检验质量': 'quality',
    '报告差错': 'report',
    '时间延误': 'delay',
    '其他': 'other',
  }
  return map[type] || type
}

function mapSourceToFrontend(source: string): string {
  const map: Record<string, string> = {
    patient: '客户电话',
    doctor: '电子邮件',
    internal: '现场来访',
    other: '其他',
  }
  return map[source] || source
}

function mapSourceToBackend(source: string): string {
  const map: Record<string, string> = {
    '客户电话': 'patient',
    '电子邮件': 'doctor',
    '书面信函': 'doctor',
    '现场来访': 'internal',
    '上级转办': 'other',
    '其他': 'other',
  }
  return map[source] || source
}

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    pending: '待接收',
    processing: '处理中',
    resolved: '已回复',
    closed: '已关闭',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    '待接收': 'pending',
    '调查中': 'processing',
    '处理中': 'processing',
    '已回复': 'resolved',
    '已关闭': 'closed',
  }
  return map[status] || status
}

function mapSatisfactionToFrontend(satisfaction: string): string {
  const map: Record<string, string> = {
    satisfied: '满意',
    neutral: '基本满意',
    dissatisfied: '不满意',
  }
  return map[satisfaction] || ''
}

function mapSatisfactionToBackend(feedback: string): string {
  const map: Record<string, string> = {
    '满意': 'satisfied',
    '基本满意': 'neutral',
    '不满意': 'dissatisfied',
  }
  return map[feedback] || ''
}
