/**
 * 检测过程追踪核心逻辑
 */
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { SpecimenInfo, ProcessingStep, StepForm } from '../types'
import {
  DEFAULT_SPECIMEN,
  DEFAULT_STEP_FORMS,
  STEP_TITLES,
  STATUS_TYPES,
  STEP_STATUS_TEXTS,
  STEP_STATUS_TYPES
} from '../utils/constants'
import {
  getProcessingTrackingById,
  createProcessingTracking,
  updateProcessingTracking
} from '../api/processing-tracking'

// 从标本信息生成唯一标识
const getSpecimenId = (specimen: SpecimenInfo) => {
  return specimen.id || specimen.number || 'default'
}

export function useProcessingTracking() {
  const router = useRouter()

  // ==================== 数据 ====================
  const specimen = reactive<SpecimenInfo>({ ...DEFAULT_SPECIMEN })

  const processingSteps = reactive<ProcessingStep[]>(
    STEP_TITLES.map(title => ({
      title,
      timestamp: '',
      operator: '',
      status: 'pending' as const
    }))
  )

  const stepForms = reactive<StepForm[]>(
    DEFAULT_STEP_FORMS.map(form => ({ ...form }))
  )

  const currentStepIndex = ref(0)
  const loading = ref(false)

  // ==================== 计算属性 ====================
  const allStepsCompleted = computed(() => {
    return processingSteps.every(step => step.status === 'completed')
  })

  // ==================== 工具函数 ====================
  const getCurrentStatusType = (status: string) => STATUS_TYPES[status] || 'info'

  const getTimelineItemClass = (status: string) => ({
    'is-completed': status === 'completed',
    'is-active': status === 'active',
    'is-pending': status === 'pending'
  })

  const getStepCardClass = (index: number) => {
    const status = processingSteps[index].status
    return {
      'is-pending': status === 'pending',
      'is-active': status === 'active',
      'is-completed': status === 'completed'
    }
  }

  const getStepStatusType = (index: number) => {
    const status = processingSteps[index].status
    return STEP_STATUS_TYPES[status]
  }

  const getStepStatusText = (index: number) => {
    const status = processingSteps[index].status
    return STEP_STATUS_TEXTS[status]
  }

  const isStepActive = (index: number) => {
    return processingSteps[index].status === 'active'
  }

  // ==================== 步骤验证 ====================
  const canCompleteStep = (index: number) => {
    if (processingSteps[index].status !== 'active') return false

    const form = stepForms[index]

    switch (index) {
      case 0: // 开始处理
        return !!(form.technician && form.startTime)
      case 1: // 取材
        return !!(form.doctor && form.tissueCount > 0 && form.description)
      case 2: // 组织处理
        return !!(form.fixative && form.duration > 0 && form.processor)
      case 3: // 包埋
        return !!(form.orientation && form.technician)
      case 4: // 切片
        return !!(form.sectionCount > 0 && form.thickness && form.technician)
      case 5: // 染色
        return !!(form.method && form.result && form.technician)
      case 6: // 质量控制
        return !!(form.qcResult && (form.qcResult === 'pass' || form.issues))
      default:
        return false
    }
  }

  // ==================== 步骤操作 ====================
  const completeStep = async (index: number) => {
    const now = new Date()
    const timestamp = now.toLocaleString('zh-CN')

    processingSteps[index].status = 'completed'
    processingSteps[index].timestamp = timestamp

    // 设置操作人员
    if (index === 1) {
      processingSteps[index].operator = stepForms[index].doctor || ''
    } else if ([0, 2, 3, 4, 5].includes(index)) {
      processingSteps[index].operator = stepForms[index].technician || ''
    } else if (index === 6) {
      processingSteps[index].operator = '质控员'
    }

    // 激活下一步
    if (index < processingSteps.length - 1) {
      processingSteps[index + 1].status = 'active'
      currentStepIndex.value = index + 1
    }

    // 保存到后端
    await saveToBackend()

    ElMessage.success(`步骤"${processingSteps[index].title}"已完成`)
  }

  // ==================== 流程操作 ====================
  const completeProcessing = () => {
    ElMessageBox.confirm(
      '确认完成所有处理步骤并进入诊断环节？',
      '确认',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'success'
      }
    ).then(async () => {
      specimen.status = '已完成'
      await saveToBackend()
      ElMessage.success('处理流程已完成，已发送至诊断环节')
    }).catch(() => {
      // 取消
    })
  }

  // ==================== 导航 ====================
  const goBack = () => router.push('/specimen')
  const goToWizard = () => router.push('/iso15189-wizard')

  // ==================== 数据转换 ====================
  
  /**
   * 将前端数据转换为后端格式
   */
  const convertToBackendData = () => {
    // 从步骤表单中提取信息
    const startForm = stepForms[0]
    const samplingForm = stepForms[1]
    const processingForm = stepForms[2]
    const embeddingForm = stepForms[3]
    const sectioningForm = stepForms[4]
    const stainingForm = stepForms[5]
    const qcForm = stepForms[6]

    // 构建处理参数字符串
    const processParams = JSON.stringify({
      steps: processingSteps.map((step, index) => ({
        title: step.title,
        status: step.status,
        timestamp: step.timestamp,
        operator: step.operator,
        formData: stepForms[index]
      })),
      currentStepIndex: currentStepIndex.value,
      specimen: { ...specimen }
    })

    return {
      id: specimen.id,
      batchNo: specimen.number || 'DEFAULT',
      productId: specimen.id || 'DEFAULT',
      productName: specimen.name || '',
      processDate: startForm.startTime || new Date().toISOString().split('T')[0],
      operatorId: startForm.technician || '',
      operatorName: processingSteps[0].operator || startForm.technician || '',
      equipmentId: processingForm.processor || '',
      equipmentName: processingForm.processor || '',
      processParams: processParams,
      inspectionResult: qcForm.qcResult || '',
      status: specimen.status === '已完成' ? 'COMPLETED' : 'IN_PROGRESS',
      remarks: specimen.notes || ''
    }
  }

  /**
   * 将后端数据转换为前端格式
   */
  const convertFromBackendData = (data: any) => {
    if (!data) return false

    // 更新标本信息
    if (data.productName) specimen.name = data.productName
    if (data.batchNo) specimen.number = data.batchNo
    if (data.id) specimen.id = data.id
    if (data.status) specimen.status = data.status === 'COMPLETED' ? '已完成' : '处理中'
    if (data.remarks) specimen.notes = data.remarks

    // 解析 processParams 恢复步骤数据
    if (data.processParams) {
      try {
        const parsed = JSON.parse(data.processParams)
        if (parsed.steps && Array.isArray(parsed.steps)) {
          parsed.steps.forEach((step: any, index: number) => {
            if (processingSteps[index]) {
              processingSteps[index].status = step.status || 'pending'
              processingSteps[index].timestamp = step.timestamp || ''
              processingSteps[index].operator = step.operator || ''
            }
            if (stepForms[index] && step.formData) {
              Object.assign(stepForms[index], step.formData)
            }
          })
        }
        if (parsed.currentStepIndex !== undefined) {
          currentStepIndex.value = parsed.currentStepIndex
        }
      } catch (e) {
        console.error('解析 processParams 失败:', e)
      }
    }

    // 如果没有步骤数据，初始化第一个步骤为活跃状态
    if (processingSteps.every(s => s.status === 'pending')) {
      processingSteps[0].status = 'active'
    }

    return true
  }

  // ==================== 数据持久化（API）====================
  const loadFromBackend = async () => {
    loading.value = true
    try {
      // 尝试从 URL 参数或当前标本获取 ID
      const specimenId = getSpecimenId(specimen)
      if (specimenId && specimenId !== 'default') {
        const res: any = await getProcessingTrackingById(specimenId)
        if (res.code === 200 && res.data) {
          convertFromBackendData(res.data)
          return
        }
      }
      
      // 如果没有 ID 或获取失败，初始化默认状态
      processingSteps[0].status = 'active'
    } catch (error) {
      console.error('从后端加载数据失败:', error)
      // 初始化第一个步骤为活跃状态
      processingSteps[0].status = 'active'
    } finally {
      loading.value = false
    }
  }

  const saveToBackend = async () => {
    loading.value = true
    try {
      const backendData = convertToBackendData()
      
      // 检查是否已有 ID，决定是创建还是更新
      if (specimen.id) {
        const res: any = await updateProcessingTracking(specimen.id, backendData)
        if (res.code === 200) {
          console.log('数据已更新到后端')
        } else {
          ElMessage.warning(res.message || '保存失败')
        }
      } else {
        const res: any = await createProcessingTracking(backendData)
        if (res.code === 200 && res.data?.id) {
          specimen.id = res.data.id
          console.log('数据已创建到后端，ID:', res.data.id)
        } else {
          ElMessage.warning(res.message || '创建失败')
        }
      }
    } catch (error) {
      console.error('保存到后端失败:', error)
      ElMessage.error('保存失败，请稍后重试')
    } finally {
      loading.value = false
    }
  }

  // ==================== 生命周期 ====================
  onMounted(() => {
    loadFromBackend()
  })

  onUnmounted(() => {
    // 不再需要在卸载时保存，每次操作已实时保存
  })

  return {
    // 数据
    specimen,
    processingSteps,
    stepForms,
    currentStepIndex,
    loading,
    // 计算属性
    allStepsCompleted,
    // 工具函数
    getCurrentStatusType,
    getTimelineItemClass,
    getStepCardClass,
    getStepStatusType,
    getStepStatusText,
    isStepActive,
    canCompleteStep,
    // 操作
    completeStep,
    completeProcessing,
    goBack,
    goToWizard,
    // 持久化（保持原有接口兼容）
    saveToStorage: saveToBackend
  }
}
