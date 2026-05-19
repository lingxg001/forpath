/**
 * 危急值管理类型定义
 */

/** 危急值报告 */
export interface CriticalValue {
  id?: number
  pathologyNo: string
  patientName: string
  cvType: string
  discoveryTime: string
  reportTime?: string
  recipientName?: string
  status: 'PENDING' | 'REPORTED' | 'CONFIRMED'
  cvDescription: string
  reportMethod?: string
  remarks?: string
}

/** 统计信息 */
export interface Statistics {
  totalCV: number
  pendingReport: number
  reportedCount: number
  confirmedCount: number
}

/** 危急值类型选项 */
export interface CVTypeOption {
  label: string
  value: string
  shortLabel: string
}

/** 统计卡片配置 */
export interface StatCardConfig {
  key: keyof Statistics
  label: string
  class: string
  icon: string
}

/** 报告表单 */
export interface ReportForm {
  pathologyNo: string
  patientName: string
  cvType: string
  discoveryTime: string
  cvDescription: string
  reportMethod: string
  recipientName: string
  remarks: string
}

/** 报告确认表单 */
export interface ReportConfirmForm {
  recipientName: string
}
