/**
 * 质控管理 - 常量定义
 */
import type { QCPlan, QCResult } from '../types'

/** 计划状态标签 */
export const planStatuses: Record<string, string> = {
  ACTIVE: '活动',
  PAUSED: '暂停',
  EXPIRED: '已过期'
}

/** 质控水平标签 */
export const controlLevels: Record<string, string> = {
  LEVEL_1: '水平1',
  LEVEL_2: '水平2',
  LEVEL_3: '水平3'
}

/** 结果状态标签 */
export const resultStatuses: Record<string, string> = {
  IN_CONTROL: '在控',
  WARNING: '警告',
  OUT_OF_CONTROL: '失控'
}

/** 获取状态标签类型 */
export const getStatusType = (status: string): string => {
  const types: Record<string, string> = {
    ACTIVE: 'success',
    PAUSED: 'warning',
    EXPIRED: 'info'
  }
  return types[status] || 'info'
}

/** 获取控制状态样式类 */
export const getControlStatusClass = (status: string): string => {
  const classes: Record<string, string> = {
    IN_CONTROL: 'status-in-control',
    WARNING: 'status-warning',
    OUT_OF_CONTROL: 'status-out'
  }
  return classes[status] || ''
}

/** 计划表单验证规则 */
export const planFormRules = {
  batchNo: [{ required: true, message: '请输入计划编号', trigger: 'blur' }],
  testItem: [{ required: true, message: '请输入检测项目名称', trigger: 'blur' }]
}

/** 结果表单验证规则 */
export const resultFormRules = {
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  qcPlanId: [{ required: true, message: '请选择质控计划', trigger: 'change' }],
  result: [{ required: true, message: '请输入结果值', trigger: 'blur' }],
  operator: [{ required: true, message: '请输入操作者', trigger: 'blur' }]
}

/** 模拟质控计划数据 */
export const mockPlans: QCPlan[] = [
  { id: 1, batchNo: 'QC-2026-001', testItem: 'HE染色质控', methodology: '手工染色', level: 'LEVEL_2', targetValue: 95.0, sd: 2.5, frequency: '每日', status: 'ACTIVE' },
  { id: 2, batchNo: 'QC-2026-002', testItem: '免疫组化质控', methodology: '自动染色', level: 'LEVEL_1', targetValue: 92.5, sd: 3.0, frequency: '每日', status: 'ACTIVE' },
  { id: 3, batchNo: 'QC-2026-003', testItem: '特殊染色质控', methodology: '手工染色', level: 'LEVEL_2', targetValue: 88.0, sd: 4.0, frequency: '每周', status: 'PAUSED' },
  { id: 4, batchNo: 'QC-2025-012', testItem: 'PCR检测质控', methodology: '实时荧光定量', level: 'LEVEL_3', targetValue: 98.0, sd: 1.5, frequency: '每日', status: 'EXPIRED' }
]

/** 模拟质控结果数据 */
export const mockResults: QCResult[] = [
  { id: 1, date: '2026-03-19', testItem: 'HE染色质控', batchNo: 'QC-2026-001', result: 94.5, targetValue: 95.0, sd: 2.5, cv: 2.6, status: 'IN_CONTROL', operator: '张三' },
  { id: 2, date: '2026-03-19', testItem: '免疫组化质控', batchNo: 'QC-2026-002', result: 91.2, targetValue: 92.5, sd: 3.0, cv: 3.2, status: 'WARNING', operator: '李四' },
  { id: 3, date: '2026-03-18', testItem: 'HE染色质控', batchNo: 'QC-2026-001', result: 96.2, targetValue: 95.0, sd: 2.5, cv: 2.6, status: 'IN_CONTROL', operator: '张三' },
  { id: 4, date: '2026-03-18', testItem: '免疫组化质控', batchNo: 'QC-2026-002', result: 89.5, targetValue: 92.5, sd: 3.0, cv: 3.2, status: 'OUT_OF_CONTROL', operator: '王五' }
]

/** 图表配置 */
export const chartOption = {
  xAxis: { type: 'category', data: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
  yAxis: { type: 'value' },
  series: [{
    data: [820, 932, 901, 934, 1290, 1330, 1320, 1200, 1100, 1050],
    type: 'line',
    smooth: true
  }]
}
