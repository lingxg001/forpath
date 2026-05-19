// 不符合项管理常量定义
import type { Nonconformity, NCForm, ProcessForm, ProcessStep, NCSeverity, NCStatus } from '../types'

// 处理流程步骤
export const processSteps: ProcessStep[] = [
  { label: '识别', value: '待处理' },
  { label: '评估', value: '待处理' },
  { label: '处置', value: '整改中' },
  { label: '验证', value: '整改中' },
  { label: '关闭', value: '已关闭' }
]

// 来源选项
export const sourceOptions = [
  { label: '内部审核', value: '内部审核' },
  { label: '客户投诉', value: '客户投诉' },
  { label: '管理评审', value: '管理评审' },
  { label: '日常监督', value: '日常监督' },
  { label: '内部检查', value: '内部检查' },
  { label: '外部评审', value: '外部评审' }
]

// 类型选项
export const typeOptions = [
  { label: '体系运行', value: '体系运行' },
  { label: '检测过程', value: '检测过程' },
  { label: '设备管理', value: '设备管理' },
  { label: '人员能力', value: '人员能力' }
]

// 部门选项
export const departmentOptions = [
  { label: '技术部', value: '技术部' },
  { label: '检测部', value: '检测部' },
  { label: '质量部', value: '质量部' },
  { label: '管理部', value: '管理部' },
  { label: '行政部', value: '行政部' }
]

// 严重程度选项
export const severityOptions = [
  { label: '严重', value: '严重' },
  { label: '一般', value: '一般' }
]

// 状态选项
export const statusOptions = [
  { label: '待处理', value: '待处理' },
  { label: '整改中', value: '整改中' },
  { label: '已关闭', value: '已关闭' }
]

// 验证结果选项
export const verificationOptions = [
  { label: '有效', value: '有效' },
  { label: '部分有效', value: '部分有效' },
  { label: '无效', value: '无效' }
]

