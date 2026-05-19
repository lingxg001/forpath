/**
 * 文档层级管理 API - 真实后端接口
 * P1 业务核心模块
 */
import request from '@/utils/request'

// 文档层级查询参数
export interface DocumentHierarchyQuery {
  keyword?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

// 文档层级表单
export interface DocumentHierarchyForm {
  id?: string
  code: string
  name: string
  type: string
  parentId?: string
  level?: number
  sortOrder?: number
  status?: string
  description?: string
  remarks?: string
}

/**
 * 获取文档层级列表
 */
export function getDocumentHierarchyList(params?: DocumentHierarchyQuery) {
  return request.get('/internal/document-hierarchies', { params })
}

/**
 * 获取文档层级统计
 */
export function getDocumentHierarchyStatistics() {
  return request.get('/internal/document-hierarchies/statistics')
}

/**
 * 获取文档层级详情
 */
export function getDocumentHierarchyById(id: string) {
  return request.get(`/internal/document-hierarchies/${id}`)
}

/**
 * 创建文档层级
 */
export function createDocumentHierarchy(data: DocumentHierarchyForm) {
  return request.post('/internal/document-hierarchies', data)
}

/**
 * 更新文档层级
 */
export function updateDocumentHierarchy(id: string, data: DocumentHierarchyForm) {
  return request.put(`/internal/document-hierarchies/${id}`, data)
}

/**
 * 删除文档层级
 */
export function deleteDocumentHierarchy(id: string) {
  return request.delete(`/internal/document-hierarchies/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const documentHierarchyApi = {
  getList: async (params?: DocumentHierarchyQuery) => {
    const res: any = await getDocumentHierarchyList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        type: item.type,
        parentId: item.parentId,
        level: item.level || 0,
        sortOrder: item.sortOrder || 0,
        status: mapStatusToFrontend(item.status),
        description: item.description || '',
        remarks: item.remarks || '',
        createTime: item.createdAt,
      }))
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getDocumentHierarchyStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total || 0,
        active: res.data.active || 0,
        inactive: res.data.inactive || 0,
        level1: res.data.level1 || 0,
        level2: res.data.level2 || 0,
        level3: res.data.level3 || 0,
      }
    }
    return { total: 0, active: 0, inactive: 0, level1: 0, level2: 0, level3: 0 }
  },

  search: async (form: any) => {
    const res: any = await getDocumentHierarchyList({
      keyword: form.keyword,
      type: form.type,
      status: form.status,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        type: item.type,
        parentId: item.parentId,
        level: item.level || 0,
        status: mapStatusToFrontend(item.status),
      }))
    }
    return []
  },

  save: async (data: any) => {
    const backendData = {
      ...data,
      status: mapStatusToBackend(data.status),
    }
    if (data.id) {
      return updateDocumentHierarchy(data.id, backendData)
    }
    return createDocumentHierarchy(backendData)
  },

  delete: deleteDocumentHierarchy,
}

/**
 * 初始化标准文档层级
 */
export function initializeDocumentHierarchy() {
  return request.post('/internal/document-hierarchies/initialize')
}

/**
 * 获取文档层级树
 */
export function getDocumentHierarchyTree() {
  return request.get('/internal/document-hierarchies/tree')
}

// ==================== 数据映射函数 ====================

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    active: '启用',
    inactive: '禁用',
    enabled: '启用',
    disabled: '禁用',
  }
  return map[status] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    '启用': 'active',
    '禁用': 'inactive',
  }
  return map[status] || status
}
