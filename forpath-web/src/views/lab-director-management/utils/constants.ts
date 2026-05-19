// 常量定义
export const USE_MOCK = false

// 权限映射
export const AUTHORITY_MAP: Record<string, string> = {
  'FULL_MANAGEMENT': '全面管理权',
  'QUALITY_DECISION': '质量决策权',
  'RESOURCE_ALLOCATION': '资源配置权',
  'PERSONNEL_APPOINTMENT': '人员任免权',
  'EXTERNAL_COMMUNICATION': '对外沟通权'
}

// 权限选项
export const AUTHORITY_OPTIONS = Object.entries(AUTHORITY_MAP).map(([value, label]) => ({ label, value }))

// CNAS 要求列表
export const CNAS_REQUIREMENTS = [
  '负责实验室整体管理',
  '确保质量方针实施',
  '资源配置决策权',
  '与利益相关方沟通'
]

// 职责列表
export const DUTIES = [
  '制定质量方针和目标',
  '组织管理体系评审',
  '确保资源合理配置',
  '维护客户利益关系'
]

// 表格列定义
export const TABLE_COLUMNS = [
  { prop: 'appointmentDate', label: '任命日期', minWidth: 180, slot: 'appointmentDate' },
  { prop: 'personnelName', label: '主任姓名', minWidth: 140, slot: 'personnelName' },
  { prop: 'title', label: '职称', minWidth: 120 },
  { prop: 'authorities', label: '管理权限', minWidth: 180, slot: 'authorities' },
  { prop: 'status', label: '状态', width: 100, align: 'center' as const, slot: 'status' }
]

// 搜索字段定义
export const SEARCH_FIELDS = [
  { type: 'input' as const, prop: 'keyword', placeholder: '搜索主任姓名/职称...', span: 8 },
  { type: 'select' as const, prop: 'status', placeholder: '状态筛选', span: 6, options: [
    { label: '全部', value: '' },
    { label: '现任', value: 'current' },
    { label: '历史', value: 'history' }
  ]}
]

// localStorage keys
export const STORAGE_KEYS = {
  currentDirector: 'mockCurrentDirector',
  directorHistory: 'mockDirectorHistory'
}
