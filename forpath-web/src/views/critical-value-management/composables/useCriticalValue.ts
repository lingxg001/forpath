/**
 * 危急值管理核心逻辑
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { CriticalValue, Statistics, ReportForm, ReportConfirmForm } from '../types'
import { CV_TYPE_OPTIONS } from '../utils/constants'
import {
  getCriticalValueList,
  getCriticalValueStatistics,
  createCriticalValue,
  reportCriticalValue,
  confirmCriticalValue
} from '../api/critical-value'

export function useCriticalValue() {
  // ==================== 状态 ====================
  const loading = ref(false)
  const cvList = ref<CriticalValue[]>([])
  const currentCV = ref<CriticalValue | null>(null)
  const currentCVId = ref<string | null>(null)

  const statistics = reactive<Statistics>({
    totalCV: 0,
    pendingReport: 0,
    reportedCount: 0,
    confirmedCount: 0
  })

  // 弹窗状态
  const reportModalVisible = ref(false)
  const detailModalVisible = ref(false)
  const reportConfirmVisible = ref(false)

  // 表单
  const reportForm = reactive<ReportForm>({
    pathologyNo: '',
    patientName: '',
    cvType: '',
    discoveryTime: '',
    cvDescription: '',
    reportMethod: 'PHONE',
    recipientName: '',
    remarks: ''
  })

  const reportConfirmForm = reactive<ReportConfirmForm>({
    recipientName: ''
  })

  // ==================== 工具函数 ====================
  const getCVTypeLabel = (type?: string) => {
    const map: Record<string, string> = {
      FROZEN_MALIGNANT: '术中冰冻-恶性肿瘤',
      FROZEN_UNEXPECTED: '术中冰冻-意外发现',
      CYTOLOGY_MALIGNANT: '细胞学-恶性肿瘤',
      CYTOLOGY_ACUTE_LEUKEMIA: '细胞学-急性白血病',
      BIOPSY_MALIGNANT: '活检-恶性肿瘤',
      BIOPSY_ACUTE_LEUKEMIA: '活检-急性白血病',
      SPECIAL_STAIN_POSITIVE: '特殊染色-阳性',
      OTHER_CRITICAL: '其他危急值'
    }
    return map[type || ''] || type || '-'
  }

  const getCVTypeShortLabel = (type?: string) => {
    const found = CV_TYPE_OPTIONS.find(opt => opt.value === type)
    return found?.shortLabel || type || '-'
  }

  const getCVTypeType = (type?: string) => {
    const map: Record<string, string> = {
      FROZEN_MALIGNANT: 'danger',
      FROZEN_UNEXPECTED: 'danger',
      CYTOLOGY_MALIGNANT: 'warning',
      CYTOLOGY_ACUTE_LEUKEMIA: 'warning',
      BIOPSY_MALIGNANT: 'primary',
      BIOPSY_ACUTE_LEUKEMIA: 'primary',
      SPECIAL_STAIN_POSITIVE: 'primary',
      OTHER_CRITICAL: 'info'
    }
    return map[type || ''] || 'info'
  }

  const getStatusLabel = (status?: string) => {
    const map: Record<string, string> = {
      PENDING: 'PENDING',
      REPORTED: 'REPORTED',
      CONFIRMED: 'CONFIRMED'
    }
    return map[status || ''] || status || '-'
  }

  const getStatusType = (status?: string) => {
    const map: Record<string, string> = {
      PENDING: 'warning',
      REPORTED: 'primary',
      CONFIRMED: 'success'
    }
    return map[status || ''] || 'info'
  }

  const getReportMethodLabel = (method?: string) => {
    const map: Record<string, string> = {
      PHONE: '电话',
      LIS_SYSTEM: 'LIS系统',
      IN_PERSON: '当面告知',
      FAX: '传真'
    }
    return map[method || ''] || '-'
  }

  // ==================== 数据操作 ====================
  const loadStatistics = async () => {
    try {
      const res: any = await getCriticalValueStatistics()
      if (res.code === 200 && res.data) {
        statistics.totalCV = res.data.totalCV || 0
        statistics.pendingReport = res.data.pendingReport || 0
        statistics.reportedCount = res.data.reportedCount || 0
        statistics.confirmedCount = res.data.confirmedCount || 0
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
      ElMessage.error('加载统计数据失败')
    }
  }

  const loadCVReports = async (searchForm?: { keyword?: string }) => {
    loading.value = true
    try {
      const res: any = await getCriticalValueList({
        keyword: searchForm?.keyword,
        page: 1,
        size: PAGE_SIZE_LARGE
      })
      if (res.code === 200 && res.data?.list) {
        cvList.value = res.data.list.map((item: any) => ({
          id: item.id,
          pathologyNo: item.pathologyNo,
          patientName: item.patientName,
          cvType: item.cvType,
          discoveryTime: item.discoveryTime?.replace('T', ' ').substring(0, 16) || '',
          reportTime: item.reportTime?.replace('T', ' ').substring(0, 16) || '',
          recipientName: item.recipientName || '',
          status: item.status,
          cvDescription: item.cvDescription,
          reportMethod: item.reportMethod || '',
          remarks: item.remarks || ''
        }))
      } else {
        cvList.value = []
      }
    } catch (error) {
      console.error('加载危急值列表失败:', error)
      ElMessage.error('加载危急值列表失败')
      cvList.value = []
    } finally {
      loading.value = false
    }
  }

  // ==================== 操作 ====================
  const openReportModal = () => {
    Object.assign(reportForm, {
      pathologyNo: '',
      patientName: '',
      cvType: '',
      discoveryTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
      cvDescription: '',
      reportMethod: 'PHONE',
      recipientName: '',
      remarks: ''
    })
    reportModalVisible.value = true
  }

  const saveCVReport = async (formRef: any) => {
    if (!formRef) return false
    const valid = await formRef.validate().catch(() => false)
    if (!valid) return false

    try {
      const data = {
        pathologyNo: reportForm.pathologyNo,
        patientName: reportForm.patientName,
        cvType: reportForm.cvType,
        discoveryTime: reportForm.discoveryTime,
        cvDescription: reportForm.cvDescription,
        reportMethod: reportForm.reportMethod,
        recipientName: reportForm.recipientName,
        remarks: reportForm.remarks
      }
      const res: any = await createCriticalValue(data)
      if (res.code === 200) {
        ElMessage.success('危急值报告已创建')
        await loadStatistics()
        await loadCVReports()
        return true
      } else {
        ElMessage.error(res.message || '创建失败')
        return false
      }
        } catch (error) {
          console.error('创建危急值失败:', error)
          ElMessage.error('创建危急值失败')
          resolve(false)
        }
      })
    })
  }

  const viewCVDetails = (row: CriticalValue) => {
    currentCV.value = row
    detailModalVisible.value = true
  }

  const reportCV = (cv: CriticalValue) => {
    currentCVId.value = cv.id!
    reportConfirmForm.recipientName = ''
    detailModalVisible.value = false
    reportConfirmVisible.value = true
  }

  const doReportCV = async () => {
    if (!reportConfirmForm.recipientName) {
      ElMessage.warning('请输入接收人姓名')
      return
    }
    if (!currentCVId.value) {
      ElMessage.error('未选择危急值')
      return
    }
    try {
      const reportTime = new Date().toISOString().slice(0, 16).replace('T', ' ')
      const res: any = await reportCriticalValue(currentCVId.value, {
        recipientName: reportConfirmForm.recipientName,
        reportMethod: 'PHONE',
        reportTime
      })
      if (res.code === 200) {
        ElMessage.success('危急值已报告')
        reportConfirmVisible.value = false
        await loadStatistics()
        await loadCVReports()
      } else {
        ElMessage.error(res.message || '报告失败')
      }
    } catch (error) {
      console.error('报告危急值失败:', error)
      ElMessage.error('报告危急值失败')
    }
  }

  const confirmCV = async (cv: CriticalValue) => {
    try {
      await ElMessageBox.confirm('确认已接收此危急值报告？', '确认', { type: 'warning' })
      if (!cv.id) {
        ElMessage.error('未选择危急值')
        return
      }
      const res: any = await confirmCriticalValue(cv.id)
      if (res.code === 200) {
        ElMessage.success('已确认')
        detailModalVisible.value = false
        await loadStatistics()
        await loadCVReports()
      } else {
        ElMessage.error(res.message || '确认失败')
      }
    } catch { /* 取消 */ }
  }

  // 搜索功能
  const searchKeyword = ref('')
  const handleSearch = () => {
    loadCVReports({ keyword: searchKeyword.value })
  }

  // 保存报告处理
  const handleSaveReport = async (formRef: any) => {
    const success = await saveCVReport(formRef)
    if (success) {
      reportModalVisible.value = false
    }
  }

  // 初始化
  const init = () => {
    loadCVReports()
    loadStatistics()
  }

  return {
    // 状态
    loading,
    cvList,
    currentCV,
    statistics,
    reportModalVisible,
    detailModalVisible,
    reportConfirmVisible,
    reportForm,
    reportConfirmForm,
    searchKeyword,
    // 工具函数
    getCVTypeLabel,
    getCVTypeShortLabel,
    getCVTypeType,
    getStatusLabel,
    getStatusType,
    getReportMethodLabel,
    // 数据操作
    loadStatistics,
    loadCVReports,
    // 操作
    init,
    handleSearch,
    handleSaveReport,
    openReportModal,
    saveCVReport,
    viewCVDetails,
    reportCV,
    doReportCV,
    confirmCV
  }
}
