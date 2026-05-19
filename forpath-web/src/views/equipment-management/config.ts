// 标签映射
export const statusLabels: Record<string, string> = {
  IN_USE: '在用',
  MAINTENANCE: '维修中',
  CALIBRATION: '校准中',
  RETIRED: '报废',
  STORED: '闲置'
}

export const categoryLabels: Record<string, string> = {
  MICROSCOPE: '显微镜',
  PROCESSOR: '组织处理设备',
  EMBEDDING: '包埋设备',
  MICROTOME: '切片设备',
  STAINER: '染色设备',
  COVERSLIPPER: '封片设备',
  IHC: '免疫组化设备',
  MOLECULAR: '分子病理设备',
  IMAGING: '成像系统',
  ANALYZER: '图像分析系统',
  STORAGE: '存储设备',
  OTHER: '其他设备'
}

export const calibrationTypeLabels: Record<string, string> = {
  CALIBRATION: '校准',
  VERIFICATION: '检定',
  INTERNAL_CHECK: '内部核查',
  PERIODIC_CHECK: '期间核查',
  REPAIR_VERIFICATION: '修复后验证',
  ACCEPTANCE: '验收校准'
}

export const calibrationResultLabels: Record<string, string> = {
  PASS: '合格',
  CONDITIONAL_PASS: '有条件合格',
  FAIL: '不合格',
  NOT_APPLICABLE: '不适用'
}

export const maintenanceTypeLabels: Record<string, string> = {
  ROUTINE: '日常维护',
  PREVENTIVE: '预防性维护',
  CORRECTIVE: '故障维修',
  EMERGENCY: '紧急维修',
  UPGRADE: '升级改造',
  RELOCATION: '移机'
}

export const maintenanceResultLabels: Record<string, string> = {
  COMPLETED: '已完成',
  PENDING_PARTS: '待配件',
  PENDING_EXTERNAL: '待外修',
  UNREPAIRABLE: '无法修复',
  DECOMMISSIONED: '已报废'
}

// 表格列配置
export const equipmentColumns = [
  { prop: 'asset_code', label: '资产编号', minWidth: 120 },
  { prop: 'name', label: '设备名称', minWidth: 150, slot: 'name' },
  { prop: 'equipment_category', label: '分类', minWidth: 120, slot: 'equipment_category' },
  { prop: 'model', label: '型号', minWidth: 120 },
  { prop: 'location', label: '位置', minWidth: 120 },
  { prop: 'responsible_person', label: '责任人', minWidth: 100 },
  { prop: 'status', label: '状态', minWidth: 100, slot: 'status' },
  { prop: 'nextCalibrationDate', label: '下次校准', minWidth: 120, slot: 'nextCalibrationDate' }
]

export const equipmentSearchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索设备名称/型号/编号...', span: 6 },
  { type: 'select', prop: 'status', placeholder: '全部状态', span: 4,
    options: [
      { label: '在用', value: 'IN_USE' },
      { label: '维修', value: 'MAINTENANCE' },
      { label: '校准', value: 'CALIBRATION' },
      { label: '报废', value: 'RETIRED' },
      { label: '闲置', value: 'STORED' }
    ]
  },
  { type: 'select', prop: 'category', placeholder: '全部分类', span: 4,
    options: Object.entries(categoryLabels).map(([value, label]) => ({ label, value }))
  },
  { type: 'select', prop: 'location', placeholder: '全部位置', span: 4,
    options: [
      { label: '病理技术室', value: '病理技术室' },
      { label: '病理诊断中心', value: '病理诊断中心' },
      { label: '免疫组化中心', value: '免疫组化中心' },
      { label: '分子病理中心', value: '分子病理中心' },
      { label: '细胞病理中心', value: '细胞病理中心' }
    ]
  }
]

export const calibrationColumns = [
  { prop: 'calibrationCode', label: '记录编号', minWidth: 120 },
  { prop: 'equipmentName', label: '设备名称', minWidth: 150 },
  { prop: 'calibrationType', label: '校准类型', minWidth: 100, slot: 'calibrationType' },
  { prop: 'calibrationDate', label: '校准日期', minWidth: 120 },
  { prop: 'nextCalibrationDate', label: '下次校准', minWidth: 120 },
  { prop: 'calibrationOrg', label: '校准机构', minWidth: 150 },
  { prop: 'calibrationResult', label: '结果', minWidth: 100, slot: 'calibrationResult' }
]

