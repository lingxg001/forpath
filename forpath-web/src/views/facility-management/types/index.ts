// 设施
export interface Facility {
  id: number
  facilityCode: string
  name: string
  type: string
  department?: { id?: number; name?: string }
  location?: string
  biosafetyLevel?: string
  status: string
  responsiblePerson?: { id?: number; name?: string }
  description?: string
}

// 统计数据
export interface Statistics {
  totalFacilities: number
  activeFacilities: number
  todayMonitors: number
  abnormalCount: number
}

// 搜索表单
export interface SearchForm {
  keyword: string
  type: string
  status: string
  departmentId: number | null
}

// 设施表单
export interface FacilityForm {
  id: number | null
  facilityCode: string
  name: string
  type: string
  departmentId: number | null
  location: string
  biosafetyLevel: string
  status: string
  responsiblePersonId: number | null
  description: string
}

// 监测记录
export interface MonitorRecord {
  monitorTime: string
  facilityName: string
  temperature: string
  humidity: string
  pressure: string
  status: string
}

// 选项
export interface OptionItem {
  label: string
  value: string | number
}
