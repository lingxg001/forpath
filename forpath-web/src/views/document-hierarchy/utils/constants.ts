// 常量定义
export const USE_MOCK = false

// Mock 数据版本控制
export const MOCK_DATA_VERSION = 'v2'

// 层级标签映射
export const LEVEL_LABELS: Record<string, string> = {
  'LEVEL_1': '一级：质量手册',
  'LEVEL_2': '二级：程序文件',
  'LEVEL_3': '三级：作业指导书',
  'LEVEL_4': '四级：记录表单'
}

// 状态标签映射
export const STATUS_LABELS: Record<string, string> = {
  'NOT_CREATED': '未创建',
  'DRAFT': '草稿',
  'REVIEWING': '审核中',
  'APPROVED': '已批准',
  'PUBLISHED': '已发布',
  'OBSOLETE': '已作废'
}

// 状态类型映射 (用于 Element Plus 标签)
export const STATUS_TYPE_MAP: Record<string, 'primary' | 'success' | 'info' | 'warning' | 'danger'> = {
  'NOT_CREATED': 'info',
  'DRAFT': 'warning',
  'REVIEWING': 'primary',
  'APPROVED': 'success',
  'PUBLISHED': 'success',
  'OBSOLETE': 'danger'
}

// 数据验证时的无效名称列表
export const INVALID_NAMES = ['上海', '测试', '因为', 'test', '测试']
