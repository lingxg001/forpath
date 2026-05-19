// 文档体系类型定义

export interface HierarchyNodeData {
  id: number
  name: string
  code?: string
  documentLevel: string
  type?: string
  isoClause?: string
  isoClauseDesc?: string
  description?: string
  sortOrder?: number
  isRequired?: boolean
  dueDate?: string
  fileStatus?: string
  status?: string
  documentId?: number
  parentId?: number
  children?: HierarchyNodeData[]
}

export interface NodeFormData {
  id: number | null
  parentId: number | null
  name: string
  code: string
  documentLevel: string
  isoClause: string
  isoClauseDesc: string
  description: string
  sortOrder: number
  isRequired: boolean
  dueDate: string
}

export interface ResourceCounts {
  personnel: number
  equipment: number
  facility: number
}

export type DocumentStatus = 'NOT_CREATED' | 'DRAFT' | 'REVIEWING' | 'APPROVED' | 'PUBLISHED' | 'OBSOLETE'
export type DocumentLevel = 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4'
