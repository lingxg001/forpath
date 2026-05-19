// 方法学验证管理 - 常量定义

// 状态映射
export const statusMap: Record<string, string> = {
  PENDING: '待验证',
  IN_PROGRESS: '验证中',
  COMPLETED: '已完成',
  APPROVED: '已批准',
  EXPIRED: '已过期'
}

// 验证类型标签
export const typeLabels: Record<string, string> = {
  PRECISION: '精密度验证',
  ACCURACY: '准确度验证',
  LINEARITY: '线性验证',
  RANGE: '测量范围',
  INTERFERENCE: '干扰',
  REFERENCE_RANGE: '参考区间验证',
  COMPARISON: '方法比对'
}

// 计划状态标签
export const planLabels: Record<string, string> = {
  PLANNED: '计划中',
  ONGOING: '进行中',
  COMPLETED: '已完成'
}

// 比对状态标签
export const compLabels: Record<string, string> = {
  PENDING: '待比对',
  ONGOING: '比对中',
  COMPLETED: '已完成'
}

// 报告状态标签
export const reportLabels: Record<string, string> = {
  PENDING: '待审核',
  REVIEWED: '已审核',
  APPROVED: '已批准',
  REJECTED: '已驳回'
}

// 下拉选项
export const statusOpts = Object.entries(statusMap).map(([v, l]) => ({ value: v, label: l }))
export const typeOpts = Object.entries(typeLabels).map(([v, l]) => ({ value: v, label: l }))
export const methodOpts = ['HE染色', '免疫组化', '特殊染色', 'FISH', 'PCR', '测序'].map(m => ({ value: m, label: m }))
export const planOpts = Object.entries(planLabels).map(([v, l]) => ({ value: v, label: l }))
export const compOpts = Object.entries(compLabels).map(([v, l]) => ({ value: v, label: l }))

// 表单字段配置
export const validationFormFields = [
  { prop: 'code', label: '验证编号', type: 'input', placeholder: '如：MV-2026-001', required: true },
  { prop: 'name', label: '项目名称', type: 'input', placeholder: '如：HE染色精密度验证', required: true },
  { prop: 'type', label: '验证类型', type: 'select', placeholder: '请选择', required: true, options: typeOpts },
  { prop: 'method', label: '检测方法', type: 'select', placeholder: '请选择', required: true, options: [...methodOpts, { value: '其他', label: '其他' }] },
  { prop: 'startDate', label: '计划开始日期', type: 'date' },
  { prop: 'endDate', label: '计划完成日期', type: 'date' },
  { prop: 'operator', label: '验证人员', type: 'input' },
  { prop: 'reviewer', label: '审核人', type: 'input' }
]

export const validationTextFields = [
  { prop: 'purpose', label: '验证目的' },
  { prop: 'criteria', label: '验证标准' },
  { prop: 'remarks', label: '备注' }
]

// 详情字段配置
export const detailFields = [
  { label: '验证编号', prop: 'code' },
  { label: '项目名称', prop: 'name' },
  { label: '验证类型', prop: 'type', format: (v: string) => typeLabels[v] || v },
  { label: '检测方法', prop: 'method' },
  { label: '状态', prop: 'status', format: (v: string) => statusMap[v] || v },
  { label: '计划开始日期', prop: 'startDate' },
  { label: '计划完成日期', prop: 'endDate' },
  { label: '实际完成日期', prop: 'completeDate' },
  { label: '验证人员', prop: 'operator' },
  { label: '审核人', prop: 'reviewer' }
]

