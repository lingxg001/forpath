/**
 * 实验室负责人管理 API - 真实后端接口
 */
import request from '@/utils/request'

// 实验室负责人查询参数
export interface LabDirectorQuery {
  keyword?: string
  status?: string
  departmentId?: string
  page?: number
  size?: number
}

// 实验室负责人表单数据
export interface LabDirectorForm {
  id?: string
  name: string
  employeeId: string
  departmentId: string
  position: string
  phone?: string
  email?: string
  qualification?: string
  appointmentDate: string
  expiryDate?: string
  status?: string
  remarks?: string
}

/**
 * 获取实验室负责人列表
 */
export function getLabDirectorList(params?: LabDirectorQuery) {
  return request.get('/internal/lab-directors', { params })
}

/**
 * 获取实验室负责人统计
 */
export function getLabDirectorStatistics() {
  return request.get('/internal/lab-directors/statistics')
}

/**
 * 获取实验室负责人详情
 */
export function getLabDirectorById(id: string) {
  return request.get(`/internal/lab-directors/${id}`)
}

/**
 * 创建实验室负责人
 */
export function createLabDirector(data: LabDirectorForm) {
  return request.post('/internal/lab-directors', data)
}

/**
 * 更新实验室负责人
 */
export function updateLabDirector(id: string, data: LabDirectorForm) {
  return request.put(`/internal/lab-directors/${id}`, data)
}

/**
 * 删除实验室负责人
 */
export function deleteLabDirector(id: string) {
  return request.delete(`/internal/lab-directors/${id}`)
}

// ==================== API 对象导出（兼容旧代码） ====================

export const labDirectorApi = {
  getList: async (params?: LabDirectorQuery) => {
    const res: any = await getLabDirectorList(params)
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map(convertBackendToFrontend)
    }
    return []
  },

  getStatistics: async () => {
    const res: any = await getLabDirectorStatistics()
    if (res.code === 200) {
      return {
        total: res.data.total || 0,
        active: res.data.active || 0,
        inactive: res.data.inactive || 0,
        expiringSoon: res.data.expiringSoon || 0,
      }
    }
    return { total: 0, active: 0, inactive: 0, expiringSoon: 0 }
  },

  getById: async (id: string) => {
    const res: any = await getLabDirectorById(id)
    if (res.code === 200 && res.data) {
      return convertBackendToFrontend(res.data)
    }
    return null
  },

  create: async (data: any) => {
    const backendData = convertFrontendToBackend(data)
    return createLabDirector(backendData)
  },

  update: async (id: string, data: any) => {
    const backendData = convertFrontendToBackend(data)
    return updateLabDirector(id, backendData)
  },

  delete: deleteLabDirector,
}

// ==================== 数据转换函数 ====================

/**
 * 后端数据 -> 前端格式
 */
function convertBackendToFrontend(item: any) {
  return {
    id: item.id,
    name: item.name,
    employeeId: item.employeeId,
    departmentId: item.departmentId,
    department: item.department || { name: '' },
    position: item.position,
    phone: item.phone || '',
    email: item.email || '',
    qualification: item.qualification || '',
    appointmentDate: item.appointmentDate?.split('T')[0] || '',
    expiryDate: item.expiryDate?.split('T')[0] || '',
    status: item.status || 'ACTIVE',
    remarks: item.remarks || '',
    createTime: item.createdAt,
    updateTime: item.updatedAt,
  }
}

/**
 * 前端数据 -> 后端格式
 */
function convertFrontendToBackend(data: any): any {
  return {
    id: data.id,
    personnelId: data.personnelId || data.employeeId || '',
    personnelName: data.personnelName || data.name || '',
    title: data.title || data.position || '',
    department: data.department,
    appointmentDate: data.appointmentDate,
    appointmentNo: data.appointmentNo,
    authorities: data.authorities,
    isCurrent: data.isCurrent ?? true,
    status: data.status || 'ACTIVE',
    avatar: data.avatar,
    phone: data.phone,
    email: data.email,
  }
}
