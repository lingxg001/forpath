/**
 * 病理报告类型定义
 */

/** 标本信息 */
export interface SpecimenInfo {
  pathologyNo: string
  patientName: string
  gender: string
  age: number
  specimenType: string
  sampleSite: string
  receiveTime: string
  department: string
  clinicalInfo: string
  tat: number
}

/** 医生 */
export interface Doctor {
  id: string
  name: string
  title: string
}

/** 步骤状态 */
export type StepStatus = 'pending' | 'active' | 'completed' | 'locked'

/** 步骤 */
export interface Step {
  id: number
  title: string
  alert: string | null
  alertType: 'warning' | 'error' | 'info' | 'success' | null
}

/** 初诊表单 */
export interface Step1Form {
  primaryDoctor: string
  grossDescription: string
  microscopicDescription: string
  pathologicalDiagnosis: string
}

/** 复诊表单 */
export interface Step2Form {
  reviewDoctor: string
  reviewComments: string
}

/** 审核签发表单 */
export interface Step3Form {
  authorizeDoctor: string
  authorizationComments: string
  confirmed: boolean
}

/** 标本字段配置 */
export interface SpecimenField {
  label: string
  format?: (info: SpecimenInfo) => string
}

/** 步骤1字段配置 */
export interface Step1Field {
  prop: keyof Step1Form
  label: string
  rows: number
  placeholder: string
}
