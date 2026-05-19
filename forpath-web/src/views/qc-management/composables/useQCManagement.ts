/**
 * 质控管理 - 业务逻辑 Composable
 */
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type {
  QCPlan,
  QCResult,
  Statistics,
  PlanFilters,
  ResultFilters,
  ChartFilters,
  PlanForm,
  ResultForm
} from '../types'
import {
  planStatuses,
  controlLevels,
  resultStatuses,
  getStatusType,
  getControlStatusClass,
  planFormRules,
  resultFormRules,
  chartOption
} from '../utils/constants'
import { qcPlanApi, qcResultApi } from '../api/qc'

export function useQCManagement() {
  // ==================== 路由 ====================
  const router = useRouter()
  const goBack = () => {
    router.push('/iso15189-wizard')
  }

  // ==================== 响应式状态 ====================
  const activeTab = ref('plan')
  const planLoading = ref(false)
  const resultLoading = ref(false)
  const planSubmitLoading = ref(false)

  // ==================== 统计数据 ====================
  const statistics = reactive<Statistics>({
    totalPlans: 0,
    inControlCount: 0,
    warningCount: 0,
    outOfControlCount: 0
  })

  // ==================== 列表数据 ====================
  const planList = ref<QCPlan[]>([])
  const resultList = ref<QCResult[]>([])
  const planOptions = ref<QCPlan[]>([])

  // ==================== 筛选 ====================
  const planFilters = reactive<PlanFilters>({ keyword: '', status: '', level: '' })
  const resultFilters = reactive<ResultFilters>({ qcPlanId: '', status: '', date: '' })
  const chartFilters = reactive<ChartFilters>({ planId: '', startDate: '', endDate: '' })

  // ==================== 弹窗和表单 ====================
  const planModalVisible = ref(false)
  const planFormRef = ref<FormInstance>()
  const chartRef = ref<HTMLDivElement>()

  const planForm = reactive<PlanForm>({
    id: undefined,
    batchNo: '',
    testItem: '',
    methodology: '',
    frequency: '',
    targetValue: undefined,
    sd: undefined
  })

  // ==================== 结果录入弹窗 ====================
  const resultModalVisible = ref(false)
  const resultFormRef = ref<FormInstance>()
  const resultSubmitLoading = ref(false)

  const resultForm = reactive<ResultForm>({
    date: new Date().toISOString().split('T')[0],
    qcPlanId: undefined,
    result: undefined,
    operator: '',
    remarks: ''
  })

  // ==================== 加载数据 ====================
  const loadPlans = async () => {
    planLoading.value = true
    try {
      const [plans, stats] = await Promise.all([
        qcPlanApi.getList({
          keyword: planFilters.keyword,
          status: planFilters.status,
          level: planFilters.level
        }),
        qcPlanApi.getStatistics()
      ])
      planList.value = plans
      planOptions.value = plans
      Object.assign(statistics, stats)
    } catch (error) {
      ElMessage.error('加载质控计划失败')
    } finally {
      planLoading.value = false
    }
  }

  const loadResults = async () => {
    resultLoading.value = true
    try {
      const results = await qcResultApi.getList({
        qcPlanId: resultFilters.qcPlanId,
        status: resultFilters.status
      })
      resultList.value = results
    } catch (error) {
      ElMessage.error('加载质控结果失败')
    } finally {
      resultLoading.value = false
    }
  }

  // ==================== 图表 ====================
  const loadQCChart = () => {
    if (!chartRef.value) return
    // 图表实例由外部管理
  }

  // ==================== 计划操作 ====================
  const openPlanModal = () => {
    planForm.id = undefined
    planForm.batchNo = ''
    planForm.testItem = ''
    planForm.methodology = ''
    planForm.frequency = ''
    planForm.targetValue = undefined
    planForm.sd = undefined
    planModalVisible.value = true
  }

  const editPlan = (row: QCPlan) => {
    planForm.id = row.id
    planForm.batchNo = row.batchNo
    planForm.testItem = row.testItem
    planForm.methodology = row.methodology || ''
    planForm.frequency = row.frequency || ''
    planForm.targetValue = row.targetValue
    planForm.sd = row.sd
    planModalVisible.value = true
  }

  const savePlan = async () => {
    if (!planFormRef.value) return
    const valid = await planFormRef.value.validate().catch(() => false)
    if (!valid) return
    planSubmitLoading.value = true
    try {
      const res: any = await qcPlanApi.save({
        id: planForm.id,
        batchNo: planForm.batchNo,
        testItem: planForm.testItem,
        methodology: planForm.methodology,
        frequency: planForm.frequency,
        targetValue: planForm.targetValue,
        sd: planForm.sd
      })
      if (res.code === 200) {
        ElMessage.success('保存成功')
        planModalVisible.value = false
        await loadPlans()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
    } finally {
      planSubmitLoading.value = false
    }
  }

  // ==================== 结果录入 ====================
  const openResultModal = () => {
    resultForm.date = new Date().toISOString().split('T')[0]
    resultForm.qcPlanId = undefined
    resultForm.result = undefined
    resultForm.operator = ''
    resultForm.remarks = ''
    resultModalVisible.value = true
  }

  const submitResult = async () => {
    if (!resultFormRef.value) return

    const valid = await resultFormRef.value.validate().catch(() => false)
    if (!valid) return

    resultSubmitLoading.value = true

    try {
      const res: any = await qcResultApi.save({
        qcPlanId: resultForm.qcPlanId,
        date: resultForm.date,
        result: resultForm.result,
        operator: resultForm.operator,
        remarks: resultForm.remarks
      })

      if (res.code === 200) {
        ElMessage.success('质控结果录入成功')
        resultModalVisible.value = false
        // 刷新结果列表和统计数据
        await Promise.all([loadResults(), loadPlans()])
        activeTab.value = 'result'
      } else {
        ElMessage.error(res.message || '录入失败')
      }
    } catch (error) {
      ElMessage.error('录入失败')
    } finally {
      resultSubmitLoading.value = false
    }
  }

  // ==================== 初始化 ====================
  onMounted(() => {
    loadPlans()
    loadResults()
  })

  // ==================== 返回 ====================
  return {
    // 路由
    goBack,
    // 状态
    activeTab,
    planLoading,
    resultLoading,
    planSubmitLoading,
    // 数据
    statistics,
    planList,
    resultList,
    planOptions,
    // 筛选
    planFilters,
    resultFilters,
    chartFilters,
    // 弹窗和表单
    planModalVisible,
    planFormRef,
    chartRef,
    planForm,
    resultModalVisible,
    resultFormRef,
    resultSubmitLoading,
    resultForm,
    // 常量
    planStatuses,
    controlLevels,
    resultStatuses,
    planFormRules,
    resultFormRules,
    chartOption,
    // 工具函数
    getStatusType,
    getControlStatusClass,
    // 操作方法
    loadPlans,
    loadResults,
    loadQCChart,
    openPlanModal,
    editPlan,
    savePlan,
    openResultModal,
    submitResult
  }
}
