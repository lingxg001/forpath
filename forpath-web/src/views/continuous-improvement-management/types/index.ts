// 持续改进管理 - 类型定义

// 改进项目
export interface ImprovementItem {
  id: number
  code: string
  category: string
  theme: string
  currentStatus: string
  target: string
  measures: string
  owner: string
  pdcaStage: 'plan' | 'do' | 'check' | 'act'
  status: string
  startDate: string
  deadline: string
  remarks?: string
  beforeValue?: string
  afterValue?: string
  improvementPercent?: number
}

// 改进项目表单
export interface ImprovementForm {
  id: number | null
  code: string
  category: string
  theme: string
  currentStatus: string
  target: string
  measures: string
  owner: string
  pdcaStage: 'plan' | 'do' | 'check' | 'act'
  status: string
  startDate: string
  deadline: string
  remarks: string
}

// 统计数据
export interface ImprovementStats {
  key: string
  label: string
  value: number
  icon: string
}

// PDCA阶段
export interface PDCAStage {
  key: 'plan' | 'do' | 'check' | 'act'
  name: string
  icon: string
  color: string
}

// PDCA详情
export interface PDCADetail {
  title: string
  type: string
  content: string
}

// 改进类别
export interface ImprovementCategory {
  key: string
  name: string
  icon: string
  color: string
  count: number
}

// 搜索表单
export interface SearchForm {
  keyword: string
  status: string
}
