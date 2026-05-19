import type { Personnel, Agreement, Statistics } from '../types'

// Mock 开关
export const USE_MOCK = false

// localStorage key
export const STORAGE_KEY = 'mockConfidentialityAgreements'

// Mock 人员列表
export const MOCK_PERSONNEL: Personnel[] = [
  { id: 1, name: '张主任', position: '主任医师' },
  { id: 2, name: '李副主任', position: '副主任医师' },
  { id: 3, name: '王医生', position: '主治医师' },
  { id: 4, name: '刘技师', position: '主管技师' },
  { id: 5, name: '陈技师', position: '技师' },
  { id: 6, name: '赵医生', position: '住院医师' },
  { id: 7, name: '孙技师', position: '技师' },
  { id: 8, name: '周质控', position: '质控员' }
]

// 协议类型选项
export const AGREEMENT_TYPE_OPTIONS = [
  { label: '综合保密协议', value: 'COMPREHENSIVE' },
  { label: '患者隐私保密协议', value: 'PATIENT_PRIVACY' },
  { label: '数据安全保密协议', value: 'DATA_SECURITY' },
  { label: '知识产权保护协议', value: 'IP_PROTECTION' },
  { label: '员工保密协议', value: 'EMPLOYEE_CONFIDENTIALITY' }
]

// 有效期类型选项
export const VALIDITY_TYPE_OPTIONS = [
  { label: '聘用期内有效', value: 'EMPLOYMENT_PERIOD' },
  { label: '固定期限', value: 'FIXED_TERM' },
  { label: '永久有效', value: 'PERMANENT' }
]

// 默认统计数据
export const DEFAULT_STATISTICS: Statistics = {
  totalAgreements: 0,
  activeCount: 0,
  pendingCount: 0,
  expiringCount: 0
}

// 默认协议数据
export const DEFAULT_AGREEMENTS: Agreement[] = [
  {
    id: 1,
    agreementNo: 'CONF-2026-001',
    personnelId: 1,
    personnelName: '张三',
    position: '技师',
    department: '技术组',
    agreementType: 'EMPLOYEE',
    signDate: '2025-01-15',
    expiryDate: '2027-01-15',
    status: 'ACTIVE',
    remarks: '正式员工保密协议'
  },
  {
    id: 2,
    agreementNo: 'CONF-2026-002',
    personnelId: 2,
    personnelName: '李四',
    position: '医师',
    department: '诊断组',
    agreementType: 'EMPLOYEE',
    signDate: '2025-02-20',
    expiryDate: '2027-02-20',
    status: 'ACTIVE',
    remarks: '正式员工保密协议'
  },
  {
    id: 3,
    agreementNo: 'CONF-2026-003',
    personnelId: 4,
    personnelName: '实习生赵六',
    position: '实习生',
    department: '技术组',
    agreementType: 'TRAINEE',
    signDate: '2025-03-01',
    expiryDate: '2025-12-31',
    status: 'ACTIVE',
    remarks: '实习生保密协议'
  }
]
