// 内部审核常量定义
import type { InternalAudit, AuditType, AuditStatus } from '../types'

// 表格列定义
export const cols = [
  { prop: 'auditNo', label: '审核编号', minWidth: 110, slot: 'auditNo', showOverflowTooltip: true },
  { prop: 'auditDate', label: '审核日期', minWidth: 95, showOverflowTooltip: true },
  { prop: 'scope', label: '审核范围', minWidth: 140, showOverflowTooltip: true },
  { prop: 'leader', label: '审核组长', minWidth: 80, showOverflowTooltip: true },
  { prop: 'auditors', label: '审核员', minWidth: 100, slot: 'auditors', showOverflowTooltip: true },
  { prop: 'status', label: '状态', minWidth: 75, slot: 'status' },
  { prop: 'ncCount', label: '不符合项', minWidth: 70, align: 'center', slot: 'ncCount' }
]

// 状态下拉选项
export const statusOpts: AuditStatus[] = ['计划中', '实施中', '报告阶段', '整改中', '已完成']

// 审核类型选项
export const types: AuditType[] = ['年度计划', '季度审核', '月度审核', '专项审核']

// 搜索字段定义
export const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索审核编号/范围...', span: 6 },
  { type: 'select', prop: 'status', placeholder: '全部状态', span: 4, options: statusOpts.map(s => ({ label: s, value: s })) },
  { type: 'select', prop: 'type', placeholder: '全部类型', span: 4, options: types.map(t => ({ label: t, value: t })) }
]

// 表单校验规则
export const formRules = {
  auditNo: [{ required: true, message: '请输入审核编号', trigger: 'blur' }],
  auditType: [{ required: true, message: '请选择审核类型', trigger: 'change' }],
  auditDate: [{ required: true, message: '请选择审核日期', trigger: 'change' }],
  scope: [{ required: true, message: '请输入审核范围', trigger: 'blur' }],
  leader: [{ required: true, message: '请输入审核组长', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 状态标签类型映射
export const getStatusType = (s: AuditStatus | string) => ({
  '已完成': 'success',
  '整改中': 'warning',
  '实施中': 'primary',
  '计划中': 'info',
  '报告阶段': 'info'
}[s] || '')

// 默认表单数据
export const defaultForm = {
  auditNo: '',
  auditType: '年度计划' as AuditType,
  scope: '',
  auditDate: '',
  leader: '',
  auditors: '',
  status: '计划中' as AuditStatus,
  conclusion: '',
  remarks: ''
}

// Mock 数据
export const mockData: InternalAudit[] = [
  { id: 1, auditNo: 'IA-2024-001', auditType: '年度计划', scope: '质量管理体系全要素审核', auditDate: '2024-01-15', leader: '张三', auditors: '张三,李四,王五', status: '已完成', ncCount: 2, conclusion: '体系运行有效', remarks: '' },
  { id: 2, auditNo: 'IA-2024-002', auditType: '季度审核', scope: '样本采集与处理流程', auditDate: '2024-03-20', leader: '李四', auditors: '李四,赵六', status: '已完成', ncCount: 1, conclusion: '符合规范', remarks: '' },
  { id: 3, auditNo: 'IA-2024-003', auditType: '年度计划', scope: '设备管理与校准程序', auditDate: '2024-06-10', leader: '王五', auditors: '王五,钱七', status: '整改中', ncCount: 3, conclusion: '', remarks: '2项已整改' },
  { id: 4, auditNo: 'IA-2024-004', auditType: '专项审核', scope: '信息系统与数据安全', auditDate: '2024-08-05', leader: '赵六', auditors: '赵六,周九', status: '实施中', ncCount: 0, conclusion: '', remarks: '正在实施' },
  { id: 5, auditNo: 'IA-2024-005', auditType: '月度审核', scope: '质量控制程序执行', auditDate: '2024-09-15', leader: '钱七', auditors: '钱七', status: '计划中', ncCount: 0, conclusion: '', remarks: '计划阶段' }
]

// LocalStorage key
export const STORAGE_KEY = 'mockInternalAudits'
