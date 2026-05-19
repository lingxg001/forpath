// 风险管理 - 常量和数据

import type { RiskItem, RiskStats } from '../types'

// 可能性级别（从高到低）
export const probabilityLevels = ['极高', '高', '中', '低', '极低']

// 严重性级别（从左到右）
export const severityLevels = ['极低', '低', '中', '高', '极高']

// 风险等级映射
export const levelMap: Record<string, { label: string; type: string }> = {
  CRITICAL: { label: '极高风险', type: 'danger' },
  HIGH: { label: '高风险', type: 'warning' },
  MEDIUM: { label: '中风险', type: 'info' },
  LOW: { label: '低风险', type: 'success' }
}

// 状态映射
export const statusMap: Record<string, { label: string; type: string }> = {
  IDENTIFIED: { label: '已识别', type: 'info' },
  ASSESSED: { label: '已评估', type: 'primary' },
  MITIGATING: { label: '应对中', type: 'warning' },
  MONITORED: { label: '监控中', type: 'info' },
  CLOSED: { label: '已关闭', type: 'success' }
}

// 可能性标签类型
export const probabilityTypeMap: Record<string, string> = {
  '高': 'danger',
  '中': 'warning',
  '低': 'success'
}

// 严重性标签类型
export const severityTypeMap: Record<string, string> = {
  '高': 'danger',
  '中': 'warning',
  '低': 'success'
}

// 风险等级标签类型
export const riskLevelTypeMap: Record<string, string> = {
  '高风险': 'danger',
  '中风险': 'warning',
  '低风险': 'success'
}

// 状态标签类型
export const statusTypeMap: Record<string, string> = {
  '已识别': 'info',
  '处理中': 'warning',
  '已关闭': 'success'
}

