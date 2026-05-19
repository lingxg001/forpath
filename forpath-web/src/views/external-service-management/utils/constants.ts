import type { StatCardConfig, ServiceType, CooperationStatus, QualificationType } from '../types'

// 服务类型选项
export const serviceTypes: Record<ServiceType, string> = {
  CALIBRATION: '设备校准',
  MAINTENANCE: '设备维修',
  REAGENT: '试剂供应',
  CONSUMABLE: '耗材供应',
  TESTING: '检测服务',
  LOGISTICS: '物流运输'
}

// 合作状态选项
export const cooperationStatuses: Record<CooperationStatus, string> = {
  ACTIVE: '合作中',
  PENDING: '待审核',
  ENDED: '已终止'
}

// 状态标签类型映射
export const statusTagType: Record<CooperationStatus, string> = {
  ACTIVE: 'success',
  PENDING: 'warning',
  ENDED: 'info'
}

// 资质认证选项
export const qualificationTypes: Record<QualificationType, string> = {
  ISO15189: 'ISO 15189',
  ISO17025: 'ISO 17025',
  CMA: 'CMA认证',
  CNAS: 'CNAS认证',
  OTHER: '其他认证'
}

// 统计数据配置
export const statisticsList: StatCardConfig[] = [
  { key: 'total', label: '服务商总数', cardClass: 'border-primary', iconClass: 'primary', icon: 'Van' },
  { key: 'cooperating', label: '合作中', cardClass: 'border-success', iconClass: 'success', icon: 'Check' },
  { key: 'avgRating', label: '平均评分', cardClass: 'border-warning', iconClass: 'warning', icon: 'Star' }
]

// 表格列配置
export const columns = [
  { prop: 'serviceCode', label: '服务商编号', minWidth: 120 },
  { prop: 'name', label: '服务商名称', minWidth: 150 },
  {
    prop: 'serviceType',
    label: '服务类型',
    minWidth: 100,
    formatter: (val: ServiceType) => serviceTypes[val] || val
  },
  { prop: 'contactPerson', label: '联系人', minWidth: 90, emptyText: '-' },
  { prop: 'contactPhone', label: '联系电话', minWidth: 120, emptyText: '-' },
  {
    prop: 'qualification',
    label: '资质认证',
    minWidth: 120,
    tag: {
      type: (val: QualificationType | null) => val ? 'success' : 'info',
      label: (val: QualificationType | null) => val ? qualificationTypes[val] : '无认证'
    }
  },
  {
    prop: 'cooperationStatus',
    label: '合作状态',
    minWidth: 90,
    tag: {
      type: (val: CooperationStatus) => statusTagType[val] || 'info',
      label: (val: CooperationStatus) => cooperationStatuses[val] || val
    }
  },
  { prop: 'createTime', label: '创建时间', minWidth: 150 }
]

// 搜索字段配置
export const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索服务商名称/编号', span: 8 },
  {
    type: 'select',
    prop: 'type',
    placeholder: '所有类型',
    span: 6,
    options: Object.entries(serviceTypes).map(([value, label]) => ({ label, value }))
  },
  {
    type: 'select',
    prop: 'status',
    placeholder: '所有合作状态',
    span: 6,
    options: Object.entries(cooperationStatuses).map(([value, label]) => ({ label, value }))
  }
]
