// 内部审核类型定义

export type AuditType = '年度计划' | '季度审核' | '月度审核' | '专项审核'
export type AuditStatus = '计划中' | '实施中' | '报告阶段' | '整改中' | '已完成'

export interface InternalAudit {
  id: number
  auditNo: string
  auditType: AuditType
  scope: string
  auditDate: string
  leader: string
  auditors: string
  status: AuditStatus
  ncCount: number
  conclusion: string
  remarks: string
  createTime?: string
}

export interface FormData {
  auditNo: string
  auditType: AuditType
  scope: string
  auditDate: string
  leader: string
  auditors: string
  status: AuditStatus
  conclusion: string
  remarks: string
}

export interface SearchForm {
  keyword: string
  status: AuditStatus | ''
  type: AuditType | ''
}

export interface Stats {
  total: number
  done: number
  nc: number
  rate: number
}

export interface StatItem {
  value: number | string
  label: string
  type: 'primary' | 'success' | 'warning' | 'info'
}

export interface PageState {
  current: number
  size: number
  total: number
}

export interface ModalState {
  show: boolean
  title: string
  isEdit: boolean
  editId: number | null
}

export interface DetailState {
  show: boolean
  data: Partial<InternalAudit>
}
