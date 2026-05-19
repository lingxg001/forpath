// 纠正措施常量定义
import type { SourceType, StatusType, PriorityType, VerificationResult, User } from '../types'

export const statList = [
  { key: 'total', label: '措施总数', color: '#0077b6' },
  { key: 'inProgress', label: '进行中', color: '#ed8936' },
  { key: 'pendingVerification', label: '待验证', color: '#4299e1' },
  { key: 'completed', label: '已完成', color: '#48bb78' }
]

export const columns = [
  { prop: 'code', label: '措施编号', minWidth: 130, showOverflowTooltip: true },
  { prop: 'sourceType', label: '来源', minWidth: 100, slot: 'sourceType' },
  { prop: 'problemDescription', label: '问题描述', minWidth: 200, showOverflowTooltip: true, formatter: (v: string) => v?.length > 30 ? v.substring(0, 30) + '...' : v },
  { prop: 'assignee', label: '责任人', minWidth: 100, slot: 'assignee', showOverflowTooltip: true },
  { prop: 'dueDate', label: '完成期限', minWidth: 110, showOverflowTooltip: true },
  { prop: 'status', label: '状态', minWidth: 100, slot: 'status' },
  { prop: 'verificationResult', label: '验证结果', minWidth: 100, slot: 'verificationResult' }
]

export const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '措施编号/问题描述', span: 6 },
  { type: 'select', prop: 'sourceType', placeholder: '全部来源', span: 4, options: [
    { label: '不符合项', value: 'NONCONFORMITY' },
    { label: '内部审核', value: 'INTERNAL_AUDIT' },
    { label: '外部审核', value: 'EXTERNAL_AUDIT' },
    { label: '客户投诉', value: 'CUSTOMER_COMPLAINT' },
    { label: '管理评审', value: 'MANAGEMENT_REVIEW' },
    { label: '室间质评', value: 'EQA' },
    { label: '其他', value: 'OTHER' }
  ]},
  { type: 'select', prop: 'status', placeholder: '全部状态', span: 4, options: [
    { label: '待处理', value: 'PENDING' },
    { label: '进行中', value: 'IN_PROGRESS' },
    { label: '待验证', value: 'VERIFICATION' },
    { label: '已完成', value: 'COMPLETED' },
    { label: '已关闭', value: 'CLOSED' }
  ]}
]

export const sourceOpts = [
  { l: '不符合项', v: 'NONCONFORMITY' },
  { l: '内部审核', v: 'INTERNAL_AUDIT' },
  { l: '外部审核', v: 'EXTERNAL_AUDIT' },
  { l: '客户投诉', v: 'CUSTOMER_COMPLAINT' },
  { l: '管理评审', v: 'MANAGEMENT_REVIEW' },
  { l: '室间质评', v: 'EQA' },
  { l: '其他', v: 'OTHER' }
]

export const userList: User[] = [
  { id: 1, name: '张医生' },
  { id: 2, name: '李主任' },
  { id: 3, name: '王技师' },
  { id: 4, name: '赵技师' },
  { id: 5, name: '刘主管' }
]

export const formRules = {
  sourceType: [{ required: true, message: '请选择来源类型', trigger: 'change' }],
  problemDescription: [{ required: true, message: '请输入问题描述', trigger: 'blur' }],
  rootCause: [{ required: true, message: '请输入根本原因', trigger: 'blur' }],
  correctiveAction: [{ required: true, message: '请输入纠正措施', trigger: 'blur' }],
  assigneeId: [{ required: true, message: '请选择责任人', trigger: 'change' }],
  dueDate: [{ required: true, message: '请选择完成期限', trigger: 'change' }]
}

// 映射函数
export const getSourceTypeText = (v?: SourceType) => ({
  NONCONFORMITY: '不符合项',
  INTERNAL_AUDIT: '内部审核',
  EXTERNAL_AUDIT: '外部审核',
  CUSTOMER_COMPLAINT: '客户投诉',
  MANAGEMENT_REVIEW: '管理评审',
  EQA: '室间质评',
  OTHER: '其他'
}[v || ''] || v || '-')

export const getSourceTypeType = (v?: SourceType) => ({
  NONCONFORMITY: 'danger',
  INTERNAL_AUDIT: 'primary',
  EXTERNAL_AUDIT: 'warning',
  CUSTOMER_COMPLAINT: 'info',
  MANAGEMENT_REVIEW: 'success',
  EQA: '',
  OTHER: 'info'
}[v || ''] || '')

export const getStatusText = (v?: StatusType) => ({
  PENDING: '待处理',
  IN_PROGRESS: '进行中',
  VERIFICATION: '待验证',
  COMPLETED: '已完成',
  CLOSED: '已关闭'
}[v || ''] || v || '-')

