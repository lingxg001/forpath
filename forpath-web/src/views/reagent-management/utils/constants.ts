// 类型映射
export const typeMap: Record<string, { label: string; type: any }> = {
  REAGENT: { label: '试剂', type: 'primary' },
  CONSUMABLE: { label: '耗材', type: 'success' },
  STANDARD: { label: '标准品', type: 'warning' },
  CONTROL: { label: '质控品', type: 'danger' }
}

// 统计卡片配置
export const statsConfig = [
  { key: 'total', label: '总库中', class: 'border-primary' },
  { key: 'valid', label: '在效期内', class: 'border-success' },
  { key: 'expiring', label: '即将过期', class: 'border-warning' },
  { key: 'expired', label: '已过期', class: 'border-danger' }
]

// 表格列配置
export const reagentCols = [
  { prop: 'batch_number', label: '批次号', minWidth: 130 },
  { prop: 'type', label: '类型', minWidth: 90, slot: 'type' },
  { prop: 'name', label: '试剂名称', minWidth: 160 },
  { prop: 'code', label: '试剂编号', minWidth: 120 },
  { prop: 'cas_number', label: 'CAS号', minWidth: 120 },
  { prop: 'specification', label: '规格型号', minWidth: 120 },
  { prop: 'manufacturer', label: '生产厂家', minWidth: 150 },
  { prop: 'expiry_date', label: '有效期', minWidth: 120, slot: 'expiry' },
  { prop: 'stock_quantity', label: '库存', minWidth: 90, slot: 'stock' },
  { prop: 'unit', label: '单位', minWidth: 80 },
  { prop: 'status', label: '状态', minWidth: 100, slot: 'status', fixed: 'right' }
]

export const consumableCols = [
  { prop: 'name', label: '耗材名称', minWidth: 180 },
  { prop: 'code', label: '耗材编号', minWidth: 120 },
  { prop: 'specification', label: '规格型号', minWidth: 150 },
  { prop: 'manufacturer', label: '生产厂家', minWidth: 180 },
  { prop: 'unit', label: '单位', minWidth: 80 },
  { prop: 'stock_quantity', label: '库存数量', minWidth: 100, slot: 'stock' },
  { prop: 'min_stock', label: '预警值', minWidth: 100 }
]

export const recordCols = [
  { type: 'index', label: '序号', minWidth: 70 },
  { prop: 'batch_number', label: '批次号', minWidth: 130 },
  { prop: 'name', label: '名称', minWidth: 160 },
  { prop: 'type', label: '类型', minWidth: 90, slot: 'type' },
  { prop: 'quantity', label: '数量', minWidth: 90 },
  { prop: 'unit', label: '单位', minWidth: 80 },
  { prop: 'in_date', label: '日期', minWidth: 120 },
  { prop: 'operator', label: '操作人', minWidth: 100 }
]

export const warningCols = [
  { prop: 'name', label: '名称', minWidth: 180 },
  { prop: 'code', label: '编号', minWidth: 120 },
  { prop: 'type', label: '类型', minWidth: 90, slot: 'type' },
  { prop: 'stock_quantity', label: '当前库存', minWidth: 100 },
  { prop: 'min_stock', label: '预警值', minWidth: 100 },
  { prop: 'unit', label: '单位', minWidth: 80 },
  { prop: 'gap', label: '缺口', minWidth: 100, slot: 'gap' }
]

export const expiryCols = [
  { prop: 'batch_number', label: '批次号', minWidth: 130 },
  { prop: 'name', label: '试剂名称', minWidth: 180 },
  { prop: 'expiry_date', label: '有效期', minWidth: 120 },
  { prop: 'remaining', label: '剩余天数', minWidth: 100, slot: 'remaining' },
  { prop: 'stock_quantity', label: '库存', minWidth: 90 },
  { prop: 'unit', label: '单位', minWidth: 80 }
]

// 搜索字段配置
export const reagentSearch = [
  { type: 'input', prop: 'keyword', placeholder: '搜索批号/试剂名称/CAS号', span: 8 },
  { type: 'select', prop: 'supplier', placeholder: '全部供应商', span: 6, options: [] },
  { type: 'select', prop: 'status', placeholder: '全部状态', span: 6, options: [
    { label: '在效期内', value: 'VALID' },
    { label: '即将过期', value: 'EXPIRING' },
    { label: '已过期', value: 'EXPIRED' },
    { label: '库存不足', value: 'LOW_STOCK' }
  ]}
]

export const consumableSearch = [
  { type: 'input', prop: 'keyword', placeholder: '搜索耗材名称/编号', span: 10 },
  { type: 'select', prop: 'manufacturer', placeholder: '全部生产厂家', span: 8, options: [] }
]

export const recordSearch = [
  { type: 'daterange', prop: 'dateRange', placeholder: '选择日期范围', span: 8 },
  { type: 'input', prop: 'keyword', placeholder: '搜索名称', span: 8 }
]
