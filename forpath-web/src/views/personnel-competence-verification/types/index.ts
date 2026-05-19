// 人员能力验证 - 类型定义

export interface CompetenceItem {
  id: string
  name: string
  category: string
}

export interface Competence {
  score: number
  level: string
}

export interface Personnel {
  id: number
  name: string
  dept: string
  position: string
  competences: Record<string, Competence>
  overallScore: number
}

export interface VerificationRecord {
  id: number
  personnelId: number
  personnelName: string
  dept: string
  position: string
  item: string
  method: string
  standard: string
  result: string
  score: number
  conclusion: string
  date: string
  assessor: string
  remarks?: string
}

export interface FilterForm {
  dept: string
  method: string
  status: string
}

export interface Stats {
  total: number
  excellent: number
  good: number
  competent: number
  needsImprovement: number
  unassessed: number
}

export interface VerificationForm {
  id: number
  personnelId: number | null
  personnelName: string
  dept: string
  position: string
  item: string
  method: string
  standard: string
  result: string
  score: number
  conclusion: string
  date: string
  assessor: string
  remarks: string
}
