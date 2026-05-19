// 室间质评管理 - 类型定义

export interface EqaItem {
  id: number
  year: number
  batch: string
  organization: string
  projectType: string
  projectName: string
  sampleCount: number
  result: string
  score: number
  accuracy: number
  status: string
  reportDate: string
  remark?: string
}

export interface EqaStats {
  total: number
  passed: number
  pending: number
  failed: number
  passRate: number
}

export interface EqaFilter {
  year: string | number
  organization: string
  projectType: string
  status: string
}

export interface EqaForm {
  year: number
  batch: string
  organization: string
  projectType: string
  projectName: string
  sampleCount: number
  result: string
  score: number
  accuracy: number
  reportDate: string
  remark: string
}

export interface PageInfo {
  current: number
  size: number
  total: number
}

export type OrgType = 'danger' | 'warning' | 'success' | 'info'
