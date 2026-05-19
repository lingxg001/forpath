// 试剂/耗材类型
export interface ReagentItem {
  id: number
  batch_number?: string
  type: string
  name: string
  code?: string
  cas_number?: string
  specification?: string
  manufacturer?: string
  expiry_date?: string
  stock_quantity: number
  unit: string
  min_stock?: number
  status?: string
}

// 统计
export interface Statistics {
  total: number
  valid: number
  expiring: number
  expired: number
}

// 记录
export interface RecordItem {
  id: number
  batch_number?: string
  name: string
  type: string
  quantity: number
  unit: string
  in_date?: string
  out_date?: string
  operator?: string
}

// 弹窗状态
export interface ModalState {
  visible: boolean
  isEdit: boolean
}

// 类型映射
export interface TypeMapItem {
  label: string
  type: 'primary' | 'success' | 'warning' | 'danger' | 'info'
}
