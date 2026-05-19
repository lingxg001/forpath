// 培训管理 - 常量定义

import type { TrainingType, TrainingStatus, TrainingMethod, TrainingResult } from '../types'
import { Calendar, CircleCheck, Timer, Warning } from '@element-plus/icons-vue'
import type { Component } from 'vue'

// 状态映射
export const typeMap: Record<TrainingType, string> = {
  INDUCTION: '新员工培训',
  ON_JOB: '岗位培训',
  CONTINUING_EDU: '继续教育',
  SAFETY: '安全培训'
}

export const statusMap: Record<TrainingStatus, string> = {
  PLANNED: '计划中',
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成',
  CANCELLED: '已取消'
}

export const methodMap: Record<TrainingMethod, string> = {
  INTERNAL: '内部培训',
  EXTERNAL: '外部培训',
  ONLINE: '线上培训',
  MIXED: '混合培训'
}

export const resultMap: Record<TrainingResult, string> = {
  PASSED: '通过',
  FAILED: '未通过',
  ABSENT: '缺席'
}

// 状态类型映射
export const getStatusType = (s: TrainingStatus): string => ({
  PLANNED: 'primary',
  IN_PROGRESS: 'warning',
  COMPLETED: 'success',
  CANCELLED: 'info'
}[s] || 'info')

// 统计卡片配置
export interface StatCardConfig {
  key: keyof import('../types').StatisticsState
  label: string
  color: string
  gradient: string
  icon: Component
}

export const statsConfig: StatCardConfig[] = [
  {
    key: 'totalPlans',
    label: '培训计划数',
    color: '#8b5cf6',
    gradient: 'linear-gradient(135deg, #8b5cf6, #a78bfa)',
    icon: Calendar
  },
  {
    key: 'completed',
    label: '已完成',
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #10b981, #34d399)',
    icon: CircleCheck
  },
  {
    key: 'inProgress',
    label: '进行中',
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
    icon: Timer
  },
  {
    key: 'pendingAssessment',
    label: '待考核',
    color: '#ef4444',
    gradient: 'linear-gradient(135deg, #ef4444, #f87171)',
    icon: Warning
  }
]

// 下拉选项
export const typeOpts = [
  { label: '新员工培训', value: 'INDUCTION' as TrainingType },
  { label: '岗位培训', value: 'ON_JOB' as TrainingType },
  { label: '继续教育', value: 'CONTINUING_EDU' as TrainingType },
  { label: '安全培训', value: 'SAFETY' as TrainingType }
]

export const methodOpts = [
  { label: '内部培训', value: 'INTERNAL' as TrainingMethod },
  { label: '外部培训', value: 'EXTERNAL' as TrainingMethod },
  { label: '线上培训', value: 'ONLINE' as TrainingMethod },
  { label: '混合培训', value: 'MIXED' as TrainingMethod }
]

export const resultOpts = [
  { label: '通过', value: 'PASSED' as TrainingResult },
  { label: '未通过', value: 'FAILED' as TrainingResult },
  { label: '缺席', value: 'ABSENT' as TrainingResult }
]

export const statusOpts = [
  { label: '计划中', value: 'PLANNED' as TrainingStatus },
  { label: '进行中', value: 'IN_PROGRESS' as TrainingStatus },
  { label: '已完成', value: 'COMPLETED' as TrainingStatus },
  { label: '已取消', value: 'CANCELLED' as TrainingStatus }
]

// 培训类型标签样式
export const getTrainingTypeTagType = (v: TrainingType): string => ({
  INDUCTION: 'success',
  ON_JOB: 'primary',
  CONTINUING_EDU: 'warning',
  SAFETY: 'danger'
}[v] || 'info')

// 培训结果标签样式
export const getResultTagType = (v: TrainingResult): string => ({
  PASSED: 'success',
  FAILED: 'danger',
  ABSENT: 'info'
}[v] || 'info')

// 表格列定义
export const trainingCols: any[] = [
  { prop: 'code', label: '计划编号', minWidth: 110, align: 'center' },
  { prop: 'name', label: '培训主题', minWidth: 160 },
  { prop: 'type', label: '培训类型', minWidth: 95, align: 'center', tag: { type: getTrainingTypeTagType, label: (v: TrainingType) => typeMap[v] || v } },
  { prop: 'startDate', label: '培训时间', minWidth: 150, slot: 'dateRange', align: 'center' },
  { prop: 'trainer', label: '讲师', minWidth: 90, align: 'center' },
  { prop: 'trainees', label: '参训人员', minWidth: 130, slot: 'trainees' },
  { prop: 'status', label: '状态', minWidth: 90, align: 'center', tag: { type: getStatusType, label: (v: TrainingStatus) => statusMap[v] || v } },
  { prop: 'actions', label: '操作', minWidth: 180, align: 'center', slot: 'actions', fixed: 'right' }
]

