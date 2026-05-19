/**
 * 样本处置管理 - 类型定义
 */

/** 处置记录 */
export interface DisposalRecord {
  id: number
  barcode: string
  sampleType: string
  storageLocation: string
  storagePosition: string
  expiryDate: string
  disposalMethod: string
  disposalDate: string
  operator: string
  reason: string
  status: string
  destroyMethod?: string
  supervisor?: string
  transferDestination?: string
  transferNo?: string
  remarks: string
  createTime: string
}

/** 即将到期样本 */
export interface AlertSample {
  id: number
  barcode: string
  expiryDate: string
  daysRemaining: number
}

/** 统计数据 */
export interface Statistics {
  pendingDisposal: number
  saved: number
  destroyed: number
  transferred: number
}

/** 搜索表单 */
export interface SearchForm {
  barcode: string
  sampleType: string
  disposalMethod: string
  storageLocation: string
  dateRange: string[]
}

/** 分页信息 */
export interface Pagination {
  current: number
  size: number
  total: number
  start: number
  end: number
}

/** 对话框状态 */
export interface DialogState {
  visible: boolean
  title: string
  isEdit: boolean
  editId: number | null
}

/** 详情对话框状态 */
export interface DetailDialogState {
  visible: boolean
  data: DisposalRecord | null
}

/** 处置表单 */
export interface DisposalForm {
  barcode: string
  sampleType: string
  storageLocation: string
  storagePosition: string
  expiryDate: string
  disposalMethod: string
  disposalDate: string
  operator: string
  reason: string
  destroyMethod: string
  supervisor: string
  transferDestination: string
  transferNo: string
  remarks: string
}
