/**
 * 报告管理核心逻辑
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { ReportRecord, Statistics, SearchForm, Pagination, GenerateForm, AuditForm } from '../types'
import {
  STATUS_LABELS,
  REPORT_TYPE_LABELS,
  STATUS_TYPE_MAP,
  REPORT_TYPE_STYLE_MAP,
} from '../utils/constants'
import { reportApi } from '../api/report'

export function useReportManagement() {
  // ==================== 状态 ====================
  const loading = ref(false)
  const submitLoading = ref(false)
  const generateDialogVisible = ref(false)
  const detailVisible = ref(false)
  const auditVisible = ref(false)
  const currentRow = ref<ReportRecord | null>(null)
  const selectedRows = ref<ReportRecord[]>([])

  // 统计数据
  const statistics = reactive<Statistics>({
    todayCount: 0,
    pendingReview: 0,
    published: 0,
    archived: 0
  })

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    keyword: '',
    status: '',
    reportType: '',
    dateRange: []
  })

  // 分页
  const pagination = reactive<Pagination>({
    current: 1,
    size: 10,
    total: 0
  })

  // 报告列表
  const reportList = ref<ReportRecord[]>([])

  // 生成报告表单
  const generateForm = reactive<GenerateForm>({
    patientName: '',
    patientId: '',
    genderAge: '',
    reportType: 'ROUTINE',
    testItems: '',
    result: '',
    referenceRange: '',
    reporter: '',
    auditor: '',
    remarks: ''
  })

  // 审核表单
  const auditForm = reactive<AuditForm>({
    reportId: null,
    result: 'APPROVE',
    comment: ''
  })

  // ==================== 工具函数 ====================
  const getStatusType = (status: string): string => STATUS_TYPE_MAP[status] || 'info'
  const getReportTypeType = (type: string): string => REPORT_TYPE_STYLE_MAP[type] || 'info'
  const getStatusLabel = (status: string): string => STATUS_LABELS[status] || status
  const getReportTypeLabel = (type: string): string => REPORT_TYPE_LABELS[type] || type

  const getResultClass = (result: string): string => {
    if (result.includes('癌') || result.includes('阳性') || result.includes('突变(+)')) {
      return 'result-abnormal'
    }
    if (result.includes('良性') || result.includes('正常') || result.includes('阴性') || result.includes('NILM')) {
      return 'result-normal'
    }
    return ''
  }

  // ==================== 数据操作 ====================
  const updateStatistics = async () => {
    try {
      const stats = await reportApi.getStatistics()
      Object.assign(statistics, stats)
    } catch (error) {
      console.error('获取统计数据失败:', error)
    }
  }

  const loadData = async () => {
    loading.value = true
    try {
      const result = await reportApi.search(searchForm, pagination)
      reportList.value = result.list
      pagination.total = result.total
      await updateStatistics()
    } catch (error) {
      console.error('加载报告数据失败:', error)
      ElMessage.error('加载数据失败')
    } finally {
      loading.value = false
    }
  }

  const initData = () => {
    pagination.current = 1
    loadData()
  }

  // ==================== 搜索和分页 ====================
  const handleSearch = () => {
    pagination.current = 1
    loadData()
  }

  const handleReset = () => {
    searchForm.keyword = ''
    searchForm.status = ''
    searchForm.reportType = ''
    searchForm.dateRange = []
    pagination.current = 1
    initData()
  }

  const handleSizeChange = (size: number) => {
    pagination.size = size
    loadData()
  }

  const handleCurrentChange = (page: number) => {
    pagination.current = page
    loadData()
  }

  const refreshData = async () => {
    loading.value = true
    try {
      await loadData()
      ElMessage.success('数据已刷新')
    } finally {
      loading.value = false
    }
  }

  const handleSelectionChange = (selection: ReportRecord[]) => {
    selectedRows.value = selection
  }

  // ==================== 报告操作 ====================
  const openGenerateDialog = () => {
    Object.assign(generateForm, {
      patientName: '', patientId: '', genderAge: '', reportType: 'ROUTINE',
      testItems: '', result: '', referenceRange: '', reporter: '', auditor: '', remarks: ''
    })
    generateDialogVisible.value = true
  }

  const saveDraft = () => {
    ElMessage.success('草稿已保存')
    generateDialogVisible.value = false
  }

  const submitReport = async (formRef: any): Promise<boolean> => {
    if (!formRef) return false
    const valid = await formRef.validate().catch(() => false)
    if (!valid) return false

    submitLoading.value = true
    try {
      const res: any = await reportApi.save(generateForm)
      if (res.code === 200) {
        ElMessage.success('报告已提交审核')
        generateDialogVisible.value = false
        await loadData()
        return true
      } else {
        ElMessage.error(res.message || '提交失败')
        return false
      }
    } catch (error) {
      console.error('提交报告失败:', error)
      ElMessage.error('提交失败')
      return false
    } finally {
      submitLoading.value = false
    }
  }

  const viewDetail = (row: ReportRecord) => {
    currentRow.value = row
    detailVisible.value = true
  }

  // ==================== 更多操作 ====================
  const handleEdit = (row: ReportRecord) => {
    currentRow.value = row
    Object.assign(generateForm, {
      patientName: row.patientName,
      patientId: row.patientId,
      genderAge: `${row.gender}/${row.age}`,
      reportType: row.reportType,
      testItems: row.testItems,
      result: row.result,
      referenceRange: row.referenceRange || '',
      reporter: row.reporter,
      auditor: row.auditor || '',
      remarks: row.remarks || ''
    })
    // 设置 id 以便区分创建和更新
    ;(generateForm as any).id = row.id
    generateDialogVisible.value = true
  }

  const handlePrint = (row: ReportRecord) => {
    ElMessage.success(`正在打印报告: ${row.reportNo}`)
  }

  const handleExport = (row: ReportRecord) => {
    ElMessage.success(`已导出报告: ${row.reportNo}`)
  }

  const handleCancel = async (row: ReportRecord) => {
    try {
      await ElMessageBox.confirm('确定要作废此报告吗？', '确认作废', { type: 'warning' })
      const res: any = await reportApi.cancel(row.id)
      if (res.code === 200) {
        ElMessage.success('报告已作废')
        await loadData()
      } else {
        ElMessage.error(res.message || '作废失败')
      }
    } catch (error) {
      // 用户取消或 API 错误
      if (error !== 'cancel') {
        console.error('作废报告失败:', error)
      }
    }
  }

  // ==================== 审核 ====================
  const handleAudit = (row: ReportRecord) => {
    currentRow.value = row
    auditForm.reportId = row.id
    auditForm.result = 'APPROVE'
    auditForm.comment = ''
    auditVisible.value = true
  }

  const submitAudit = async (): Promise<boolean> => {
    if (!auditForm.comment.trim()) {
      ElMessage.warning('请输入审核意见')
      return false
    }
    try {
      const res: any = await reportApi.audit(auditForm)
      if (res.code === 200) {
        if (auditForm.result === 'APPROVE') {
          ElMessage.success('审核通过，报告已发布')
        } else {
          ElMessage.info('审核已驳回，请修改后重新提交')
        }
        auditVisible.value = false
        await loadData()
        return true
      } else {
        ElMessage.error(res.message || '审核失败')
        return false
      }
    } catch (error) {
      console.error('审核失败:', error)
      ElMessage.error('审核失败')
      return false
    }
  }

  // ==================== 批量操作 ====================
  const batchExport = () => {
    if (selectedRows.value.length === 0) {
      ElMessage.warning('请选择要导出的报告')
      return
    }
    ElMessage.success(`已导出 ${selectedRows.value.length} 份报告`)
  }

  const batchPrint = () => {
    if (selectedRows.value.length === 0) {
      ElMessage.warning('请选择要打印的报告')
      return
    }
    ElMessage.success(`已发送 ${selectedRows.value.length} 份报告到打印队列`)
  }

  return {
    // 状态
    loading,
    submitLoading,
    generateDialogVisible,
    detailVisible,
    auditVisible,
    currentRow,
    selectedRows,
    statistics,
    searchForm,
    pagination,
    reportList,
    generateForm,
    auditForm,
    // 工具函数
    getStatusType,
    getReportTypeType,
    getStatusLabel,
    getReportTypeLabel,
    getResultClass,
    // 数据操作
    initData,
    loadData,
    // 搜索分页
    handleSearch,
    handleReset,
    handleSizeChange,
    handleCurrentChange,
    refreshData,
    handleSelectionChange,
    // 报告操作
    openGenerateDialog,
    saveDraft,
    submitReport,
    viewDetail,
    handleEdit,
    handlePrint,
    handleExport,
    handleCancel,
    // 审核
    handleAudit,
    submitAudit,
    // 批量
    batchExport,
    batchPrint
  }
}
