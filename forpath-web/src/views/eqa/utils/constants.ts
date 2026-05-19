// 室间质评管理 - 常量和数据

import type { EqaItem, EqaStats, EqaForm } from '../types'

// 默认统计数据
export const defaultStats: EqaStats = {
  total: 24,
  passed: 21,
  pending: 2,
  failed: 1,
  passRate: 87.5
}

// 年度选项
export const years = [2024, 2023, 2022, 2021]

// 质评机构选项
export const organizations = [
  { value: '国家卫健委临检中心', label: '国家卫健委临检中心' },
  { value: '省级临检中心', label: '省级临检中心' },
  { value: 'CAP(美国病理学会)', label: 'CAP(美国病理学会)' },
  { value: 'CCPI(中国病理装备协会)', label: 'CCPI(中国病理装备协会)' }
]

// 项目类型选项
export const projectTypes = [
  { value: '常规HE切片', label: '常规HE切片' },
  { value: '免疫组化(IHC)', label: '免疫组化(IHC)' },
  { value: '细胞学诊断', label: '细胞学诊断' },
  { value: '分子病理(FISH)', label: '分子病理(FISH)' },
  { value: '分子病理(PCR)', label: '分子病理(PCR)' },
  { value: '特殊染色', label: '特殊染色' }
]

// 批次选项
export const batches = ['1', '2', '3', '4']

// 结果选项
export const results = [
  { value: '合格', label: '合格' },
  { value: '不合格', label: '不合格' },
  { value: '待定', label: '待定' }
]

// 表单验证规则
export const formRules = {
  year: [{ required: true, message: '请选择年度', trigger: 'change' }],
  batch: [{ required: true, message: '请选择批次', trigger: 'change' }],
  organization: [{ required: true, message: '请选择质评机构', trigger: 'change' }],
  projectType: [{ required: true, message: '请选择项目类型', trigger: 'change' }],
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }]
}

// 默认表单数据
export const defaultForm: EqaForm = {
  year: 2024,
  batch: '1',
  organization: '',
  projectType: '',
  projectName: '',
  sampleCount: 5,
  result: '合格',
  score: 90,
  accuracy: 90,
  reportDate: '',
  remark: ''
}

// Mock 质评列表数据
export const mockEqaList: EqaItem[] = [
  { id: 1, year: 2024, batch: '1', organization: '国家卫健委临检中心', projectType: '免疫组化(IHC)', projectName: '乳腺癌HER2免疫组化检测', sampleCount: 5, result: '合格', score: 98, accuracy: 100, status: 'completed', reportDate: '2024-06-15' },
  { id: 2, year: 2024, batch: '1', organization: '国家卫健委临检中心', projectType: '细胞学诊断', projectName: '宫颈细胞学TBS报告系统', sampleCount: 10, result: '合格', score: 95, accuracy: 90, status: 'completed', reportDate: '2024-06-10' },
  { id: 3, year: 2024, batch: '1', organization: 'CAP(美国病理学会)', projectType: '常规HE切片', projectName: 'CAP常规组织病理学质评', sampleCount: 20, result: '合格', score: 96, accuracy: 95, status: 'completed', reportDate: '2024-05-28' },
  { id: 4, year: 2024, batch: '2', organization: 'CCPI(中国病理装备协会)', projectType: '免疫组化(IHC)', projectName: '免疫组化染色标准化评估', sampleCount: 8, result: '合格', score: 92, accuracy: 87.5, status: 'completed', reportDate: '2024-09-20' },
  { id: 5, year: 2024, batch: '2', organization: '国家卫健委临检中心', projectType: '分子病理(FISH)', projectName: '乳腺癌HER2 FISH检测', sampleCount: 5, result: '合格', score: 100, accuracy: 100, status: 'completed', reportDate: '2024-09-15' },
  { id: 6, year: 2024, batch: '2', organization: '省级临检中心', projectType: '常规HE切片', projectName: 'HE切片制片质量评价', sampleCount: 15, result: '合格', score: 94, accuracy: 93.3, status: 'completed', reportDate: '2024-08-30' },
  { id: 7, year: 2024, batch: '2', organization: '国家卫健委临检中心', projectType: '特殊染色', projectName: '抗酸染色、PAS染色等', sampleCount: 6, result: '不合格', score: 75, accuracy: 66.7, status: 'completed', reportDate: '2024-08-20' },
  { id: 8, year: 2024, batch: '2', organization: 'CAP(美国病理学会)', projectType: '免疫组化(IHC)', projectName: 'CAP IHC综合评估项目', sampleCount: 12, result: '合格', score: 97, accuracy: 91.7, status: 'completed', reportDate: '2024-08-15' },
  { id: 9, year: 2024, batch: '2', organization: '省级临检中心', projectType: '细胞学诊断', projectName: '细针穿刺细胞学诊断', sampleCount: 8, result: '合格', score: 93, accuracy: 87.5, status: 'completed', reportDate: '2024-08-10' },
  { id: 10, year: 2024, batch: '3', organization: '国家卫健委临检中心', projectType: '分子病理(PCR)', projectName: 'EGFR基因突变检测', sampleCount: 5, result: '待定', score: 0, accuracy: 0, status: 'pending', reportDate: '-' },
  { id: 11, year: 2024, batch: '3', organization: 'CCPI(中国病理装备协会)', projectType: '常规HE切片', projectName: '年度制片质量评比', sampleCount: 20, result: '待定', score: 0, accuracy: 0, status: 'pending', reportDate: '-' },
  { id: 12, year: 2023, batch: '2', organization: '国家卫健委临检中心', projectType: '免疫组化(IHC)', projectName: '淋巴瘤免疫组化标记', sampleCount: 8, result: '合格', score: 96, accuracy: 100, status: 'completed', reportDate: '2023-09-15' }
]

// 颜色配置
export const colors = {
  primary: '#0077b6',
  primaryDark: '#00b4d8',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#06b6d4'
}
