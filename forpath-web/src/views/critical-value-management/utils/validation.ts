/**
 * 表单验证规则
 */
import type { FormRules } from 'element-plus'

/** 危急值报告表单验证规则 */
export const REPORT_FORM_RULES: FormRules = {
  pathologyNo: [{ required: true, message: '请输入病理号', trigger: 'blur' }],
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  cvType: [{ required: true, message: '请选择危急值类型', trigger: 'change' }],
  discoveryTime: [{ required: true, message: '请选择发现时间', trigger: 'change' }],
  cvDescription: [{ required: true, message: '请输入危急值描述', trigger: 'blur' }]
}
