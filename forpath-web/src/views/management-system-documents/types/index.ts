// 体系文件 - 类型定义

export type DocumentType = 'quality_manual' | 'procedure' | 'instruction' | 'record'
export type DocumentStatus = 'published' | 'draft' | 'revising' | 'obsolete'

export interface Document {
  id: string
  code: string
  name: string
  type: DocumentType
  version: string
  status: DocumentStatus
  effectiveDate: string
  isoClause: string
  owner: string
  summary: string
  createTime: string
  updateTime: string
}

export interface Statistics {
  total: number
  published: number
  draft: number
  revising: number
  obsolete: number
}

export interface DocumentForm {
  id: string
  code: string
  name: string
  type: DocumentType
  version: string
  status: DocumentStatus
  effectiveDate: string
  isoClause: string
  owner: string
  summary: string
}

export interface FormRules {
  code: Array<{ required: boolean; message: string; trigger: string }>
  name: Array<{ required: boolean; message: string; trigger: string }>
  type: Array<{ required: boolean; message: string; trigger: string }>
  status: Array<{ required: boolean; message: string; trigger: string }>
}
