import { AUTHORITY_MAP } from './constants'

/**
 * 获取权限文本
 */
export const getAuthorityText = (authority?: string): string => {
  return AUTHORITY_MAP[authority || ''] || authority || '-'
}

/**
 * 计算任期时长
 */
export const calculateTerm = (appointmentDate?: string): string => {
  if (!appointmentDate) return '-'
  const days = Math.floor((Date.now() - new Date(appointmentDate).getTime()) / 86400000)
  return days > 365 ? `${Math.floor(days / 365)}年${days % 365}天` : `${days}天`
}

/**
 * 格式化日期为 YYYY-MM-DD
 */
export const formatDate = (date: Date = new Date()): string => {
  return date.toISOString().split('T')[0]
}

/**
 * 读取文件为 DataURL
 */
export const readFileAsDataURL = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target?.result as string)
    reader.readAsDataURL(file)
  })
}

/**
 * 创建默认主任表单
 */
export const createDefaultDirectorForm = () => ({
  personnelId: undefined as number | undefined,
  appointmentDate: formatDate(),
  authorities: [] as string[],
  professionalBackground: '',
  managementScope: '',
  responsibilities: '',
  isCurrent: 1,
  title: '实验室主任'
})