// 表单校验规则
export const ncRules = {
  code: [{ required: true, message: '请输入NC编号', trigger: 'blur' }],
  discoveryDate: [{ required: true, message: '请选择发现日期', trigger: 'change' }],
  source: [{ required: true, message: '请选择来源', trigger: 'change' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  department: [{ required: true, message: '请选择责任部门', trigger: 'change' }],
  description: [{ required: true, message: '请输入不符合描述', trigger: 'blur' }],
  severity: [{ required: true, message: '请选择严重程度', trigger: 'change' }]
}

// 默认 NC 表单
export const defaultNCForm: NCForm = {
  code: '',
  discoveryDate: '',
  source: '',
  type: '',
  department: '',
  description: '',
  severity: '一般',
  deadline: '',
  status: '待处理',
  correctiveAction: '',
  remarks: ''
}

// 默认处理表单
export const defaultProcessForm: ProcessForm = {
  investigator: '',
  investigateDate: '',
  impactAssessment: '',
  rootCause: '',
  correctiveAction: '',
  responsiblePerson: '',
  completionDate: '',
  verificationResult: '',
  nextStatus: ''
}

// Mock 数据
export const mockNonconformities: Nonconformity[] = [
  {
    id: 1,
    code: 'NC-2024-001',
    discoveryDate: '2024-03-15',
    source: '内部审核',
    type: '设备管理',
    department: '技术部',
    description: '设备校准过期，未按时进行年度校准，影响检测准确性',
    severity: '一般',
    deadline: '2024-03-30',
    status: '整改中',
    correctiveAction: '已联系计量院安排校准，预计下周完成',
    investigator: '张质量',
    investigateDate: '2024-03-16',
    impactAssessment: '可能影响过去3个月的检测数据准确性',
    rootCause: '校准计划管理不完善，未设置提前预警'
  },
  {
    id: 2,
    code: 'NC-2024-002',
    discoveryDate: '2024-03-20',
    source: '客户投诉',
    type: '检测过程',
    department: '检测部',
    description: '报告数据与原始记录不一致，存在计算错误',
    severity: '严重',
    deadline: '2024-03-27',
    status: '待处理'
  },
  {
    id: 3,
    code: 'NC-2024-003',
    discoveryDate: '2024-02-10',
    source: '管理评审',
    type: '人员能力',
    department: '质量部',
    description: '培训记录缺失，新员工上岗培训文档不完整',
    severity: '一般',
    deadline: '2024-02-28',
    status: '已关闭',
    correctiveAction: '已补齐所有培训记录，建立培训档案管理系统',
    investigator: '李主任',
    investigateDate: '2024-02-12',
    impactAssessment: '无直接影响，但存在合规风险',
    rootCause: '培训记录管理流程不清晰',
    verificationResult: '有效',
    closeDate: '2024-02-25'
  },
  {
    id: 4,
    code: 'NC-2024-004',
    discoveryDate: '2024-03-22',
    source: '日常监督',
    type: '体系运行',
    department: '管理部',
    description: '文件控制程序执行不到位，现场发现过期作业指导书',
    severity: '一般',
    deadline: '2024-04-05',
    status: '整改中',
    correctiveAction: '全面清理现场文件，更新文件分发回收记录',
    investigator: '王审核',
    investigateDate: '2024-03-23',
    impactAssessment: '可能导致操作人员使用错误方法',
    rootCause: '文件变更后回收不及时'
  },
  {
    id: 5,
    code: 'NC-2024-005',
    discoveryDate: '2024-03-25',
    source: '外部评审',
    type: '检测过程',
    department: '检测部',
    description: '室内质控失控未按程序处理，未记录失控原因及纠正措施',
    severity: '严重',
    deadline: '2024-04-01',
    status: '待处理'
  },
  {
    id: 6,
    code: 'NC-2024-006',
    discoveryDate: '2024-03-18',
    source: '内部检查',
    type: '设备管理',
    department: '技术部',
    description: '温湿度监控系统报警记录未及时查看和处理',
    severity: '一般',
    deadline: '2024-04-02',
    status: '整改中',
    correctiveAction: '建立报警响应制度，指定专人负责',
    investigator: '赵工程师',
    investigateDate: '2024-03-19'
  },
  {
    id: 7,
    code: 'NC-2024-007',
    discoveryDate: '2024-03-10',
    source: '内部审核',
    type: '人员能力',
    department: '行政部',
    description: '关键岗位人员未按要求参加年度能力验证',
    severity: '一般',
    deadline: '2024-03-31',
    status: '已关闭',
    correctiveAction: '补报名当年能力验证计划，完善人员能力监控表',
    investigator: '陈质量',
    investigateDate: '2024-03-12',
    verificationResult: '有效',
    closeDate: '2024-03-28'
  },
  {
    id: 8,
    code: 'NC-2024-008',
    discoveryDate: '2024-03-28',
    source: '客户投诉',
    type: '体系运行',
    department: '质量部',
    description: '客户反馈投诉处理超过规定时限，未及时回复',
    severity: '一般',
    deadline: '2024-04-10',
    status: '待处理'
  },
  {
    id: 9,
    code: 'NC-2024-009',
    discoveryDate: '2024-03-12',
    source: '管理评审',
    type: '检测过程',
    department: '检测部',
    description: '样本接收记录信息不完整，缺少样本状态描述',
    severity: '一般',
    deadline: '2024-03-26',
    status: '整改中',
    correctiveAction: '修订样本接收记录表格，加强人员培训'
  },
  {
    id: 10,
    code: 'NC-2024-010',
    discoveryDate: '2024-03-05',
    source: '日常监督',
    type: '设备管理',
    department: '技术部',
    description: '冰箱温度记录不连续，周末缺失记录',
    severity: '一般',
    deadline: '2024-03-20',
    status: '已关闭',
    correctiveAction: '安装自动温度记录仪，实现24小时连续监控',
    investigator: '刘设备',
    investigateDate: '2024-03-06',
    verificationResult: '有效',
    closeDate: '2024-03-18'
  }
]

// 状态标签类型映射
export const getStatusType = (status: NCStatus | string) => {
  const types: Record<string, string> = {
    '待处理': 'danger',
    '整改中': 'warning',
    '已关闭': 'success'
  }
  return types[status] || 'info'
}

// 类型标签类型映射
export const getTypeType = (type: NCType | string) => {
  const types: Record<string, string> = {
    '体系运行': 'primary',
    '检测过程': 'danger',
    '设备管理': 'warning',
    '人员能力': 'success'
  }
  return types[type] || ''
}

// 获取步骤样式类
export const getStepClass = (stepValue: NCStatus, currentStatus: NCStatus) => {
  const flow: NCStatus[] = ['待处理', '整改中', '已关闭']
  const currentIndex = flow.indexOf(currentStatus)
  const stepIndex = flow.indexOf(stepValue)

  if (stepIndex < currentIndex) return 'completed'
  if (stepIndex === currentIndex) return 'active'
  return 'pending'
}
