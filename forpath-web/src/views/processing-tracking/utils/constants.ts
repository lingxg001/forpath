/**
 * 检测过程追踪常量
 */

/** 技术员列表 */
export const TECHNICIANS = ['张技师', '李技师', '王技师', '赵技师', '陈技师']

/** 医生列表 */
export const DOCTORS = ['刘医生', '马医生', '周医生', '吴医生', '郑医生']

/** 处理步骤标题 */
export const STEP_TITLES = [
  '开始处理',
  '取材',
  '组织处理',
  '包埋',
  '切片',
  '染色',
  '质量控制'
]

/** 默认标本信息 */
export const DEFAULT_SPECIMEN = {
  pathologyNo: 'P202603001',
  patientName: '张三',
  specimenType: '组织活检',
  samplingSite: '胃部',
  status: '处理中',
  clinicalDiagnosis: '胃溃疡待查'
}

/** 默认步骤表单 */
export const DEFAULT_STEP_FORMS = [
  // 步骤1: 开始处理
  { technician: '', startTime: new Date() },
  // 步骤2: 取材
  { doctor: '', tissueCount: 1, description: '' },
  // 步骤3: 组织处理
  { fixative: 'formalin', duration: 12, processor: 'A' },
  // 步骤4: 包埋
  { orientation: 'transverse', technician: '' },
  // 步骤5: 切片
  { sectionCount: 3, thickness: '4', technician: '' },
  // 步骤6: 染色
  { method: 'HE', result: 'good', technician: '', notes: '' },
  // 步骤7: 质量控制
  { qcResult: 'pass', issues: '' }
]

/** 状态标签映射 */
export const STATUS_LABELS: Record<string, string> = {
  '待处理': '待处理',
  '处理中': '处理中',
  '已完成': '已完成',
  '异常': '异常'
}

/** 状态类型映射 */
export const STATUS_TYPES: Record<string, 'primary' | 'success' | 'info' | 'warning' | 'danger'> = {
  '待处理': 'info',
  '处理中': 'warning',
  '已完成': 'success',
  '异常': 'danger'
}

/** 步骤状态文本 */
export const STEP_STATUS_TEXTS: Record<string, string> = {
  completed: '已完成',
  active: '进行中',
  pending: '待开始'
}

/** 步骤状态类型 */
export const STEP_STATUS_TYPES: Record<string, 'primary' | 'success' | 'info' | 'warning' | 'danger'> = {
  completed: 'success',
  active: 'primary',
  pending: 'info'
}
