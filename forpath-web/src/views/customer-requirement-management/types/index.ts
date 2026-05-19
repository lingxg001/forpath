// 合同类型
export type ContractType = 'ROUTINE' | 'SPECIAL' | 'REFERRAL' | 'RESEARCH'

// 合同状态
export type ContractStatus = 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED'

// 合同评审
export interface ContractReview {
  id: number
  contractNo: string
  projectName: string
  customerName: string
  contactPerson?: string
  contactPhone?: string
  contactEmail?: string
  contractType: ContractType
  amount: number
  submitDate: string
  startDate?: string
  endDate?: string
  reviewer?: string
  status: ContractStatus
  testRequirements?: string
  reviewComments?: string
  remarks?: string
}

// 统计数据
export interface Statistics {
  total: number
  pending: number
  approved: number
  rejected: number
}

// 搜索表单
export interface SearchForm {
  keyword: string
  status: string
  contractType: string
  dateRange: string[]
}

// 分页
export interface Pagination {
  current: number
  size: number
  total: number
}

// 标签映射
export interface LabelMap {
  [key: string]: string
}

// 状态标签类型映射
export interface StatusTypeMap {
  [key: string]: string
}

// 表单数据（部分）
export type PartialContractReview = Partial<ContractReview>
