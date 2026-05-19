/**
 * 设备管理 API - 真实后端接口
 * P1 设备资源模块
 */
import request from '@/utils/request'
import type { ApiResponse, PageData } from '@/types/common'

// 设备列表查询参数
export interface EquipmentQuery {
  keyword?: string
  status?: string
  category?: string
  page?: number
  size?: number
}

// 设备表单数据
export interface EquipmentForm {
  id?: string
  code: string
  name: string
  model?: string
  manufacturer?: string
  serialNumber?: string
  location?: string
  departmentId?: string
  purchaseDate?: string
  price?: number
  supplier?: string
  warrantyDate?: string
  specifications?: string
  calibrationCycle?: number
  nextCalibration?: string
  calibrationCertNo?: string
  maintenanceCycle?: number
  nextMaintenance?: string
  remarks?: string
}

// 校准记录表单
export interface CalibrationForm {
  id?: string
  equipmentId: string
  date: string
  result: 'pass' | 'fail'
  certNo?: string
  institution?: string
  cost?: number
  nextDate?: string
  operator?: string
  remarks?: string
}

// 维护记录表单
export interface MaintenanceForm {
  id?: string
  equipmentId: string
  date: string
  type: 'routine' | 'periodic'
  content: string
  result: 'normal' | 'abnormal'
  nextDate?: string
  operator?: string
  remarks?: string
}

// 维修记录表单
export interface RepairForm {
  id?: string
  equipmentId: string
  reportDate: string
  faultDesc: string
  repairDate?: string
  repairContent?: string
  cost?: number
  result?: 'fixed' | 'unfixed'
  repairman?: string
  remarks?: string
}

/**
 * 获取设备列表
 */
export function getEquipmentList(params?: EquipmentQuery): Promise<ApiResponse<PageData<Record<string, unknown>>>> {
  return request.get('/internal/equipment', { params })
}

/**
 * 获取设备统计
 */
export function getEquipmentStatistics(): Promise<ApiResponse<Record<string, unknown>>> {
  return request.get('/internal/equipment/statistics')
}

/**
 * 获取设备详情
 */
export function getEquipmentById(id: string): Promise<ApiResponse<Record<string, unknown>>> {
  return request.get(`/internal/equipment/${id}`)
}

/**
 * 创建设备
 */
export function createEquipment(data: EquipmentForm) {
  return request.post('/internal/equipment', data)
}

/**
 * 更新设备
 */
export function updateEquipment(id: string, data: EquipmentForm) {
  return request.put(`/internal/equipment/${id}`, data)
}

/**
 * 删除设备
 */
export function deleteEquipment(id: string) {
  return request.delete(`/internal/equipment/${id}`)
}

// ==================== 校准记录 ====================

/**
 * 获取校准记录列表
 */
export function getCalibrationList(params?: { equipmentId?: string; page?: number; size?: number }): Promise<ApiResponse<PageData<Record<string, unknown>>>> {
  return request.get('/internal/equipment/calibrations/list', { params })
}

/**
 * 创建校准记录
 */
export function createCalibration(data: CalibrationForm) {
  return request.post('/internal/equipment/calibrations', data)
}

/**
 * 删除校准记录
 */
export function deleteCalibration(id: string) {
  return request.delete(`/internal/equipment/calibrations/${id}`)
}

// ==================== 维护记录 ====================

/**
 * 获取维护记录列表
 */
export function getMaintenanceList(params?: { equipmentId?: string; page?: number; size?: number }): Promise<ApiResponse<PageData<Record<string, unknown>>>> {
  return request.get('/internal/equipment/maintenances/list', { params })
}

/**
 * 创建维护记录
 */
export function createMaintenance(data: MaintenanceForm) {
  return request.post('/internal/equipment/maintenances', data)
}

/**
 * 删除维护记录
 */
export function deleteMaintenance(id: string) {
  return request.delete(`/internal/equipment/maintenances/${id}`)
}

// ==================== 维修记录 ====================

/**
 * 获取维修记录列表
 */
export function getRepairList(params?: { equipmentId?: string; page?: number; size?: number }): Promise<ApiResponse<PageData<Record<string, unknown>>>> {
  return request.get('/internal/equipment/repairs/list', { params })
}

/**
 * 创建维修记录
 */
