// 文件管理 - 常量定义

import type { DocumentType, DocumentStatus, WorkflowStep, Personnel } from '../types'

// 状态映射
export const statusTypeMap: Record<DocumentStatus, string> = {
  DRAFT: 'info',
  REVIEWING: 'warning',
  APPROVED: 'success',
  PUBLISHED: 'success',
  OBSOLETE: 'danger'
}

export const statusLabelMap: Record<DocumentStatus, string> = {
  DRAFT: '草稿',
  REVIEWING: '审核中',
  APPROVED: '已批准',
  PUBLISHED: '已发布',
  OBSOLETE: '已作废'
}

// 类型映射
export const typeLabelMap: Record<DocumentType, string> = {
  QUALITY_MANUAL: '质量手册',
  PROCEDURE: '程序文件',
  WORK_INSTRUCTION: '作业指导书',
  RECORD_FORM: '记录表单'
}

export const fileIconColorMap: Record<DocumentType, string> = {
  QUALITY_MANUAL: '#0077b6',
  PROCEDURE: '#52c41a',
  WORK_INSTRUCTION: '#faad14',
  RECORD_FORM: '#13c2c2'
}

// 人员列表
export const personnelList: Personnel[] = [
  { id: 1, name: '张主任' },
  { id: 2, name: '李副主任' },
  { id: 3, name: '王医生' },
  { id: 4, name: '刘技师' },
  { id: 5, name: '陈技师' }
]

// 审批流程步骤
export const workflowSteps: WorkflowStep[] = [
  { title: '起草', icon: 'EditPen', status: '已完成', statusType: 'success', assignee: '张主任', completedAt: '2024-01-15 10:30', remark: '初稿已完成' },
  { title: '审核', icon: 'View', status: '已完成', statusType: 'success', assignee: '李副主任', completedAt: '2024-01-16 14:20', remark: '审核通过' },
  { title: '批准', icon: 'CircleCheck', status: '进行中', statusType: 'primary', assignee: '张主任', completedAt: '', remark: '等待批准' },
  { title: '发布', icon: 'Promotion', status: '待开始', statusType: 'info', assignee: '质量管理组', completedAt: '', remark: '' },
  { title: '培训', icon: 'User', status: '待开始', statusType: 'info', assignee: '培训专员', completedAt: '', remark: '' }
]

// localStorage key
export const MOCK_DATA_KEY = 'mockDocuments'
