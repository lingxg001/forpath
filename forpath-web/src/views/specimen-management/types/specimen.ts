/**
 * 标本管理类型定义
 */

/** 标本类型 */
export type SpecimenType = 'BIOPSY' | 'RESECTION' | 'CYTOLOGY' | 'FROZEN' | 'BONE_MARROW' | 'FLUID'

/** 标本状态 */
export type SpecimenStatus = 'PENDING' | 'RECEIVED' | 'PROCESSING' | 'DIAGNOSING' | 'REPORTED' | 'REJECTED'

/** 标本数据接口 */
export interface Specimen {
  id: number
  barcode: string
  pathologyNo: string
  patientName: string
  patientId: string
  specimenType: SpecimenType
  specimenSite: string
  quantity: number
  status: SpecimenStatus
  department: string
  doctor: string
  collectionTime: string
  fixationTime: string
  receiveTime: string
  receiver: string
  clinicalDiagnosis: string
  clinicalHistory: string
  remarks: string
}

/** 统计信息接口 */
export interface Statistics {
  total: number
  pending: number
  processing: number
  diagnosing: number
  reported: number
  rejected: number
}

/** 搜索表单 */
export interface SearchForm {
  pathologyNo?: string
  patientName?: string
  specimenType?: SpecimenType | ''
  status?: SpecimenStatus | ''
  dateRange?: string[]
}

/** 分页信息 */
export interface Pagination {
  current: number
  size: number
  total: number
}
