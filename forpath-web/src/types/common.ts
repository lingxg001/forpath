/**
 * 通用类型定义
 */

/** API 标准响应格式 */
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

/** 分页数据格式 */
export interface PageData<T> {
  list: T[]
  total: number
  page: number
  size: number
}
