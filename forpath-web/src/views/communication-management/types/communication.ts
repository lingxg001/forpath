// 沟通管理类型定义

export interface Communication {
  id?: number
  communicationType: string
  communicationMethod: string
  subject: string
  content?: string
  targetObject?: string
  targetType: string
  initiatorName?: string
  initiatorId?: number | null
  priorityLevel: string
  status: string
  createdAt?: string
  createTime?: string
  replyDeadline?: string
  communicationDate?: string
  requiresReply?: boolean
  needReply?: boolean
  handlingDate?: string
  handlingResult?: string
}

export interface CommunicationForm {
  communicationType: string
  priorityLevel: string
  subject: string
  content: string
  communicationMethod: string
  targetType: string
  targetName: string
  initiatorId: number | null
  requiresReply: boolean
  replyDeadline: string
  communicationDate: string
}

export interface Personnel {
  id: number
  name: string
  position: string
}

export interface Meeting {
  name: string
  description: string
  status: string
}

export interface CalendarDay {
  date: number | string
  isCurrentMonth: boolean
  isToday: boolean
  hasEvent: boolean
}

export interface Filters {
  keyword: string
  type: string
  priority: string
  status: string
}

export interface Pagination {
  currentPage: number
  pageSize: number
  total: number
}

export interface Statistics {
  total: number
  pending: number
  overdue: number
  completed: number
}
