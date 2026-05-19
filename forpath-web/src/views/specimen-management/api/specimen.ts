/**
 * 样本管理 API - 真实后端接口
 * P1 业务核心模块
 */
import request from '@/utils/request'

// 样本查询参数
export interface SpecimenQuery {
  keyword?: string
  specimenType?: string
  status?: string
  page?: number
  size?: number
}

// 样本表单
export interface SpecimenForm {
  id?: string
  barcode: string
  pathologyNo: string
  patientName: string
  patientId: string
  specimenType: string
  specimenSite?: string
  quantity?: number
  status?: string
  department?: string
  doctor?: string
  collectionTime?: string
  fixationTime?: string
  receiveTime?: string
  receiver?: string
  clinicalDiagnosis?: string
  clinicalHistory?: string
  remarks?: string
}

/**
 * 获取样本列表
 */
export function getSpecimenList(params?: SpecimenQuery) {
  return request.get('/internal/specimens', { params })
}

/**
 * 获取样本统计
 */
export function getSpecimenStatistics() {
  return request.get('/internal/specimens/statistics')
}

/**
 * 获取样本详情
 */
export function getSpecimenById(id: string) {
  return request.get(`/internal/specimens/${id}`)
}

/**
 * 创建样本
 */
export function createSpecimen(data: SpecimenForm) {
  return request.post('/internal/specimens', data)
}

/**
 * 更新样本
 */
export function updateSpecimen(id: string, data: SpecimenForm) {
  return request.put(`/internal/specimens/${id}`, data)
}

/**
 * 删除样本
 */
export function deleteSpecimen(id: string) {
  return request.delete(`/internal/specimens/${id}`)
}

/**
 * 批量更新样本状态
 */
export function batchUpdateSpecimenStatus(ids: string[], status: string) {
  return request.post('/internal/specimens/batch-status', { ids, status })
}

/**
 * 获取今日样本
 */
export function getTodaySpecimens() {
  return request.get('/internal/specimens/today/list')
}

// ==================== API 对象导出（兼容旧代码） ====================

export const specimenApi = {
  getList: async (params?: SpecimenQuery) => {
    const res: any = await getSpecimenList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getSpecimenStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        pending: res.data.pending,
        processing: res.data.processing,
        diagnosing: res.data.diagnosing,
        reported: res.data.reported,
        rejected: res.data.rejected,
      }
    }
    return { total: 0, pending: 0, processing: 0, diagnosing: 0, reported: 0, rejected: 0 }
  },

  search: async (form: any) => {
    const res: any = await getSpecimenList({
      keyword: form.pathologyNo || form.patientName,
      specimenType: form.specimenType,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  save: async (data: any) => {
    const backendData = convertFrontendToBackend(data)
    if (data.id) {
      return updateSpecimen(data.id, backendData)
    }
    return createSpecimen(backendData)
  },

  delete: deleteSpecimen,

  batchUpdateStatus: batchUpdateSpecimenStatus,

  getTodayList: async () => {
    const res: any = await getTodaySpecimens()
    if (res.code === 200 && res.data) {
      const list = Array.isArray(res.data) ? res.data : (res.data.list || [])
      return list.map(convertBackendToFrontend)
    }
    return []
  },
}

// ==================== 数据转换函数 ====================

/**
 * 后端数据 -> 前端格式
 */
function convertBackendToFrontend(item: any) {
  return {
    id: item.id,
    barcode: item.barcode,
    pathologyNo: item.pathologyNo,
    patientName: item.patientName,
    patientId: item.patientId,
    specimenType: item.specimenType,
    specimenSite: item.specimenSite || '',
    quantity: item.quantity || 1,
    status: item.status,
    department: item.department || '',
    doctor: item.doctor || '',
    collectionTime: item.collectionTime?.replace('T', ' ').substring(0, 16) || '',
    fixationTime: item.fixationTime?.replace('T', ' ').substring(0, 16) || '',
    receiveTime: item.receiveTime?.replace('T', ' ').substring(0, 16) || '',
    receiver: item.receiver || '',
    clinicalDiagnosis: item.clinicalDiagnosis || '',
    clinicalHistory: item.clinicalHistory || '',
    remarks: item.remarks || '',
    createTime: item.createdAt,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: any): SpecimenForm {
  return {
    id: data.id,
    barcode: data.barcode,
    pathologyNo: data.pathologyNo,
    patientName: data.patientName,
    patientId: data.patientId,
    specimenType: data.specimenType,
    specimenSite: data.specimenSite,
    quantity: data.quantity,
    status: data.status,
    department: data.department,
    doctor: data.doctor,
    collectionTime: data.collectionTime,
    fixationTime: data.fixationTime,
    receiveTime: data.receiveTime,
    receiver: data.receiver,
    clinicalDiagnosis: data.clinicalDiagnosis,
    clinicalHistory: data.clinicalHistory,
    remarks: data.remarks,
  }
}
