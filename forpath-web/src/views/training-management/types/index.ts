// 培训管理 - 类型定义

export type TrainingType = 'INDUCTION' | 'ON_JOB' | 'CONTINUING_EDU' | 'SAFETY'
export type TrainingStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
export type TrainingMethod = 'INTERNAL' | 'EXTERNAL' | 'ONLINE' | 'MIXED'
export type TrainingResult = 'PASSED' | 'FAILED' | 'ABSENT'
export type MaterialType = 'pdf' | 'ppt' | 'video' | 'doc'

export interface TrainingPlan {
  id: number
  code: string
  name: string
  type: TrainingType
  content: string
  startDate: string
  endDate: string
  durationHours: number
  method: TrainingMethod
  budget: number
  trainer: string
  location: string
  trainees: string[]
  status: TrainingStatus
  actualEndDate?: string
  summary?: string
  attachments: any[]
  remarks: string
  createTime: string
}

export interface TrainingRecord {
  id: number
  trainingId: number | null
  trainingCode: string
  trainingName: string
  trainee: string
  completionStatus: TrainingResult
  score: number | null
  trainingDate: string
  certificateNo: string
  remarks: string
  createTime: string
}

export interface TrainingMaterial {
  id: number
  name: string
  type: MaterialType
  size: string
  uploadTime: string
}

export interface TrainingFormState {
  name: string
  type: TrainingType | ''
  content: string
  startDate: string
  endDate: string
  durationHours: number
  method: TrainingMethod
  budget: number
  trainer: string
  location: string
  trainees: string[]
  attachments: any[]
  remarks: string
}

export interface RecordFormState {
  trainingId: number | null
  trainee: string
  completionStatus: TrainingResult
  score: number | null
  trainingDate: string
  certificateNo: string
  remarks: string
}

export interface CompleteFormState {
  trainingName: string
  actualEndDate: string
  summary: string
}

export interface StatisticsState {
  totalPlans: number
  completed: number
  inProgress: number
  pendingAssessment: number
}

export interface ModalState {
  visible: boolean
  isEdit?: boolean
  currentId?: number | null
  data?: any
  trainingId?: number | null
}

export interface SearchFilters {
  keyword?: string
  type?: TrainingType | ''
  status?: TrainingStatus | ''
  dateRange?: string[]
  result?: TrainingResult | ''
}

// 证书管理
export type CertificateStatus = 'VALID' | 'EXPIRED' | 'ABOUT_TO_EXPIRE'

export interface Certificate {
  id: number
  certNo: string
  trainee: string
  trainingName: string
  trainingCode: string
  issueDate: string
  expiryDate: string
  status: CertificateStatus
  issuer: string
  remarks: string
  createTime: string
}

export interface CertificateFormState {
  certNo: string
  trainee: string
  trainingName: string
  trainingCode: string
  issueDate: string
  expiryDate: string
  issuer: string
  remarks: string
}
