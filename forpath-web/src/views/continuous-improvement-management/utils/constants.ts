// 持续改进管理 - 常量和数据

import type { ImprovementItem, PDCAStage, PDCADetail } from '../types'

// 类别选项
export const catOptions = ['流程优化', '质量提升', '成本控制', '效率提高']

// 状态选项
export const statusOptions = ['待启动', '进行中', '效果验证', '已完成']

// PDCA选项
export const pdcaOptions = [
  { key: 'plan', label: 'Plan 计划' },
  { key: 'do', label: 'Do 执行' },
  { key: 'check', label: 'Check 检查' },
  { key: 'act', label: 'Act 处理' }
] as const

// PDCA列表
export const pdcaList: PDCAStage[] = [
  { key: 'plan', name: 'Plan 计划', icon: 'EditPen', color: '#3b82f6' },
  { key: 'do', name: 'Do 执行', icon: 'VideoPlay', color: '#f59e0b' },
  { key: 'check', name: 'Check 检查', icon: 'Search', color: '#10b981' },
  { key: 'act', name: 'Act 处理', icon: 'RefreshRight', color: '#ef4444' }
]

// PDCA详情
export const pdcaDetails: Record<string, PDCADetail> = {
  plan: { title: 'Plan 计划', type: 'info', content: '识别改进机会，分析根本原因，制定具体的改进目标和行动计划。' },
  do: { title: 'Do 执行', type: 'warning', content: '按照计划实施改进措施，执行改进方案，收集过程数据。' },
  check: { title: 'Check 检查', type: 'success', content: '验证改进效果，对比分析改进前后的数据，评估是否达到预期目标。' },
  act: { title: 'Act 处理', type: 'error', content: '将有效的改进措施标准化，未解决的问题转入下一个PDCA循环。' }
}

// 类别图标和颜色
export const categoryMeta: Record<string, { icon: string; color: string }> = {
  '流程优化': { icon: 'Timer', color: 'linear-gradient(135deg,#0077b6,#00b4d8)' },
  '质量提升': { icon: 'TrendCharts', color: 'linear-gradient(135deg,#11998e,#38ef7d)' },
  '成本控制': { icon: 'Money', color: 'linear-gradient(135deg,#fc4a1a,#f7b733)' },
  '效率提高': { icon: 'Cpu', color: 'linear-gradient(135deg,#2193b0,#6dd5ed)' }
}

// 表格列配置
export const columns = [
  { prop: 'code', label: '编号', minWidth: 100, slot: 'code' },
  { prop: 'theme', label: '主题', minWidth: 140 },
  { prop: 'category', label: '类别', minWidth: 90, slot: 'category' },
  { prop: 'owner', label: '负责人', minWidth: 90 },
  { prop: 'status', label: '状态', minWidth: 90, slot: 'status', fixed: 'right' }
]

// 搜索字段
export const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索编号/主题', span: 6 },
  { 
    type: 'select', 
    prop: 'status', 
    placeholder: '状态', 
    span: 4, 
    options: [
      { label: '全部', value: '' },
      ...statusOptions.map(s => ({ label: s, value: s }))
    ] 
  }
]

// 表单验证规则
export const formRules = {
  code: [{ required: true, message: '请输入编号' }],
  category: [{ required: true, message: '请选择类别' }],
  theme: [{ required: true, message: '请输入主题' }],
  owner: [{ required: true, message: '请输入负责人' }],
  currentStatus: [{ required: true, message: '请输入现状' }],
  target: [{ required: true, message: '请输入目标' }],
  measures: [{ required: true, message: '请输入措施' }],
  pdcaStage: [{ required: true, message: '请选择阶段' }],
  startDate: [{ required: true, message: '请选择开始日期' }],
  deadline: [{ required: true, message: '请选择完成期限' }]
}

// Mock 数据
export const mockData: ImprovementItem[] = [
  {
    id: 1,
    code: 'IM-2024-001',
    category: '流程优化',
    theme: '检验流程优化',
    currentStatus: '检验报告审批流程繁琐，平均需要5个工作日',
    target: '简化审批流程，缩短至3个工作日',
    measures: '引入电子审批系统，优化审核节点',
    owner: '张三',
    pdcaStage: 'act',
    startDate: '2024-03-15',
    deadline: '2024-06-30',
    status: '已完成',
    beforeValue: '5天',
    afterValue: '2天',
    improvementPercent: 60
  },
  {
    id: 2,
    code: 'IM-2024-002',
    category: '质量提升',
    theme: '设备维护计划改进',
    currentStatus: '设备故障率较高，影响检测进度',
    target: '降低设备故障率至5%以下',
    measures: '实施预防性维护计划，定期保养',
    owner: '李四',
    pdcaStage: 'check',
    startDate: '2024-02-10',
    deadline: '2024-05-31',
    status: '效果验证',
    beforeValue: '12%',
    afterValue: '4%',
    improvementPercent: 67
  },
  {
    id: 3,
    code: 'IM-2024-003',
    category: '效率提高',
    theme: '报告审核流程简化',
    currentStatus: '人工审核耗时较长，容易出错',
    target: '引入自动审核，提高效率50%',
    measures: '开发智能审核系统，设置规则引擎',
    owner: '王五',
    pdcaStage: 'do',
    startDate: '2024-01-20',
    deadline: '2024-04-30',
    status: '进行中'
  },
  {
    id: 4,
    code: 'IM-2024-004',
    category: '成本控制',
    theme: '试剂耗材成本优化',
    currentStatus: '试剂库存积压，采购成本高',
    target: '降低试剂成本15%',
    measures: '优化采购计划，批量采购谈判',
    owner: '赵六',
    pdcaStage: 'plan',
    startDate: '2024-04-01',
    deadline: '2024-07-31',
    status: '待启动'
  }
]

// 默认表单
export const defaultForm = {
  id: null,
  code: '',
  category: '',
  theme: '',
  currentStatus: '',
  target: '',
  measures: '',
  owner: '',
  pdcaStage: 'plan' as const,
  status: '进行中',
  startDate: '',
  deadline: '',
  remarks: ''
}
