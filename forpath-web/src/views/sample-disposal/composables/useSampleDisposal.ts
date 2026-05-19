/**
 * 样本处置管理 - 业务逻辑 Composable
 */
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type {
  DisposalRecord,
  AlertSample,
  Statistics,
  SearchForm,
  Pagination,
  DialogState,
  DetailDialogState,
  DisposalForm
} from '../types'
import {
  sampleTypeLabels,
  storageLocationLabels,
  disposalMethodLabels,
  statusLabels,
  formRules
} from '../utils/constants'
import { sampleDisposalApi } from '../api/sample-disposal'

export function useSampleDisposal() {
  // ==================== 状态 ====================
  const loading = ref(false)
  const formRef = ref<FormInstance>()

  // ==================== 统计数据 ====================
  const statistics = reactive<Statistics>({
    pendingDisposal: 0,
    saved: 0,
    destroyed: 0,
    transferred: 0
  })

  // ==================== 即将到期样本 ====================
  const expiringSamples = ref<AlertSample[]>([])

  // ==================== 搜索表单 ====================
  const searchForm = reactive<SearchForm>({
    barcode: '',
    sampleType: '',
    disposalMethod: '',
    storageLocation: '',
    dateRange: []
  })

  // ==================== 分页 ====================
  const pagination = reactive<Pagination>({
    current: 1,
    size: 10,
    total: 0,
    start: 1,
    end: 10
  })

  // ==================== 表格数据 ====================
  const disposalList = ref<DisposalRecord[]>([])

  // ==================== 对话框 ====================
  const dialog = reactive<DialogState>({
    visible: false,
    title: '登记处置',
    isEdit: false,
    editId: null
  })

  // ==================== 详情对话框 ====================
  const detailDialog = reactive<DetailDialogState>({
    visible: false,
    data: null
  })

  // ==================== 表单 ====================
  const form = reactive<DisposalForm>({
    barcode: '',
    sampleType: '',
    storageLocation: '',
    storagePosition: '',
    expiryDate: '',
    disposalMethod: '',
    disposalDate: '',
    operator: '',
    reason: '',
    destroyMethod: '',
    supervisor: '',
    transferDestination: '',
    transferNo: '',
    remarks: ''
  })

  // ==================== 加载数据 ====================
  const loadData = async () => {
    loading.value = true
    try {
      // 加载列表数据
      const listRes = await sampleDisposalApi.getList({
        page: pagination.current,
        size: pagination.size,
        barcode: searchForm.barcode || undefined,
        sampleType: searchForm.sampleType || undefined,
        disposalMethod: searchForm.disposalMethod || undefined,
        storageLocation: searchForm.storageLocation || undefined,
        startDate: searchForm.dateRange?.[0] || undefined,
        endDate: searchForm.dateRange?.[1] || undefined
      })

      if (listRes.code === 200 && listRes.data) {
        const data = listRes.data
        const records = data.records || data.list || []
        const total = data.total || 0
        const current = data.current || data.page || 1
        const size = data.size || data.pageSize || 10
        disposalList.value = records
        pagination.total = total
        pagination.current = current
        pagination.size = size
        const start = (current - 1) * size + 1
        const end = Math.min(start + records.length - 1, total)
        pagination.start = start
        pagination.end = end
      }

      // 加载统计数据
      const statsRes = await sampleDisposalApi.getStatistics()
      if (statsRes.code === 200) {
        Object.assign(statistics, statsRes.data)
      }

      // 加载即将到期样本
      const expiringRes = await sampleDisposalApi.getExpiringSamples()
      if (expiringRes.code === 200) {
        expiringSamples.value = expiringRes.data
      }
    } catch (error) {
      ElMessage.error('加载数据失败')
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  // ==================== 搜索 ====================
  const handleSearch = () => {
    pagination.current = 1
    loadData()
  }

  // ==================== 重置搜索 ====================
  const resetSearch = () => {
    searchForm.barcode = ''
    searchForm.sampleType = ''
    searchForm.disposalMethod = ''
    searchForm.storageLocation = ''
    searchForm.dateRange = []
    handleSearch()
  }

  // ==================== 刷新 ====================
  const refreshData = () => {
    loadData()
    ElMessage.success('数据已刷新')
  }

  // ==================== 分页变化 ====================
  const handlePageChange = (page: number) => {
    pagination.current = page
    loadData()
  }

  // ==================== 每页条数变化 ====================
  const handleSizeChange = (size: number) => {
    pagination.size = size
    pagination.current = 1
    loadData()
  }

  // ==================== 打开新增对话框 ====================
  const openAddDialog = () => {
    dialog.isEdit = false
    dialog.editId = null
    dialog.title = '登记处置'
    
    // 重置表单
    Object.assign(form, {
      barcode: '',
      sampleType: '',
      storageLocation: '',
      storagePosition: '',
      expiryDate: '',
      disposalMethod: '',
      disposalDate: new Date().toISOString().split('T')[0],
      operator: '',
      reason: '',
      destroyMethod: '',
      supervisor: '',
      transferDestination: '',
      transferNo: '',
      remarks: ''
    })
    
    dialog.visible = true
  }

  // ==================== 打开编辑对话框 ====================
  const handleEdit = (row: DisposalRecord) => {
    dialog.isEdit = true
    dialog.editId = row.id
    dialog.title = '编辑处置记录'
    
    Object.assign(form, {
      barcode: row.barcode,
      sampleType: row.sampleType,
      storageLocation: row.storageLocation,
      storagePosition: row.storagePosition,
      expiryDate: row.expiryDate,
      disposalMethod: row.disposalMethod,
      disposalDate: row.disposalDate,
      operator: row.operator,
      reason: row.reason,
      destroyMethod: row.destroyMethod || '',
      supervisor: row.supervisor || '',
      transferDestination: row.transferDestination || '',
      transferNo: row.transferNo || '',
      remarks: row.remarks
    })
    
    dialog.visible = true
  }

  // ==================== 保存 ====================
  const handleSave = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    
    try {
      const data = { ...form } as Partial<DisposalRecord>
      
      if (dialog.isEdit && dialog.editId) {
        await sampleDisposalApi.update(dialog.editId, data)
        ElMessage.success('处置记录更新成功')
      } else {
        await sampleDisposalApi.create(data)
        ElMessage.success('处置记录登记成功')
      }
      
      dialog.visible = false
      loadData()
    } catch (error) {
      ElMessage.error('保存失败')
      console.error(error)
    }
  }

  // ==================== 查看详情 ====================
  const handleView = (row: DisposalRecord) => {
    detailDialog.data = row
    detailDialog.visible = true
  }

  // ==================== 确认完成 ====================
  const handleComplete = async () => {
    if (!detailDialog.data) return
    
    ElMessageBox.confirm(
      `确认完成样本 "${detailDialog.data.barcode}" 的处置记录吗？`,
      '确认完成',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    ).then(async () => {
      try {
        await sampleDisposalApi.complete(detailDialog.data!.id)
        ElMessage.success('处置记录已确认完成')
        detailDialog.visible = false
        loadData()
      } catch (error) {
        ElMessage.error('操作失败')
        console.error(error)
      }
    }).catch(() => {
      // 取消
    })
  }

  // ==================== 删除 ====================
  const handleDelete = (row: DisposalRecord) => {
    ElMessageBox.confirm(
      `确定要删除处置记录 "${row.barcode}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(async () => {
      try {
        await sampleDisposalApi.delete(row.id)
        ElMessage.success('删除成功')
        loadData()
      } catch (error) {
        ElMessage.error('删除失败')
        console.error(error)
      }
    }).catch(() => {
      // 取消删除
    })
  }

  // ==================== 从警告卡片直接处置 ====================
  const handleDispose = (sample: AlertSample) => {
    dialog.isEdit = false
    dialog.editId = null
    dialog.title = '登记处置'
    
    Object.assign(form, {
      barcode: sample.barcode,
      sampleType: '',
      storageLocation: '',
      storagePosition: '',
      expiryDate: sample.expiryDate,
      disposalMethod: 'DESTROY',
      disposalDate: new Date().toISOString().split('T')[0],
      operator: '',
      reason: '保存期限到期',
      destroyMethod: '',
      supervisor: '',
      transferDestination: '',
      transferNo: '',
      remarks: ''
    })
    
    dialog.visible = true
  }

  // ==================== 初始化 ====================
  onMounted(() => {
    loadData()
  })

  // ==================== 返回 ====================
  return {
    // 状态
    loading,
    formRef,
    // 数据
    statistics,
    expiringSamples,
    searchForm,
    pagination,
    disposalList,
    dialog,
    detailDialog,
    form,
    // 常量
    sampleTypeLabels,
    storageLocationLabels,
    disposalMethodLabels,
    statusLabels,
    formRules,
    // 操作方法
    loadData,
    handleSearch,
    resetSearch,
    refreshData,
    handlePageChange,
    handleSizeChange,
    openAddDialog,
    handleEdit,
    handleSave,
    handleView,
    handleComplete,
    handleDelete,
    handleDispose
  }
}
