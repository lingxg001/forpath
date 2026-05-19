/**
 * 沟通管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 沟通记录查询参数
export interface CommunicationQuery {
  keyword?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

// 沟通记录表单
export interface CommunicationForm {
  id?: string
  code: string
  type: string
  topic: string
  participants: string
  content: string
  communicationDate?: string
  status?: string
  location?: string
  organizer?: string
  result?: string
  followUp?: string
  remarks?: string
}

/**
 * 获取沟通记录列表
 */
export function getCommunicationList(params?: CommunicationQuery) {
  return request.get('/internal/communications', { params })
}

/**
 * 获取沟通记录统计
 */
export function getCommunicationStatistics() {
  return request.get('/internal/communications/statistics')
}

/**
 * 获取沟通记录详情
 */
export function getCommunicationById(id: string) {
  return request.get(`/internal/communications/${id}`)
}

/**
 * 创建沟通记录
 */
export function createCommunication(data: CommunicationForm) {
  return request.post('/internal/communications', data)
}

/**
 * 更新沟通记录
 */
export function updateCommunication(id: string, data: CommunicationForm) {
  return request.put(`/internal/communications/${id}`, data)
}

/**
 * 删除沟通记录
 */
export function deleteCommunication(id: string) {
  return request.delete(`/internal/communications/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const communicationApi = {
  getList: async (params?: CommunicationQuery) => {
    const res: any = await getCommunicationList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        type: mapTypeToFrontend(item.type),
        topic: item.topic,
        participants: item.participants,
        communicationDate: item.communicationDate?.split('T')[0] || '',
        location: item.location || '',
        organizer: item.organizer || '',
        content: item.content,
        result: item.result || '',
        followUp: item.followUp || '',
        status: mapStatusToFrontend(item.status),
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getCommunicationStatistics()
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        meeting: res.data.meeting || 0,
        training: res.data.training || 0,
        other: res.data.other || 0,
        pending: res.data.pending || 0,
        completed: res.data.completed || 0,
      }
    }
    return { total: 0, meeting: 0, training: 0, other: 0, pending: 0, completed: 0 }
  },

  search: async (form: any) => {
    const res: any = await getCommunicationList({
      keyword: form.keyword,
      type: form.type,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        type: mapTypeToFrontend(item.type),
        topic: item.topic,
        participants: item.participants,
        communicationDate: item.communicationDate?.split('T')[0] || '',
        location: item.location || '',
        organizer: item.organizer || '',
        status: mapStatusToFrontend(item.status),
      }))
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      type: mapTypeToBackend(data.type),
      status: mapStatusToBackend(data.status),
    }
    if (data.id) {
      return updateCommunication(data.id, backendData)
    }
    return createCommunication(backendData)
  },

  delete: deleteCommunication,
}

// ==================== 数据映射函数 ====================

function mapTypeToFrontend(type: string): string {
  const map: Record<string, string> = {
    meeting: '会议',
    training: '培训',
    discussion: '讨论',
    other: '其他',
  }
  return map[type] || type
}

function mapTypeToBackend(type: string): string {
  const map: Record<string, string> = {
    '会议': 'meeting',
    '培训': 'training',
    '讨论': 'discussion',
    '其他': 'other',
  }
  return map[type] || type
}

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    pending: '待进行',
    in_progress: '进行中',
    completed: '已完成',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    '待进行': 'pending',
    '进行中': 'in_progress',
    '已完成': 'completed',
  }
  return map[status] || status
}
