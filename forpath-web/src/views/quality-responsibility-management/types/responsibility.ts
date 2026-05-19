// 质量职责类型定义

export interface Responsibility {
  id?: number
  responsibilityName: string
  responsibilityType: string
  description?: string
  departmentId?: number
  departmentName?: string
  personnelId?: number
  personnelName?: string
  basis?: string
  executionFrequency?: string
  kpiList?: string[]
  relatedClauses?: string
  status?: string
  createTime?: string
}

export interface MatrixRow {
  responsibility: string
  director: string
  quality: string
  technical: string
  department: string
  inspector: string
}

export interface Department {
  id: number
  name: string
}

export interface Personnel {
  id: number
  name: string
}

export type ResponsibilityType = 'MANAGEMENT' | 'TECHNICAL' | 'QUALITY' | 'SAFETY' | 'ADMIN'
export type ResponsibilityStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING'
export type ExecutionFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUALLY' | 'CONTINUOUS' | 'AS_NEEDED'
