/**
 * 不符合结果管理 API
 * 调用后端服务获取数据
 */

import request from '@/utils/request'
import type { NonconformingResult } from '../types'

export interface NonconformingResultSearchParams {
  page?: number
  size?: number
  keyword?: string
  status?: string
  reasonType?: string
  startDate?: string
  endDate?: string
}

export interface NonconformingResultStatistics {
  total: number
  pending: number
  investigating: number
  closed: number
}

export interface InvestigationData {
  rootCause: string
  investigator: string
  investigationDate: string
  correctiveAction: string
  responsibleDept: string
  dueDate: string
  verificationResult: 'PENDING' | 'EFFECTIVE' | 'INEFFECTIVE'
}

export const nonconformingResultsApi = {
  // 获取不符合结果列表
  getList(params: NonconformingResultSearchParams) {
    return request.get('/internal/nonconforming-results', { params })
  },

  // 获取不符合结果统计
  getStatistics() {
    return request.get('/internal/nonconforming-results/statistics')
  },

  // 获取不符合结果详情
  getById(id: number) {
    return request.get(`/internal/nonconforming-results/${id}`)
  },

  // 创建不符合结果
  create(data: Partial<NonconformingResult>) {
    return request.post('/internal/nonconforming-results', data)
  },

  // 更新不符合结果
  update(id: number, data: Partial<NonconformingResult>) {
    return request.put(`/internal/nonconforming-results/${id}`, data)
  },

  // 删除不符合结果
  delete(id: number) {
    return request.delete(`/internal/nonconforming-results/${id}`)
  },

  // 保存调查信息
  saveInvestigation(id: number, data: InvestigationData) {
    return request.post(`/internal/nonconforming-results/${id}/investigation`, data)
  },

  // 关闭不符合项
  close(id: number, data: InvestigationData) {
    return request.post(`/internal/nonconforming-results/${id}/close`, data)
  }
}
