/**
 * 系统配置 API - 真实后端接口
 */
import request from '@/utils/request'

// 配置查询参数
export interface SystemConfigQuery {
  keyword?: string
  category?: string
  type?: string
  page?: number
  size?: number
}

// 配置表单
export interface SystemConfigForm {
  id?: string
  key: string
  value: string
  type?: string
  description?: string
  category?: string
}

/**
 * 获取配置列表
 */
export function getSystemConfigList(params?: SystemConfigQuery) {
  return request.get('/internal/system-config', { params })
}

/**
 * 获取配置分类
 */
export function getSystemConfigCategories() {
  return request.get('/internal/system-config/categories')
}

/**
 * 根据key获取配置
 */
export function getSystemConfigByKey(key: string) {
  return request.get(`/internal/system-config/key/${key}`)
}

/**
 * 获取配置详情
 */
export function getSystemConfigById(id: string) {
  return request.get(`/internal/system-config/${id}`)
}

/**
 * 创建配置
 */
export function createSystemConfig(data: SystemConfigForm) {
  return request.post('/internal/system-config', data)
}

/**
 * 更新配置
 */
export function updateSystemConfig(id: string, data: SystemConfigForm) {
  return request.put(`/internal/system-config/${id}`, data)
}

/**
 * 批量更新配置
 */
export function batchUpdateSystemConfig(configs: SystemConfigForm[]) {
  return request.put('/internal/system-config/batch', configs)
}

/**
 * 删除配置
 */
export function deleteSystemConfig(id: string) {
  return request.delete(`/internal/system-config/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const systemConfigApi = {
  getList: async (params?: SystemConfigQuery) => {
    const res: any = await getSystemConfigList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        key: item.key,
        value: item.value,
        type: item.type || 'STRING',
        description: item.description || '',
        category: item.category || 'GENERAL',
        createTime: item.createdAt,
      }))
    }
    return []
  },

  getCategories: async () => {
    const res: any = await getSystemConfigCategories()
    if (res.code === 200 && res.data) {
      return res.data
    }
    return []
  },

  getByKey: async (key: string) => {
    const res: any = await getSystemConfigByKey(key)
    if (res.code === 200 && res.data) {
      return res.data
    }
    return null
  },

  save: async (data: any) => {
    if (data.id) {
      return updateSystemConfig(data.id, data)
    }
    return createSystemConfig(data)
  },

  batchUpdate: batchUpdateSystemConfig,

  delete: deleteSystemConfig,
}