export const calibrationSearchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索设备/证书编号', span: 6 },
  { type: 'select', prop: 'type', placeholder: '全部类型', span: 4,
    options: [
      { label: '校准', value: 'CALIBRATION' },
      { label: '检定', value: 'VERIFICATION' },
      { label: '内部核查', value: 'INTERNAL_CHECK' },
      { label: '期间核查', value: 'PERIODIC_CHECK' }
    ]
  },
  { type: 'select', prop: 'result', placeholder: '全部结果', span: 4,
    options: [
      { label: '合格', value: 'PASS' },
      { label: '有条件合格', value: 'CONDITIONAL_PASS' },
      { label: '不合格', value: 'FAIL' }
    ]
  }
]

export const maintenanceColumns = [
  { prop: 'maintenanceCode', label: '记录编号', minWidth: 120 },
  { prop: 'equipmentName', label: '设备名称', minWidth: 150 },
  { prop: 'maintenanceType', label: '维护类型', minWidth: 100, slot: 'maintenanceType' },
  { prop: 'maintenanceDate', label: '维护日期', minWidth: 120 },
  { prop: 'faultDescription', label: '故障描述', minWidth: 150, showOverflowTooltip: true },
  { prop: 'maintenanceResult', label: '处理结果', minWidth: 100 },
  { prop: 'affectsResults', label: '影响检验', minWidth: 100, slot: 'affectsResults' }
]

export const maintenanceSearchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索设备名称/型号', span: 6 },
  { type: 'select', prop: 'type', placeholder: '全部类型', span: 4,
    options: [
      { label: '日常维护', value: 'ROUTINE' },
      { label: '预防性维护', value: 'PREVENTIVE' },
      { label: '故障维修', value: 'CORRECTIVE' },
      { label: '紧急维修', value: 'EMERGENCY' }
    ]
  }
]

export const verificationColumns = [
  { prop: 'recordNo', label: '记录编号', minWidth: 120 },
  { prop: 'equipmentName', label: '设备名称', minWidth: 150 },
  { prop: 'triggerReason', label: '触发原因', minWidth: 120 },
  { prop: 'verificationDate', label: '验证日期', minWidth: 120 },
  { prop: 'result', label: '验证结果', minWidth: 100, slot: 'result' },
  { prop: 'status', label: '审批状态', minWidth: 100, slot: 'status' }
]

export const verificationSearchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索设备名称/型号', span: 6 },
  { type: 'select', prop: 'status', placeholder: '全部状态', span: 4,
    options: [
      { label: '待审', value: 'PENDING' },
      { label: '已批', value: 'APPROVED' },
      { label: '已拒', value: 'REJECTED' }
    ]
  }
]

// 到期提醒列配置
export const alertColumns = [
  { prop: 'asset_code', label: '资产编号', minWidth: 120 },
  { prop: 'name', label: '设备名称', minWidth: 150, slot: 'name' },
  { prop: 'equipment_category', label: '分类', minWidth: 100, slot: 'equipment_category' },
  { prop: 'location', label: '位置', minWidth: 120 },
  { prop: 'responsible_person', label: '责任人', minWidth: 100 },
  { prop: 'alertType', label: '提醒类型', minWidth: 120 },
  { prop: 'dueDate', label: '到期日期', minWidth: 120 },
  { prop: 'daysRemaining', label: '剩余天数', minWidth: 100 }
]

export const alertSearchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索设备名称/编号', span: 6 },
  { type: 'select', prop: 'alertType', placeholder: '全部提醒类型', span: 4,
    options: [
      { label: '校准到期', value: 'CALIBRATION' },
      { label: '维护到期', value: 'MAINTENANCE' },
      { label: '验证到期', value: 'VERIFICATION' },
      { label: '质控到期', value: 'QC' }
    ]
  },
  { type: 'select', prop: 'urgency', placeholder: '全部紧急程度', span: 4,
    options: [
      { label: '已过期', value: 'OVERDUE' },
      { label: '7天内到期', value: 'URGENT' },
      { label: '30天内到期', value: 'WARNING' }
    ]
  }
]
