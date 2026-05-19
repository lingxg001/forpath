// 管理评审常量定义
import type { Review, ActionItem, ReviewInputItem, OutputStatItem, OutputStats } from '../types'

// 评审输入项
export const reviewInputItems: ReviewInputItem[] = [
  {
    title: '政策和目标适宜性',
    icon: 'Flag',
    description: '质量方针和目标的适宜性、充分性和有效性评估',
    items: ['方针执行', '目标达成', '资源配置']
  },
  {
    title: '监督结果',
    icon: 'View',
    description: '日常监督活动的结果分析',
    items: ['质控数据', '能力验证', '监督记录']
  },
  {
    title: '审核结果',
    icon: 'Search',
    description: '内部审核和外部审核的结果',
    items: ['内审发现', '外审发现', '整改情况']
  },
  {
    title: '纠正措施',
    icon: 'CircleCheck',
    description: '纠正措施的实施情况和有效性',
    items: ['措施实施', '效果验证', '趋势分析']
  },
  {
    title: '外部评审',
    icon: 'DocumentChecked',
    description: '来自外部的评审和认可结果',
    items: ['CNAS评审', '室间质评', '客户审核']
  },
  {
    title: '工作量和变化',
    icon: 'TrendCharts',
    description: '工作量变化和工作类型的变动',
    items: ['样本量变化', '新项目开展', '人员变动']
  }
]

// 输出统计
export const outputStats: OutputStats = {
  improvements: 12,
  resources: 5,
  changes: 3
}

// 最近改进措施
export const recentImprovements: OutputStatItem[] = [
  { title: '完善室内质控流程', reviewCode: 'MR-2024-003', deadline: '2024-11-30', status: '进行中' },
  { title: '更新设备维护计划', reviewCode: 'MR-2024-003', deadline: '2024-10-15', status: '已完成' },
  { title: '加强人员培训考核', reviewCode: 'MR-2024-002', deadline: '2024-09-30', status: '已完成' }
]

// 最近资源需求
export const recentResources: OutputStatItem[] = [
  { title: '采购新的显微镜设备', reviewCode: 'MR-2024-003', amount: '¥150,000', status: '已批准' },
  { title: '增加质控品储备', reviewCode: 'MR-2024-002', amount: '¥30,000', status: '已批准' },
  { title: '信息系统升级', reviewCode: 'MR-2024-001', amount: '¥80,000', status: '已批准' }
]

// 最近体系变更
export const recentChanges: OutputStatItem[] = [
  { title: '修订样品管理程序', reviewCode: 'MR-2024-003', type: '程序文件', status: '已实施' },
  { title: '调整组织架构', reviewCode: 'MR-2024-002', type: '组织结构', status: '已实施' },
  { title: '更新质量目标', reviewCode: 'MR-2024-002', type: '质量目标', status: '已实施' }
]

// 评审列表 Mock 数据
export const mockReviews: Review[] = [
  {
    id: 1,
    code: 'MR-2024-001',
    date: '2024-03-31',
    host: '总经理',
    participants: '各部门经理、质量负责人、技术负责人',
    content: '2024年第一季度体系运行总体评价，包括质量目标达成情况、内部审核结果、纠正措施完成情况等',
    conclusion: '体系运行良好，需改进室内质控流程',
    inputs: ['监督结果', '审核结果', '纠正措施', '客户反馈'],
    status: '已完成',
    actionCount: 3,
    remarks: '',
    createTime: '2024-03-01 09:00:00',
    updateTime: '2024-04-05 16:30:00'
  },
  {
    id: 2,
    code: 'MR-2024-002',
    date: '2024-06-30',
    host: '质量负责人',
    participants: '技术负责人、质量主管、各组组长',
    content: '上半年质量目标达成情况评审，重点分析室间质评结果和人员能力评估',
    conclusion: '资源配置需要优化，建议增加培训投入',
    inputs: ['政策和目标适宜性', '监督结果', '外部评审', '工作量变化'],
    status: '已完成',
    actionCount: 5,
    remarks: '',
    createTime: '2024-06-01 10:00:00',
    updateTime: '2024-07-10 14:20:00'
  },
  {
    id: 3,
    code: 'MR-2024-003',
    date: '2024-09-30',
    host: '总经理',
    participants: '全体管理层、部门负责人',
    content: '为迎接外审进行的管理评审，评审体系文件的适宜性和资源配置的充分性',
    conclusion: '体系基本符合要求，需完善设备管理程序',
    inputs: ['监督结果', '审核结果', '外部评审', '纠正措施', '投诉处理'],
    status: '已完成',
    actionCount: 4,
    remarks: '外审前准备评审',
    createTime: '2024-09-15 09:00:00',
    updateTime: '2024-10-08 11:00:00'
  },
  {
    id: 4,
    code: 'MR-2024-004',
    date: '2024-12-31',
    host: '总经理',
    participants: '各部门经理、质量负责人、技术负责人',
    content: '年度管理评审，全面评价质量管理体系的适宜性、充分性和有效性',
    conclusion: '',
    inputs: ['政策和目标适宜性', '监督结果', '审核结果', '外部评审'],
    status: '待召开',
    actionCount: 0,
    remarks: '预计12月下旬召开',
    createTime: '2024-11-01 08:00:00',
    updateTime: '2024-11-01 08:00:00'
  },
  {
    id: 5,
    code: 'MR-2023-004',
    date: '2023-12-28',
    host: '总经理',
    participants: '各部门经理',
    content: '2023年度管理评审',
    conclusion: '体系持续有效，提出4项改进措施',
    inputs: ['监督结果', '审核结果', '纠正措施'],
    status: '已完成',
    actionCount: 4,
    remarks: '',
    createTime: '2023-12-01 09:00:00',
    updateTime: '2024-01-15 10:00:00'
  }
]

