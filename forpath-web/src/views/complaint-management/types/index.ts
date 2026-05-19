// 投诉管理类型定义

export type ComplaintStatus = '待接收' | '调查中' | '处理中' | '已回复' | '已关闭'
export type ComplaintType = '服务态度' | '诊断质量' | '报告差错' | '时间延误' | '其他'
export type ComplaintSource = '客户电话' | '电子邮件' | '书面信函' | '现场来访' | '上级转办' | '其他'
export type ComplaintDepartment = '病理科' | '细胞室' | '分子病理室' | '质量部' | '管理部'
export type ComplaintResult = '已解决' | '待跟进' | '无法解决'
export type CustomerFeedback = '满意' | '基本满意' | '不满意'

export interface Complaint {
  id: number
  code: string
  date: string
  complainant: string
  phone?: string
  type: ComplaintType
  source: ComplaintSource
  summary: string
  description?: string
  department: ComplaintDepartment
  deadline?: string
  status: ComplaintStatus
  handler?: string
  investigation?: string
  solution?: string
  remarks?: string
  investigator?: string
  investigateDate?: string
  investigationProcess?: string
  rootCause?: string
  result?: ComplaintResult
  customerFeedback?: CustomerFeedback
}

export interface Statistics {
  total: number
  pending: number
  processing: number
  resolved: number
}

export interface SearchForm {
  code: string
  complainant: string
  type: ComplaintType | ''
  status: ComplaintStatus | ''
  dateRange: string[]
}

export interface ComplaintForm {
  id?: number
  code: string
  date: string
  complainant: string
  phone: string
  type: ComplaintType | ''
  source: ComplaintSource
  summary: string
  description: string
  department: ComplaintDepartment | ''
  deadline: string
  remarks: string
}

export interface ProcessForm {
  investigator: string
  investigateDate: string
  investigationProcess: string
  rootCause: string
  solution: string
  result: ComplaintResult
  customerFeedback: CustomerFeedback
  nextStatus: ComplaintStatus | ''
}

export interface ProcessStep {
  label: string
  value: ComplaintStatus
}
