// 管理要求方式 - 类型定义

// 文件架构项
export interface DocStructureItem {
  level: number
  icon: string
  name: string
  desc: string
  isSpecial?: boolean
}

// 管理方式数据
export interface ApproachData {
  title: string
  subtitle: string
  tagType: 'success' | 'warning'
  description: string
  features: string[]
  requirements: string[]
}

// 管理方式卡片数据
export interface ApproachCardData {
  title: string
  subtitle: string
  tagType: 'success' | 'warning'
  description: string
  features: string[]
  requirements: string[]
  suitableFor: string[]
}

// 对比表单项
export interface ComparisonItem {
  aspect: string
  aApproach: string
  bApproach: string
}

// 管理要素
export interface ManagementElement {
  number: string
  title: string
  description: string
  requirements: string[]
}

// 流程步骤
export interface FlowStep {
  title: string
  description: string
}

// 选择器特性
export interface ApproachSelectorFeature {
  value: string
  label: string
  tagType: 'success' | 'warning'
  title: string
  tip: string
  features: string[]
}
