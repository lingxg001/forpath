import { EXPIRY_WARNING_DAYS } from './constants'

/**
 * 获取实体类型文本
 */
export const getEntityTypeText = (type?: string): string => {
  const typeMap: Record<string, string> = {
    'MEDICAL_INSTITUTION': '医疗机构',
    'THIRD_PARTY_LAB': '第三方实验室',
    'INDEPENDENT_LEGAL': '独立法人',
    'BRANCH': '分支机构'
  }
  return typeMap[type || ''] || type || '-'
}

/**
 * 获取实验室隶属关系文本
 */
export const getLabAffiliationText = (affiliation?: string): string => {
  const map: Record<string, string> = {
    'INDEPENDENT': '独立',
    'HOSPITAL_DEPARTMENT': '医院科室',
    'THIRD_PARTY': '第三方'
  }
  return map[affiliation || ''] || '-'
}

/**
 * 获取实验室独立性文本
 */
export const getLabIndependenceText = (independence?: string): string => {
  const map: Record<string, string> = {
    'FULLY_INDEPENDENT': '完全独立',
    'PARTIALLY_INDEPENDENT': '部分独立',
    'NON_INDEPENDENT': '非独立'
  }
  return map[independence || ''] || '-'
}

/**
 * 判断是否即将过期
 */
export const isExpiringSoon = (expiryDate?: string): boolean => {
  if (!expiryDate) return false
  const expiry = new Date(expiryDate)
  const warningDate = new Date()
  warningDate.setDate(warningDate.getDate() + EXPIRY_WARNING_DAYS)
  return expiry < warningDate
}

/**
 * 获取有效期样式类
 */
export const getExpiryClass = (expiryDate?: string): string => {
  if (!expiryDate) return ''
  const expiry = new Date(expiryDate)
  const now = new Date()
  const warningDate = new Date()
  warningDate.setDate(warningDate.getDate() + EXPIRY_WARNING_DAYS)

  if (expiry < now) return 'expiry-warning'
  if (expiry < warningDate) return 'expiry-soon'
  return 'expiry-ok'
}

/**
 * 格式化日期为 YYYY-MM-DD
 */
export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0]
}

/**
 * 创建默认实体对象
 */
export const createEmptyEntity = () => ({
  entityName: '',
  entityType: '',
  unifiedCode: '',
  legalRepresentative: '',
  registeredAddress: '',
  businessAddress: '',
  contactPhone: '',
  email: '',
  medicalSubjects: '',
  medicalLicenseNo: '',
  licenseExpiryDate: '',
  labAffiliation: '',
  labIndependence: '',
  remarks: ''
})
