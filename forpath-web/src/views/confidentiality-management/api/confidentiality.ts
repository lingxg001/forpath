/**
 * 保密协议管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 保密协议查询参数
export interface ConfidentialityQuery {
  keyword?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

// 保密协议表单
export interface ConfidentialityForm {
  id?: string
  code: string
  type: string
  title: string
  personnelId: string
  personnelName: string
  signDate: string
  status?: string
  expireDate?: string
  department?: string
  content?: string
  remarks?: string
}

/**
 * 获取保密协议列表
 */
export function getConfidentialityList(params?: ConfidentialityQuery) {
  return request.get('/internal/confidentiality-agreements', { params })
}

/**
 * 获取保密协议统计
 */
export function getConfidentialityStatistics() {
  return request.get('/internal/confidentiality-agreements/statistics')
}

/**
 * 获取保密协议详情
 */
export function getConfidentialityById(id: string) {
  return request.get(`/internal/confidentiality-agreements/${id}`)
}

/**
 * 创建保密协议
 */
export function createConfidentiality(data: ConfidentialityForm) {
  return request.post('/internal/confidentiality-agreements', data)
}

/**
 * 更新保密协议
 */
export function updateConfidentiality(id: string, data: ConfidentialityForm) {
  return request.put(`/internal/confidentiality-agreements/${id}`, data)
}

/**
 * 删除保密协议
 */
export function deleteConfidentiality(id: string) {
  return request.delete(`/internal/confidentiality-agreements/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const confidentialityApi = {
  getList: async (params?: ConfidentialityQuery) => {
    const res: any = await getConfidentialityList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        type: mapTypeToFrontend(item.type),
        title: item.title,
        personnelId: item.personnelId,
        personnelName: item.personnelName,
        signDate: item.signDate?.split('T')[0] || '',
        status: mapStatusToFrontend(item.status),
        expireDate: item.expireDate?.split('T')[0] || '',
        department: item.department || '',
        content: item.content || '',
        remarks: item.remarks || '',
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getConfidentialityStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        employee: res.data.employee || 0,
        thirdParty: res.data.thirdParty || 0,
        active: res.data.active || 0,
        expired: res.data.expired || 0,
      }
    }
    return { total: 0, employee: 0, thirdParty: 0, active: 0, expired: 0 }
  },

  search: async (form: any) => {
    const res: any = await getConfidentialityList({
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
        title: item.title,
        personnelId: item.personnelId,
        personnelName: item.personnelName,
        signDate: item.signDate?.split('T')[0] || '',
        status: mapStatusToFrontend(item.status),
        department: item.department || '',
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
      return updateConfidentiality(data.id, backendData)
    }
    return createConfidentiality(backendData)
  },

  delete: deleteConfidentiality,
}

// ==================== 数据映射函数 ====================

function mapTypeToFrontend(type: string): string {
  const map: Record<string, string> = {
    employee: '员工保密协议',
    thirdParty: '第三方保密协议',
    visitor: '访客保密协议',
  }
  return map[type] || type
}

function mapTypeToBackend(type: string): string {
  const map: Record<string, string> = {
    '员工保密协议': 'employee',
    '第三方保密协议': 'thirdParty',
    '访客保密协议': 'visitor',
  }
  return map[type] || type
}

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    active: '有效',
    expired: '已过期',
    terminated: '已终止',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    '有效': 'active',
    '已过期': 'expired',
    '已终止': 'terminated',
  }
  return map[status] || status
}
