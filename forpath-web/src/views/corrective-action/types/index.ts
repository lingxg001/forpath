// 纠正措施类型定义

export type SourceType = 'NONCONFORMITY' | 'INTERNAL_AUDIT' | 'EXTERNAL_AUDIT' | 'CUSTOMER_COMPLAINT' | 'MANAGEMENT_REVIEW' | 'EQA' | 'OTHER'
export type StatusType = 'PENDING' | 'IN_PROGRESS' | 'VERIFICATION' | 'COMPLETED' | 'CLOSED'
export type PriorityType = 'HIGH' | 'MEDIUM' | 'LOW'
export type VerificationResult = 'EFFECTIVE' | 'PARTIAL' | 'INEFFECTIVE' | ''

export interface User {
  id: number
  name: string
}

export interface CorrectiveAction {
  id: number
  code: string
  sourceType: SourceType
  problemDescription: string
  rootCause: string
  correctiveAction: string
  preventiveAction: string
  assignee: User | null
  dueDate: string
  priority: PriorityType
  status: StatusType
  verifier: User | null
  verificationDate: string | null
  verificationResult: VerificationResult
  verificationNote: string
}

export interface Stats {
  total: number
  inProgress: number
  pendingVerification: number
  completed: number
}

export interface FormData {
  id: number | null
  code: string
  sourceType: SourceType | ''
  problemDescription: string
  rootCause: string
  correctiveAction: string
  preventiveAction: string
  assigneeId: number | null
  dueDate: string
  priority: PriorityType
  verifierId: number | null
  verificationDate: string
  verificationResult: VerificationResult
  verificationNote: string
}

export interface SearchForm {
  keyword: string
  sourceType: SourceType | ''
  status: StatusType | ''
}
