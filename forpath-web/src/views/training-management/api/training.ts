/**
 * 培训管理 API - 真实后端接口
 * P1 业务核心模块
 */
import request from '@/utils/request'
import type { ApiResponse, PageData } from '@/types/common'

// 培训计划查询参数
export interface TrainingQuery {
  keyword?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

// 后端培训数据
export interface TrainingItem {
  id: string
  title: string
  type: string
  category: string
  description?: string
  trainer?: string
  location?: string
  startDate: string
  endDate: string
  duration: number
  materials?: string
  remarks?: string
  status: string
  createdAt?: string
  updatedAt?: string
  _count?: number
}

// 培训计划表单
export interface TrainingForm {
  id?: string
  title: string
  type: string
  category: string
  description?: string
  trainer?: string
  location?: string
  startDate: string
  endDate: string
  duration: number
  materials?: string
  remarks?: string
}

// 培训记录表单
export interface TrainingRecordForm {
  id?: string
  trainingId: string
  personnelId: string
  status: string
  score?: number
  evaluation?: string
  certificateNo?: string
}

/**
 * 获取培训计划列表
 */
export function getTrainingList(params?: TrainingQuery): Promise<ApiResponse<PageData<TrainingItem>>> {
  return request.get('/internal/training', { params })
}

/**
 * 获取培训统计
 */
export function getTrainingStatistics(): Promise<ApiResponse<{ totalPlans: number; completed: number; inProgress: number; pendingAssessment: number }>> {
  return request.get('/internal/training/statistics')
}

/**
 * 获取培训详情
 */
export function getTrainingById(id: string): Promise<ApiResponse<TrainingItem>> {
  return request.get(`/internal/training/${id}`)
}

/**
 * 创建培训计划
 */
export function createTraining(data: TrainingForm) {
  return request.post('/internal/training', data)
}

/**
 * 更新培训计划
 */
export function updateTraining(id: string, data: TrainingForm) {
  return request.put(`/internal/training/${id}`, data)
}

/**
 * 删除培训计划
 */
export function deleteTraining(id: string) {
  return request.delete(`/internal/training/${id}`)
}

// ==================== 培训记录 ====================

/**
 * 获取培训记录列表
 */
export function getTrainingRecordList(params?: {
  trainingId?: string
  personnelId?: string
  status?: string
  page?: number
  size?: number
}) {
  return request.get('/internal/training/records/list', { params })
}

/**
 * 创建培训记录
 */
export function createTrainingRecord(data: TrainingRecordForm) {
  return request.post('/internal/training/records', data)
}

/**
 * 更新培训记录
 */
export function updateTrainingRecord(id: string, data: Partial<TrainingRecordForm>) {
  return request.put(`/internal/training/records/${id}`, data)
}

/**
 * 删除培训记录
 */
export function deleteTrainingRecord(id: string) {
  return request.delete(`/internal/training/records/${id}`)
}

/**
 * 批量创建培训记录
 */
export function batchCreateTrainingRecords(trainingId: string, personnelIds: string[]) {
  return request.post('/internal/training/records/batch', { trainingId, personnelIds })
}

// ==================== API 对象导出（兼容旧代码） ====================

export const trainingApi = {
  getList: async (params?: TrainingQuery) => {
    const res = await getTrainingList(params)
    return { code: res.code, data: { list: res.code === 200 && res.data?.list ? res.data.list.map(convertBackendToFrontend) : [] } }
  },

  getStatistics: async () => {
    const res = await getTrainingStatistics()
    if (res.code === 200) {
      return {
        totalPlans: res.data.totalPlans,
        completed: res.data.completed,
        inProgress: res.data.inProgress,
        pendingAssessment: res.data.pendingAssessment,
      }
    }
    return { totalPlans: 0, completed: 0, inProgress: 0, pendingAssessment: 0 }
  },

  search: async (form: TrainingQuery) => {
    const res = await getTrainingList({
      keyword: form.keyword,
      type: form.type,
      status: form.status,
      size: 999,
    })
    return { code: res.code, data: { list: res.code === 200 && res.data?.list ? res.data.list.map(convertBackendToFrontend) : [] } }
  },

  update: async (id: string, data: Partial<TrainingForm>) => {
    const res = await updateTraining(id, data)
    return res
  },

  save: async (data: Record<string, unknown> & { id?: string }) => {
    const backendData = convertFrontendToBackend(data)
    if (data.id) {
      return updateTraining(String(data.id), backendData)
    }
    return createTraining(backendData)
  },

  delete: deleteTraining,
}

export const trainingRecordApi = {
  getList: async (params?: { trainingId?: string; personnelId?: string; status?: string }) => {
    const res = await getTrainingRecordList(params)
    return { code: res.code, data: { list: res.code === 200 && res.data?.list ? res.data.list.map((item) => ({
        id: item.id,
        trainingId: item.trainingId,
        trainingCode: item.training?.type?.toUpperCase() || '',
        trainingName: item.training?.title || '',
        trainee: item.personnel?.name || '',
        completionStatus: mapStatusToFrontend(item.status),
        score: item.score,
        certificateNo: item.certificateNo,
        trainingDate: item.createdAt?.split('T')[0] || '',
        remarks: item.evaluation || '',
      })) : [] } }
  },

  search: async (form: { trainingId?: string; status?: string }) => {
    const res = await getTrainingRecordList({
      trainingId: form.trainingId,
      status: form.status,
      size: 999,
    })
    return { code: res.code, data: { list: res.code === 200 && res.data?.list ? res.data.list.map((item) => ({
        id: item.id,
        trainingId: item.trainingId,
        trainingCode: item.training?.type?.toUpperCase() || '',
        trainingName: item.training?.title || '',
        trainee: item.personnel?.name || '',
        completionStatus: mapStatusToFrontend(item.status),
        score: item.score,
        certificateNo: item.certificateNo,
        trainingDate: item.createdAt?.split('T')[0] || '',
        remarks: item.evaluation || '',
      })) : [] } }
  },

  save: async (data: Record<string, unknown>) => {
    if (data.id) {
      return updateTrainingRecord(data.id, {
        status: mapStatusToBackend(data.completionStatus),
        score: data.score,
        certificateNo: data.certificateNo,
        evaluation: data.remarks,
      })
    }
    return createTrainingRecord({
      trainingId: data.trainingId,
      personnelId: data.trainee,
      status: mapStatusToBackend(data.completionStatus),
      score: data.score,
      certificateNo: data.certificateNo,
      evaluation: data.remarks,
    })
  },

  delete: async (id: string | number) => {
    const res = await deleteTrainingRecord(String(id))
    return res
  },
}

// ==================== 数据转换函数 ====================

/**
 * 后端数据 -> 前端格式
 */
function convertBackendToFrontend(item: TrainingItem) {
  return {
    id: item.id,
    code: `TR-${new Date(item.startDate).getFullYear()}-${item.id.slice(-3)}`,
    name: item.title,
    type: item.category?.toUpperCase() || 'SAFETY',
    content: item.description || '',
    startDate: item.startDate?.split('T')[0] || '',
    endDate: item.endDate?.split('T')[0] || '',
    durationHours: item.duration || 0,
    method: item.type?.toUpperCase() || 'INTERNAL',
    budget: 0,
    trainer: item.trainer || '',
    location: item.location || '',
    trainees: [],
    status: mapStatusToFrontend(item.status),
    attachments: item.materials ? JSON.parse(item.materials) : [],
    remarks: item.remarks || '',
    createTime: item.createdAt,
    _count: item._count,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: Record<string, unknown>): TrainingForm {
  return {
    id: data.id,
    title: data.name,
    type: data.method?.toLowerCase() || 'internal',
    category: data.type?.toLowerCase() || 'safety',
    description: data.content,
    trainer: data.trainer,
    location: data.location,
    startDate: data.startDate,
    endDate: data.endDate,
    duration: data.durationHours,
    materials: data.attachments ? JSON.stringify(data.attachments) : undefined,
    remarks: data.remarks,
  }
}

/**
 * 状态映射：后端 -> 前端
 */
function mapStatusToFrontend(status: string): string {
  const statusMap: Record<string, string> = {
    planned: 'PLANNED',
    ongoing: 'IN_PROGRESS',
    completed: 'COMPLETED',
    cancelled: 'CANCELLED',
    registered: 'PENDING',
    attended: 'PASSED',
    passed: 'PASSED',
    failed: 'FAILED',
  }
  return statusMap[status] || status
}

/**
 * 状态映射：前端 -> 后端
 */
function mapStatusToBackend(status: string): string {
  const statusMap: Record<string, string> = {
    PLANNED: 'planned',
    IN_PROGRESS: 'ongoing',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    PENDING: 'registered',
    PASSED: 'passed',
    FAILED: 'failed',
  }
  return statusMap[status] || status
}
