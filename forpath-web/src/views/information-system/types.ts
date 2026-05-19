// 信息系统类型定义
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
