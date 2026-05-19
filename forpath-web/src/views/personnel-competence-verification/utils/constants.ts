// 人员能力验证 - 常量定义

import type { CompetenceItem } from '../types'

// 能力项列表
export const competenceItems: CompetenceItem[] = [
  { id: 'diagnosis', name: '病理诊断', category: '诊断' },
  { id: 'frozen', name: '术中冰冻', category: '诊断' },
  { id: 'cytology', name: '细胞学检查', category: '诊断' },
  { id: 'ihc', name: '免疫组化', category: '技术' },
  { id: 'molecular', name: '分子病理', category: '技术' },
  { id: 'sampling', name: '取材技术', category: '技术' },
  { id: 'sectioning', name: '制片技术', category: '技术' },
  { id: 'staining', name: '染色技术', category: '技术' },
  { id: 'quality', name: '质控管理', category: '管理' },
  { id: 'safety', name: '生物安全', category: '管理' }
]

// 部门选项
export const deptOptions = [
  { label: '全部', value: '' },
  { label: '诊断组', value: '诊断组' },
  { label: '技术组', value: '技术组' },
  { label: '细胞室', value: '细胞室' },
  { label: '免疫组化', value: '免疫组化' },
  { label: '分子病理', value: '分子病理' }
]

// 验证方法选项
export const methodOptions = [
  { label: '全部', value: '' },
  { label: '盲样测试', value: '盲样测试' },
  { label: '留样再测', value: '留样再测' },
  { label: '人员比对', value: '人员比对' },
  { label: '监督评审', value: '监督评审' }
]

// 状态选项
export const statusOptions = [
  { label: '全部', value: '' },
  { label: '合格', value: '合格' },
  { label: '需改进', value: '需改进' },
  { label: '不合格', value: '不合格' }
]

// 结论选项
export const conclusionOptions = [
  { label: '合格', value: '合格' },
  { label: '需改进', value: '需改进' },
  { label: '不合格', value: '不合格' }
]

// 表单验证规则
export const formRules = {
  personnelId: [{ required: true, message: '请选择人员', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  item: [{ required: true, message: '请选择能力项', trigger: 'change' }],
  method: [{ required: true, message: '请选择验证方法', trigger: 'change' }],
  standard: [{ required: true, message: '请输入评判标准', trigger: 'blur' }],
  result: [{ required: true, message: '请输入验证结果', trigger: 'blur' }],
  assessor: [{ required: true, message: '请输入评估人', trigger: 'blur' }]
}

// 进度条颜色
export const progressColors = [
  { color: '#ef4444', percentage: 60 },
  { color: '#f59e0b', percentage: 80 },
  { color: '#10b981', percentage: 100 }
]

// 方法标签类型映射
export const methodTypeMap: Record<string, 'success' | 'warning' | 'info' | 'primary'> = {
  '盲样测试': 'success',
  '留样再测': 'warning',
  '人员比对': 'info',
  '监督评审': 'primary'
}

// 等级样式映射
export const levelClassMap: Record<string, string> = {
  'excellent': 'level-excellent',
  'good': 'level-good',
  'competent': 'level-competent',
  'needs-improvement': 'level-needs-improvement'
}
