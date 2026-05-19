import { TEST_METHOD_OPTIONS, VISION_TYPE_OPTIONS } from './constants'

// 获取检查方式文本
export const getTestMethodText = (method?: string): string =>
  TEST_METHOD_OPTIONS.find(item => item.value === method)?.label || '-'

// 获取色觉类型文本
export const getVisionTypeText = (type?: string): string =>
  VISION_TYPE_OPTIONS.find(item => item.value === type)?.label || '-'

// 获取色觉类型样式类
export const getVisionTypeClass = (type?: string): string =>
  type === 'NORMAL' ? 'text-success' : 'text-danger'

// 获取状态类型
export const getStatusType = (expiryDate?: string): string => {
  if (!expiryDate) return 'info'
  return new Date(expiryDate) > new Date() ? 'success' : 'danger'
}

// 获取状态文本
export const getStatusText = (expiryDate?: string): string => {
  if (!expiryDate) return '-'
  return new Date(expiryDate) > new Date() ? '有效' : '已过期'
}

// 计算剩余天数
export const getDaysUntil = (dateStr?: string): number => {
  if (!dateStr) return 0
  const target = new Date(dateStr).getTime()
  const now = Date.now()
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24))
}
