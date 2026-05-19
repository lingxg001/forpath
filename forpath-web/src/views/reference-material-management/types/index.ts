// 参考物质类型
export type MaterialType = 'STANDARD' | 'QC' | 'CALIBRATION' | 'REFERENCE'

// 参考物质状态
export type MaterialStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRING_SOON' | 'EXPIRED'

// 参考物质接口
export interface ReferenceMaterial {
  id?: number
  code: string
  name: string
  type: MaterialType | string
  supplier?: string
  batchNumber?: string
  specification?: string
  testItems: string
  assignedValue: string
  uncertainty: string
  expiryDate: string
  status: MaterialStatus | string
  storageLocation?: string
  traceabilityCertNo?: string
  traceabilityInfo?: string
  remarks?: string
}

// 搜索表单
export interface SearchForm {
  keyword: string
  type: string
  status: string
}

// 统计配置项
export interface StatConfig {
  key: string
  label: string
  icon: string
  cardClass: string
  iconClass: string
}

// 类型映射项
export interface TypeMapItem {
  text: string
  tagType: string
}

// 状态映射项
export interface StatusMapItem {
  text: string
  tagType: string
}
