import { reactive, ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { NodeFormData } from '../types/hierarchy'

/**
 * 节点表单管理 Composable
 */
export function useNodeForm() {
  const nodeModalVisible = ref(false)
  const nodeModalTitle = ref('新增节点')
  const nodeFormRef = ref<FormInstance>()

  const nodeForm = reactive<NodeFormData>({
    id: null,
    parentId: null,
    name: '',
    code: '',
    documentLevel: 'LEVEL_1',
    isoClause: '',
    isoClauseDesc: '',
    description: '',
    sortOrder: 0,
    isRequired: true,
    dueDate: ''
  })

  const nodeFormRules: FormRules = {
    name: [{ required: true, message: '请输入节点名称', trigger: 'blur' }],
    documentLevel: [{ required: true, message: '请选择文件层级', trigger: 'change' }]
  }

  // 重置表单
  const resetForm = () => {
    nodeForm.id = null
    nodeForm.parentId = null
    nodeForm.name = ''
    nodeForm.code = ''
    nodeForm.documentLevel = 'LEVEL_1'
    nodeForm.isoClause = ''
    nodeForm.isoClauseDesc = ''
    nodeForm.description = ''
    nodeForm.sortOrder = 0
    nodeForm.isRequired = true
    nodeForm.dueDate = ''
  }

  // 打开添加根节点对话框
  const openAddRootModal = () => {
    resetForm()
    nodeModalTitle.value = '新增根节点'
    nodeModalVisible.value = true
  }

  // 打开添加子节点对话框
  const openAddChildModal = (parentId: number) => {
    resetForm()
    nodeForm.parentId = parentId
    nodeModalTitle.value = '新增子节点'
    nodeModalVisible.value = true
  }

  // 填充表单数据
  const fillForm = (data: Partial<NodeFormData>) => {
    nodeForm.id = data.id ?? null
    nodeForm.parentId = data.parentId ?? null
    nodeForm.name = data.name ?? ''
    nodeForm.code = data.code ?? ''
    nodeForm.documentLevel = data.documentLevel ?? 'LEVEL_1'
    nodeForm.isoClause = data.isoClause ?? ''
    nodeForm.isoClauseDesc = data.isoClauseDesc ?? ''
    nodeForm.description = data.description ?? ''
    nodeForm.sortOrder = data.sortOrder ?? 0
    nodeForm.isRequired = data.isRequired ?? false
    nodeForm.dueDate = data.dueDate ? data.dueDate.split('T')[0] : ''
  }

  // 关闭对话框
  const closeModal = () => {
    nodeModalVisible.value = false
  }

  // 表单验证
  const validateForm = async (): Promise<boolean> => {
    if (!nodeFormRef.value) return false
    return nodeFormRef.value.validate().catch(() => false)
  }

  return {
    nodeModalVisible,
    nodeModalTitle,
    nodeFormRef,
    nodeForm,
    nodeFormRules,
    resetForm,
    openAddRootModal,
    openAddChildModal,
    fillForm,
    closeModal,
    validateForm
  }
}
