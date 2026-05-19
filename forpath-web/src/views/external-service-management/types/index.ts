// 服务类型
export type ServiceType = 'CALIBRATION' | 'MAINTENANCE' | 'REAGENT' | 'CONSUMABLE' | 'TESTING' | 'LOGISTICS'

// 合作状态
export type CooperationStatus = 'ACTIVE' | 'PENDING' | 'ENDED'

// 资质认证类型
export type QualificationType = 'ISO15189' | 'ISO17025' | 'CMA' | 'CNAS' | 'OTHER'

// 外部服务商
export interface ExternalService {
  id: number
  serviceCode: string
  name: string
  serviceType: ServiceType
  cooperationStatus: CooperationStatus
  contactPerson: string
  contactPhone: string
  qualification: QualificationType | null
  createTime: string
}

// 统计数据
export interface Statistics {
  total: number
  cooperating: number
  avgRating: number
}

// 分页信息
export interface Pagination {
  page: number
  size: number
  total: number
}

// 服务商表单
export interface ServiceForm {
  id: number | null
  serviceCode: string
  name: string
  serviceType: string
  cooperationStatus: string
  contactPerson: string
  contactPhone: string
}

// 搜索表单
export interface SearchForm {
  keyword?: string
  type?: string
  status?: string
}

// 统计卡片配置
export interface StatCardConfig {
  key: keyof Statistics
  label: string
  cardClass: string
  iconClass: string
  icon: string
}
