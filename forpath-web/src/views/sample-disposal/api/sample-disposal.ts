/**
 * 样本处置管理 API
 * 调用后端服务获取数据
 */

import request from '@/utils/request'
import type { DisposalRecord, AlertSample, Statistics } from '../types'

/**
 * 分页响应结构
 */
export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

/**
 * 搜索参数
 */
export interface SearchParams {
  page?: number
  size?: number
  barcode?: string
  sampleType?: string
  disposalMethod?: string
  storageLocation?: string
  startDate?: string
  endDate?: string
}

/**
 * 样本处置 API
 */
export const sampleDisposalApi = {
  /**
   * 获取处置记录列表
   */
  getList(params: SearchParams) {
    return request.get<PageResult<DisposalRecord>>('/internal/sample-disposals', { params })
  },

  /**
   * 获取统计数据
   */
  getStatistics() {
    return request.get<Statistics>('/internal/sample-disposals/statistics')
  },

  /**
   * 获取即将到期的样本列表
   */
  getExpiringSamples() {
    return request.get<AlertSample[]>('/internal/sample-disposals/expiring')
  },

  /**
   * 获取处置记录详情
   */
  getById(id: number) {
    return request.get<DisposalRecord>(`/internal/sample-disposals/${id}`)
  },

  /**
   * 创建处置记录
   */
  create(data: Partial<DisposalRecord>) {
    return request.post<DisposalRecord>('/internal/sample-disposals', data)
  },

  /**
   * 更新处置记录
   */
  update(id: number, data: Partial<DisposalRecord>) {
    return request.put<DisposalRecord>(`/internal/sample-disposals/${id}`, data)
  },

  /**
   * 删除处置记录
   */
  delete(id: number) {
    return request.delete(`/internal/sample-disposals/${id}`)
  },

  /**
   * 确认完成处置记录
   */
  complete(id: number) {
    return request.post(`/internal/sample-disposals/${id}/complete`)
  }
}
