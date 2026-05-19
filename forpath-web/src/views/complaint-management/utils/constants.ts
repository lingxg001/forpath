// 投诉管理常量定义
import type { Complaint, ComplaintForm, ProcessForm, ProcessStep } from '../types'

// 处理流程步骤
export const processSteps: ProcessStep[] = [
  { label: '接收', value: '待接收' },
  { label: '调查', value: '调查中' },
  { label: '处理', value: '处理中' },
  { label: '回复', value: '已回复' },
  { label: '关闭', value: '已关闭' }
]

// 投诉类型选项
export const typeOptions = [
  { label: '服务态度', value: '服务态度' },
  { label: '诊断质量', value: '诊断质量' },
  { label: '报告差错', value: '报告差错' },
  { label: '时间延误', value: '时间延误' },
  { label: '其他', value: '其他' }
]

// 投诉来源选项
export const sourceOptions = [
  { label: '客户电话', value: '客户电话' },
  { label: '电子邮件', value: '电子邮件' },
  { label: '书面信函', value: '书面信函' },
  { label: '现场来访', value: '现场来访' },
  { label: '上级转办', value: '上级转办' },
  { label: '其他', value: '其他' }
]

// 部门选项
export const departmentOptions = [
  { label: '病理科', value: '病理科' },
  { label: '细胞室', value: '细胞室' },
  { label: '分子病理室', value: '分子病理室' },
  { label: '质量部', value: '质量部' },
  { label: '管理部', value: '管理部' }
]

// 状态选项
export const statusOptions = [
  { label: '待接收', value: '待接收' },
  { label: '调查中', value: '调查中' },
  { label: '处理中', value: '处理中' },
  { label: '已回复', value: '已回复' },
  { label: '已关闭', value: '已关闭' }
]

// 处理结果选项
export const resultOptions = [
  { label: '已解决', value: '已解决' },
  { label: '待跟进', value: '待跟进' },
  { label: '无法解决', value: '无法解决' }
]

// 客户反馈选项
export const feedbackOptions = [
  { label: '满意', value: '满意' },
  { label: '基本满意', value: '基本满意' },
  { label: '不满意', value: '不满意' }
]

// 表单校验规则
export const complaintRules = {
  code: [{ required: true, message: '请输入投诉编号', trigger: 'blur' }],
  date: [{ required: true, message: '请选择投诉日期', trigger: 'change' }],
  complainant: [{ required: true, message: '请输入投诉人', trigger: 'blur' }],
  type: [{ required: true, message: '请选择投诉类型', trigger: 'change' }],
  summary: [{ required: true, message: '请输入内容摘要', trigger: 'blur' }],
  department: [{ required: true, message: '请选择责任部门', trigger: 'change' }]
}

// 默认投诉表单
export const defaultComplaintForm: ComplaintForm = {
  code: '',
  date: '',
  complainant: '',
  phone: '',
  type: '',
  source: '客户电话',
  summary: '',
  description: '',
  department: '',
  deadline: '',
  remarks: ''
}

// 默认处理表单
export const defaultProcessForm: ProcessForm = {
  investigator: '',
  investigateDate: '',
  investigationProcess: '',
  rootCause: '',
  solution: '',
  result: '已解决',
  customerFeedback: '满意',
  nextStatus: ''
}

