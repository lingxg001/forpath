/**
 * 标本管理常量
 */
import type { SpecimenType, SpecimenStatus } from '../types/specimen'

/** 标本类型选项 */
export const SPECIMEN_TYPE_OPTIONS = [
  { value: 'BIOPSY', label: '活检' },
  { value: 'RESECTION', label: '切除' },
  { value: 'CYTOLOGY', label: '细胞学' },
  { value: 'FROZEN', label: '冰冻' },
  { value: 'BONE_MARROW', label: '骨髓' },
  { value: 'FLUID', label: '体液' }
]

/** 标本类型标签映射 */
export const SPECIMEN_TYPE_LABELS: Record<SpecimenType, string> = {
  BIOPSY: '活检',
  RESECTION: '切除',
  CYTOLOGY: '细胞学',
  FROZEN: '冰冻',
  BONE_MARROW: '骨髓',
  FLUID: '体液'
}

/** 标本状态选项 */
export const SPECIMEN_STATUS_OPTIONS = [
  { value: 'PENDING', label: '待接收' },
  { value: 'RECEIVED', label: '已接收' },
  { value: 'PROCESSING', label: '处理中' },
  { value: 'DIAGNOSING', label: '诊断中' },
  { value: 'REPORTED', label: '已报告' },
  { value: 'REJECTED', label: '已拒收' }
]

/** 状态标签映射 */
export const STATUS_LABELS: Record<SpecimenStatus, string> = {
  PENDING: '待接收',
  RECEIVED: '已接收',
  PROCESSING: '处理中',
  DIAGNOSING: '诊断中',
  REPORTED: '已报告',
  REJECTED: '已拒收'
}

/** 状态样式类名映射 */
export const STATUS_CLASS_MAP: Record<SpecimenStatus, string> = {
  PENDING: 'pending',
  RECEIVED: 'received',
  PROCESSING: 'processing',
  DIAGNOSING: 'diagnosing',
  REPORTED: 'reported',
  REJECTED: 'rejected'
}

/** 科室选项 */
export const DEPARTMENT_OPTIONS = [
  { value: '消化内科', label: '消化内科' },
  { value: '胸外科', label: '胸外科' },
  { value: '妇科', label: '妇科' },
  { value: '普外科', label: '普外科' },
  { value: '呼吸内科', label: '呼吸内科' },
  { value: '血液科', label: '血液科' },
  { value: '泌尿外科', label: '泌尿外科' },
  { value: '骨科', label: '骨科' },
  { value: '神经内科', label: '神经内科' },
  { value: '心内科', label: '心内科' }
]
