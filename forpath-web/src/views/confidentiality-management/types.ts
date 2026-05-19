// 人员
export interface Personnel {
  id: number
  name: string
  position: string
}

// 保密协议
export interface Agreement {
  id: number
  agreementNo: string
  personnelId: number
  personnelName: string
  position?: string
  department?: string
  agreementType: string
  validityType?: string
  signDate: string
  expiryDate?: string
  remarks?: string
  status?: string
}

// 统计数据
export interface Statistics {
  totalAgreements: number
  activeCount: number
  pendingCount: number
  expiringCount: number
}

// 协议表单
export interface AgreementForm {
  agreementNo: string
  personnelId: number | undefined
  agreementType: string
  validityType: string
  signDate: string
  expiryDate: string
  remarks: string
}
