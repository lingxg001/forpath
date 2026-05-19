/**
 * 色觉检查管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 色觉检查查询参数
export interface ColorVisionQuery {
  keyword?: string
  result?: string
  status?: string
  page?: number
  size?: number
}

// 色觉检查表单
export interface ColorVisionForm {
  id?: string
  code: string
  personnelId: string
  personnelName: string
  department?: string
  testDate: string
  result: string
  tester?: string
  remarks?: string
  nextTestDate?: string
  status?: string
}

/**
 * 获取色觉检查列表
 */
export function getColorVisionList(params?: ColorVisionQuery) {
  return request.get('/internal/color-vision-tests', { params })
}

/**
 * 获取色觉检查统计
 */
export function getColorVisionStatistics() {
  return request.get('/internal/color-vision-tests/statistics')
}

/**
 * 获取色觉检查详情
 */
export function getColorVisionById(id: string) {
  return request.get(`/internal/color-vision-tests/${id}`)
}

/**
 * 创建色觉检查记录
 */
export function createColorVision(data: ColorVisionForm) {
  return request.post('/internal/color-vision-tests', data)
}

/**
 * 更新色觉检查记录
 */
export function updateColorVision(id: string, data: ColorVisionForm) {
  return request.put(`/internal/color-vision-tests/${id}`, data)
}

/**
 * 删除色觉检查记录
 */
export function deleteColorVision(id: string) {
  return request.delete(`/internal/color-vision-tests/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const colorVisionApi = {
  getList: async (params?: ColorVisionQuery) => {
    const res: any = await getColorVisionList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        personnelId: item.personnelId,
        personnelName: item.personnelName,
        department: item.department || '',
        testDate: item.testDate?.split('T')[0] || '',
        result: mapResultToFrontend(item.result),
        tester: item.tester || '',
        remarks: item.remarks || '',
        nextTestDate: item.nextTestDate?.split('T')[0] || '',
        status: mapStatusToFrontend(item.status),
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getColorVisionStatistics()
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        normal: res.data.normal || 0,
        abnormal: res.data.abnormal || 0,
        pending: res.data.pending || 0,
        completed: res.data.completed || 0,
      }
    }
    return { total: 0, normal: 0, abnormal: 0, pending: 0, completed: 0 }
  },

  search: async (form: any) => {
    const res: any = await getColorVisionList({
      keyword: form.keyword,
      result: form.result,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        personnelId: item.personnelId,
        personnelName: item.personnelName,
        department: item.department || '',
        testDate: item.testDate?.split('T')[0] || '',
        result: mapResultToFrontend(item.result),
        tester: item.tester || '',
        status: mapStatusToFrontend(item.status),
      }))
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      result: mapResultToBackend(data.result),
      status: mapStatusToBackend(data.status),
    }
    if (data.id) {
      return updateColorVision(data.id, backendData)
    }
    return createColorVision(backendData)
  },

  delete: deleteColorVision,
}

// ==================== 数据映射函数 ====================

function mapResultToFrontend(result: string): string {
  const map: Record<string, string> = {
    normal: '正常',
    abnormal: '异常',
    pending: '待检查',
  }
  return map[result] || result
}

function mapResultToBackend(result: string): string {
  const map: Record<string, string> = {
    '正常': 'normal',
    '异常': 'abnormal',
    '待检查': 'pending',
  }
  return map[result] || result
}

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    pending: '待检查',
    completed: '已完成',
    expired: '已过期',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    '待检查': 'pending',
    '已完成': 'completed',
    '已过期': 'expired',
  }
  return map[status] || status
}
