// 常量定义

// 职责类型映射
export const TYPE_TEXT_MAP: Record<string, string> = {
  MANAGEMENT: '管理职责',
  TECHNICAL: '技术职责',
  QUALITY: '质量职责',
  SAFETY: '安全职责',
  ADMIN: '行政职责'
}

// 职责类型标签样式
export const TYPE_TAG_MAP: Record<string, 'primary' | 'success' | 'info' | 'warning' | 'danger'> = {
  MANAGEMENT: 'primary',
  TECHNICAL: 'success',
  QUALITY: 'warning',
  SAFETY: 'danger',
  ADMIN: 'info'
}

// 状态映射
export const STATUS_TEXT_MAP: Record<string, string> = {
  ACTIVE: '生效中',
  INACTIVE: '已停用',
  PENDING: '待分配'
}

// 状态标签样式
export const STATUS_TAG_MAP: Record<string, 'primary' | 'success' | 'info' | 'warning' | 'danger'> = {
  ACTIVE: 'success',
  INACTIVE: 'info',
  PENDING: 'warning'
}

// 执行频率映射
export const FREQUENCY_TEXT_MAP: Record<string, string> = {
  DAILY: '每日',
  WEEKLY: '每周',
  MONTHLY: '每月',
  QUARTERLY: '每季度',
  ANNUALLY: '每年',
  CONTINUOUS: '持续',
  AS_NEEDED: '按需'
}

// 默认 RACI 矩阵数据
export const DEFAULT_MATRIX_DATA = [
  { responsibility: '质量方针制定', director: 'a', quality: 'r', technical: 'c', department: 'i', inspector: 'i' },
  { responsibility: '方法验证审批', director: 'c', quality: 'c', technical: 'a', department: 'i', inspector: 'r' },
  { responsibility: '内部审核', director: 'c', quality: 'a', technical: 'c', department: 'r', inspector: 'i' },
  { responsibility: '设备校准管理', director: 'i', quality: 'c', technical: 'a', department: 'r', inspector: 'i' },
  { responsibility: '不符合工作处理', director: 'c', quality: 'a', technical: 'c', department: 'r', inspector: 'c' },
  { responsibility: '投诉调查处理', director: 'c', quality: 'r', technical: 'c', department: 'i', inspector: 'i' }
]

// 模拟职责数据
export const MOCK_RESPONSIBILITIES = [
  {
    id: 1,
    responsibilityName: '质量负责人',
    responsibilityType: 'QUALITY',
    description: '负责实验室质量管理体系的建立、实施和持续改进',
    departmentId: 1,
    departmentName: '质量管理部',
    personnelId: 1,
    personnelName: '张三',
    basis: 'CNAS-CL02:2023 5.3',
    executionFrequency: 'CONTINUOUS',
    kpiList: ['体系运行有效性', '不符合项关闭率', '内审完成率'],
    relatedClauses: '5.3.1, 5.3.2',
    status: 'ACTIVE'
  },
  {
    id: 2,
    responsibilityName: '技术负责人',
    responsibilityType: 'TECHNICAL',
    description: '负责实验室技术工作的整体管理，确保技术能力满足要求',
    departmentId: 2,
    departmentName: '病理科',
    personnelId: 2,
    personnelName: '李四',
    basis: 'CNAS-CL02:2023 5.3',
    executionFrequency: 'CONTINUOUS',
    kpiList: ['方法验证完成率', '设备完好率', '技术人员培训率'],
    relatedClauses: '5.3.3',
    status: 'ACTIVE'
  },
  {
    id: 3,
    responsibilityName: '安全管理员',
    responsibilityType: 'SAFETY',
    description: '负责实验室安全管理和生物安全监督',
    departmentId: 3,
    departmentName: '实验室',
    executionFrequency: 'DAILY',
    kpiList: ['安全事故零发生', '安全培训覆盖率'],
    status: 'PENDING'
  },
  {
    id: 4,
    responsibilityName: '设备管理员',
    responsibilityType: 'MANAGEMENT',
    description: '负责设备台账管理和校准计划执行',
    departmentId: 2,
    departmentName: '病理科',
    personnelId: 3,
    personnelName: '王五',
    executionFrequency: 'MONTHLY',
    kpiList: ['设备校准及时率', '设备完好率'],
    status: 'ACTIVE'
  }
]

// 模拟部门数据
export const MOCK_DEPARTMENTS = [
  { id: 1, name: '质量管理部' },
  { id: 2, name: '病理科' },
  { id: 3, name: '实验室' },
  { id: 4, name: '行政部' }
]

// 模拟人员数据
export const MOCK_PERSONNEL = [
  { id: 1, name: '张三' },
  { id: 2, name: '李四' },
  { id: 3, name: '王五' },
  { id: 4, name: '赵六' }
]