// Mock 数据
export const mockComplaints: Complaint[] = [
  {
    id: 1,
    code: 'CP-2024-001',
    date: '2024-03-01',
    complainant: '王某某',
    phone: '138****1234',
    type: '时间延误',
    source: '客户电话',
    summary: '病理报告出具延迟超过承诺时间',
    description: '患者于2月25日送检样本，承诺3个工作日内出具报告，但至今已超过5个工作日仍未收到报告，影响患者后续治疗安排。',
    department: '病理科',
    deadline: '2024-03-05',
    status: '已关闭',
    handler: '张医生',
    investigation: '经调查，该样本在切片环节出现技术问题，需要重新制片，但未及时通知客户。',
    solution: '已优先完成报告并电话致歉，承诺今后如有延迟将提前通知。',
    remarks: '客户表示满意'
  },
  {
    id: 2,
    code: 'CP-2024-002',
    date: '2024-03-05',
    complainant: '李某某',
    phone: '139****5678',
    type: '服务态度',
    source: '现场来访',
    summary: '前台接待人员服务态度不佳',
    description: '投诉人反映3月5日上午到院送检时，前台工作人员态度冷淡，回答问题不耐烦。',
    department: '客服部',
    deadline: '2024-03-10',
    status: '处理中',
    handler: '刘主管',
    investigation: '经调取监控和询问当事人，确认工作人员当时因身体不适影响了服务态度。',
    solution: '已对当事人进行批评教育，安排调休并补位培训。'
  },
  {
    id: 3,
    code: 'CP-2024-003',
    date: '2024-03-08',
    complainant: '张某某',
    phone: '137****9012',
    type: '检验质量',
    source: '电子邮件',
    summary: '对免疫组化染色结果有疑问',
    description: '患者在外院会诊时，对方病理科对本次免疫组化染色结果提出质疑，建议复核。',
    department: '病理科',
    deadline: '2024-03-15',
    status: '调查中',
    handler: '赵主任',
    investigation: '正在组织技术组复染并进行对照实验。',
    solution: ''
  },
  {
    id: 4,
    code: 'CP-2024-004',
    date: '2024-03-10',
    complainant: '陈某某',
    phone: '136****3456',
    type: '报告差错',
    source: '客户电话',
    summary: '病理报告中患者姓名有误',
    description: '报告上患者姓名与实际不符，怀疑样本混淆或录入错误。',
    department: '病理科',
    deadline: '2024-03-12',
    status: '已关闭',
    handler: '钱医生',
    investigation: '经查系录入时选错患者信息，样本本身无误。',
    solution: '已更正报告并重新发放，对录入人员进行提醒。',
    remarks: '客户接受解释'
  },
  {
    id: 5,
    code: 'CP-2024-005',
    date: '2024-03-12',
    complainant: '刘某某',
    phone: '135****7890',
    type: '服务态度',
    source: '上级转办',
    summary: '电话咨询时被告知无法查询',
    description: '患者家属致电查询报告进度，被告知无法查询且未给出解决方案。',
    department: '客服部',
    deadline: '2024-03-18',
    status: '待接收',
    handler: '',
    investigation: '',
    solution: ''
  },
  {
    id: 6,
    code: 'CP-2024-006',
    date: '2024-03-15',
    complainant: '赵某某',
    phone: '134****2468',
    type: '其他',
    source: '书面信函',
    summary: '对收费项目有疑问',
    description: '患者认为部分收费项目未提前告知，要求解释收费标准。',
    department: '管理部',
    deadline: '2024-03-20',
    status: '已回复',
    handler: '孙经理',
    investigation: '经查收费符合标准，但确实存在未充分告知的情况。',
    solution: '已详细解释收费依据并致歉，承诺完善知情同意流程。',
    remarks: '客户表示理解'
  },
  {
    id: 7,
    code: 'CP-2024-007',
    date: '2024-03-18',
    complainant: '孙某某',
    phone: '133****1357',
    type: '检验质量',
    source: '客户电话',
    summary: '样本拒收理由不充分',
    description: '送检样本被以"固定不充分"为由拒收，但患者认为送检时间符合要求。',
    department: '病理科',
    deadline: '2024-03-25',
    status: '处理中',
    handler: '周技师',
    investigation: '经复核，样本确实固定时间不足，但工作人员解释不到位。',
    solution: '已详细解释固定液要求，协助重新采样。'
  },
  {
    id: 8,
    code: 'CP-2024-008',
    date: '2024-03-20',
    complainant: '周某某',
    phone: '132****9753',
    type: '时间延误',
    source: '电子邮件',
    summary: '冰冻快速病理报告延迟',
    description: '术中冰冻病理报告延迟30分钟，导致手术等待时间延长。',
    department: '病理科',
    deadline: '2024-03-22',
    status: '已关闭',
    handler: '吴主任',
    investigation: '当天同时段多台手术送检，人手不足导致延迟。',
    solution: '已向外科科室致歉，优化冰冻排班制度。',
    remarks: '外科科室接受'
  },
  {
    id: 9,
    code: 'CP-2024-009',
    date: '2024-03-22',
    complainant: '吴某某',
    phone: '131****8642',
    type: '报告差错',
    source: '现场来访',
    summary: '报告临床诊断描述有误',
    description: '报告中的临床诊断描述与送检申请单不符，可能影响诊断判断。',
    department: '病理科',
    deadline: '2024-03-28',
    status: '调查中',
    handler: '郑医生',
    investigation: '正在核查录入流程，初步判断为系统问题。',
    solution: ''
  },
  {
    id: 10,
    code: 'CP-2024-010',
    date: '2024-03-25',
    complainant: '郑某某',
    phone: '130****7531',
    type: '其他',
    source: '客户电话',
    summary: '建议增加报告查询方式',
    description: '建议开通微信公众号查询报告功能，方便患者自助查询。',
    department: '管理部',
    deadline: '2024-04-01',
    status: '已回复',
    handler: '冯主任',
    investigation: '此投诉实为建议，已转信息科评估。',
    solution: '感谢建议，已纳入系统升级计划，预计下季度上线。',
    remarks: '客户表示感谢'
  }
]

// 状态标签类型映射
export const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    '待接收': 'danger',
    '调查中': 'warning',
    '处理中': 'primary',
    '已回复': 'info',
    '已关闭': 'success'
  }
  return types[status] || 'info'
}

// 投诉类型标签类型映射
export const getTypeType = (type: string) => {
  const types: Record<string, string> = {
    '服务态度': 'danger',
    '检验质量': 'warning',
    '报告差错': 'danger',
    '时间延误': 'info',
    '其他': ''
  }
  return types[type] || ''
}

// 获取步骤样式类
export const getStepClass = (stepValue: string, currentStatus: string) => {
  const flow = ['待接收', '调查中', '处理中', '已回复', '已关闭']
  const currentIndex = flow.indexOf(currentStatus)
  const stepIndex = flow.indexOf(stepValue)

  if (stepIndex < currentIndex) return 'completed'
  if (stepIndex === currentIndex) return 'active'
  return 'pending'
}
