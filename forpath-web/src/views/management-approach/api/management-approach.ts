/**
 * 管理方式 API
 * 调用后端服务获取数据
 */

import request from '@/utils/request'

export interface ApproachRecommendation {
  recommended: 'A' | 'B'
  confidence: number
  reasons: string[]
  risks: string[]
}

export interface ComplianceScore {
  overall: number
  byCategory: Record<string, number>
  details: Array<{
    clause: string
    score: number
    weight: number
    gapItems: string[]
  }>
}

export interface ManagementElement {
  number: string
  title: string
  description: string
  clause: string
}

export interface ApproachComparisonItem {
  aspect: string
  aWay: string
  bWay: string
  aIcon?: string
  bIcon?: string
  isMerge?: boolean
}

export interface ApproachCardData {
  type: 'A' | 'B'
  icon: string
  tagType: string
  tagText: string
  title: string
  description: string
  targetUsers: Array<{
    icon: string
    text: string
  }>
  features: string[]
}

export interface FlowStep {
  title: string
  description: string
  order: number
}

export interface CurrentApproachResult {
  selected: boolean
  type: 'A' | 'B'
  metadata?: Record<string, unknown>
}

/**
 * 提取响应中的 data 字段
 * API 返回格式为 { code, message, data }
 */
function extractData<T>(response: unknown): T {
  if (response && typeof response === 'object' && 'data' in response) {
    return response.data as T
  }
  return response as T
}

export const approachApi = {
  // 获取管理要素
  async getElements(): Promise<ManagementElement[]> {
    const response = await request.get('/internal/management-approaches/elements')
    const data = extractData<ManagementElement[]>(response)
    return Array.isArray(data) ? data : []
  },

  // 获取对比数据
  async getComparison(): Promise<ApproachComparisonItem[]> {
    const response = await request.get('/internal/management-approaches/comparison')
    const data = extractData<ApproachComparisonItem[]>(response)
    return Array.isArray(data) ? data : []
  },

  // 获取卡片数据
  async getCards(): Promise<{ a: ApproachCardData; b: ApproachCardData }> {
    const response = await request.get('/internal/management-approaches/cards')
    return extractData<{ a: ApproachCardData; b: ApproachCardData }>(response)
  },

  // 获取流程步骤
  async getFlowSteps(approach: 'A' | 'B'): Promise<FlowStep[]> {
    const response = await request.get('/internal/management-approaches/flow-steps', {
      params: { approach }
    })
    const data = extractData<FlowStep[]>(response)
    return Array.isArray(data) ? data : []
  },

  // 获取当前管理方式
  async getCurrentApproach(): Promise<CurrentApproachResult> {
    const response = await request.get('/internal/management-approaches/current')
    return extractData<CurrentApproachResult>(response)
  },

  // 保存管理方式选择
  async selectApproach(type: 'A' | 'B', metadata?: Record<string, any>): Promise<void> {
    await request.post('/internal/management-approaches/select', {
      type,
      metadata
    })
  },

  // 获取推荐建议
  async getRecommendation(): Promise<ApproachRecommendation> {
    const response = await request.get('/internal/management-approaches/recommendation')
    return extractData<ApproachRecommendation>(response)
  },

  // 获取合规性评分
  async getComplianceScore(): Promise<ComplianceScore> {
    const response = await request.get('/internal/management-approaches/compliance-score')
    return extractData<ComplianceScore>(response)
  }
}
