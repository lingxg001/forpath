// 管理评审类型定义

export type ReviewStatus = '待召开' | '进行中' | '已完成'
export type ActionStatus = '待处理' | '进行中' | '已完成' | '已延期'
export type Priority = '高' | '中' | '低'
export type TabName = 'list' | 'inputs' | 'outputs' | 'tracking'

export interface Review {
  id: number
  code: string
  date: string
  host: string
  participants: string
  content: string
  conclusion: string
  inputs: string[]
  status: ReviewStatus
  actionCount: number
  remarks?: string
  createTime?: string
  updateTime?: string
}

export interface ActionItem {
  id: number
  code: string
  content: string
  sourceReview: string
  responsible: string
  deadline: string
  priority: Priority
  progress: number
  status: ActionStatus
}

export interface ReviewInputItem {
  title: string
  icon: string
  description: string
  items: string[]
}

export interface OutputStatItem {
  title: string
  reviewCode: string
  deadline?: string
  amount?: string
  type?: string
  status: string
}

export interface Statistics {
  totalReviews: number
  totalActions: number
  completedActions: number
  pendingActions: number
}

export interface SearchForm {
  keyword: string
  status: string
  year: string
}

export interface ActionSearchForm {
  keyword: string
  status: string
  priority: string
}

export interface Pagination {
  current: number
  size: number
  total: number
  start: number
  end: number
}

export interface ReviewModal {
  visible: boolean
  title: string
  isEdit: boolean
}

export interface DetailModal {
  visible: boolean
  data: Partial<Review>
}

export interface ActionModal {
  visible: boolean
  data: Partial<ActionItem>
}

export interface ReviewForm {
  id?: number
  code: string
  date: string
  host: string
  participants: string
  content: string
  conclusion: string
  inputs: string[]
  status: ReviewStatus
  actionCount: number
  remarks: string
}

export interface ActionForm {
  id: number
  content: string
  progress: number
  status: ActionStatus
  updateRemark: string
}

export interface OutputStats {
  improvements: number
  resources: number
  changes: number
}
