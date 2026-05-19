// 不符合项管理业务逻辑
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type {
  Nonconformity, Statistics, SearchForm, NCForm, ProcessForm, NCStatus
} from '../types'
import {
  defaultNCForm, defaultProcessForm,
  getStatusType, getTypeType, getStepClass
} from '../utils/constants'
import { nonconformityApi } from '../api/nonconformity'

export function useNonconformity() {
  // 统计数据
  const statistics = reactive<Statistics>({
    total: 0,
    pending: 0,
    processing: 0,
    closed: 0
  })

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    code: '',
    source: '',
    type: '',
    department: '',
    status: '',
    dateRange: []
  })

  // 加载状态
  const loading = ref(false)

  // 分页
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)

  // 弹窗状态
  const dialogVisible = ref(false)
  const processDialogVisible = ref(false)
  const detailDialogVisible = ref(false)
  const dialogTitle = ref('登记不符合项')
  const isEdit = ref(false)

  // 当前 NC
  const currentNC = ref<Nonconformity | null>(null)

  // 表单引用
  const ncFormRef = ref<FormInstance>()

  // NC 表单
  const ncForm = reactive<NCForm>({ ...defaultNCForm })

  // 处理表单
  const processForm = reactive<ProcessForm>({ ...defaultProcessForm })

  // 数据列表
  const nonconformities = ref<Nonconformity[]>([])

  // 过滤后的列表
  const filteredNonconformities = computed(() => {
    let result = nonconformities.value

    if (searchForm.code) {
      result = result.filter(nc => nc.code.toLowerCase().includes(searchForm.code.toLowerCase()))
    }
    if (searchForm.source) {
      result = result.filter(nc => nc.source === searchForm.source)
    }
    if (searchForm.type) {
      result = result.filter(nc => nc.type === searchForm.type)
    }
    if (searchForm.department) {
      result = result.filter(nc => nc.department === searchForm.department)
    }
    if (searchForm.status) {
      result = result.filter(nc => nc.status === searchForm.status)
    }
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      result = result.filter(nc =>
        nc.discoveryDate >= searchForm.dateRange[0] &&
        nc.discoveryDate <= searchForm.dateRange[1]
      )
    }

    total.value = result.length

    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return result.slice(start, end)
  })

  // 可用的下一状态
  const availableNextStatuses = computed(() => {
    if (!currentNC.value) return []
    const status = currentNC.value.status
    const flow: NCStatus[] = ['待处理', '整改中', '已关闭']
    const currentIndex = flow.indexOf(status)
    if (currentIndex === -1 || currentIndex === flow.length - 1) return []
    return flow.slice(currentIndex + 1)
  })

  // 是否可以关闭
  const canClose = computed(() => {
    return currentNC.value?.status === '整改中' && processForm.verificationResult === '有效'
  })

  // 获取列表数据
  const fetchList = async () => {
    loading.value = true
    try {
      const list = await nonconformityApi.getList({
        keyword: searchForm.code,
        source: searchForm.source,
        type: searchForm.type,
        status: searchForm.status,
        page: currentPage.value,
        size: pageSize.value
      })
      nonconformities.value = list
    } catch (error) {
      ElMessage.error('获取列表失败')
    } finally {
      loading.value = false
    }
  }

  // 更新统计
  const updateStatistics = async () => {
    try {
      const stats = await nonconformityApi.getStatistics()
      Object.assign(statistics, stats)
    } catch (error) {
      console.error('获取统计数据失败', error)
    }
  }

  // 生成编号
  const generateCode = () => {
    return `NC-${new Date().getFullYear()}-${String(nonconformities.value.length + 1).padStart(3, '0')}`
  }

  // 打开新增弹窗
  const openAddDialog = () => {
    isEdit.value = false
    dialogTitle.value = '登记不符合项'
    Object.assign(ncForm, {
      ...defaultNCForm,
      code: generateCode(),
      discoveryDate: new Date().toISOString().split('T')[0]
    })
    dialogVisible.value = true
  }

  // 打开编辑弹窗
  const openEditDialog = (row: Nonconformity) => {
    isEdit.value = true
    dialogTitle.value = '编辑不符合项'
    Object.assign(ncForm, { ...row })
    dialogVisible.value = true
  }

  // 打开处理弹窗
  const openProcessDialog = (row: Nonconformity) => {
    currentNC.value = row
    Object.assign(processForm, {
      investigator: row.investigator || '',
      investigateDate: row.investigateDate || '',
      impactAssessment: row.impactAssessment || '',
      rootCause: row.rootCause || '',
      correctiveAction: row.correctiveAction || '',
      responsiblePerson: row.responsiblePerson || '',
      completionDate: row.completionDate || '',
      verificationResult: row.verificationResult || '',
      nextStatus: ''
    })
    processDialogVisible.value = true
  }

  // 查看详情
  const viewDetail = (row: Nonconformity) => {
    currentNC.value = row
    detailDialogVisible.value = true
  }

  // 保存不符合项
  const saveNonconformity = async () => {
    if (!ncFormRef.value) return

    const valid = await ncFormRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      await nonconformityApi.save(ncForm)
      ElMessage.success(isEdit.value ? '修改成功' : '登记成功')
      dialogVisible.value = false
      await fetchList()
      await updateStatistics()
    } catch (error) {
      ElMessage.error('保存失败')
    }
  }

  // 保存处理
  const saveProcess = async () => {
    if (!currentNC.value) return

    try {
      const updateData = {
        ...currentNC.value,
        investigator: processForm.investigator,
        investigateDate: processForm.investigateDate,
        impactAssessment: processForm.impactAssessment,
        rootCause: processForm.rootCause,
        correctiveAction: processForm.correctiveAction,
        responsiblePerson: processForm.responsiblePerson,
        completionDate: processForm.completionDate,
        verificationResult: processForm.verificationResult,
        status: processForm.nextStatus || currentNC.value.status
      }
      await nonconformityApi.save(updateData)
      ElMessage.success('处理记录已保存')
      processDialogVisible.value = false
      await fetchList()
      await updateStatistics()
    } catch (error) {
      ElMessage.error('保存处理记录失败')
    }
  }

  // 关闭不符合项
  const closeNC = () => {
    ElMessageBox.confirm('确定要关闭此不符合项吗？关闭后流程将结束。', '确认关闭', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      if (!currentNC.value) return
      try {
        const updateData = {
          ...currentNC.value,
          status: '已关闭',
          closeDate: new Date().toISOString().split('T')[0]
        }
        await nonconformityApi.save(updateData)
        ElMessage.success('不符合项已关闭')
        processDialogVisible.value = false
        await fetchList()
        await updateStatistics()
      } catch (error) {
        ElMessage.error('关闭失败')
      }
    })
  }

  // 搜索
  const handleSearch = () => {
    currentPage.value = 1
    fetchList()
  }

  // 重置搜索
  const resetSearch = () => {
    searchForm.code = ''
    searchForm.source = ''
    searchForm.type = ''
    searchForm.department = ''
    searchForm.status = ''
    searchForm.dateRange = []
    currentPage.value = 1
    fetchList()
  }

  // 导出数据
  const exportData = () => {
    ElMessage.success('数据导出成功')
  }

  // 分页处理
  const handleSizeChange = (val: number) => {
    pageSize.value = val
    currentPage.value = 1
    fetchList()
  }

  const handleCurrentChange = (val: number) => {
    currentPage.value = val
    fetchList()
  }

  // 步骤样式类
  const getStepClassForCurrent = (stepValue: NCStatus) => {
    if (!currentNC.value) return ''
    return getStepClass(stepValue, currentNC.value.status)
  }

  onMounted(async () => {
    await fetchList()
    await updateStatistics()
  })

  return {
    // 状态
    statistics,
    searchForm,
    loading,
    currentPage,
    pageSize,
    total,
    dialogVisible,
    processDialogVisible,
    detailDialogVisible,
    dialogTitle,
    isEdit,
    currentNC,
    ncFormRef,
    ncForm,
    processForm,
    nonconformities,
    filteredNonconformities,
    availableNextStatuses,
    canClose,

    // 方法
    updateStatistics,
    openAddDialog,
    openEditDialog,
    openProcessDialog,
    viewDetail,
    saveNonconformity,
    saveProcess,
    closeNC,
    handleSearch,
    resetSearch,
    exportData,
    handleSizeChange,
    handleCurrentChange,
    getStepClassForCurrent,

    // 映射函数
    getStatusType,
    getTypeType
  }
}
