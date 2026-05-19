/**
 * 不符合结果管理 - 类型定义
 */

/** 不符合结果项 */
export interface NonconformingResult {
  id: number
  specimenNo: string
  testItem: string
  reasonType: 'SPECIMEN' | 'RESULT' | 'EQUIPMENT' | 'REAGENT' | 'OPERATION' | 'OTHER'
  discoveryDate: string
  responsiblePerson: string
  severity: 'MINOR' | 'MODERATE' | 'SERIOUS' | 'CRITICAL'
  status: 'PENDING' | 'INVESTIGATING' | 'INVESTIGATED' | 'CLOSED'
  description?: string
  impactScope?: string
  initialAction?: string
  rootCause?: string
  correctiveAction?: string
  investigator?: string
  investigationDate?: string
  responsibleDept?: string
  dueDate?: string
  verificationResult?: 'PENDING' | 'EFFECTIVE' | 'INEFFECTIVE'
  reporter?: string
  remarks?: string
  createTime?: string
  updateTime?: string
}

/** 统计数据 */
export interface Statistics {
  total: number
  pending: number
  investigating: number
  closed: number
}

/** 搜索表单 */
export interface SearchForm {
  keyword: string
  status: string
  reasonType: string
  dateRange: string[]
}

/** 分页信息 */
export interface Pagination {
  current: number
  size: number
  total: number
}
