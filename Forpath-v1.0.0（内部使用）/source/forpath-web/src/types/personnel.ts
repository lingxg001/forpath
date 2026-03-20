// 人员资质证书
export interface CertItem {
  name: string
  number: string
  issueDate: string
  expiryDate: string
}

// 人员数据
export interface Personnel {
  id: number
  name: string
  gender?: string
  birthMonth?: string
  idCard?: string
  code: string
  entryDate?: string
  dept: string
  post?: string
  position?: string
  education?: string
  degree?: string
  school?: string
  major?: string
  certs?: CertItem[]
  authItems?: string[]
  authDate?: string
  authExpiry?: string
  phone?: string
  email?: string
  remark?: string
  status: 'active' | 'training' | 'expiring' | 'expired' | 'inactive'
  createdAt?: string
  updatedAt?: string
}

// 人员表单数据
export interface PersonnelForm {
  name: string
  gender: string
  birthMonth: string
  idCard: string
  code: string
  entryDate: string
  dept: string
  post: string
  position: string
  education: string
  degree: string
  school: string
  major: string
  certs: CertItem[]
  authItems: string[]
  authDate: string
  authExpiry: string
  phone: string
  email: string
  remark: string
}

// 人员列表查询参数
export interface PersonnelQueryParams {
  page?: number
  size?: number
  name?: string
  department?: string
  position?: string
  status?: string
}

// API响应数据
export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

// 分页数据
export interface PageData<T> {
  list: T[]
  total: number
  page: number
  size: number
}
