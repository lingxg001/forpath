/**
 * 病理报告常量
 */
import type { SpecimenInfo, Doctor, Step, Step1Field, SpecimenField } from '../types'

/** 默认标本信息 */
export const DEFAULT_SPECIMEN: SpecimenInfo = {
  pathologyNo: 'P20260316001',
  patientName: '张三',
  gender: '男',
  age: 58,
  specimenType: '活检组织',
  sampleSite: '胃窦',
  receiveTime: '2026-03-14 09:30',
  department: '消化内科',
  clinicalInfo: '患者因上腹部不适2月余就诊，胃镜检查示胃窦部黏膜充血、糜烂。',
  tat: 52
}

/** 医生列表 */
export const DOCTOR_LIST: Doctor[] = [
  { id: 'D001', name: '张医生', title: '主任医师' },
  { id: 'D002', name: '李医生', title: '副主任医师' },
  { id: 'D003', name: '王医生', title: '主治医师' },
  { id: 'D004', name: '刘医生', title: '主任医师' }
]

/** 标本字段配置 */
export const SPECIMEN_FIELDS: Record<string, SpecimenField> = {
  pathologyNo: { label: '病理号' },
  patientName: { label: '患者姓名' },
  genderAge: {
    label: '性别/年龄',
    format: (s) => `${s.gender} / ${s.age}岁`
  },
  specimenType: { label: '标本类型' },
  sampleSite: { label: '取材部位' },
  receiveTime: { label: '接收时间' },
  department: { label: '送检科室' }
}

/** 步骤配置 */
export const STEPS: Step[] = [
  { id: 1, title: '初诊 (Primary Diagnosis)', alert: null, alertType: null },
  { id: 2, title: '复诊 (Review)', alert: '初诊医师：', alertType: 'warning' },
  { id: 3, title: '审核签发 (Authorization)', alert: '最终审核，签发后报告将正式发布', alertType: 'error' }
]

/** 步骤1字段配置 */
export const STEP1_FIELDS: Step1Field[] = [
  { prop: 'grossDescription', label: '巨检描述', rows: 2, placeholder: '请输入巨检描述' },
  { prop: 'microscopicDescription', label: '镜检描述', rows: 3, placeholder: '请输入镜检描述' },
  { prop: 'pathologicalDiagnosis', label: '病理诊断', rows: 3, placeholder: '请输入病理诊断' }
]

/** TAT阈值 */
export const TAT_THRESHOLDS = {
  NORMAL: 24,
  WARNING: 48
}

/** 步骤状态文本映射 */
export const STEP_STATUS_TEXTS: Record<number, Record<string, string>> = {
  1: { locked: '锁定中', active: '进行中', completed: '已完成' },
  2: { locked: '锁定中', active: '进行中', completed: '已完成' },
  3: { locked: '锁定中', active: '进行中', completed: '已签发' }
}
