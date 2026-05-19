export interface AuditItem {
  id?: number
  auditNo: string
  auditType: string
  scope: string
  auditDate: string
  auditor: string
  status: '待执行' | '进行中' | '已完成'
  findings: number
  correctiveAction: string
  leader: string
  ncCount: number
  description: string
  conclusion?: string
}

export interface Stats {
  total: number
  annual: number
  monthly: number
  special: number
  pending: number
  inprogress: number
  completed: number
  totalFindings: number
}
