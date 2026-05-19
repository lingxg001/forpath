import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type {
  ContractReview,
  Statistics,
  SearchForm,
  Pagination
} from '../types'
import {
  statusLabels,
  statusTypeMap,
  contractTypeLabels,
  contractTypeTypeMap,
  defaultFormData
} from '../utils/constants'
import { contractReviewApi } from '../api/customer-requirement'

/**
 * 客户要求管理 - 数据逻辑
 */
export function useCustomerRequirement() {
  // 加载状态
  const loading = ref(false)
  const submitLoading = ref(false)
  
  // 弹窗控制
  const dialogVisible = ref(false)
  const detailVisible = ref(false)
  const dialogTitle = ref('新增合同')
  
  // 表单引用
  const formRef = ref<FormInstance>()
  
  // 当前行
  const currentRow = ref<ContractReview | null>(null)
  const isEdit = ref(false)

  // 统计数据
  const statistics = reactive<Statistics>({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  })

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    keyword: '',
    status: '',
    contractType: '',
    dateRange: []
  })

  // 分页
  const pagination = reactive<Pagination>({
    current: 1,
    size: 10,
    total: 0
  })

  // 表单数据
  const formData = reactive<Partial<ContractReview>>({ ...defaultFormData })

  // 原始数据列表
  const allContractList = ref<ContractReview[]>([])
  // 显示的合同列表（筛选分页后）
  const contractList = ref<ContractReview[]>([])

  /**
   * 获取状态标签类型
   */
  const getStatusType = (status: string): string => {
    return statusTypeMap[status] || 'info'
  }

  /**
   * 获取合同类型标签类型
   */
  const getContractTypeType = (type: string): string => {
    return contractTypeTypeMap[type] || 'info'
  }

  /**
   * 格式化金额
   */
  const formatAmount = (amount: number): string => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2
    }).format(amount)
  }

  /**
   * 初始化数据
   */
  const initData = async () => {
    loading.value = true
    try {
      const data = await contractReviewApi.getList()
      allContractList.value = data
      updateStatistics(data)
      filterData()
    } catch (error) {
      ElMessage.error('获取数据失败')
    } finally {
      loading.value = false
    }
  }

  /**
   * 更新统计数据
   */
  const updateStatistics = (data: ContractReview[]) => {
    statistics.total = data.length
    statistics.pending = data.filter(item => item.status === 'PENDING' || item.status === 'IN_REVIEW').length
    statistics.approved = data.filter(item => item.status === 'APPROVED').length
    statistics.rejected = data.filter(item => item.status === 'REJECTED').length
  }

  /**
   * 筛选数据
   */
  const filterData = () => {
    let result = [...allContractList.value]

    // 关键词搜索
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(item =>
        item.contractNo.toLowerCase().includes(keyword) ||
        item.projectName.toLowerCase().includes(keyword) ||
        item.customerName.toLowerCase().includes(keyword)
      )
    }

    // 状态筛选
    if (searchForm.status) {
      result = result.filter(item => item.status === searchForm.status)
    }

    // 合同类型筛选
    if (searchForm.contractType) {
      result = result.filter(item => item.contractType === searchForm.contractType)
    }

    // 日期范围筛选
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      const startDate = searchForm.dateRange[0]
      const endDate = searchForm.dateRange[1]
      result = result.filter(item => {
        if (!item.submitDate) return false
        return item.submitDate >= startDate && item.submitDate <= endDate
      })
    }

    // 更新总数
    pagination.total = result.length

    // 分页
    const start = (pagination.current - 1) * pagination.size
    const end = start + pagination.size
    contractList.value = result.slice(start, end)
  }

  /**
   * 搜索
   */
  const handleSearch = () => {
    pagination.current = 1
    filterData()
  }

  /**
   * 重置搜索
   */
  const handleReset = () => {
    searchForm.keyword = ''
    searchForm.status = ''
    searchForm.contractType = ''
    searchForm.dateRange = []
    pagination.current = 1
    initData()
  }

  /**
   * 刷新数据
   */
  const refreshData = async () => {
    loading.value = true
    try {
      await initData()
      ElMessage.success('数据已刷新')
    } finally {
      loading.value = false
    }
  }

  /**
   * 分页变化
   */
  const handleSizeChange = (size: number) => {
    pagination.size = size
    pagination.current = 1
    filterData()
  }

  const handleCurrentChange = (page: number) => {
    pagination.current = page
    filterData()
  }

  /**
   * 打开新增弹窗
   */
  const openAddModal = () => {
    isEdit.value = false
    dialogTitle.value = '新增合同评审'
    Object.assign(formData, { ...defaultFormData })
    dialogVisible.value = true
  }

  /**
   * 打开编辑弹窗
   */
  const openEditModal = (row: ContractReview) => {
    isEdit.value = true
    dialogTitle.value = '编辑合同评审'
    Object.assign(formData, { ...row })
    dialogVisible.value = true
  }

  /**
   * 重置表单
   */
  const resetForm = () => {
    Object.assign(formData, { ...defaultFormData })
  }

  /**
   * 提交表单
   */
  const handleSubmit = async () => {
    if (!formRef.value) return

    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    submitLoading.value = true

    try {
      await contractReviewApi.save(formData)
      ElMessage.success(isEdit.value ? '合同评审更新成功' : '合同评审添加成功')
      dialogVisible.value = false
      await initData()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '添加失败')
    } finally {
      submitLoading.value = false
    }
  }

  /**
   * 查看详情
   */
  const viewDetail = (row: ContractReview) => {
    currentRow.value = row
    detailVisible.value = true
  }

  /**
   * 从详情编辑
   */
  const editFromDetail = () => {
    detailVisible.value = false
    if (currentRow.value) {
      openEditModal(currentRow.value)
    }
  }

  /**
   * 删除
   */
  const handleDelete = (row: ContractReview) => {
    ElMessageBox.confirm(
      `确定要删除合同 "${row.contractNo}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(async () => {
      try {
        await contractReviewApi.delete(String(row.id))
        ElMessage.success('删除成功')
        await initData()
      } catch (error) {
        ElMessage.error('删除失败')
      }
    }).catch(() => {})
  }

  /**
   * 导出数据
   */
  const exportData = (type: string) => {
    ElMessage.success(`正在导出${type === 'excel' ? 'Excel' : 'PDF'}格式数据...`)
  }

  return {
    // 状态
    loading,
    submitLoading,
    dialogVisible,
    detailVisible,
    dialogTitle,
    formRef,
    currentRow,
    isEdit,
    statistics,
    searchForm,
    pagination,
    formData,
    contractList,
    // 常量
    statusLabels,
    contractTypeLabels,
    // 方法
    initData,
    getStatusType,
    getContractTypeType,
    formatAmount,
    handleSearch,
    handleReset,
    refreshData,
    handleSizeChange,
    handleCurrentChange,
    openAddModal,
    openEditModal,
    resetForm,
    handleSubmit,
    viewDetail,
    editFromDetail,
    handleDelete,
    exportData,
    filterData
  }
}
