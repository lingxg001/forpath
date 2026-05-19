/**
 * 质控管理 - 类型定义
 */

/** 质控计划 */
export interface QCPlan {
  id?: number
  batchNo: string
  testItem: string
  methodology?: string
  level?: string
  targetValue?: number
  sd?: number
  frequency?: string
  status?: string
}

/** 质控结果 */
export interface QCResult {
  id?: number
  date: string
  testItem: string
  batchNo: string
  result: number
  targetValue?: number
  sd?: number
  cv?: number
  status?: string
  operator?: string
}

/** 统计数据 */
export interface Statistics {
  totalPlans: number
  inControlCount: number
  warningCount: number
  outOfControlCount: number
}

/** 质控计划筛选 */
export interface PlanFilters {
  keyword: string
  status: string
  level: string
}

/** 质控结果筛选 */
export interface ResultFilters {
  qcPlanId: string | number
  status: string
  date: string
}

/** 图表筛选 */
export interface ChartFilters {
  planId: string | number
  startDate: string
  endDate: string
}

/** 质控计划表单 */
export interface PlanForm {
  id?: number
  batchNo: string
  testItem: string
  methodology: string
  frequency: string
  targetValue?: number
  sd?: number
}

/** 质控结果表单 */
export interface ResultForm {
  date: string
  qcPlanId?: number
  result?: number
  operator: string
  remarks: string
}
