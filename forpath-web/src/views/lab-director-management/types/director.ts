// 实验室主任类型定义

export interface Personnel {
  id: number
  name: string
  position?: string
  department?: string
}

export interface Director {
  id: number
  personnelId: number
  personnelName?: string
  name?: string
  title?: string
  position?: string
  department?: string
  appointmentDate?: string
  endDate?: string
  leaveDate?: string
  resignationDate?: string
  appointmentNo?: string
  authorities: string[]
  professionalBackground?: string
  managementScope?: string
  responsibilities?: string
  isCurrent: boolean
  status?: string
  avatar?: string
}

export interface DirectorForm {
  personnelId?: number
  appointmentDate: string
  authorities: string[]
  professionalBackground: string
  managementScope: string
  responsibilities: string
  isCurrent: number
  title: string
}

export interface StatItem {
  key: string
  label: string
  value: string | number
  icon: string
  iconClass: string
}

export interface DetailItem {
  key: string
  label: string
  value: string
}

export interface SearchForm {
  keyword?: string
  status?: string
}