export function createRepair(data: RepairForm) {
  return request.post('/internal/equipment/repairs', data)
}

/**
 * 更新维修记录
 */
export function updateRepair(id: string, data: Partial<RepairForm>) {
  return request.put(`/internal/equipment/repairs/${id}`, data)
}

/**
 * 删除维修记录
 */
export function deleteRepair(id: string) {
  return request.delete(`/internal/equipment/repairs/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const equipmentApi = {
  getList: async (params?: EquipmentQuery) => {
    const res = await getEquipmentList(params)
    // 转换后端数据为前端格式
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  getStatistics: async () => {
    const res = await getEquipmentStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total,
        normal: res.data.normal,
        maintenance: res.data.maintenance,
        calibration: res.data.scrapped + res.data.repair,
        retired: res.data.scrapped,
        calibrationDue: res.data.calibrationDue,
        alertCount: res.data.alertCount,
      }
    }
    return { total: 0, normal: 0, maintenance: 0, calibration: 0, retired: 0, calibrationDue: 0, alertCount: 0 }
  },

  search: async (form: Record<string, unknown>) => {
    const res = await getEquipmentList({
      keyword: (form as Record<string, unknown>).keyword as string,
      status: (form as Record<string, unknown>).status as string,
      category: (form as Record<string, unknown>).category as string,
      size: 999,
    })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  save: async (data: Record<string, unknown> & { id?: string }) => {
    const backendData = convertFrontendToBackend(data)
    if (data.id) {
      return updateEquipment(data.id, backendData)
    }
    return createEquipment(backendData)
  },

  delete: deleteEquipment,
}

export const calibrationApi = {
  getList: async (params?: Record<string, unknown>) => {
    const res = await getCalibrationList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: Record<string, unknown>) => ({
        id: item.id,
        calibrationCode: item.certNo || `CAL-${item.id.slice(-6)}`,
        equipmentName: item.equipment?.name || '',
        calibrationType: '定期校准',
        calibrationDate: item.date?.split('T')[0] || '',
        nextCalibrationDate: item.nextDate?.split('T')[0] || '',
        calibrationOrg: item.institution || '',
        calibrationResult: item.result === 'pass' ? '合格' : '不合格',
      }))
    }
    return []
  },

  search: async (form: Record<string, unknown>) => {
    const res = await getCalibrationList({
      equipmentId: (form as Record<string, unknown>).equipmentId as string,
      size: 999,
    })
    let list = res.data?.list || []
    if (form.keyword) {
      list = list.filter((item: Record<string, unknown>) =>
        item.equipment?.name?.includes(form.keyword) || item.certNo?.includes(form.keyword)
      )
    }
    if (form.result) {
      list = list.filter((item: Record<string, unknown>) => item.result === form.result)
    }
    return list.map((item: Record<string, unknown>) => ({
      id: item.id,
      calibrationCode: item.certNo || `CAL-${item.id.slice(-6)}`,
      equipmentName: item.equipment?.name || '',
      calibrationType: '定期校准',
      calibrationDate: item.date?.split('T')[0] || '',
      nextCalibrationDate: item.nextDate?.split('T')[0] || '',
      calibrationOrg: item.institution || '',
      calibrationResult: item.result === 'pass' ? '合格' : '不合格',
    }))
  },

  save: async (data: Record<string, unknown>) => {
    return createCalibration({
      equipmentId: data.equipmentId,
      date: data.calibrationDate,
      result: data.calibrationResult === '合格' ? 'pass' : 'fail',
      certNo: data.certificateNo,
      institution: data.calibrationOrg,
      cost: data.cost,
      nextDate: data.nextCalibrationDate,
      operator: data.operator,
      remarks: data.remarks,
    })
  },

  delete: deleteCalibration,
}

export const maintenanceApi = {
  getList: async (params?: Record<string, unknown>) => {
    const res = await getMaintenanceList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: Record<string, unknown>) => ({
        id: item.id,
        maintenanceCode: `MNT-${item.id.slice(-6)}`,
        equipmentName: item.equipment?.name || '',
        maintenanceType: item.type === 'routine' ? '日常维护' : '定期保养',
        maintenanceDate: item.date?.split('T')[0] || '',
        faultDescription: item.remarks || '',
        maintenanceResult: item.result === 'normal' ? '正常' : '异常',
        affectsResults: false,
      }))
    }
    return []
  },

  search: async (form: Record<string, unknown>) => {
    const res = await getMaintenanceList({
      equipmentId: (form as Record<string, unknown>).equipmentId as string,
      size: 999,
    })
    let list = res.data?.list || []
    if (form.keyword) {
      list = list.filter((item: Record<string, unknown>) => item.equipment?.name?.includes(form.keyword))
    }
    if (form.type) {
      list = list.filter((item: Record<string, unknown>) => item.type === form.type)
    }
    return list.map((item: Record<string, unknown>) => ({
      id: item.id,
      maintenanceCode: `MNT-${item.id.slice(-6)}`,
      equipmentName: item.equipment?.name || '',
      maintenanceType: item.type === 'routine' ? '日常维护' : '定期保养',
      maintenanceDate: item.date?.split('T')[0] || '',
      faultDescription: item.remarks || '',
      maintenanceResult: item.result === 'normal' ? '正常' : '异常',
      affectsResults: false,
    }))
  },

  save: async (data: Record<string, unknown>) => {
    return createMaintenance({
      equipmentId: data.equipmentId,
      date: data.maintenanceDate,
      type: data.maintenanceType === '日常维护' ? 'routine' : 'periodic',
      content: data.content || data.faultDescription || '',
      result: data.maintenanceResult === '正常' ? 'normal' : 'abnormal',
      nextDate: data.nextMaintenanceDate,
      operator: data.operator,
      remarks: data.remarks,
    })
  },

  delete: deleteMaintenance,
}

// ==================== Alert 提醒记录 ====================

/**
 * 获取到期提醒列表
 * 基于设备列表中的校准到期日期计算
 */
export const alertApi = {
  getList: async () => {
    const res = await getEquipmentList({ size: 999 })
    if (res.code === 200 && res.data?.list) {
      const alerts: Record<string, unknown>[] = []
      const now = new Date()
      const alertTime = 30 * 24 * 60 * 60 * 1000 // 30天

      res.data.list.forEach((item) => {
        // 检查校准到期
        if (item.nextCalibration) {
          const dueDate = new Date(item.nextCalibration)
          const daysRemaining = Math.ceil((dueDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
          
          if (daysRemaining <= 30) {
            alerts.push({
              id: `CAL-${item.id}`,
              asset_code: item.code,
              name: item.name,
              equipment_category: 'EQUIPMENT',
              location: item.location || '',
              responsible_person: item.department?.name || '',
              alertType: 'CALIBRATION',
              dueDate: item.nextCalibration.split('T')[0],
              daysRemaining,
            })
          }
        }
        
        // 检查维护到期（如果有 nextMaintenance 字段）
        if (item.nextMaintenance) {
          const dueDate = new Date(item.nextMaintenance)
          const daysRemaining = Math.ceil((dueDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
          
          if (daysRemaining <= 30) {
            alerts.push({
              id: `MNT-${item.id}`,
              asset_code: item.code,
              name: item.name,
              equipment_category: 'EQUIPMENT',
              location: item.location || '',
              responsible_person: item.department?.name || '',
              alertType: 'MAINTENANCE',
              dueDate: item.nextMaintenance.split('T')[0],
              daysRemaining,
            })
          }
        }
      })

      // 按剩余天数排序
      alerts.sort((a, b) => a.daysRemaining - b.daysRemaining)
      return alerts
    }
    return []
  },

  search: async (form: Record<string, unknown>) => {
    const list = await alertApi.getList()
    let filtered = list
    
    if (form.keyword) {
      filtered = filtered.filter((a) => {
        return (a as Record<string, unknown>).name?.includes(form.keyword as string) || (a as Record<string, unknown>).asset_code?.includes(form.keyword as string)
      })
    }
    if (form.alertType) {
      filtered = filtered.filter((a) => (a as Record<string, unknown>).alertType === form.alertType)
    }
    if (form.urgency === 'OVERDUE') {
      filtered = filtered.filter((a: Record<string, unknown>) => (a.daysRemaining as number) < 0)
    } else if (form.urgency === 'URGENT') {
      filtered = filtered.filter((a: Record<string, unknown>) => { const d = a.daysRemaining as number; return d >= 0 && d <= 7 })
    } else if (form.urgency === 'WARNING') {
      filtered = filtered.filter((a: Record<string, unknown>) => { const d = a.daysRemaining as number; return d > 7 && d <= 30 })
    }
    return filtered
  },
}

// 验证记录使用维修记录模拟（因为后端没有验证记录表）
export const verificationApi = {
  getList: async () => {
    const res = await getRepairList({ size: 999 })
    if (res.code === 200 && res.data?.list) {
      return res.data.list
        .filter((item: Record<string, unknown>) => item.result === 'fixed')
        .map((item: Record<string, unknown>) => ({
          id: item.id,
          recordNo: `VER-${item.id.slice(-6)}`,
          equipmentName: item.equipment?.name || '',
          triggerReason: item.faultDesc || '维修后验证',
          verificationDate: item.repairDate?.split('T')[0] || '',
          result: 'PASS',
          status: 'APPROVED',
        }))
    }
    return []
  },

  search: async (form: Record<string, unknown>) => {
    const res = await getRepairList({ size: 999 })
    let list = res.data?.list || []
    if (form.keyword) {
      list = list.filter((item: Record<string, unknown>) =>
        (item.equipment as Record<string, unknown>)?.name?.includes(form.keyword as string) || item.faultDesc?.includes(form.keyword as string)
      )
    }
    return list
      .filter((item: Record<string, unknown>) => item.result === 'fixed')
      .map((item: Record<string, unknown>) => ({
        id: item.id,
        recordNo: `VER-${item.id.slice(-6)}`,
        equipmentName: item.equipment?.name || '',
        triggerReason: item.faultDesc || '维修后验证',
        verificationDate: item.repairDate?.split('T')[0] || '',
        result: 'PASS',
        status: 'APPROVED',
      }))
  },

  save: async (data: Record<string, unknown>) => {
    // 验证记录通过创建维修记录并标记为已完成来模拟
    return createRepair({
      equipmentId: data.equipmentId,
      reportDate: data.verificationDate,
      faultDesc: data.triggerReason || '设备验证',
      repairDate: data.verificationDate,
      repairContent: data.remarks || '验证通过',
      result: 'fixed',
      remarks: data.remarks,
    })
  },

  delete: deleteRepair,
}

// ==================== 数据转换函数 ====================

/**
 * 后端数据 -> 前端格式
 */
function convertBackendToFrontend(item: Record<string, unknown>) {
  return {
    id: item.id,
    asset_code: item.code,
    name: item.name,
    equipment_category: 'EQUIPMENT',
    model: item.model || '',
    manufacturer: item.manufacturer || '',
    serial_number: item.serialNumber || '',
    location: item.location || '',
    department: item.department || { name: '' },
    responsible_person: '',
    status: mapBackendStatus(item.status),
    purchase_date: item.purchaseDate?.split('T')[0] || '',
    warranty_expiry: item.warrantyDate?.split('T')[0] || '',
    nextCalibrationDate: item.nextCalibration?.split('T')[0] || '',
    calibration_cycle: item.calibrationCycle || 12,
    maintenance_cycle: item.maintenanceCycle || 6,
    technical_params: item.specifications || '',
    application_scope: '',
    _count: item._count,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: Record<string, unknown>): EquipmentForm {
  return {
    id: data.id,
    code: data.asset_code,
    name: data.name,
    model: data.model,
    manufacturer: data.manufacturer,
    serialNumber: data.serial_number,
    location: data.location,
    departmentId: data.departmentId,
    purchaseDate: data.purchase_date,
    price: data.price,
    supplier: data.supplier,
    warrantyDate: data.warranty_expiry,
    specifications: data.technical_params,
    calibrationCycle: data.calibration_cycle,
    nextCalibration: data.nextCalibrationDate,
    calibrationCertNo: data.calibrationCertNo,
    maintenanceCycle: data.maintenance_cycle,
    nextMaintenance: data.nextMaintenanceDate,
    remarks: data.description,
  }
}

/**
 * 状态映射：后端 -> 前端
 */
function mapBackendStatus(status: string): string {
  const statusMap: Record<string, string> = {
    normal: 'IN_USE',
    maintenance: 'MAINTENANCE',
    repair: 'CALIBRATION',
    scrapped: 'RETIRED',
  }
  return statusMap[status] || status
}
