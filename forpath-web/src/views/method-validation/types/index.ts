// 方法学验证管理 - 类型定义

// 验证项目
export interface ValidationItem {
  id: number
  code: string
  name: string
  type: string
  method: string
  phase: string
  startDate: string
  completeDate: string | null
  operator: string
  status: string
  reviewer?: string
  endDate?: string
  purpose?: string
  criteria?: string
  remarks?: string
}

// 验证计划
export interface ValidationPlan {
  id: number
  code: string
  name: string
  startDate: string
  endDate: string
  totalCount: number
  completedCount: number
  progress: number
  status: string
  description?: string
  responsible?: string
}

// 方法比对
export interface MethodComparison {
  id: number
  code: string
  name: string
  oldMethod: string
  newMethod: string
  sampleCount: number
  correlation: string
  bias: string
  comparisonDate: string
  status: string
  conclusion?: string
}

// 验证报告
export interface ValidationReport {
  id: number
  code: string
  name: string
  validationProject: string
  generateDate: string
  creator: string
  reviewer: string
  approver: string
  status: string
}

// 表单状态
export interface ValidationForm {
  id: number | null
  code: string
  name: string
  type: string
  method: string
  startDate: string
  endDate: string
  operator: string
  reviewer: string
  purpose: string
  criteria: string
  remarks: string
  status: string
}

export interface PlanForm {
  id: number | null
  code: string
  name: string
  startDate: string
  endDate: string
  description: string
}

export interface ComparisonForm {
  code: string
  name: string
  oldMethod: string
  newMethod: string
  sampleCount: number
  comparisonDate: string
  conclusion: string
}

// Tab名称
export type TabName = 'list' | 'plan' | 'comparison' | 'report'

// 统计数据
export interface StatItem {
  value: number
  label: string
  icon: string
  class: string
}

// Mock数据集合
export interface MockData {
  list: ValidationItem[]
  plan: ValidationPlan[]
  comparison: MethodComparison[]
  report: ValidationReport[]
}
