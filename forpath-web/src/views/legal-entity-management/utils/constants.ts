// 常量定义
export const USE_MOCK = false

// 实体类型映射
export const ENTITY_TYPE_MAP: Record<string, string> = {
  'MEDICAL_INSTITUTION': '医疗机构',
  'THIRD_PARTY_LAB': '第三方实验室',
  'INDEPENDENT_LEGAL': '独立法人',
  'BRANCH': '分支机构'
}

// 实验室隶属关系映射
export const LAB_AFFILIATION_MAP: Record<string, string> = {
  'INDEPENDENT': '独立',
  'HOSPITAL_DEPARTMENT': '医院科室',
  'THIRD_PARTY': '第三方'
}

// 实验室独立性映射
export const LAB_INDEPENDENCE_MAP: Record<string, string> = {
  'FULLY_INDEPENDENT': '完全独立',
  'PARTIALLY_INDEPENDENT': '部分独立',
  'NON_INDEPENDENT': '非独立'
}

// 默认分页大小
export const DEFAULT_PAGE_SIZE = 20
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

// 即将过期警告天数
export const EXPIRY_WARNING_DAYS = 90

// localStorage key
export const STORAGE_KEY = 'mockLegalEntities'
