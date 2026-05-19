// 风险管理 - 类型定义

// 风险项目
export interface RiskItem {
  id: string
  riskNo: string
  code: string
  description: string
  category: string
  probability: string
  impact: string
  severity: string
  level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  levelDescription: string
  status: 'IDENTIFIED' | 'ASSESSED' | 'MITIGATING' | 'MONITORED' | 'CLOSED'
  statusDescription: string
  mitigation: string
  response: string
  owner: string
  createTime: string
  updateTime: string
  riskDesc?: string
  riskLevel?: string
}

// 风险表单
export interface RiskForm {
  id: string
  riskNo: string
  code: string
  description: string
  riskDesc: string
  category: string
  probability: string
  severity: string
  impact: string
  level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  riskLevel: string
  status: 'IDENTIFIED' | 'ASSESSED' | 'MITIGATING' | 'MONITORED' | 'CLOSED'
  mitigation: string
  response: string
  owner: string
}

// 矩阵单元格
export interface MatrixCell {
  probability: string
  severity: string
  level: 'high' | 'medium' | 'low'
  levelText: string
  risks: RiskItem[]
}

// 矩阵行
export interface MatrixRow {
  probability: string
  cells: MatrixCell[]
}

// 统计数据
export interface RiskStats {
  total: number
  high: number
  medium: number
  low: number
}
