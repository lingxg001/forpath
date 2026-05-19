import { TYPE_TEXT_MAP, TYPE_TAG_MAP, STATUS_TEXT_MAP, STATUS_TAG_MAP, FREQUENCY_TEXT_MAP } from './constants'

/**
 * 获取职责类型文本
 */
export const getTypeText = (type?: string): string => {
  return TYPE_TEXT_MAP[type || ''] || type || '-'
}

/**
 * 获取职责类型标签样式
 */
export const getTypeTagType = (type?: string): any => {
  return TYPE_TAG_MAP[type || ''] || ''
}

/**
 * 获取状态文本
 */
export const getStatusText = (status?: string): string => {
  return STATUS_TEXT_MAP[status || ''] || status || '-'
}

/**
 * 获取状态标签样式
 */
export const getStatusType = (status?: string): any => {
  return STATUS_TAG_MAP[status || ''] || ''
}

/**
 * 获取执行频率文本
 */
export const getFrequencyText = (freq?: string): string => {
  return FREQUENCY_TEXT_MAP[freq || ''] || freq || '-'
}

/**
 * 创建默认表单数据
 */
export const createDefaultForm = () => ({
  responsibilityName: '',
  responsibilityType: 'MANAGEMENT',
  description: '',
  departmentId: undefined as number | undefined,
  personnelId: undefined as number | undefined,
  basis: '',
  executionFrequency: 'CONTINUOUS',
  kpiList: [] as string[],
  relatedClauses: ''
})
