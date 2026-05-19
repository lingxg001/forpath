/**
 * 体系文件管理 API - 真实后端接口
 */
import request from '@/utils/request'

// 体系文件查询参数
export interface ManagementDocumentQuery {
  keyword?: string
  status?: string
  category?: string
  departmentId?: string
  page?: number
  size?: number
}

// 体系文件表单数据
export interface ManagementDocumentForm {
  id?: string
  code: string
  name: string
  category: string
  version?: string
  status?: string
  effectiveDate: string
  expireDate?: string
  departmentId?: string
  authorId?: string
  approverId?: string
  content?: string
  attachments?: any[]
  remarks?: string
}

/**
 * 获取体系文件列表
 */
export function getManagementDocumentList(params?: ManagementDocumentQuery) {
  return request.get('/internal/management-system-documents', { params })
}

/**
 * 获取体系文件统计
 */
export function getManagementDocumentStatistics() {
  return request.get('/internal/management-system-documents/statistics')
}

/**
 * 获取体系文件详情
 */
export function getManagementDocumentById(id: string) {
  return request.get(`/internal/management-system-documents/${id}`)
}

/**
 * 创建体系文件
 */
export function createManagementDocument(data: ManagementDocumentForm) {
  return request.post('/internal/management-system-documents', data)
}

/**
 * 更新体系文件
 */
export function updateManagementDocument(id: string, data: ManagementDocumentForm) {
  return request.put(`/internal/management-system-documents/${id}`, data)
}

/**
 * 删除体系文件
 */
export function deleteManagementDocument(id: string) {
  return request.delete(`/internal/management-system-documents/${id}`)
}

/**
 * 初始化标准文档体系
 */
export function initializeDocumentHierarchy() {
  return request.post('/internal/document-hierarchies/initialize', {})
}

// ==================== API 对象导出（兼容旧代码） ====================

export const managementDocumentApi = {
  getList: async (params?: ManagementDocumentQuery) => {
    const res: any = await getManagementDocumentList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getManagementDocumentStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total || 0,
        current: res.data.current || 0,
        obsolete: res.data.obsolete || 0,
        revising: res.data.revising || 0,
        manual: res.data.manual || 0,
        procedure: res.data.procedure || 0,
        instruction: res.data.instruction || 0,
        form: res.data.form || 0,
      }
    }
    return { total: 0, current: 0, obsolete: 0, revising: 0, manual: 0, procedure: 0, instruction: 0, form: 0 }
  },

  getById: async (id: string) => {
    const res: any = await getManagementDocumentById(id)
    if (res.code === 200 && res.data) {
      return convertBackendToFrontend(res.data)
    }
    return null
  },

  create: async (data: any) => {
    const backendData = convertFrontendToBackend(data)
    return createManagementDocument(backendData)
  },

  update: async (id: string, data: any) => {
    const backendData = convertFrontendToBackend(data)
    return updateManagementDocument(id, backendData)
  },

  delete: deleteManagementDocument,
}

// ==================== 数据转换函数 ====================

/**
 * 后端数据 -> 前端格式
 */
function convertBackendToFrontend(item: any) {
  return {
    id: item.id,
    code: item.code,
    name: item.name,
    category: item.category,
    version: item.version || '1.0',
    status: mapStatusToFrontend(item.status),
    effectiveDate: item.effectiveDate?.split('T')[0] || '',
    expireDate: item.expireDate?.split('T')[0] || '',
    departmentId: item.departmentId || '',
    department: item.department || { name: '' },
    authorId: item.authorId || '',
    author: item.author || { name: '' },
    approverId: item.approverId || '',
    approver: item.approver || { name: '' },
    content: item.content || '',
    attachments: item.attachments ? JSON.parse(item.attachments) : [],
    remarks: item.remarks || '',
    createTime: item.createdAt,
    updateTime: item.updatedAt,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: any): ManagementDocumentForm {
  return {
    id: data.id,
    code: data.code,
    name: data.name,
    category: data.category,
    version: data.version,
    status: mapStatusToBackend(data.status),
    effectiveDate: data.effectiveDate,
    expireDate: data.expireDate,
    departmentId: data.departmentId,
    authorId: data.authorId,
    approverId: data.approverId,
    content: data.content,
    attachments: data.attachments,
    remarks: data.remarks,
  }
}

/**
 * 状态映射：后端 -> 前端
 */
function mapStatusToFrontend(status: string): string {
  const statusMap: Record<string, string> = {
    CURRENT: 'PUBLISHED',
    OBSOLETE: 'OBSOLETE',
    REVISING: 'DRAFT',
  }
  return statusMap[status] || status
}

/**
 * 状态映射：前端 -> 后端
 */
function mapStatusToBackend(status: string): string {
  const statusMap: Record<string, string> = {
    DRAFT: 'REVISING',
    REVIEWING: 'REVISING',
    APPROVED: 'CURRENT',
    PUBLISHED: 'CURRENT',
    OBSOLETE: 'OBSOLETE',
  }
  return statusMap[status] || status
}
