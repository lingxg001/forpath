// 常量定义 - 部门管理页面配置

// 科室类型映射
export const DEPT_TYPE_TAG_MAP: Record<string, string> = {
  CLINICAL: 'success',
  FUNCTIONAL: 'warning',
  MEDICAL_TECH: 'primary',
  ADMINISTRATIVE: 'info',
  OTHER: ''
}

export const DEPT_TYPE_TEXT_MAP: Record<string, string> = {
  CLINICAL: '临床科室',
  FUNCTIONAL: '职能科室',
  MEDICAL_TECH: '医技科室',
  ADMINISTRATIVE: '行政科室',
  OTHER: '其他'
}

// 状态选项
export const STATUS_OPTIONS = [
  { label: '启用', value: 'active' },
  { label: '停用', value: 'inactive' }
]

// 科室类型选项
export const DEPT_TYPE_OPTIONS = [
  { label: '临床科室', value: 'CLINICAL' },
  { label: '职能科室', value: 'FUNCTIONAL' },
  { label: '医技科室', value: 'MEDICAL_TECH' },
  { label: '行政科室', value: 'ADMINISTRATIVE' },
  { label: '其他', value: 'OTHER' }
]

// 树形配置
export const TREE_PROPS = {
  label: 'name',
  children: 'children',
  value: 'id'
}

// 表单验证规则
export const FORM_RULES = {
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入部门编码', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' },
    { pattern: /^[A-Za-z0-9_-]+$/, message: '只能包含字母、数字、下划线和横线', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

// 默认查询参数
export const DEFAULT_QUERY_PARAMS = {
  keyword: '',
  status: '',
  page: 1,
  size: 10
}