export const getStatusType = (v?: StatusType) => ({
  PENDING: 'danger',
  IN_PROGRESS: 'warning',
  VERIFICATION: 'info',
  COMPLETED: 'success',
  CLOSED: ''
}[v || ''] || '')

export const getVerifyText = (v?: VerificationResult) => ({
  EFFECTIVE: '有效',
  PARTIAL: '部分有效',
  INEFFECTIVE: '无效'
}[v || ''] || v || '-')

export const getVerifyType = (v?: VerificationResult) => ({
  EFFECTIVE: 'success',
  PARTIAL: 'warning',
  INEFFECTIVE: 'danger'
}[v || ''] || '')

export const getPriorityText = (v?: PriorityType) => ({
  HIGH: '高',
  MEDIUM: '中',
  LOW: '低'
}[v || ''] || v || '-')

export const getPriorityType = (v?: PriorityType) => ({
  HIGH: 'danger',
  MEDIUM: 'warning',
  LOW: 'info'
}[v || ''] || '')

// Mock 数据
export const mockData: CorrectiveAction[] = [
  { id: 1, code: 'CAR-2026-001', sourceType: 'NONCONFORMITY', problemDescription: '室内质控失控未及时处理，影响检验结果准确性', rootCause: '人员培训不足，质控规则理解不透彻', correctiveAction: '加强质控培训，建立失控处理SOP', preventiveAction: '定期更新质控培训材料，纳入绩效考核', assignee: { id: 1, name: '张医生' }, dueDate: '2026-03-15', priority: 'HIGH', status: 'IN_PROGRESS', verifier: null, verificationDate: null, verificationResult: '', verificationNote: '' },
  { id: 2, code: 'CAR-2026-002', sourceType: 'INTERNAL_AUDIT', problemDescription: '文件控制程序执行不到位，现场发现过期文件', rootCause: '文件管理系统不完善，更新流程繁琐', correctiveAction: '升级文件管理系统，简化更新流程', preventiveAction: '建立文件定期审查机制，实施电子文件管理', assignee: { id: 2, name: '李主任' }, dueDate: '2026-03-20', priority: 'MEDIUM', status: 'VERIFICATION', verifier: { id: 3, name: '王技师' }, verificationDate: '2026-03-18', verificationResult: 'EFFECTIVE', verificationNote: '文件管理系统已升级，现场检查符合要求' },
  { id: 3, code: 'CAR-2026-003', sourceType: 'EXTERNAL_AUDIT', problemDescription: '设备校准计划执行不到位，部分设备超期未校准', rootCause: '校准计划制定不合理，缺乏有效跟踪机制', correctiveAction: '重新评估校准需求，优化校准计划', preventiveAction: '导入设备管理系统，自动提醒校准到期', assignee: { id: 3, name: '王技师' }, dueDate: '2026-03-10', priority: 'HIGH', status: 'COMPLETED', verifier: { id: 2, name: '李主任' }, verificationDate: '2026-03-12', verificationResult: 'EFFECTIVE', verificationNote: '所有设备已校准，校准证书已归档' },
  { id: 4, code: 'CAR-2026-004', sourceType: 'CUSTOMER_COMPLAINT', problemDescription: '检验报告出具延迟，客户投诉增多', rootCause: '工作流程不合理，审核环节过多', correctiveAction: '优化报告审核流程，升级信息系统', preventiveAction: '建立报告时效监控机制，定期评估流程效率', assignee: { id: 4, name: '赵技师' }, dueDate: '2026-03-25', priority: 'HIGH', status: 'PENDING', verifier: null, verificationDate: null, verificationResult: '', verificationNote: '' },
  { id: 5, code: 'CAR-2026-005', sourceType: 'MANAGEMENT_REVIEW', problemDescription: '人员培训计划完成率低于目标值', rootCause: '培训计划制定不合理，培训时间与工作时间冲突', correctiveAction: '调整培训计划，采用线上与线下结合方式', preventiveAction: '建立培训需求调研机制，合理安排培训时间', assignee: { id: 5, name: '刘主管' }, dueDate: '2026-03-30', priority: 'MEDIUM', status: 'IN_PROGRESS', verifier: null, verificationDate: null, verificationResult: '', verificationNote: '' },
  { id: 6, code: 'CAR-2026-006', sourceType: 'EQA', problemDescription: '室间质评结果偏差，PT得分低于可接受标准', rootCause: '校准品保存不当，质控品批号更换未验证', correctiveAction: '改善校准品存储条件，验证新批号质控品', preventiveAction: '建立校准品存储监控机制，规范质控品更换流程', assignee: { id: 1, name: '张医生' }, dueDate: '2026-03-18', priority: 'HIGH', status: 'VERIFICATION', verifier: { id: 2, name: '李主任' }, verificationDate: null, verificationResult: '', verificationNote: '' }
]
