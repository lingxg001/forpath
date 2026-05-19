import type { Statistics, Facility, MonitorRecord, OptionItem } from '../types'

// 默认统计数据
export const DEFAULT_STATISTICS: Statistics = {
  totalFacilities: 0,
  activeFacilities: 0,
  todayMonitors: 0,
  abnormalCount: 0
}

// 设施类型选项
export const FACILITY_TYPES: Record<string, string> = {
  LAB: '实验室',
  OFFICE: '办公室',
  WAREHOUSE: '仓库',
  CLEANROOM: '洁净区'
}

// 设施状态选项
export const FACILITY_STATUSES: Record<string, string> = {
  ACTIVE: '在用',
  MAINTENANCE: '维护中',
  INACTIVE: '停用'
}

// 生物安全等级选项
export const BIOSAFETY_LEVELS: OptionItem[] = [
  { label: 'BSL-1', value: 'BSL-1' },
  { label: 'BSL-2', value: 'BSL-2' },
  { label: 'BSL-3', value: 'BSL-3' }
]

// 默认部门列表
export const DEFAULT_DEPARTMENTS: OptionItem[] = [
  { label: '诊断科', value: 1 },
  { label: '技术组', value: 2 },
  { label: '细胞室', value: 3 }
]

// 默认负责人列表
export const DEFAULT_RESPONSIBLE_PERSONS: OptionItem[] = [
  { label: '张三', value: 1 },
  { label: '李四', value: 2 },
  { label: '王五', value: 3 }
]

// 统计卡片配置
export const STATISTICS_CONFIG = [
  { key: 'totalFacilities', label: '设施总数', cardClass: 'border-primary', iconClass: 'text-primary', icon: 'OfficeBuilding' },
  { key: 'activeFacilities', label: '在用设施', cardClass: 'border-success', iconClass: 'text-success', icon: 'Check' },
  { key: 'todayMonitors', label: '今日监测', cardClass: 'border-warning', iconClass: 'text-warning', icon: 'TrendCharts' },
  { key: 'abnormalCount', label: '异常记录', cardClass: 'border-danger', iconClass: 'text-danger', icon: 'Warning' }
]

// Mock 设施数据
export const MOCK_FACILITIES: Facility[] = [
  { id: 1, facilityCode: 'FAC001', name: 'PCR实验室', type: 'LAB', department: { name: '分子病理' }, location: '3楼A区', biosafetyLevel: 'BSL-2', status: 'ACTIVE', responsiblePerson: { name: '张主任' } },
  { id: 2, facilityCode: 'FAC002', name: '细胞培养室', type: 'CLEANROOM', department: { name: '细胞室' }, location: '3楼B区', biosafetyLevel: 'BSL-2', status: 'ACTIVE', responsiblePerson: { name: '李技师' } },
  { id: 3, facilityCode: 'FAC003', name: '试剂仓库', type: 'WAREHOUSE', department: { name: '技术组' }, location: '1楼C区', status: 'ACTIVE', responsiblePerson: { name: '王管理员' } }
]

// Mock 监测记录
export const MOCK_MONITOR_RECORDS: MonitorRecord[] = [
  { monitorTime: '2024-01-15 08:00', facilityName: 'PCR实验室', temperature: '22.5', humidity: '45', pressure: '15', status: 'NORMAL' },
  { monitorTime: '2024-01-15 12:00', facilityName: 'PCR实验室', temperature: '23.0', humidity: '46', pressure: '14', status: 'NORMAL' }
]
