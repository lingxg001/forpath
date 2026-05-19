// 文件管理 - 类型定义

export type DocumentStatus = 'DRAFT' | 'REVIEWING' | 'APPROVED' | 'PUBLISHED' | 'OBSOLETE'
export type DocumentType = 'QUALITY_MANUAL' | 'PROCEDURE' | 'WORK_INSTRUCTION' | 'RECORD_FORM'

export interface Document {
  id: number
  code: string
  name: string
  type: DocumentType
  version: string
  status: DocumentStatus
  effectiveDate: string
  creator: string
  reviewer?: string
  summary?: string
  createTime: string
  updateTime: string
}

export interface VersionHistory {
  version: string
  changeDesc: string
  modifier: string
  updateTime: string
  status: string
}

export interface WorkflowStep {
  title: string
  icon: string
  status: string
  statusType: string
  assignee: string
  completedAt: string
  remark: string
}

export interface Personnel {
  id: number
  name: string
}

export interface Statistics {
  total: number
  active: number
  obsolete: number
  draft: number
}

export interface TypeCount {
  qualityManual: number
  procedure: number
  workInstruction: number
  recordForm: number
}

export interface SearchForm {
  keyword: string
  type: string
  status: string
}

export interface Pagination {
  current: number
  size: number
  total: number
}

export interface DocumentForm {
  id: number
  code: string
  name: string
  type: DocumentType
  version: string
  status: DocumentStatus
  effectiveDate: string
  creator: string
  reviewer: string
  summary: string
}