// Mock 风险数据
export const mockRiskData: RiskItem[] = [
  {
    id: '1',
    riskNo: 'R-2024-001',
    code: 'R-2024-001',
    description: '显微镜设备可能发生故障导致检验延误，影响日常检测工作进度',
    category: '设备风险',
    probability: '中',
    impact: '高',
    severity: '高',
    level: 'HIGH',
    levelDescription: '高风险',
    status: 'IDENTIFIED',
    statusDescription: '已识别',
    mitigation: '定期维护设备，建立备用设备机制，与设备供应商签订快速响应维修协议',
    response: '定期维护设备，建立备用设备机制，与设备供应商签订快速响应维修协议',
    owner: '设备管理员',
    createTime: '2026-01-15T09:30:00',
    updateTime: '2026-01-15T09:30:00'
  },
  {
    id: '2',
    riskNo: 'R-2024-002',
    code: 'R-2024-002',
    description: '新员工培训不足可能影响检验质量，导致检测结果偏差',
    category: '人员风险',
    probability: '高',
    impact: '中',
    severity: '中',
    level: 'HIGH',
    levelDescription: '高风险',
    status: 'MITIGATING',
    statusDescription: '应对中',
    mitigation: '加强岗前培训，建立导师带徒制度，定期进行能力验证',
    response: '加强岗前培训，建立导师带徒制度，定期进行能力验证',
    owner: '质量负责人',
    createTime: '2026-01-18T14:20:00',
    updateTime: '2026-02-01T10:15:00'
  },
  {
    id: '3',
    riskNo: 'R-2024-003',
    code: 'R-2024-003',
    description: 'CNAS认证标准发生变更可能影响实验室资质，需要重新评估认证范围',
    category: '合规风险',
    probability: '低',
    impact: '严重',
    severity: '严重',
    level: 'HIGH',
    levelDescription: '高风险',
    status: 'MONITORED',
    statusDescription: '监控中',
    mitigation: '持续关注CNAS标准动态，参加相关培训，提前准备变更应对',
    response: '持续关注CNAS标准动态，参加相关培训，提前准备变更应对',
    owner: '质量经理',
    createTime: '2026-01-20T11:00:00',
    updateTime: '2026-02-10T16:45:00'
  },
  {
    id: '4',
    riskNo: 'R-2024-004',
    code: 'R-2024-004',
    description: '实验室空调系统故障可能影响样品储存条件，导致样品失效',
    category: '环境风险',
    probability: '低',
    impact: '高',
    severity: '高',
    level: 'MEDIUM',
    levelDescription: '中风险',
    status: 'ASSESSED',
    statusDescription: '已评估',
    mitigation: '安装备用空调系统，配置温湿度监控报警，建立样品转移预案',
    response: '安装备用空调系统，配置温湿度监控报警，建立样品转移预案',
    owner: '设施管理员',
    createTime: '2026-01-25T08:30:00',
    updateTime: '2026-02-05T09:20:00'
  },
  {
    id: '5',
    riskNo: 'R-2024-005',
    code: 'R-2024-005',
    description: '试剂耗材供应商交货延迟可能导致检测工作中断',
    category: '供应链风险',
    probability: '中',
    impact: '中',
    severity: '中',
    level: 'MEDIUM',
    levelDescription: '中风险',
    status: 'MITIGATING',
    statusDescription: '应对中',
    mitigation: '建立安全库存，开发备选供应商，签订长期供货协议',
    response: '建立安全库存，开发备选供应商，签订长期供货协议',
    owner: '采购主管',
    createTime: '2026-02-01T10:00:00',
    updateTime: '2026-02-15T14:30:00'
  },
  {
    id: '6',
    riskNo: 'R-2024-006',
    code: 'R-2024-006',
    description: '实验室信息系统故障可能导致数据丢失或无法追溯',
    category: '信息风险',
    probability: '低',
    impact: '严重',
    severity: '严重',
    level: 'HIGH',
    levelDescription: '高风险',
    status: 'IDENTIFIED',
    statusDescription: '已识别',
    mitigation: '定期数据备份，建立灾备系统，实施数据冗余存储',
    response: '定期数据备份，建立灾备系统，实施数据冗余存储',
    owner: 'IT管理员',
    createTime: '2026-02-05T13:45:00',
    updateTime: '2026-02-05T13:45:00'
  },
  {
    id: '7',
    riskNo: 'R-2024-007',
    code: 'R-2024-007',
    description: '关键岗位人员离职可能导致技术能力和经验流失',
    category: '人员风险',
    probability: '中',
    impact: '高',
    severity: '高',
    level: 'MEDIUM',
    levelDescription: '中风险',
    status: 'MONITORED',
    statusDescription: '监控中',
    mitigation: '建立人才梯队，实施知识管理，完善激励保留机制',
    response: '建立人才梯队，实施知识管理，完善激励保留机制',
    owner: '人力资源部',
    createTime: '2026-02-10T09:15:00',
    updateTime: '2026-02-20T11:30:00'
  },
  {
    id: '8',
    riskNo: 'R-2024-008',
    code: 'R-2024-008',
    description: '外部比对试验结果不满意可能影响实验室信誉',
    category: '质量风险',
    probability: '低',
    impact: '中',
    severity: '中',
    level: 'LOW',
    levelDescription: '低风险',
    status: 'CLOSED',
    statusDescription: '已关闭',
    mitigation: '加强内部质控，分析不满意原因，采取纠正措施',
    response: '加强内部质控，分析不满意原因，采取纠正措施',
    owner: '技术负责人',
    createTime: '2026-02-12T15:30:00',
    updateTime: '2026-02-28T10:00:00'
  }
]

// 默认统计数据
export const defaultStats: RiskStats = {
  total: 0,
  high: 0,
  medium: 0,
  low: 0
}

// 表单验证规则
export const formRules = {
  riskNo: [{ required: true, message: '请输入风险编号', trigger: 'blur' }],
  description: [{ required: true, message: '请输入风险描述', trigger: 'blur' }]
}
