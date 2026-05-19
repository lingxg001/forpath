import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import type { ReportForm, Suggestion } from '../types'
import { DEFAULT_REPORT_FORM, DEFAULT_SUGGESTIONS, ANOMALY_STATS } from '../utils/constants'
import { simulateReportGeneration } from '../utils/helpers'
import request from '@/utils/request'

export function useAiAssist() {
  const userStore = useUserStore()

  // 权限检查
  const hasAiFeature = computed(() => userStore.hasFeature('AI_ASSIST'))

  // 报告生成相关
  const reportForm = ref<ReportForm>({ ...DEFAULT_REPORT_FORM })
  const generating = ref(false)
  const generatedReport = ref('')

  let reportTimer: (() => void) | null = null

  // 生成报告
  const generateReport = () => {
    generating.value = true
    reportTimer = simulateReportGeneration(reportForm.value.type, (content) => {
      generatedReport.value = content
      generating.value = false
      ElMessage.success('AI报告生成成功')
    })
  }

  onUnmounted(() => {
    if (reportTimer) reportTimer()
  })

  // 下载报告
  const downloadReport = () => {
    ElMessage.success('报告下载中...')
  }

  // 保存报告
  const saveReport = () => {
    ElMessage.success('报告已保存')
  }

  // 质量建议相关
  const suggestions = ref<Suggestion[]>([...DEFAULT_SUGGESTIONS])

  // 查看详情
  const viewDetail = (item: Suggestion) => {
    ElMessage.info(`查看: ${item.title}`)
  }

  // 刷新建议
  const refreshSuggestions = () => {
    ElMessage.success('分析已刷新')
  }

  // 异常检测相关
  const anomalyStats = ref({ ...ANOMALY_STATS })

  // 从后端加载数据
  const loadData = async () => {
    try {
      const res: any = await request.get('/internal/page-data/ai-assist')
      if (res.code === 200 && res.data) {
        if (res.data.suggestions) suggestions.value = res.data.suggestions
        if (res.data.anomalyStats) anomalyStats.value = res.data.anomalyStats
      }
    } catch (e) {
      console.error('加载AI辅助数据失败', e)
    }
  }

  // 保存数据到后端
  const saveData = async () => {
    try {
      await request.post('/internal/page-data/ai-assist', {
        suggestions: suggestions.value,
        anomalyStats: anomalyStats.value
      })
    } catch (e) {
      console.error('保存AI辅助数据失败', e)
    }
  }

  onMounted(() => {
    loadData()
  })

  return {
    // 权限
    hasAiFeature,

    // 报告生成
    reportForm,
    generating,
    generatedReport,
    generateReport,
    downloadReport,
    saveReport,

    // 质量建议
    suggestions,
    viewDetail,
    refreshSuggestions,

    // 异常检测
    anomalyStats,

    // 数据操作
    saveData
  }
}
