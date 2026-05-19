/**
 * 管理方式组合式函数
 * 
 * 修改说明：
 * 原本包含的静态数据和业务逻辑已迁移到后端
 * 现在仅负责：
 * 1. 调用后端 API 获取数据
 * 2. 管理前端 UI 状态
 * 3. 用户交互处理
 */

import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { approachApi } from '../api/management-approach'
import type {
  ManagementElement,
  ApproachComparisonItem,
  ApproachCardData,
  FlowStep,
  ApproachRecommendation,
  ComplianceScore
} from '../api/management-approach'

export function useManagementApproach() {
  // ==================== 状态 ====================
  const elements = ref<ManagementElement[]>([])
  const comparisonTableData = ref<ApproachComparisonItem[]>([])
  const approachCardData = ref<{ a: ApproachCardData; b: ApproachCardData }>({ a: {} as ApproachCardData, b: {} as ApproachCardData })
  const aFlowSteps = ref<FlowStep[]>([])
  const bFlowSteps = ref<FlowStep[]>([])
  const currentApproach = ref<string>('')
  const dialogVisible = ref(false)
  const selectedApproach = ref<string>('')
  const recommendation = ref<ApproachRecommendation | null>(null)
  const complianceScore = ref<ComplianceScore | null>(null)
  const loading = ref(false)

  // ==================== 计算属性 ====================
  const currentApproachText = computed(() => {
    if (currentApproach.value === 'A') return 'A方式'
    if (currentApproach.value === 'B') return 'B方式'
    return '未选择'
  })

  const currentApproachClass = computed(() => {
    if (currentApproach.value === 'A') return 'text-success'
    if (currentApproach.value === 'B') return 'text-warning'
    return 'text-muted'
  })

  const stats = computed(() => ({
    totalOptions: 2,
    elements: elements.value.length,
    fileLevels: 4,
    current: currentApproachText.value
  }))

  // ==================== API 调用 ====================

  // 加载静态数据
  const loadStaticData = async () => {
    try {
      loading.value = true
      const [
        elementsData,
        comparison,
        cards,
        aSteps,
        bSteps
      ] = await Promise.all([
        approachApi.getElements(),
        approachApi.getComparison(),
        approachApi.getCards(),
        approachApi.getFlowSteps('A'),
        approachApi.getFlowSteps('B')
      ])

      elements.value = Array.isArray(elementsData) ? elementsData : []
      comparisonTableData.value = Array.isArray(comparison) ? comparison : []
      approachCardData.value = (cards && typeof cards === 'object' && !Array.isArray(cards) && 'a' in cards && 'b' in cards) ? cards : { a: {} as ApproachCardData, b: {} as ApproachCardData }
      aFlowSteps.value = Array.isArray(aSteps) ? aSteps : []
      bFlowSteps.value = Array.isArray(bSteps) ? bSteps : []
    } catch (error) {
      console.error('加载静态数据失败:', error)
      ElMessage.error('加载数据失败')
    } finally {
      loading.value = false
    }
  }

  // 加载当前管理方式
  const loadCurrentApproach = async () => {
    try {
      const result = await approachApi.getCurrentApproach()
      if (result.selected) {
        currentApproach.value = result.type
      }
    } catch (error) {
      console.error('加载当前管理方式失败:', error)
    }
  }

  // 加载推荐建议
  const loadRecommendation = async () => {
    try {
      const result = await approachApi.getRecommendation()
      recommendation.value = result
    } catch (error) {
      console.error('加载推荐建议失败:', error)
    }
  }

  // 加载合规性评分
  const loadComplianceScore = async () => {
    try {
      const result = await approachApi.getComplianceScore()
      complianceScore.value = result
    } catch (error) {
      console.error('加载合规性评分失败:', error)
    }
  }

  // ==================== 用户交互 ====================

  const showSelectionDialog = () => {
    selectedApproach.value = currentApproach.value || ''
    dialogVisible.value = true
  }

  const selectApproach = (approach: string) => {
    selectedApproach.value = approach
  }

  const saveApproachSelection = async () => {
    if (!selectedApproach.value) {
      ElMessage.warning('请选择一种管理方式')
      return
    }

    try {
      await approachApi.selectApproach(selectedApproach.value as 'A' | 'B')
      currentApproach.value = selectedApproach.value
      dialogVisible.value = false
      ElMessage.success(`已选择${selectedApproach.value === 'A' ? 'A方式' : 'B方式'}`)
    } catch (error) {
      console.error('保存管理方式失败:', error)
      ElMessage.error('保存失败')
    }
  }

  // ==================== 生命周期 ====================

  onMounted(() => {
    loadStaticData()
    loadCurrentApproach()
    loadRecommendation()
    loadComplianceScore()
  })

  // ==================== 返回 ====================

  return {
    // 状态
    elements,
    comparisonTableData,
    approachCardData,
    aFlowSteps,
    bFlowSteps,
    currentApproach,
    dialogVisible,
    selectedApproach,
    recommendation,
    complianceScore,
    loading,
    
    // 计算属性
    currentApproachText,
    currentApproachClass,
    stats,
    
    // 方法
    loadStaticData,
    loadCurrentApproach,
    showSelectionDialog,
    selectApproach,
    saveApproachSelection,
    loadRecommendation,
    loadComplianceScore
  }
}
