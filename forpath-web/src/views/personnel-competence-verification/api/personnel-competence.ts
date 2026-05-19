/**
 * 人员能力验证 API
 * 后端路由前缀: /internal/personnel-competence
 */
import request from '@/utils/request'
import type { Personnel, VerificationRecord, Stats } from '../types'

// ==================== 人员管理 ====================

/**
 * 获取人员列表
 */
export function getPersonnelList(params?: {
  dept?: string
  keyword?: string
}) {
  return request.get('/internal/personnel-competence/personnel', { params })
}

/**
 * 获取人员详情
 */
export function getPersonnelById(id: number) {
  return request.get(`/internal/personnel-competence/personnel/${id}`)
}

/**
 * 创建人员
 */
export function createPersonnel(data: Partial<Personnel>) {
  return request.post('/internal/personnel-competence/personnel', data)
}

/**
 * 更新人员
 */
export function updatePersonnel(id: number, data: Partial<Personnel>) {
  return request.put(`/internal/personnel-competence/personnel/${id}`, data)
}

/**
 * 删除人员
 */
export function deletePersonnel(id: number) {
  return request.delete(`/internal/personnel-competence/personnel/${id}`)
}

// ==================== 验证记录 ====================

/**
 * 获取验证记录列表
 */
export function getVerificationRecords(params?: {
  dept?: string
  method?: string
  status?: string
  keyword?: string
}) {
  return request.get('/internal/personnel-competence/records', { params })
}

/**
 * 获取验证记录详情
 */
export function getVerificationRecordById(id: number) {
  return request.get(`/internal/personnel-competence/records/${id}`)
}

/**
 * 创建验证记录
 */
export function createVerificationRecord(data: Partial<VerificationRecord>) {
  return request.post('/internal/personnel-competence/records', data)
}

/**
 * 更新验证记录
 */
export function updateVerificationRecord(id: number, data: Partial<VerificationRecord>) {
  return request.put(`/internal/personnel-competence/records/${id}`, data)
}

/**
 * 删除验证记录
 */
export function deleteVerificationRecord(id: number) {
  return request.delete(`/internal/personnel-competence/records/${id}`)
}

// ==================== 统计数据 ====================

/**
 * 获取统计数据
 */
export function getStatistics() {
  return request.get('/internal/personnel-competence/statistics')
}

// ==================== API 对象导出（兼容旧代码） ====================

export const personnelCompetenceApi = {
  // 人员管理
  getPersonnelList: async (params?: { dept?: string; keyword?: string }) => {
    const res: any = await getPersonnelList(params)
    if (res.code === 200 && res.data) {
      return { code: 200, data: res.data }
    }
    return { code: res.code || 500, data: { list: [], total: 0 } }
  },

  getPersonnelById: async (id: number) => {
    const res: any = await getPersonnelById(id)
    return res
  },

  createPersonnel: async (data: Partial<Personnel>) => {
    const res: any = await createPersonnel(data)
    return res
  },

  updatePersonnel: async (id: number, data: Partial<Personnel>) => {
    const res: any = await updatePersonnel(id, data)
    return res
  },

  deletePersonnel: async (id: number) => {
    const res: any = await deletePersonnel(id)
    return res
  },

  // 验证记录
  getVerificationRecords: async (params?: { dept?: string; method?: string; status?: string }) => {
    const res: any = await getVerificationRecords(params)
    if (res.code === 200 && res.data) {
      return { code: 200, data: res.data }
    }
    return { code: res.code || 500, data: { list: [], total: 0 } }
  },

  getVerificationRecordById: async (id: number) => {
    const res: any = await getVerificationRecordById(id)
    return res
  },

  createVerificationRecord: async (data: Partial<VerificationRecord>) => {
    const res: any = await createVerificationRecord(data)
    return res
  },

  updateVerificationRecord: async (id: number, data: Partial<VerificationRecord>) => {
    const res: any = await updateVerificationRecord(id, data)
    return res
  },

  deleteVerificationRecord: async (id: number) => {
    const res: any = await deleteVerificationRecord(id)
    return res
  },

  // 统计数据
  getStatistics: async () => {
    const res: any = await getStatistics()
    if (res.code === 200 && res.data) {
      return {
        code: 200,
        data: {
          total: res.data.total || 0,
          excellent: res.data.excellent || 0,
          good: res.data.good || 0,
          competent: res.data.competent || 0,
          needsImprovement: res.data.needsImprovement || 0,
          unassessed: res.data.unassessed || 0,
        }
      }
    }
    return {
      code: res.code || 500,
      data: {
        total: 0,
        excellent: 0,
        good: 0,
        competent: 0,
        needsImprovement: 0,
        unassessed: 0,
      }
    }
  },
}
