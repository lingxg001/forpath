// 不符合项管理类型定义

export type NCStatus = '待处理' | '整改中' | '已关闭'
export type NCSource = '内部审核' | '客户投诉' | '管理评审' | '日常监督' | '内部检查' | '外部评审'
export type NCType = '体系运行' | '检测过程' | '设备管理' | '人员能力'
export type NCDepartment = '技术部' | '检测部' | '质量部' | '管理部' | '行政部'
export type NCSeverity = '严重' | '一般'
export type NCVerificationResult = '有效' | '部分有效' | '无效' | ''

export interface Nonconformity {
  id: number
  code: string
  discoveryDate: string
  source: NCSource
  type: NCType
  department: NCDepartment
  description: string
  severity: NCSeverity
  deadline: string
  status: NCStatus
  correctiveAction?: string
  remarks?: string
  investigator?: string
  investigateDate?: string
  impactAssessment?: string
  rootCause?: string
  responsiblePerson?: string
  completionDate?: string
  verificationResult?: NCVerificationResult
  closeDate?: string
}

export interface Statistics {
  total: number
  pending: number
  processing: number
  closed: number
}

export interface SearchForm {
  code: string
  source: NCSource | ''
  type: NCType | ''
  department: NCDepartment | ''
  status: NCStatus | ''
  dateRange: string[]
}

export interface NCForm extends Partial<Nonconformity> {
  code: string
  discoveryDate: string
  source: NCSource | ''
  type: NCType | ''
  department: NCDepartment | ''
  description: string
  severity: NCSeverity
  deadline: string
  status: NCStatus
  correctiveAction: string
  remarks: string
}

export interface ProcessForm {
  investigator: string
  investigateDate: string
  impactAssessment: string
  rootCause: string
  correctiveAction: string
  responsiblePerson: string
  completionDate: string
  verificationResult: NCVerificationResult
  nextStatus: NCStatus | ''
}

export interface ProcessStep {
  label: string
  value: NCStatus
}

export interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}