// 措施跟踪 Mock 数据
export const mockActions: ActionItem[] = [
  {
    id: 1,
    code: 'AC-2024-001',
    content: '完善室内质控流程，增加质控频次',
    sourceReview: 'MR-2024-003',
    responsible: '质量主管',
    deadline: '2024-11-30',
    priority: '高',
    progress: 75,
    status: '进行中'
  },
  {
    id: 2,
    code: 'AC-2024-002',
    content: '更新设备维护计划，增加预防性维护项目',
    sourceReview: 'MR-2024-003',
    responsible: '设备管理员',
    deadline: '2024-10-15',
    priority: '中',
    progress: 100,
    status: '已完成'
  },
  {
    id: 3,
    code: 'AC-2024-003',
    content: '加强人员培训考核，提高操作规范性',
    sourceReview: 'MR-2024-002',
    responsible: '培训专员',
    deadline: '2024-09-30',
    priority: '中',
    progress: 100,
    status: '已完成'
  },
  {
    id: 4,
    code: 'AC-2024-004',
    content: '建立供应商评价机制，优化采购流程',
    sourceReview: 'MR-2024-002',
    responsible: '采购主管',
    deadline: '2024-11-15',
    priority: '低',
    progress: 30,
    status: '进行中'
  },
  {
    id: 5,
    code: 'AC-2024-005',
    content: '改进样品接收流程，减少标识错误',
    sourceReview: 'MR-2024-001',
    responsible: '前台组长',
    deadline: '2024-08-31',
    priority: '高',
    progress: 100,
    status: '已完成'
  },
  {
    id: 6,
    code: 'AC-2024-006',
    content: '完善生物安全应急预案',
    sourceReview: 'MR-2024-001',
    responsible: '安全员',
    deadline: '2024-12-31',
    priority: '中',
    progress: 0,
    status: '待处理'
  }
]

// 表单校验规则
export const reviewRules = {
  code: [{ required: true, message: '请输入评审编号', trigger: 'blur' }],
  date: [{ required: true, message: '请选择评审日期', trigger: 'change' }],
  host: [{ required: true, message: '请输入主持人', trigger: 'blur' }],
  participants: [{ required: true, message: '请输入参与人员', trigger: 'blur' }]
}

// 状态标签类型映射
export const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    '已完成': 'success',
    '待召开': 'warning',
    '进行中': 'primary'
  }
  return types[status] || 'info'
}

// 优先级标签类型映射
export const getPriorityType = (priority: string) => {
  const types: Record<string, string> = {
    '高': 'danger',
    '中': 'warning',
    '低': 'info'
  }
  return types[priority] || 'info'
}

// 措施状态标签类型映射
export const getActionStatusType = (status: string) => {
  const types: Record<string, string> = {
    '已完成': 'success',
    '进行中': 'primary',
    '待处理': 'warning',
    '已延期': 'danger'
  }
  return types[status] || 'info'
}
