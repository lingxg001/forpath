// 系统类型
export type SystemType = 'LIS' | 'PACS' | 'HIS' | 'EMR' | 'OTHER'

// 系统状态
export type SystemStatus = 'RUNNING' | 'MAINTENANCE' | 'UPGRADE' | 'STOPPED'

// 系统信息项
export interface SystemItem {
  id?: number
  systemCode: string
  name: string
  systemType?: string
  type?: string
  systemStatus?: string
  status?: string
  version: string
  vendor: string
  goLiveDate: string
  responsiblePersonId?: number | null
  responsiblePersonName?: string
  nextValidationDate: string
  validationCycle?: number
  serverLocation?: string
  databaseType?: string
  description?: string
  validationRequirements?: string
  remarks?: string
}

// 人员选项
export interface PersonnelItem {
  id: number
  name: string
}

// 统计数据
export interface Statistics {
  total: number
  running: number
  expiringSoon: number
}

// 筛选表单
export interface FilterForm {
  keyword: string
  type: string
  status: string
}

// 类型映射项
export interface TypeMapItem {
  label: string
  value: string
}