export const trainingSearch: any[] = [
  { type: 'input', prop: 'keyword', placeholder: '搜索培训主题/编号...', span: 5 },
  { type: 'select', prop: 'type', placeholder: '培训类型', span: 4, options: typeOpts },
  { type: 'select', prop: 'status', placeholder: '状态', span: 4, options: statusOpts },
  { type: 'daterange', prop: 'dateRange', placeholder: '培训日期', span: 5 }
]

export const recordCols: any[] = [
  { prop: 'trainingCode', label: '计划编号', minWidth: 110, align: 'center' },
  { prop: 'trainingName', label: '培训主题', minWidth: 160 },
  { prop: 'trainee', label: '参训人员', minWidth: 90, align: 'center' },
  { prop: 'completionStatus', label: '培训结果', minWidth: 90, align: 'center', tag: { type: getResultTagType, label: (v: TrainingResult) => resultMap[v] } },
  { prop: 'score', label: '考核分数', minWidth: 90, align: 'center', slot: 'score' },
  { prop: 'trainingDate', label: '培训日期', minWidth: 110, align: 'center' },
  { prop: 'certificateNo', label: '证书编号', minWidth: 140 },
  { prop: 'actions', label: '操作', minWidth: 170, align: 'center', slot: 'actions', fixed: 'right' }
]

export const recordSearch: any[] = [
  { type: 'input', prop: 'keyword', placeholder: '搜索参训人员/培训主题', span: 8 },
  { type: 'select', prop: 'result', placeholder: '培训结果', span: 4, options: resultOpts }
]

// 证书状态
export const certStatusMap: Record<string, string> = {
  VALID: '有效',
  EXPIRED: '已过期',
  ABOUT_TO_EXPIRE: '即将过期'
}

export const getCertStatusType = (s: string): string => ({
  VALID: 'success',
  EXPIRED: 'danger',
  ABOUT_TO_EXPIRE: 'warning'
}[s] || 'info')

export const certStatusOpts = [
  { label: '有效', value: 'VALID' },
  { label: '已过期', value: 'EXPIRED' },
  { label: '即将过期', value: 'ABOUT_TO_EXPIRE' }
]

// 证书表格列
export const certCols: any[] = [
  { prop: 'certNo', label: '证书编号', minWidth: 150 },
  { prop: 'trainee', label: '持证人', minWidth: 90, align: 'center' },
  { prop: 'trainingName', label: '培训项目', minWidth: 160 },
  { prop: 'trainingCode', label: '计划编号', minWidth: 110, align: 'center' },
  { prop: 'issueDate', label: '签发日期', minWidth: 110, align: 'center' },
  { prop: 'expiryDate', label: '有效期至', minWidth: 110, align: 'center' },
  { prop: 'status', label: '状态', minWidth: 90, align: 'center', tag: { type: getCertStatusType, label: (v: string) => certStatusMap[v] || v } },
  { prop: 'issuer', label: '签发机构', minWidth: 120 },
  { prop: 'actions', label: '操作', minWidth: 150, align: 'center', slot: 'actions', fixed: 'right' }
]

export const certSearch: any[] = [
  { type: 'input', prop: 'keyword', placeholder: '搜索证书编号/持证人', span: 6 },
  { type: 'select', prop: 'status', placeholder: '证书状态', span: 4, options: certStatusOpts }
]

// 人员列表（模拟数据）
export const personnelList = ['张三', '李四', '王五', '赵六', '钱七', '孙八']

// 表单验证规则
export const trainingRules = {
  name: [{ required: true, message: '请输入培训主题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择培训类型', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }]
}

export const recordRules = {
  trainingId: [{ required: true, message: '请选择培训计划', trigger: 'change' }],
  trainee: [{ required: true, message: '请输入参训人员', trigger: 'blur' }],
  completionStatus: [{ required: true, message: '请选择培训结果', trigger: 'change' }],
  trainingDate: [{ required: true, message: '请选择培训日期', trigger: 'change' }]
}

export const certRules = {
  certNo: [{ required: true, message: '请输入证书编号', trigger: 'blur' }],
  trainee: [{ required: true, message: '请输入持证人', trigger: 'blur' }],
  trainingName: [{ required: true, message: '请输入培训项目', trigger: 'blur' }],
  issueDate: [{ required: true, message: '请选择签发日期', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择有效期至', trigger: 'change' }]
}
