/**
 * 检测过程追踪类型定义
 */

/** 标本信息 */
export interface SpecimenInfo {
  pathologyNo: string
  patientName: string
  specimenType: string
  samplingSite: string
  status: string
  clinicalDiagnosis: string
}

/** 处理步骤 */
export interface ProcessingStep {
  title: string
  timestamp: string
  operator: string
  status: 'completed' | 'active' | 'pending'
}

/** 步骤表单数据 */
export interface StepForm {
  [key: string]: any
}

/** 步骤配置 */
export interface StepConfig {
  title: string
  defaultForm: StepForm
}
