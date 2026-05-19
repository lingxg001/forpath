/**
 * 加工过程追溯 API - 真实后端接口
 */
import request from '@/utils/request'

// 加工过程追溯查询参数
export interface ProcessingTrackingQuery {
  keyword?: string
  status?: string
  batchNo?: string
  productId?: string
  startDate?: string
  endDate?: string
  page?: number
  size?: number
}

// 加工过程追溯表单数据
export interface ProcessingTrackingForm {
  id?: string
  batchNo: string
  productId: string
  productName?: string
  processDate: string
  operatorId?: string
  operatorName?: string
  equipmentId?: string
  equipmentName?: string
  processParams?: string
  inspectionResult?: string
  status?: string
  remarks?: string
}

/**
 * 获取加工过程追溯列表
 */
export function getProcessingTrackingList(params?: ProcessingTrackingQuery) {
  return request.get('/internal/processing-tracking', { params })
}

/**
 * 获取加工过程追溯统计
 */
export function getProcessingTrackingStatistics() {
  return request.get('/internal/processing-tracking/statistics')
}

/**
 * 获取加工过程追溯详情
 */
export function getProcessingTrackingById(id: string) {
  return request.get(`/internal/processing-tracking/${id}`)
}

/**
 * 创建加工过程追溯记录
 */
export function createProcessingTracking(data: ProcessingTrackingForm) {
  return request.post('/internal/processing-tracking', data)
}

/**
 * 更新加工过程追溯记录
 */
export function updateProcessingTracking(id: string, data: ProcessingTrackingForm) {
  return request.put(`/internal/processing-tracking/${id}`, data)
}

/**
 * 删除加工过程追溯记录
 */
export function deleteProcessingTracking(id: string) {
  return request.delete(`/internal/processing-tracking/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const processingTrackingApi = {
  getList: async (params?: ProcessingTrackingQuery) => {
    const res: any = await getProcessingTrackingList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getProcessingTrackingStatistics()
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        inProgress: res.data.inProgress || 0,
        completed: res.data.completed || 0,
        abnormal: res.data.abnormal || 0,
      }
    }
    return { total: 0, inProgress: 0, completed: 0, abnormal: 0 }
  },

  getById: async (id: string) => {
    const res: any = await getProcessingTrackingById(id)
    if (res.code === 200 && res.data) {
      return convertBackendToFrontend(res.data)
    }
    return null
  },

  create: async (data: any) => {
    const backendData = convertFrontendToBackend(data)
    return createProcessingTracking(backendData)
  },

  update: async (id: string, data: any) => {
    const backendData = convertFrontendToBackend(data)
    return updateProcessingTracking(id, backendData)
  },

  delete: deleteProcessingTracking,
}

// ==================== 数据转换函数 ====================

/**
 * 后端数据 -> 前端格式
 */
function convertBackendToFrontend(item: any) {
  return {
    id: item.id,
    batchNo: item.batchNo,
    productId: item.productId,
    productName: item.productName || '',
    processDate: item.processDate?.split('T')[0] || '',
    operatorId: item.operatorId || '',
    operatorName: item.operatorName || '',
    equipmentId: item.equipmentId || '',
    equipmentName: item.equipmentName || '',
    processParams: item.processParams || '',
    inspectionResult: item.inspectionResult || '',
    status: item.status || 'IN_PROGRESS',
    remarks: item.remarks || '',
    createTime: item.createdAt,
    updateTime: item.updatedAt,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: any): ProcessingTrackingForm {
  return {
    id: data.id,
    batchNo: data.batchNo,
    productId: data.productId,
    productName: data.productName,
    processDate: data.processDate,
    operatorId: data.operatorId,
    operatorName: data.operatorName,
    equipmentId: data.equipmentId,
    equipmentName: data.equipmentName,
    processParams: data.processParams,
    inspectionResult: data.inspectionResult,
    status: data.status,
    remarks: data.remarks,
  }
}
