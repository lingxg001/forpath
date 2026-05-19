import type { Agreement } from '../types'
import { AGREEMENT_TYPE_OPTIONS, VALIDITY_TYPE_OPTIONS } from './constants'

// 获取协议类型样式类
export const getAgreementTypeClass = (type: string): string => {
  const classMap: Record<string, string> = {
    'COMPREHENSIVE': 'agreement-type-comprehensive',
    'PATIENT_PRIVACY': 'agreement-type-patient',
    'DATA_SECURITY': 'agreement-type-data',
    'IP_PROTECTION': 'agreement-type-ip',
    'EMPLOYEE_CONFIDENTIALITY': 'agreement-type-employee'
  }
  return classMap[type] || ''
}

// 获取协议类型标签
export const getAgreementTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    'COMPREHENSIVE': '综合保密协议',
    'PATIENT_PRIVACY': '患者隐私保密协议',
    'DATA_SECURITY': '数据安全保密协议',
    'IP_PROTECTION': '知识产权保护协议',
    'EMPLOYEE_CONFIDENTIALITY': '员工保密协议'
  }
  return typeMap[type] || type
}

// 获取有效期类型标签
export const getValidityTypeLabel = (type: string): string => {
  const typeMap: Record<string, string> = {
    'EMPLOYMENT_PERIOD': '聘用期内有效',
    'FIXED_TERM': '固定期限',
    'PERMANENT': '永久有效'
  }
  return typeMap[type] || type
}

// 计算剩余天数
export const getDaysUntil = (expiryDate?: string): number => {
  if (!expiryDate) return Infinity
  const expiry = new Date(expiryDate)
  const now = new Date()
  return (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
}

// 获取状态类型（用于标签颜色）
export const getStatusType = (row: Agreement): string => {
  if (!row.expiryDate) return 'success'
  const days = getDaysUntil(row.expiryDate)

  if (days < 0) return 'danger'
  if (days <= 30) return 'warning'
  return 'success'
}

// 获取状态标签
export const getStatusLabel = (row: Agreement): string => {
  if (!row.expiryDate) return '有效'
  const days = getDaysUntil(row.expiryDate)

  if (days < 0) return '已过期'
  if (days <= 30) return '即将到期'
  return '有效'
}
