/**
 * 报告管理类型定义
 */

/** 报告记录 */
export interface ReportRecord {
  id: number
  reportNo: string
  patientName: string
  patientId: string
  gender: string
  age: number
  reportType: 'ROUTINE' | 'IHC' | 'MOLECULAR' | 'CYTOLOGY' | 'FROZEN'
  testItems: string
  result: string
  referenceRange?: string
  reporter: string
  auditor?: string
  status: 'PENDING_REVIEW' | 'PUBLISHED' | 'MODIFIED' | 'CANCELLED'
  reportTime: string
  remarks?: string
}

/** 统计信息 */
export interface Statistics {
  todayCount: number
  pendingReview: number
  published: number
  archived: number
}

/** 搜索表单 */
export interface SearchForm {
  keyword: string
  status: string
  reportType: string
  dateRange: string[]
}

/** 分页信息 */
export interface Pagination {
  current: number
  size: number
  total: number
}

/** 生成报告表单 */
export interface GenerateForm {
  patientName: string
  patientId: string
  genderAge: string
  reportType: string
  testItems: string
  result: string
  referenceRange: string
  reporter: string
  auditor: string
  remarks: string
}

/** 审核表单 */
export interface AuditForm {
  reportId: number | null
  result: 'APPROVE' | 'REJECT'
  comment: string
}
