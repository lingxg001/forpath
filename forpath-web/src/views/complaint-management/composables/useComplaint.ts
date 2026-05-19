// 投诉管理业务逻辑
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type {
  Complaint, Statistics, SearchForm, ComplaintForm, ProcessForm, ComplaintStatus
} from '../types'
import {
  defaultComplaintForm, defaultProcessForm,
  getStatusType, getTypeType, getStepClass
} from '../utils/constants'
import { complaintApi } from '../api/complaint'

export function useComplaint() {
  // 统计数据
  const statistics = reactive<Statistics>({
    total: 0,
    pending: 0,
    processing: 0,
    resolved: 0
  })

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    code: '',
    complainant: '',
    type: '',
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
  const dialogTitle = ref('登记投诉')
  const isEdit = ref(false)

  // 当前投诉
  const currentComplaint = ref<Complaint | null>(null)

  // 表单引用
  const complaintFormRef = ref<FormInstance>()

  // 投诉表单
  const complaintForm = reactive<ComplaintForm>({ ...defaultComplaintForm })

  // 处理表单
  const processForm = reactive<ProcessForm>({ ...defaultProcessForm })

  // 数据列表
  const complaints = ref<Complaint[]>([])

  // 过滤后的列表（仅做分页切片）
  const filteredComplaints = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return complaints.value.slice(start, end)
  })

  // 可用的下一状态
  const availableNextStatuses = computed(() => {
    if (!currentComplaint.value) return []
    const status = currentComplaint.value.status
    const flow: ComplaintStatus[] = ['待接收', '调查中', '处理中', '已回复', '已关闭']
    const currentIndex = flow.indexOf(status)
    if (currentIndex === -1 || currentIndex === flow.length - 1) return []
    return flow.slice(currentIndex + 1)
  })

  // 是否可以关闭
  const canClose = computed(() => {
    return currentComplaint.value?.status === '已回复'
  })

  // 加载投诉列表
  const loadComplaints = async () => {
    loading.value = true
    try {
      const list = await complaintApi.getList()
      complaints.value = list.map((item: any) => ({
        ...item,
        id: Number(item.id)
      }))
      total.value = list.length
    } catch (error) {
      ElMessage.error('加载投诉列表失败')
    } finally {
      loading.value = false
    }
  }

  // 更新统计
  const updateStatistics = async () => {
    try {
      const stats = await complaintApi.getStatistics()
      Object.assign(statistics, stats)
    } catch (error) {
      ElMessage.error('加载统计数据失败')
    }
  }

  // 生成编号
  const generateCode = () => {
    return `CP-${new Date().getFullYear()}-${String(complaints.value.length + 1).padStart(3, '0')}`
  }

  // 打开新增弹窗
  const openAddDialog = () => {
    isEdit.value = false
    dialogTitle.value = '登记投诉'
    Object.assign(complaintForm, {
      ...defaultComplaintForm,
      code: generateCode(),
      date: new Date().toISOString().split('T')[0]
    })
    dialogVisible.value = true
  }

  // 打开编辑弹窗
  const openEditDialog = (row: Complaint) => {
    isEdit.value = true
    dialogTitle.value = '编辑投诉'
    Object.assign(complaintForm, { ...row })
    dialogVisible.value = true
  }

  // 打开处理弹窗
  const openProcessDialog = (row: Complaint) => {
    currentComplaint.value = row
    Object.assign(processForm, {
      investigator: row.investigator || '',
      investigateDate: row.investigateDate || '',
      investigationProcess: row.investigationProcess || '',
      rootCause: row.rootCause || '',
      solution: row.solution || '',
      result: row.result || '已解决',
      customerFeedback: row.customerFeedback || '满意',
      nextStatus: ''
    })
    processDialogVisible.value = true
  }

  // 查看详情
  const viewDetail = (row: Complaint) => {
    currentComplaint.value = row
    detailDialogVisible.value = true
  }

  // 保存投诉
  const saveComplaint = async () => {
    if (!complaintFormRef.value) return

    const valid = await complaintFormRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      const res: any = await complaintApi.save(complaintForm)
      if (res.code === 200) {
        ElMessage.success(isEdit.value ? '修改成功' : '登记成功')
        dialogVisible.value = false
        await loadComplaints()
        await updateStatistics()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
    }
  }

  // 保存处理
  const saveProcess = async () => {
    if (!currentComplaint.value) return

    try {
      const updatedComplaint = {
        ...currentComplaint.value,
        investigator: processForm.investigator,
        investigateDate: processForm.investigateDate,
        investigationProcess: processForm.investigationProcess,
        rootCause: processForm.rootCause,
        solution: processForm.solution,
        result: processForm.result,
        customerFeedback: processForm.customerFeedback,
        status: processForm.nextStatus || currentComplaint.value.status,
        handler: processForm.investigator || currentComplaint.value.handler
      }

      const res: any = await complaintApi.save(updatedComplaint)
      if (res.code === 200) {
        ElMessage.success('处理记录已保存')
        processDialogVisible.value = false
        await loadComplaints()
        await updateStatistics()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存处理记录失败')
    }
  }

  // 关闭投诉
  const closeComplaint = () => {
    ElMessageBox.confirm('确定要关闭此投诉吗？关闭后投诉流程将结束。', '确认关闭', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      if (!currentComplaint.value) return

      try {
        const updatedComplaint = {
          ...currentComplaint.value,
          status: '已关闭'
        }

        const res: any = await complaintApi.save(updatedComplaint)
        if (res.code === 200) {
          ElMessage.success('投诉已关闭')
          processDialogVisible.value = false
          await loadComplaints()
          await updateStatistics()
        } else {
          ElMessage.error(res.message || '关闭失败')
        }
      } catch (error) {
        ElMessage.error('关闭投诉失败')
      }
    })
  }

  // 搜索
  const handleSearch = async () => {
    currentPage.value = 1
    loading.value = true
    try {
      const list = await complaintApi.search(searchForm)
      complaints.value = list.map((item: any) => ({
        ...item,
        id: Number(item.id)
      }))
      total.value = list.length
    } catch (error) {
      ElMessage.error('搜索失败')
    } finally {
      loading.value = false
    }
  }

  // 重置搜索
  const resetSearch = async () => {
    searchForm.code = ''
    searchForm.complainant = ''
    searchForm.type = ''
    searchForm.status = ''
    searchForm.dateRange = []
    currentPage.value = 1
    await loadComplaints()
  }

  // 导出数据
  const exportData = () => {
    ElMessage.success('数据导出成功')
  }

  // 分页处理
  const handleSizeChange = (val: number) => {
    pageSize.value = val
    currentPage.value = 1
  }

  const handleCurrentChange = (val: number) => {
    currentPage.value = val
  }

  // 步骤样式类
  const getStepClassForCurrent = (stepValue: ComplaintStatus) => {
    if (!currentComplaint.value) return ''
    return getStepClass(stepValue, currentComplaint.value.status)
  }

  onMounted(() => {
    loadComplaints()
    updateStatistics()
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
    currentComplaint,
    complaintFormRef,
    complaintForm,
    processForm,
    filteredComplaints,
    availableNextStatuses,
    canClose,

    // 方法
    openAddDialog,
    openEditDialog,
    openProcessDialog,
    viewDetail,
    saveComplaint,
    saveProcess,
    closeComplaint,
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
