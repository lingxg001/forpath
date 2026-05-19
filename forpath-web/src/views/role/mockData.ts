export interface Role {
  id: number
  code: string
  name: string
  description?: string
  status?: string
  permissionIds?: number[]
  userCount?: number
  createdAt?: string
}

export interface Permission {
  id: number
  code: string
  name: string
  resource?: string
  description?: string
}

export interface User {
  id: number
  username: string
  name?: string
  roleId?: number
  department?: string
  status?: string
}

export const roles: Role[] = [
  { id: 1, code: 'ADMIN', name: '系统管理员', description: '系统最高权限', status: 'ACTIVE', permissionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], userCount: 2, createdAt: '2024-01-01' },
  { id: 2, code: 'DIRECTOR', name: '实验室主任', description: '实验室管理权限', status: 'ACTIVE', permissionIds: [3, 4, 5, 6, 7, 8], userCount: 1, createdAt: '2024-01-01' },
  { id: 3, code: 'DOCTOR', name: '医生', description: '诊断和报告权限', status: 'ACTIVE', permissionIds: [5, 6, 7], userCount: 5, createdAt: '2024-01-01' },
  { id: 4, code: 'TECHNICIAN', name: '技师', description: '检测操作权限', status: 'ACTIVE', permissionIds: [6, 7], userCount: 8, createdAt: '2024-01-01' },
  { id: 5, code: 'QC', name: '质控员', description: '质控管理权限', status: 'ACTIVE', permissionIds: [4, 6, 7, 8], userCount: 2, createdAt: '2024-01-01' }
]

export const permissions: Permission[] = [
  { id: 1, code: 'USER_MANAGE', name: '用户管理', resource: '系统管理', description: '管理系统用户' },
  { id: 2, code: 'ROLE_MANAGE', name: '角色管理', resource: '系统管理', description: '管理系统角色' },
  { id: 3, code: 'PERMISSION_MANAGE', name: '权限管理', resource: '系统管理', description: '管理系统权限' },
  { id: 4, code: 'QC_MANAGE', name: '质控管理', resource: '质量管理', description: '管理质控数据' },
  { id: 5, code: 'REPORT_VIEW', name: '报告查看', resource: '报告管理', description: '查看检验报告' },
  { id: 6, code: 'REPORT_CREATE', name: '报告创建', resource: '报告管理', description: '创建检验报告' },
  { id: 7, code: 'REPORT_EDIT', name: '报告编辑', resource: '报告管理', description: '编辑检验报告' },
  { id: 8, code: 'DATA_EXPORT', name: '数据导出', resource: '数据管理', description: '导出系统数据' },
  { id: 9, code: 'SYSTEM_CONFIG', name: '系统配置', resource: '系统管理', description: '配置系统参数' },
  { id: 10, code: 'LOG_VIEW', name: '日志查看', resource: '系统管理', description: '查看操作日志' }
]

export const users: User[] = [
  { id: 1, username: 'admin', name: '系统管理员', roleId: 1, status: 'ACTIVE' },
  { id: 2, username: 'director', name: '王主任', roleId: 2, status: 'ACTIVE' },
  { id: 3, username: 'doctor1', name: '张医生', roleId: 3, status: 'ACTIVE' },
  { id: 4, username: 'doctor2', name: '李医生', roleId: 3, status: 'ACTIVE' },
  { id: 5, username: 'tech1', name: '陈技师', roleId: 4, status: 'ACTIVE' },
  { id: 6, username: 'tech2', name: '刘技师', roleId: 4, status: 'ACTIVE' },
  { id: 7, username: 'qc1', name: '赵质控', roleId: 5, status: 'ACTIVE' }
]
