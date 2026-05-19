/**
 * 质控管理 API - 真实后端接口
 * P2 质量管理模块
 */
import request from '@/utils/request'

// 质控计划查询参数
export interface QCPlanQuery {
  keyword?: string
  status?: string
  level?: string
  page?: number
  size?: number
}

// 质控计划表单
export interface QCPlanForm {
  id?: string
  batchNo: string
  testItem: string
  methodology?: string
  level?: string
  targetValue?: number
  sd?: number
  frequency?: string
  status?: string
}

// 质控结果表单
export interface QCResultForm {
  id?: string
  qcPlanId: string
  date: string
  result: number
  operator?: string
  remarks?: string
}

/**
 * 获取质控计划列表
 */
export function getQCPlanList(params?: QCPlanQuery) {
  return request.get('/internal/qc/plans', { params })
}

/**
 * 获取质控统计
 */
export function getQCStatistics() {
  return request.get('/internal/qc/statistics')
}

/**
 * 创建质控计划
 */
export function createQCPlan(data: QCPlanForm) {
  return request.post('/internal/qc/plans', data)
}

/**
 * 更新质控计划
 */
export function updateQCPlan(id: string, data: QCPlanForm) {
  return request.put(`/internal/qc/plans/${id}`, data)
}

/**
 * 删除质控计划
 */
export function deleteQCPlan(id: string) {
  return request.delete(`/internal/qc/plans/${id}`)
}

// ==================== 质控结果 ====================

/**
 * 获取质控结果列表
 */
export function getQCResultList(params?: { qcPlanId?: string; status?: string; page?: number; size?: number }) {
  return request.get('/internal/qc/results', { params })
}

/**
 * 创建质控结果
 */
export function createQCResult(data: QCResultForm) {
  return request.post('/internal/qc/results', data)
}

/**
 * 删除质控结果
 */
export function deleteQCResult(id: string) {
  return request.delete(`/internal/qc/results/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const qcPlanApi = {
  getList: async (params?: QCPlanQuery) => {
    const res: any = await getQCPlanList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        batchNo: item.batchNo,
        testItem: item.testItem,
        methodology: item.methodology || '',
        level: item.level || '',
        targetValue: item.targetValue,
        sd: item.sd,
        frequency: item.frequency || '',
        status: item.status,
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getQCStatistics()
    if (res.code === 200) {
      return {
        totalPlans: res.data.totalPlans,
        inControlCount: res.data.inControlCount,
        warningCount: res.data.warningCount,
        outOfControlCount: res.data.outOfControlCount,
      }
    }
    return { totalPlans: 0, inControlCount: 0, warningCount: 0, outOfControlCount: 0 }
  },

  search: async (form: any) => {
    const res: any = await getQCPlanList({
      keyword: form.keyword,
      status: form.status,
      level: form.level,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
    }
    return []
  },

  save: async (data: any) => {
    if (data.id) {
      return updateQCPlan(data.id, data)
    }
    return createQCPlan(data)
  },

  delete: deleteQCPlan,
}

export const qcResultApi = {
  getList: async (params?: any) => {
    const res: any = await getQCResultList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        date: item.date?.split('T')[0] || '',
        testItem: item.qcPlan?.testItem || '',
        batchNo: item.qcPlan?.batchNo || '',
        result: item.result,
        targetValue: item.qcPlan?.targetValue,
        sd: item.qcPlan?.sd,
        cv: item.qcPlan?.sd && item.result ? ((item.result - item.qcPlan.targetValue) / item.qcPlan.targetValue * 100).toFixed(2) : 0,
        status: item.status,
        operator: item.operator || '',
      }))
    }
    return []
  },

  save: async (data: any) => {
    return createQCResult({
      qcPlanId: data.qcPlanId,
      date: data.date,
      result: data.result,
      operator: data.operator,
      remarks: data.remarks,
    })
  },

  delete: deleteQCResult,
}
