// 体系文件 - 常量定义

import type { DocumentType, DocumentStatus } from '../types'

// 状态映射
export const statusLabelMap: Record<DocumentStatus, string> = {
  published: '已发布',
  draft: '草稿',
  revising: '修订中',
  obsolete: '已作废'
}

export const statusTypeMap: Record<DocumentStatus, string> = {
  published: 'success',
  draft: 'warning',
  revising: 'primary',
  obsolete: 'danger'
}

// 层级映射
export const levelLabelMap: Record<DocumentType, string> = {
  quality_manual: '质量手册',
  procedure: '程序文件',
  instruction: '作业指导书',
  record: '记录表单'
}

export const levelTypeMap: Record<DocumentType, string> = {
  quality_manual: 'primary',
  procedure: 'success',
  instruction: 'warning',
  record: 'info'
}

// 进度条颜色
export const progressColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 }
]

// localStorage key
export const MOCK_DATA_KEY = 'mockManagementSystemDocuments'
