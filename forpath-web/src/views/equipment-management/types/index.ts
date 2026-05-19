// 设备
export interface Equipment {
  id: number
  asset_code: string
  name: string
  equipment_category: string
  model?: string
  location?: string
  responsible_person?: string
  status: string
  nextCalibrationDate?: string
  department?: { name?: string }
}

// 统计数据
export interface Statistics {
  total: number
  normal: number
  maintenance: number
  calibration: number
  retired: number
  calibrationDue: number
  alertCount: number
}

// 校准记录
export interface CalibrationRecord {
  id: number
  calibrationCode: string
  equipmentName: string
  calibrationType: string
  calibrationDate: string
  nextCalibrationDate?: string
  calibrationOrg?: string
  calibrationResult: string
}

// 维护记录
export interface MaintenanceRecord {
  id: number
  maintenanceCode: string
  equipmentName: string
  maintenanceType: string
  maintenanceDate: string
  faultDescription?: string
  maintenanceResult?: string
  affectsResults: boolean
}

// 验证记录
export interface VerificationRecord {
  id: number
  recordNo: string
  equipmentName: string
  triggerReason?: string
  verificationDate: string
  result: string
  status: string
}

// 到期提醒
export interface AlertRecord {
  id: number
  asset_code: string
  name: string
  equipment_category: string
  location?: string
  responsible_person?: string
  alertType: string
  dueDate: string
  daysRemaining: number
}

// 弹窗数据
export interface ModalState {
  eqModal: boolean
  calModal: boolean
  maintModal: boolean
  verifModal: boolean
  detailModal: boolean
  alertModal: boolean
}