// Tab配置
export const tabsConfig = [
  {
    name: 'list',
    label: '验证项目列表',
    icon: 'bi bi-list-ul',
    actionSpan: 6,
    columns: [
      { prop: 'code', label: '验证编号', minWidth: 120 },
      { prop: 'name', label: '项目名称', minWidth: 180 },
      { prop: 'type', label: '验证类型', minWidth: 110, slot: 'type' },
      { prop: 'method', label: '检测方法', minWidth: 100 },
      { prop: 'phase', label: '验证阶段', minWidth: 100 },
      { prop: 'startDate', label: '计划日期', minWidth: 100 },
      { prop: 'completeDate', label: '完成日期', minWidth: 100, slot: 'date' },
      { prop: 'operator', label: '验证中', minWidth: 80 },
      { prop: 'status', label: '状态', minWidth: 90, slot: 'status' }
    ],
    searchFields: [
      { type: 'input', prop: 'keyword', placeholder: '搜索项目名称/编号...', span: 6 },
      { type: 'select', prop: 'status', placeholder: '全部状态', span: 4, options: statusOpts },
      { type: 'select', prop: 'type', placeholder: '全部类型', span: 4, options: typeOpts },
      { type: 'select', prop: 'method', placeholder: '全部方法', span: 4, options: methodOpts }
    ]
  },
  {
    name: 'plan',
    label: '验证计划',
    icon: 'bi bi-calendar-check',
    actionSpan: 10,
    columns: [
      { prop: 'code', label: '计划编号', minWidth: 130 },
      { prop: 'name', label: '计划名称', minWidth: 200 },
      { prop: 'cycle', label: '计划周期', minWidth: 180, slot: 'cycle' },
      { prop: 'totalCount', label: '验证项目数', minWidth: 110 },
      { prop: 'completedCount', label: '已完成', minWidth: 80 },
      { prop: 'progress', label: '进度', minWidth: 120, slot: 'progress' },
      { prop: 'responsible', label: '负责人', minWidth: 90 },
      { prop: 'status', label: '状态', minWidth: 90, slot: 'planStatus' }
    ],
    searchFields: [
      { type: 'input', prop: 'keyword', placeholder: '搜索计划名称...', span: 8 },
      { type: 'select', prop: 'status', placeholder: '全部状态', span: 6, options: planOpts }
    ]
  },
  {
    name: 'comparison',
    label: '方法比对',
    icon: 'bi bi-arrow-left-right',
    actionSpan: 10,
    columns: [
      { prop: 'code', label: '比对编号', minWidth: 120 },
      { prop: 'name', label: '项目名称', minWidth: 160 },
      { prop: 'oldMethod', label: '原方法', minWidth: 120 },
      { prop: 'newMethod', label: '新方法', minWidth: 120 },
      { prop: 'sampleCount', label: '样本数', minWidth: 80 },
      { prop: 'correlation', label: '相关系数', minWidth: 100 },
      { prop: 'bias', label: '偏倚', minWidth: 80 },
      { prop: 'comparisonDate', label: '比对日期', minWidth: 100, slot: 'date' },
      { prop: 'status', label: '状态', minWidth: 90, slot: 'compStatus' }
    ],
    searchFields: [
      { type: 'input', prop: 'keyword', placeholder: '搜索项目名称...', span: 8 },
      { type: 'select', prop: 'status', placeholder: '全部状态', span: 6, options: compOpts }
    ]
  },
  {
    name: 'report',
    label: '验证报告',
    icon: 'bi bi-file-earmark-text',
    actionSpan: 10,
    columns: [
      { prop: 'code', label: '报告编号', minWidth: 120 },
      { prop: 'name', label: '报告名称', minWidth: 180 },
      { prop: 'validationProject', label: '验证项目', minWidth: 160 },
      { prop: 'generateDate', label: '生成日期', minWidth: 100, slot: 'date' },
      { prop: 'creator', label: '编制人', minWidth: 90 },
      { prop: 'reviewer', label: '审核人', minWidth: 90 },
      { prop: 'approver', label: '批准人', minWidth: 90 },
      { prop: 'status', label: '状态', minWidth: 90, slot: 'reportStatus' }
    ],
    searchFields: [
      { type: 'input', prop: 'keyword', placeholder: '搜索报告名称...', span: 8 },
      { type: 'select', prop: 'status', placeholder: '全部状态', span: 6, options: [{ value: 'PENDING', label: '待审核' }, { value: 'REVIEWED', label: '已审核' }, { value: 'APPROVED', label: '已批准' }, { value: 'REJECTED', label: '已驳回' }] }
    ]
  }
]

// 统计数据初始值
export const initialStats = [
  { value: 0, label: '待验证', icon: 'bi bi-clock-history', class: 'warning' },
  { value: 0, label: '验证中', icon: 'bi bi-hourglass-split', class: 'info' },
  { value: 0, label: '已验证', icon: 'bi bi-check-circle', class: 'success' },
  { value: 0, label: '验证过期', icon: 'bi bi-exclamation-triangle', class: 'danger' }
]

// Mock数据
export const mockData = {
  list: [
    { id: 1, code: 'MV-2026-001', name: 'HE染色精密度验证', type: 'PRECISION', method: 'HE染色', phase: '批内精密度', startDate: '2026-02-01', completeDate: null, operator: '张三', status: 'IN_PROGRESS' },
    { id: 2, code: 'MV-2026-002', name: '免疫组化ER线性验证', type: 'LINEARITY', method: '免疫组化', phase: '数据收集', startDate: '2026-02-05', completeDate: null, operator: '李四', status: 'PENDING' },
    { id: 3, code: 'MV-2026-003', name: 'FISH检测准确度验证', type: 'ACCURACY', method: 'FISH', phase: '已完成', startDate: '2026-01-15', completeDate: '2026-01-25', operator: '王五', status: 'COMPLETED' },
    { id: 4, code: 'MV-2026-004', name: 'PCR方法比对', type: 'COMPARISON', method: 'PCR', phase: '数据分析', startDate: '2026-01-20', completeDate: null, operator: '赵六', status: 'IN_PROGRESS' },
    { id: 5, code: 'MV-2025-012', name: '特殊染色干扰验证', type: 'INTERFERENCE', method: '特殊染色', phase: '已完成', startDate: '2025-12-01', completeDate: '2025-12-20', operator: '钱七', status: 'EXPIRED' }
  ],
  plan: [
    { id: 1, code: 'VP-2026-001', name: '2026年度常规方法验证计划', startDate: '2026-01-01', endDate: '2026-12-31', totalCount: 15, completedCount: 8, progress: 53, status: 'ONGOING' },
    { id: 2, code: 'VP-2026-002', name: 'Q1季度特殊染色验证计划', startDate: '2026-01-01', endDate: '2026-03-31', totalCount: 5, completedCount: 5, progress: 100, status: 'COMPLETED' }
  ],
  comparison: [
    { id: 1, code: 'MC-2026-001', name: 'HE染色新旧方法比对', oldMethod: '手工染色', newMethod: '自动染色机', sampleCount: 30, correlation: '0.9876', bias: '2.35%', comparisonDate: '2026-01-15', status: 'COMPLETED' },
    { id: 2, code: 'MC-2026-002', name: 'PCR扩增仪比对', oldMethod: '旧扩增仪', newMethod: '新扩增仪', sampleCount: 25, correlation: '-', bias: '-', comparisonDate: '-', status: 'ONGOING' }
  ],
  report: [
    { id: 1, code: 'MVR-2026-001', name: 'HE染色精密度验证报告', validationProject: 'HE染色精密度验证', generateDate: '2026-01-25', creator: '张三', reviewer: '李四', approver: '王主任', status: 'APPROVED' },
    { id: 2, code: 'MVR-2026-002', name: 'FISH检测准确度验证报告', validationProject: 'FISH检测准确度验证', generateDate: '2026-01-28', creator: '王五', reviewer: '赵六', approver: '王主任', status: 'REVIEWED' }
  ]
}
