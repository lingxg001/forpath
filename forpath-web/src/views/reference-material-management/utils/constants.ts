import type { MaterialType, MaterialStatus, StatConfig, TypeMapItem, StatusMapItem } from '../types'
import { Box, Check, Clock, Warning } from '@element-plus/icons-vue'

// 统计配置
export const statConfigs: StatConfig[] = [
  { key: 'total', label: '参考物质总数', icon: 'Box', cardClass: 'border-primary', iconClass: 'bg-primary' },
  { key: 'active', label: '在用', icon: 'Check', cardClass: 'border-success', iconClass: 'bg-success' },
  { key: 'expiring', label: '即将过期', icon: 'Clock', cardClass: 'border-warning', iconClass: 'bg-warning' },
  { key: 'expired', label: '已过期', icon: 'Warning', cardClass: 'border-danger', iconClass: 'bg-danger' }
]

// 类型映射
export const typeMap: Record<string, TypeMapItem> = {
  STANDARD: { text: '标准物质', tagType: 'success' },
  QC: { text: '质控品', tagType: 'primary' },
  CALIBRATION: { text: '校准品', tagType: 'warning' },
  REFERENCE: { text: '参考物质', tagType: 'info' }
}

// 状态映射
export const statusMap: Record<string, StatusMapItem> = {
  ACTIVE: { text: '在用', tagType: 'success' },
  INACTIVE: { text: '停用', tagType: 'info' },
  EXPIRING_SOON: { text: '即将过期', tagType: 'warning' },
  EXPIRED: { text: '已过期', tagType: 'danger' }
}

// 表单验证规则
export const formRules = {
  code: [{ required: true, message: '请输入编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  testItems: [{ required: true, message: '请输入检测项目', trigger: 'blur' }],
  assignedValue: [{ required: true, message: '请输入赋值', trigger: 'blur' }],
  uncertainty: [{ required: true, message: '请输入不确定度', trigger: 'blur' }],
  expiryDate: [{ required: true, message: '请选择有效期', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 空表单数据
export const emptyForm: ReferenceMaterial = {
  code: '',
  name: '',
  type: '',
  supplier: '',
  batchNumber: '',
  specification: '',
  testItems: '',
  assignedValue: '',
  uncertainty: '',
  expiryDate: '',
  status: 'ACTIVE',
  storageLocation: '',
  traceabilityCertNo: '',
  traceabilityInfo: '',
  remarks: ''
}

// 模拟数据
export const mockData: ReferenceMaterial[] = [
  {
    id: 1,
    code: 'RM-2025-001',
    name: 'HE染色标准片',
    type: 'STANDARD',
    supplier: '病理试剂公司',
    batchNumber: 'LOT202501',
    specification: '20片/盒',
    testItems: '染色质量控制',
    assignedValue: '合格',
    uncertainty: '±2%',
    expiryDate: '2026-03-15',
    status: 'ACTIVE',
    storageLocation: '室温避光保存',
    traceabilityCertNo: 'NIM-RM-2025-001'
  },
  {
    id: 2,
    code: 'RM-2025-002',
    name: '免疫组化阳性对照',
    type: 'QC',
    supplier: '免疫试剂公司',
    batchNumber: 'LOT202502',
    specification: '10片/盒',
    testItems: '免疫组化染色',
    assignedValue: '阳性',
    uncertainty: '±5%',
    expiryDate: '2025-08-20',
    status: 'ACTIVE',
    storageLocation: '-20°C冰箱'
  },
  {
    id: 3,
    code: 'RM-2024-015',
    name: '特殊染色标准品',
    type: 'STANDARD',
    supplier: '特殊染色试剂公司',
    batchNumber: 'LOT202403',
    specification: '15片/盒',
    testItems: 'PAS染色',
    assignedValue: '阳性',
    uncertainty: '±3%',
    expiryDate: '2025-04-10',
    status: 'EXPIRING_SOON',
    storageLocation: '2-8°C冰箱'
  }
]
