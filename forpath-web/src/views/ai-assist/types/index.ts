// 报告类型
export type ReportType = 'iqc' | 'eqa' | 'critical' | 'comprehensive'

// 报告表单
export interface ReportForm {
  type: ReportType
  dateRange: Date[]
}

// 建议类型
export type SuggestionType = 'warning' | 'success' | 'info'

// 建议项
export interface Suggestion {
  type: SuggestionType
  title: string
  description: string
}

// 异常统计
export interface AnomalyStats {
  monthAnomaly: number
  pending: number
  resolved: number
  accuracy: string
}
