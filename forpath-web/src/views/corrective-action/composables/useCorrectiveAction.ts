// 纠正措施业务逻辑
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { CorrectiveAction, FormData, SearchForm, Stats } from '../types'
import {
  userList,
  formRules,
  getSourceTypeText,
  getSourceTypeType,
  getStatusText,
  getStatusType,
  getVerifyText,
  getVerifyType,
  getPriorityText,
  getPriorityType
} from '../utils/constants'
import {
  getCorrectiveActionList,
  getCorrectiveActionStatistics,
  createCorrectiveAction,
  updateCorrectiveAction,
  deleteCorrectiveAction
} from '../api/corrective-action'

// 后端数据转换为前端格式
function convertBackendToFrontend(item: any): CorrectiveAction {
  return {
    id: parseInt(item.id) || Date.now(),
    code: item.code,
    sourceType: item.source || '',
    problemDescription: item.description || '',
    rootCause: item.rootCause || '',
    correctiveAction: item.correctiveAction || '',
    preventiveAction: item.preventiveAction || '',
    assignee: item.responsiblePerson ? { id: Date.now(), name: item.responsiblePerson } : null,
    dueDate: item.plannedDate?.split('T')[0] || '',
    priority: (item.priority || 'MEDIUM').toUpperCase(),
    status: (item.status || 'PENDING').toUpperCase(),
    verifier: null,
    verificationDate: null,
    verificationResult: item.verificationResult || '',
    verificationNote: item.effectiveness || ''
  }
}

// 前端表单数据转换为后端格式
function convertFrontendToBackend(form: FormData): any {
  const assignee = userList.find(u => u.id === form.assigneeId)
  
  return {
    id: form.id ? String(form.id) : undefined,
    code: form.code,
    title: form.problemDescription?.substring(0, 50) || '',
    source: form.sourceType,
    description: form.problemDescription,
    rootCause: form.rootCause,
    correctiveAction: form.correctiveAction,
    preventiveAction: form.preventiveAction,
    priority: form.priority?.toLowerCase(),
    responsiblePerson: assignee?.name || '',
    plannedDate: form.dueDate,
    status: 'pending',
    remarks: form.verificationNote
  }
}

export function useCorrectiveAction() {
  // 状态
  const loading = ref(false)
  const dialogVisible = ref(false)
  const viewVisible = ref(false)
  const isEdit = ref(false)
  const editId = ref<number | null>(null)
  const formRef = ref()

  // 统计数据
  const stats = reactive<Stats>({ total: 0, inProgress: 0, pendingVerification: 0, completed: 0 })

  // 分页和搜索
  const pagination = reactive({ page: 1, pageSize: 10, total: 0 })
  const searchForm = reactive<SearchForm>({ keyword: '', sourceType: '', status: '' })

  // 表格数据
  const tableData = ref<CorrectiveAction[]>([])
  const viewData = ref<Partial<CorrectiveAction>>({})

  // 表单数据
  const form = reactive<FormData>({
    id: null,
    code: '',
    sourceType: '',
    problemDescription: '',
    rootCause: '',
    correctiveAction: '',
    preventiveAction: '',
    assigneeId: null,
    dueDate: '',
    priority: 'MEDIUM',
    verifierId: null,
    verificationDate: '',
    verificationResult: '',
    verificationNote: ''
  })

  // 加载数据
  const loadData = async () => {
    loading.value = true
    try {
      // 调用真实 API 获取列表
      const res: any = await getCorrectiveActionList({
        keyword: searchForm.keyword || undefined,
        source: searchForm.sourceType || undefined,
        status: searchForm.status?.toLowerCase() || undefined,
        page: pagination.page,
        size: pagination.pageSize
      })

      if (res.code === 200 && res.data) {
        const list = res.data.list || []
        tableData.value = list.map(convertBackendToFrontend)
        pagination.total = res.data.total || 0
      } else {
        tableData.value = []
        pagination.total = 0
      }

      // 获取统计数据
      const statRes: any = await getCorrectiveActionStatistics()
      if (statRes.code === 200 && statRes.data) {
        stats.total = statRes.data.total || 0
        stats.inProgress = statRes.data.inProgress || 0
        stats.pendingVerification = statRes.data.pending || 0
        stats.completed = (statRes.data.completed || 0) + (statRes.data.closed || 0)
      }
    } catch (error) {
      ElMessage.error('加载数据失败')
      tableData.value = []
      pagination.total = 0
    } finally {
      loading.value = false
    }
  }

  // 搜索和重置
  const handleSearch = (f: Partial<SearchForm>) => {
    Object.assign(searchForm, f)
    pagination.page = 1
    loadData()
  }

  const handleReset = () => {
    Object.keys(searchForm).forEach(k => (searchForm as Record<string, string>)[k] = '')
    pagination.page = 1
    loadData()
  }

  // 表单操作
  const resetForm = () => {
    Object.assign(form, {
      id: null,
      code: '',
      sourceType: '',
      problemDescription: '',
      rootCause: '',
      correctiveAction: '',
      preventiveAction: '',
      assigneeId: null,
      dueDate: '',
      priority: 'MEDIUM',
      verifierId: null,
      verificationDate: '',
      verificationResult: '',
      verificationNote: ''
    })
  }

  const generateCode = () => {
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 900) + 100
    return `CAR-${year}-${String(random).padStart(3, '0')}`
  }

  const openAdd = () => {
    isEdit.value = false
    editId.value = null
    resetForm()
    form.code = generateCode()
    dialogVisible.value = true
  }

  const editRow = (row: CorrectiveAction) => {
    isEdit.value = true
    editId.value = row.id
    Object.assign(form, {
      ...row,
      assigneeId: row.assignee?.id ?? null,
      verifierId: row.verifier?.id ?? null
    })
    dialogVisible.value = true
  }

  const viewRow = (row: CorrectiveAction) => {
    viewData.value = row
    viewVisible.value = true
  }

  // 保存
  const save = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return

    try {
      const data = convertFrontendToBackend(form)

      if (isEdit.value && form.id) {
        await updateCorrectiveAction(String(form.id), data)
      } else {
        await createCorrectiveAction(data)
      }

      await loadData()
      dialogVisible.value = false
      ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
    } catch (error) {
      ElMessage.error(isEdit.value ? '修改失败' : '新增失败')
    }
  }

  // 删除
  const deleteRow = async (row: CorrectiveAction) => {
    await ElMessageBox.confirm('确定要删除这条纠正措施吗？', '确认删除', { type: 'warning' })
    
    try {
      await deleteCorrectiveAction(String(row.id))
      await loadData()
      ElMessage.success('删除成功')
    } catch (error) {
      ElMessage.error('删除失败')
    }
  }

  onMounted(() => loadData())

  return {
    // refs
    loading,
    dialogVisible,
    viewVisible,
    isEdit,
    editId,
    formRef,
    stats,
    pagination,
    searchForm,
    tableData,
    viewData,
    form,
    rules: formRules,

    // methods
    loadData,
    handleSearch,
    handleReset,
    openAdd,
    editRow,
    viewRow,
    save,
    deleteRow,

    // helpers
    getSourceTypeText,
    getSourceTypeType,
    getStatusText,
    getStatusType,
    getVerifyText,
    getVerifyType,
    getPriorityText,
    getPriorityType
  }
}
