/**
 * 试剂管理 API - 真实后端接口
 * P1 业务核心模块
 */
import request from '@/utils/request'

// 试剂查询参数
export interface ReagentQuery {
  keyword?: string
  type?: string
  status?: string
  page?: number
  size?: number
}

// 试剂表单
export interface ReagentForm {
  id?: string
  code: string
  name: string
  type: string
  casNumber?: string
  specification?: string
  manufacturer?: string
  batchNumber?: string
  stockQuantity: number
  unit: string
  minStock?: number
  expiryDate?: string
  status?: string
}

// 库存记录表单
export interface StockRecordForm {
  id?: string
  reagentId: string
  type: 'IN' | 'OUT'
  quantity: number
  batchNumber?: string
  operator?: string
  remarks?: string
}

/**
 * 获取试剂列表
 */
export function getReagentList(params?: ReagentQuery) {
  return request.get('/internal/reagents', { params })
}

/**
 * 获取试剂统计
 */
export function getReagentStatistics() {
  return request.get('/internal/reagents/statistics')
}

/**
 * 获取试剂详情
 */
export function getReagentById(id: string) {
  return request.get(`/internal/reagents/${id}`)
}

/**
 * 创建试剂
 */
export function createReagent(data: ReagentForm) {
  return request.post('/internal/reagents', data)
}

/**
 * 更新试剂
 */
export function updateReagent(id: string, data: ReagentForm) {
  return request.put(`/internal/reagents/${id}`, data)
}

/**
 * 删除试剂
 */
export function deleteReagent(id: string) {
  return request.delete(`/internal/reagents/${id}`)
}

// ==================== 库存记录 ====================

/**
 * 获取库存记录列表
 */
export function getStockRecordList(params?: {
  reagentId?: string
  type?: string
  page?: number
  size?: number
}) {
  return request.get('/internal/reagents/records/list', { params })
}

/**
 * 创建库存记录（入库/出库）
 */
export function createStockRecord(data: StockRecordForm) {
  return request.post('/internal/reagents/records', data)
}

/**
 * 删除库存记录
 */
export function deleteStockRecord(id: string) {
  return request.delete(`/internal/reagents/records/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const reagentApi = {
  getList: async (params?: ReagentQuery) => {
    const res: any = await getReagentList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getReagentStatistics()
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        valid: res.data.valid || 0,
        expiring: res.data.expiring || 0,
        expired: res.data.expired || 0,
      }
    }
    return { total: 0, valid: 0, expiring: 0, expired: 0 }
  },

  search: async (form: any) => {
    const res: any = await getReagentList({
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
      return updateReagent(data.id, backendData)
    }
    return createReagent(backendData)
  },

  delete: deleteReagent,
}

export const stockRecordApi = {
  getList: async (params?: any) => {
    const res: any = await getStockRecordList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        batch_number: item.batchNumber || item.reagent?.code || '',
        name: item.reagent?.name || '',
        type: item.reagent?.type || '',
        quantity: item.quantity,
        unit: item.reagent?.unit || '',
        in_date: item.type === 'IN' ? item.createdAt?.split('T')[0] : '',
        out_date: item.type === 'OUT' ? item.createdAt?.split('T')[0] : '',
        operator: item.operator || '',
      }))
    }
    return []
  },

  saveInbound: async (data: any) => {
    return createStockRecord({
      reagentId: data.reagentId || data.id,
      type: 'IN',
      quantity: data.quantity,
      batchNumber: data.batch_number,
      operator: data.operator,
      remarks: data.remarks,
    })
  },

  saveOutbound: async (data: any) => {
    return createStockRecord({
      reagentId: data.reagentId || data.id,
      type: 'OUT',
      quantity: data.quantity,
      batchNumber: data.batch_number,
      operator: data.operator,
      remarks: data.remarks,
    })
  },

  delete: deleteStockRecord,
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
    cas_number: item.casNumber || '',
    specification: item.specification || '',
    manufacturer: item.manufacturer || '',
    batch_number: item.batchNumber || '',
    stock_quantity: item.stockQuantity || 0,
    unit: item.unit || '',
    min_stock: item.minStock || 0,
    expiry_date: item.expiryDate?.split('T')[0] || '',
    status: item.status,
    createTime: item.createdAt,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: any): ReagentForm {
  return {
    id: data.id,
    code: data.code,
    name: data.name,
    type: data.type,
    casNumber: data.cas_number,
    specification: data.specification,
    manufacturer: data.manufacturer,
    batchNumber: data.batch_number,
    stockQuantity: data.stock_quantity,
    unit: data.unit,
    minStock: data.min_stock,
    expiryDate: data.expiry_date,
    status: data.status,
  }
}
