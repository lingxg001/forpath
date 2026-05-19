import { TYPE_MAP, METHOD_MAP, TARGET_MAP, PRIORITY_MAP, STATUS_MAP } from './constants'

/**
 * 获取类型文本
 */
export const getTypeName = (type?: string): string => {
  return TYPE_MAP[type || '']?.name || type || '-'
}

/**
 * 获取类型样式类
 */
export const getTypeClass = (type?: string): string => {
  return TYPE_MAP[type || '']?.class || ''
}

/**
 * 获取方式文本
 */
export const getMethodName = (method?: string): string => {
  return METHOD_MAP[method || ''] || method || '-'
}

/**
 * 获取目标对象文本
 */
export const getTargetName = (target?: string): string => {
  return TARGET_MAP[target || ''] || target || '-'
}

/**
 * 获取优先级文本
 */
export const getPriorityName = (priority?: string): string => {
  return PRIORITY_MAP[priority || ''] || priority || '-'
}

/**
 * 获取状态文本
 */
export const getStatusName = (status?: string): string => {
  return STATUS_MAP[status || ''] || status || '-'
}

/**
 * 格式化日期
 */
export const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

/**
 * 创建默认表单
 */
export const createDefaultForm = () => ({
  communicationType: 'INTERNAL',
  priorityLevel: 'MEDIUM',
  subject: '',
  content: '',
  communicationMethod: 'MEETING',
  targetType: 'INTERNAL_STAFF',
  targetName: '',
  initiatorId: null as number | null,
  requiresReply: false,
  replyDeadline: '',
  communicationDate: new Date().toISOString().split('T')[0]
})
