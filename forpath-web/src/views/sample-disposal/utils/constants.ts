/**
 * 样本处置管理 - 常量定义
 */
import type { DisposalRecord } from '../types'

/** 样本类型标签 */
export const sampleTypeLabels: Record<string, string> = {
  'TISSUE': '组织块',
  'WAX_BLOCK': '蜡块',
  'SLIDE': '切片',
  'CYTOLOGY': '细胞学涂片',
  'FLUID': '体液样本'
}

/** 保存位置标签 */
export const storageLocationLabels: Record<string, string> = {
  'ROOM_A': '常温库A',
  'ROOM_B': '常温库B',
  'REFRIGERATED': '冷藏库',
  'FROZEN': '冷冻库',
  'SPECIAL': '特殊样本柜'
}

/** 处置方式标签 */
export const disposalMethodLabels: Record<string, string> = {
  'KEEP': '继续保存',
  'DESTROY': '销毁',
  'TRANSFER': '送检',
  'RETURN': '返还'
}

/** 状态标签 */
export const statusLabels: Record<string, string> = {
  'PENDING': '待处置',
  'COMPLETED': '已完成',
  'CANCELLED': '已取消'
}

/** 表单验证规则 */
export const formRules = {
  barcode: [{ required: true, message: '请输入样本条码', trigger: 'blur' }],
  sampleType: [{ required: true, message: '请选择样本类型', trigger: 'change' }],
  storageLocation: [{ required: true, message: '请选择保存位置', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择保存期限', trigger: 'change' }],
  disposalMethod: [{ required: true, message: '请选择处置方式', trigger: 'change' }],
  disposalDate: [{ required: true, message: '请选择处置日期', trigger: 'change' }],
  operator: [{ required: true, message: '请输入操作人', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入处置原因', trigger: 'blur' }]
}

/** 获取处置方式标签类型 */
export const getDisposalMethodType = (method: string): string => {
  const typeMap: Record<string, string> = {
    'KEEP': 'success',
    'DESTROY': 'danger',
    'TRANSFER': 'primary',
    'RETURN': 'warning'
  }
  return typeMap[method] || 'info'
}

/** 获取剩余天数 */
export const getDaysRemaining = (row: DisposalRecord): number => {
  const expiry = new Date(row.expiryDate)
  const today = new Date()
  const diff = expiry.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

/** 获取到期样式类名 */
export const getExpiryClass = (row: DisposalRecord): string => {
  const days = getDaysRemaining(row)
  if (days <= 0) return 'expiry-overdue'
  if (days <= 7) return 'expiry-urgent'
  if (days <= 30) return 'expiry-warning'
  return ''
}

/** 生成模拟数据 */
export const generateMockData = (): DisposalRecord[] => {
  const mockData: DisposalRecord[] = []
  const sampleTypes = ['TISSUE', 'WAX_BLOCK', 'SLIDE', 'CYTOLOGY', 'FLUID']
  const locations = ['ROOM_A', 'ROOM_B', 'REFRIGERATED', 'FROZEN', 'SPECIAL']
  const methods = ['KEEP', 'DESTROY', 'TRANSFER', 'RETURN']
  const statuses = ['PENDING', 'COMPLETED', 'CANCELLED']
  
  const today = new Date()
  
  for (let i = 1; i <= 48; i++) {
    const method = methods[Math.floor(Math.random() * methods.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    
    // 随机生成保存期限（部分即将到期）
    const expiryOffset = Math.random() > 0.7 
      ? Math.floor(Math.random() * 14) - 7  // 部分已到期或即将到期
      : Math.floor(Math.random() * 180) + 30  // 大部分正常
    const expiryDate = new Date(today)
    expiryDate.setDate(expiryDate.getDate() + expiryOffset)
    
    // 处置日期
    const disposalOffset = Math.floor(Math.random() * 30) - 15
    const disposalDate = new Date(today)
    disposalDate.setDate(disposalDate.getDate() + disposalOffset)
    
    mockData.push({
      id: i,
      barcode: `SD${new Date().getFullYear()}${String(i).padStart(5, '0')}`,
      sampleType: sampleTypes[Math.floor(Math.random() * sampleTypes.length)],
      storageLocation: locations[Math.floor(Math.random() * locations.length)],
      storagePosition: `${String.fromCharCode(65 + Math.floor(Math.random() * 5))}-${String(Math.floor(Math.random() * 9) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 9) + 1).padStart(2, '0')}`,
      expiryDate: expiryDate.toISOString().split('T')[0],
      disposalMethod: method,
      disposalDate: disposalDate.toISOString().split('T')[0],
      operator: `技术员${Math.floor(Math.random() * 5) + 1}`,
      reason: method === 'DESTROY' ? '保存期限到期' : method === 'TRANSFER' ? '外送检测' : method === 'RETURN' ? '患者要求返还' : '继续保存',
      status: status,
      destroyMethod: method === 'DESTROY' ? ['AUTOCLAVE', 'INCINERATION', 'CHEMICAL'][Math.floor(Math.random() * 3)] : undefined,
      supervisor: method === 'DESTROY' ? `监督员${Math.floor(Math.random() * 3) + 1}` : undefined,
      transferDestination: method === 'TRANSFER' ? 'XX医学检验中心' : undefined,
      transferNo: method === 'TRANSFER' ? `TF${String(Math.floor(Math.random() * 9000) + 1000)}` : undefined,
      remarks: '',
      createTime: `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`
    })
  }
  return mockData
}
