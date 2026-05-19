// 部门管理类型定义 - 适配后端 API

export interface Department {
  id: string
  name: string
  code: string
  parentId?: string | null
  description?: string
  sortOrder: number
  status: 'active' | 'inactive'
  createdAt: string
  updatedAt: string
  children?: Department[]
  parent?: Department | null
  _count?: {
    personnel: number
  }
  // 前端展示用的额外字段
  departmentName?: string  // 兼容旧代码
  departmentCode?: string  // 兼容旧代码
  departmentType?: string  // 兼容旧代码
  level?: number
  managerName?: string
  phone?: string
  location?: string
  personnelCount?: number
}

export interface Personnel {
  id: string
  employeeNo: string
  name: string
  position?: string
  departmentId?: string
  status: string
  department?: {
    id: string
    name: string
    code: string
  }
}

export interface User {
  id: string
  username: string
  name?: string
}

export interface DeptForm {
  id: string | null
  name: string
  code: string
  parentId: string | null
  description: string
  sortOrder: number
  status: string
}

export interface PersonnelForm {
  userId: string | null
  position: string
  isPrimary: boolean
}

export interface Statistics {
  totalDepts: number
  totalPersonnel: number
  clinicalDepts: number
  functionalDepts: number
}
