import { REPORT_TEMPLATES, GENERATE_DELAY } from './constants'
import type { ReportType } from '../types'

// 生成报告内容
export const generateReportContent = (type: ReportType): string => {
  return REPORT_TEMPLATES[type] || REPORT_TEMPLATES.iqc
}

// 模拟异步生成报告
export const simulateReportGeneration = (
  type: ReportType,
  onSuccess: (content: string) => void
): (() => void) => {
  const timer = setTimeout(() => {
    const content = generateReportContent(type)
    onSuccess(content)
  }, GENERATE_DELAY)
  return () => clearTimeout(timer)
}
