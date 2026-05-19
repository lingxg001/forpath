export interface SOP {
  id: number
  code: string
  name: string
  category: string
  version: string
  status: 'DRAFT' | 'PENDING_REVIEW' | 'ACTIVE' | 'PENDING_TRAINING' | 'OBSOLETE'
  effectiveDate: string | null
  nextReviewDate: string | null
  owner: string | null
  reviewer: string | null
  content: string | null
  relatedTechnicalItem: string | null
  createTime: string
  updateTime: string
}

export const statusMap: Record<string, { text: string; type: 'info' | 'warning' | 'success' | 'primary' | 'danger' }> = {
  DRAFT: { text: '草稿', type: 'info' },
  PENDING_REVIEW: { text: '待审中', type: 'warning' },
  ACTIVE: { text: '现行有效', type: 'success' },
  PENDING_TRAINING: { text: '待培中', type: 'primary' },
  OBSOLETE: { text: '已废止', type: 'danger' }
}

export const categoryMap: Record<string, string> = {
  SPECIMEN_PROCESSING: '标本处理',
  SLICE_PREPARATION: '切片制作',
  STAINING: '染色',
  EQUIPMENT_OPERATION: '设备操作',
  QUALITY_CONTROL: '质量控制',
  SAFETY_OPERATION: '安全操作'
}

export const mockSOPs: SOP[] = [
  { id: 1, code: 'SOP-001', name: '病理标本接收与登记操作规程', category: 'SPECIMEN_PROCESSING', version: '2.0', status: 'ACTIVE', effectiveDate: '2024-01-15', nextReviewDate: '2025-01-15', owner: '张主任', reviewer: '李副主任', content: '规范病理科标本接收、核对、登记流程...', relatedTechnicalItem: '标本接收', createTime: '2023-12-01T09:00:00', updateTime: '2024-01-10T14:30:00' },
  { id: 2, code: 'SOP-002', name: '石蜡切片制作标准操作规程', category: 'SLICE_PREPARATION', version: '3.1', status: 'ACTIVE', effectiveDate: '2024-02-01', nextReviewDate: '2025-02-01', owner: '王技师', reviewer: '张主任', content: '详细规定石蜡切片的制作流程...', relatedTechnicalItem: '石蜡切片', createTime: '2023-11-15T10:00:00', updateTime: '2024-01-20T16:00:00' },
  { id: 3, code: 'SOP-003', name: 'HE染色操作规程', category: 'STAINING', version: '1.5', status: 'PENDING_REVIEW', effectiveDate: null, nextReviewDate: null, owner: '刘技师', reviewer: '李副主任', content: '苏木精-伊红染色的标准操作流程...', relatedTechnicalItem: 'HE染色', createTime: '2024-02-10T08:30:00', updateTime: '2024-02-15T11:20:00' },
  { id: 4, code: 'SOP-004', name: '显微镜操作与维护规程', category: 'EQUIPMENT_OPERATION', version: '2.2', status: 'ACTIVE', effectiveDate: '2023-06-01', nextReviewDate: '2024-06-01', owner: '陈工程师', reviewer: '张主任', content: '显微镜的正确使用方法、日常维护...', relatedTechnicalItem: '显微镜操作', createTime: '2023-05-10T13:00:00', updateTime: '2023-12-20T09:15:00' },
  { id: 5, code: 'SOP-005', name: '室内质量控制操作规程', category: 'QUALITY_CONTROL', version: '1.0', status: 'PENDING_TRAINING', effectiveDate: '2024-03-01', nextReviewDate: '2025-03-01', owner: '李副主任', reviewer: '张主任', content: '建立室内质量控制体系...', relatedTechnicalItem: '质控管理', createTime: '2024-01-05T11:00:00', updateTime: '2024-02-28T15:30:00' },
  { id: 6, code: 'SOP-006', name: '病理科生物安全操作规程', category: 'SAFETY_OPERATION', version: '2.0', status: 'ACTIVE', effectiveDate: '2023-09-01', nextReviewDate: '2024-09-01', owner: '赵安全员', reviewer: '张主任', content: '生物安全防护要求、个人防护装备使用...', relatedTechnicalItem: '生物安全', createTime: '2023-08-15T10:30:00', updateTime: '2023-11-30T14:00:00' },
  { id: 7, code: 'SOP-007', name: '免疫组化染色操作规程', category: 'STAINING', version: '1.2', status: 'DRAFT', effectiveDate: null, nextReviewDate: null, owner: '王技师', reviewer: null, content: '免疫组织化学染色的操作步骤...', relatedTechnicalItem: '免疫组化', createTime: '2024-02-20T09:00:00', updateTime: '2024-02-25T16:45:00' },
  { id: 8, code: 'SOP-008', name: '冰冻切片制作操作规程', category: 'SLICE_PREPARATION', version: '1.8', status: 'ACTIVE', effectiveDate: '2023-11-01', nextReviewDate: '2024-11-01', owner: '刘技师', reviewer: '李副主任', content: '术中快速冰冻切片的制作要求...', relatedTechnicalItem: '冰冻切片', createTime: '2023-10-10T14:00:00', updateTime: '2023-12-05T10:20:00' }
]
