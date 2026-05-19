/**
 * 不符合结果管理 - 业务逻辑 Composable
 */
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type { NonconformingResult, Statistics, SearchForm, Pagination } from '../types'
import {
  statusLabels,
  reasonTypeLabels,
  severityLabels,
  formRules,
  getStatusType,
  getReasonTypeType,
  getSeverityType
} from '../utils/constants'
import { nonconformingResultsApi } from '../api/nonconforming-results'

export function useNonconformingResults() {
  // ==================== 状态 ====================
  const loading = ref(false)
  const submitLoading = ref(false)
  const investigationLoading = ref(false)
  const dialogVisible = ref(false)
  const detailVisible = ref(false)
  const investigationVisible = ref(false)
  const dialogTitle = ref('登记不符合项')
  const formRef = ref<FormInstance>()
  const currentRow = ref<NonconformingResult | null>(null)
  const isEdit = ref(false)

  // ==================== 数据 ====================
  const nonconformingList = ref<NonconformingResult[]>([])

  // ==================== 统计 ====================
  const statistics = reactive<Statistics>({
    total: 0,
    pending: 0,
    investigating: 0,
    closed: 0
  })

  // ==================== 搜索与分页 ====================
  const searchForm = reactive<SearchForm>({
    keyword: '',
    status: '',
    reasonType: '',
    dateRange: []
  })

  const pagination = reactive<Pagination>({
    current: 1,
    size: 10,
    total: 0
  })

  // ==================== 表单数据 ====================
  const formData = reactive<Partial<NonconformingResult>>({
    specimenNo: '',
    testItem: '',
    reasonType: 'SPECIMEN',
    discoveryDate: '',
    responsiblePerson: '',
    severity: 'MODERATE',
    status: 'PENDING',
    description: '',
    impactScope: '',
    initialAction: '',
    reporter: '当前用户',
    remarks: ''
  })

  const investigationForm = reactive({
    rootCause: '',
    investigator: '',
    investigationDate: ''
  })

  const correctiveForm = reactive({
    correctiveAction: '',
    responsibleDept: '',
    dueDate: '',
    verificationResult: 'PENDING' as 'PENDING' | 'EFFECTIVE' | 'INEFFECTIVE'
  })

  // ==================== 加载数据 ====================
  const loadData = async () => {
    loading.value = true
    try {
      const params = {
        page: pagination.current,
        size: pagination.size,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined,
        reasonType: searchForm.reasonType || undefined,
        startDate: searchForm.dateRange?.[0] || undefined,
        endDate: searchForm.dateRange?.[1] || undefined
      }
      const res: any = await nonconformingResultsApi.getList(params)
      if (res.code === 200) {
        nonconformingList.value = res.data?.records || res.data?.list || res.data || []
        pagination.total = res.data?.total || 0
      } else {
        ElMessage.error(res.message || '获取数据失败')
      }
    } catch (error) {
      ElMessage.error('获取数据失败')
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  // ==================== 加载统计 ====================
  const loadStatistics = async () => {
    try {
      const res: any = await nonconformingResultsApi.getStatistics()
      if (res.code === 200) {
        Object.assign(statistics, res.data)
      }
    } catch (error) {
      console.error('获取统计数据失败', error)
    }
  }

  // ==================== 初始化 ====================
  const initData = () => {
    loadData()
    loadStatistics()
  }

  // ==================== 搜索与分页操作 ====================
  const handleSearch = () => {
    pagination.current = 1
    loadData()
  }

  const handleReset = () => {
    searchForm.keyword = ''
    searchForm.status = ''
    searchForm.reasonType = ''
    searchForm.dateRange = []
    pagination.current = 1
    loadData()
  }

  const refreshData = async () => {
    loading.value = true
    try {
      await loadData()
      await loadStatistics()
      ElMessage.success('数据已刷新')
    } finally {
      loading.value = false
    }
  }

  const handleSizeChange = (size: number) => {
    pagination.size = size
    loadData()
  }

  const handleCurrentChange = (page: number) => {
    pagination.current = page
    loadData()
  }

  // ==================== 对话框操作 ====================
  const openAddModal = () => {
    isEdit.value = false
    dialogTitle.value = '登记不符合项'
    resetForm()
    formData.discoveryDate = new Date().toISOString().split('T')[0]
    dialogVisible.value = true
  }

  const openEditModal = (row: NonconformingResult) => {
    isEdit.value = true
    dialogTitle.value = '编辑不符合项'
    currentRow.value = row
    Object.assign(formData, row)
    dialogVisible.value = true
  }

  const resetForm = () => {
    Object.assign(formData, {
      specimenNo: '',
      testItem: '',
      reasonType: 'SPECIMEN',
      discoveryDate: '',
      responsiblePerson: '',
      severity: 'MODERATE',
      status: 'PENDING',
      description: '',
      impactScope: '',
      initialAction: '',
      reporter: '当前用户',
      remarks: ''
    })
  }

  // ==================== 表单提交 ====================
  const handleSubmit = async () => {
    if (!formRef.value) return

    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    submitLoading.value = true
    try {
      if (isEdit.value && currentRow.value) {
        const res: any = await nonconformingResultsApi.update(currentRow.value.id, formData)
        if (res.code === 200) {
          ElMessage.success('不符合项更新成功')
          dialogVisible.value = false
          await loadData()
          await loadStatistics()
        } else {
          ElMessage.error(res.message || '更新失败')
        }
      } else {
        const res: any = await nonconformingResultsApi.create(formData)
        if (res.code === 200) {
          ElMessage.success('不符合项登记成功')
          dialogVisible.value = false
          await loadData()
          await loadStatistics()
        } else {
          ElMessage.error(res.message || '创建失败')
        }
      }
    } catch (error) {
      ElMessage.error('操作失败')
      console.error(error)
    } finally {
      submitLoading.value = false
    }
  }

  // ==================== 删除 ====================
  const handleDelete = (row: NonconformingResult) => {
    ElMessageBox.confirm('确定要删除该不符合项记录吗？此操作不可恢复！', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      try {
        const res: any = await nonconformingResultsApi.delete(row.id)
        if (res.code === 200) {
          ElMessage.success('删除成功')
          await loadData()
          await loadStatistics()
        } else {
          ElMessage.error(res.message || '删除失败')
        }
      } catch (error) {
        ElMessage.error('删除失败')
        console.error(error)
      }
    }).catch(() => {})
  }

  // ==================== 详情查看 ====================
  const viewDetail = (row: NonconformingResult) => {
    currentRow.value = row
    detailVisible.value = true
  }

  const editFromDetail = () => {
    detailVisible.value = false
    if (currentRow.value) {
      openEditModal(currentRow.value)
    }
  }

  // ==================== 调查操作 ====================
  const openInvestigationModal = (row: NonconformingResult) => {
    currentRow.value = row
    investigationForm.rootCause = row.rootCause || ''
    investigationForm.investigator = row.investigator || ''
    investigationForm.investigationDate = row.investigationDate || ''
    correctiveForm.correctiveAction = row.correctiveAction || ''
    correctiveForm.responsibleDept = row.responsibleDept || ''
    correctiveForm.dueDate = row.dueDate || ''
    correctiveForm.verificationResult = row.verificationResult || 'PENDING'
    investigationVisible.value = true
  }

  const handleSaveInvestigation = async () => {
    if (!currentRow.value) return
    
    investigationLoading.value = true
    try {
      const data = {
        rootCause: investigationForm.rootCause,
        investigator: investigationForm.investigator,
        investigationDate: investigationForm.investigationDate,
        correctiveAction: correctiveForm.correctiveAction,
        responsibleDept: correctiveForm.responsibleDept,
        dueDate: correctiveForm.dueDate,
        verificationResult: correctiveForm.verificationResult
      }
      const res: any = await nonconformingResultsApi.saveInvestigation(currentRow.value.id, data)
      if (res.code === 200) {
        ElMessage.success('调查信息保存成功')
        investigationVisible.value = false
        await loadData()
        await loadStatistics()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
      console.error(error)
    } finally {
      investigationLoading.value = false
    }
  }

  const handleCloseNonconforming = async () => {
    if (!currentRow.value) return
    
    investigationLoading.value = true
    try {
      const data = {
        rootCause: investigationForm.rootCause,
        investigator: investigationForm.investigator,
        investigationDate: investigationForm.investigationDate,
        correctiveAction: correctiveForm.correctiveAction,
        responsibleDept: correctiveForm.responsibleDept,
        dueDate: correctiveForm.dueDate,
        verificationResult: correctiveForm.verificationResult
      }
      const res: any = await nonconformingResultsApi.close(currentRow.value.id, data)
      if (res.code === 200) {
        ElMessage.success('不符合项已关闭')
        investigationVisible.value = false
        await loadData()
        await loadStatistics()
      } else {
        ElMessage.error(res.message || '关闭失败')
      }
    } catch (error) {
      ElMessage.error('关闭失败')
      console.error(error)
    } finally {
      investigationLoading.value = false
    }
  }

  // ==================== 导出 ====================
  const exportData = (type: string) => {
    ElMessage.info(`导出${type.toUpperCase()}功能开发中`)
  }

  // ==================== 生命周期 ====================
  onMounted(() => {
    initData()
  })

  // ==================== 返回 ====================
  return {
    // 状态
    loading,
    submitLoading,
    investigationLoading,
    dialogVisible,
    detailVisible,
    investigationVisible,
    dialogTitle,
    formRef,
    currentRow,
    isEdit,
    // 数据
    nonconformingList,
    statistics,
    // 搜索与分页
    searchForm,
    pagination,
    // 表单
    formData,
    investigationForm,
    correctiveForm,
    // 常量
    statusLabels,
    reasonTypeLabels,
    severityLabels,
    formRules,
    // 工具函数
    getStatusType,
    getReasonTypeType,
    getSeverityType,
    // 操作方法
    handleSearch,
    handleReset,
    refreshData,
    handleSizeChange,
    handleCurrentChange,
    openAddModal,
    openEditModal,
    handleSubmit,
    handleDelete,
    viewDetail,
    editFromDetail,
    openInvestigationModal,
    handleSaveInvestigation,
    handleCloseNonconforming,
    exportData
  }
}
