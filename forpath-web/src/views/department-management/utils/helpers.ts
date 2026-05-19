import { DEPT_TYPE_TAG_MAP, DEPT_TYPE_TEXT_MAP } from './constants'
import type { DeptForm, PersonnelForm } from '../types/department'

/**
 * 获取科室类型标签样式
 */
export const getDeptTypeTag = (type?: string): string => {
  return DEPT_TYPE_TAG_MAP[type || ''] || ''
}

/**
 * 获取科室类型文本
 */
export const getDeptTypeText = (type?: string): string => {
  return DEPT_TYPE_TEXT_MAP[type || ''] || '-'
}

/**
 * 递归查找部门
 */
export const findDeptById = (departments: any[], id: string): any | null => {
  for (const dept of departments) {
    if (dept.id === id) return dept
    if (dept.children) {
      const found = findDeptById(dept.children, id)
      if (found) return found
    }
  }
  return null
}

/**
 * 创建默认部门表单
 */
export const createDefaultDeptForm = (): DeptForm => ({
  id: null,
  name: '',
  code: '',
  parentId: null,
  description: '',
  status: 'active',
  sortOrder: 0
})

/**
 * 创建默认人员表单
 */
export const createDefaultPersonnelForm = (): PersonnelForm => ({
  userId: null,
  position: '',
  isPrimary: true
})

/**
 * 格式化日期
 */
export const formatDate = (date?: string | Date): string => {
  if (!date) return '-'
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}
