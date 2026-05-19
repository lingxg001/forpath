/**
 * 文档管理 API - 真实后端接口
 * P1 业务核心模块
 */
import request from '@/utils/request'

// 文档查询参数
export interface DocumentQuery {
  keyword?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

// 文档表单
export interface DocumentForm {
  id?: string
  code: string
  name: string
  type: string
  version?: string
  status?: string
  effectiveDate: string
  expireDate?: string
  department?: string
  author?: string
  approver?: string
  content?: string
  attachments?: any[]
  remarks?: string
}

/**
 * 获取文档列表
 */
export function getDocumentList(params?: DocumentQuery) {
  return request.get('/internal/document-management', { params })
}

/**
 * 获取文档统计
 */
export function getDocumentStatistics() {
  return request.get('/internal/document-management/statistics')
}

/**
 * 获取文档详情
 */
export function getDocumentById(id: string) {
  return request.get(`/internal/document-management/${id}`)
}

/**
 * 创建文档
 */
export function createDocument(data: DocumentForm) {
  return request.post('/internal/document-management', data)
}

/**
 * 更新文档
 */
export function updateDocument(id: string, data: DocumentForm) {
  return request.put(`/internal/document-management/${id}`, data)
}

/**
 * 删除文档
 */
export function deleteDocument(id: string) {
  return request.delete(`/internal/document-management/${id}`)
}

/**
 * 文档版本升级
 */
export function upgradeDocument(id: string, data: { content?: string; remarks?: string }) {
  return request.post(`/internal/document-management/${id}/upgrade`, data)
}

/**
 * 获取文档版本历史
 */
export function getDocumentHistory(id: string) {
  return request.get(`/internal/document-management/${id}/history`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const documentApi = {
  getList: async (params?: DocumentQuery) => {
    const res: any = await getDocumentList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getDocumentStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        current: res.data.current,
        obsolete: res.data.obsolete,
        revising: res.data.revising,
        manual: res.data.manual,
        procedure: res.data.procedure,
        instruction: res.data.instruction,
        form: res.data.form,
      }
    }
    return { total: 0, current: 0, obsolete: 0, revising: 0, manual: 0, procedure: 0, instruction: 0, form: 0 }
  },

  search: async (form: any) => {
    const res: any = await getDocumentList({
      keyword: form.keyword,
      type: form.type,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  save: async (data: any) => {
    const backendData = convertFrontendToBackend(data)
    if (data.id) {
      return updateDocument(data.id, backendData)
    }
    return createDocument(backendData)
  },

  delete: deleteDocument,

  upgrade: upgradeDocument,

  getHistory: getDocumentHistory,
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
    type: item.type,
    version: item.version,
    status: mapStatusToFrontend(item.status),
    effectiveDate: item.effectiveDate?.split('T')[0] || '',
    expireDate: item.expireDate?.split('T')[0] || '',
    department: item.department || '',
    author: item.author || '',
    approver: item.approver || '',
    content: item.content || '',
    attachments: item.attachments ? JSON.parse(item.attachments) : [],
    remarks: item.remarks || '',
    createTime: item.createdAt,
    previousVersionId: item.previousVersionId,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: any): DocumentForm {
  return {
    id: data.id,
    code: data.code,
    name: data.name,
    type: data.type,
    version: data.version,
    status: mapStatusToBackend(data.status),
    effectiveDate: data.effectiveDate,
    expireDate: data.expireDate,
    department: data.department,
    author: data.author,
    approver: data.approver,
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
