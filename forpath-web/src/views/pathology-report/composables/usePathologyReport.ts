/**
 * 病理报告核心逻辑
 */
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { StepStatus, Step1Form, Step2Form, Step3Form } from '../types'
import { DEFAULT_SPECIMEN, DOCTOR_LIST, STEPS, TAT_THRESHOLDS, STEP_STATUS_TEXTS } from '../utils/constants'
import request from '@/utils/request'

export function usePathologyReport() {
  const router = useRouter()

  // ==================== 状态 ====================
  const currentStep = ref(1)
  const previewVisible = ref(false)

  // 步骤状态
  const stepStatus = reactive<Record<number, StepStatus>>({
    1: 'active',
    2: 'locked',
    3: 'locked'
  })

  // 标本信息
  const specimenInfo = reactive({ ...DEFAULT_SPECIMEN })

  // 表单数据
  const step1Form = reactive<Step1Form>({
    primaryDoctor: '',
    grossDescription: '',
    microscopicDescription: '',
    pathologicalDiagnosis: ''
  })

  const step2Form = reactive<Step2Form>({
    reviewDoctor: '',
    reviewComments: ''
  })

  const step3Form = reactive<Step3Form>({
    authorizeDoctor: '',
    authorizationComments: '',
    confirmed: false
  })

  // ==================== 计算属性 ====================
  const reportDate = computed(() => new Date().toLocaleDateString('zh-CN'))

  const seniorDoctors = computed(() => DOCTOR_LIST.filter(d => d.title.includes('主任')))

  const previewSections = computed(() => [
    { title: '巨检描述', content: step1Form.grossDescription },
    { title: '镜检描述', content: step1Form.microscopicDescription },
    { title: '病理诊断', content: step1Form.pathologicalDiagnosis, highlight: true }
  ])

  // ==================== 工具函数 ====================
  const getTATClass = (tat: number) => {
    if (tat <= TAT_THRESHOLDS.NORMAL) return 'tat-normal'
    if (tat <= TAT_THRESHOLDS.WARNING) return 'tat-warning'
    return 'tat-danger'
  }

  const getStepClass = (step: number) => {
    const s = stepStatus[step]
    const c = currentStep.value
    if (s === 'locked') return 'locked'
    if (c === step) return 'active'
    if (c > step) return 'completed'
    return 'pending'
  }

  const getStepTagType = (step: number) => {
    if (stepStatus[step] === 'locked') return 'info'
    if (currentStep.value === step) return 'primary'
    if (currentStep.value > step) return 'success'
    return 'info'
  }

  const getStepStatusText = (step: number) => {
    const status = stepStatus[step]
    const key = status === 'locked' ? 'locked' : currentStep.value === step ? 'active' : currentStep.value > step ? 'completed' : 'pending'
    return STEP_STATUS_TEXTS[step]?.[key] || '待开始'
  }

  const getDoctorName = (id: string) => DOCTOR_LIST.find(d => d.id === id)?.name || '未选择'

  // ==================== 数据持久化 ====================
  const loadData = async () => {
    try {
      const res: any = await request.get('/internal/page-data/pathology-report')
      if (res.data && res.data.code === 200 && res.data.data) {
        const data = res.data.data
        if (data.currentStep) currentStep.value = data.currentStep
        if (data.stepStatus) Object.assign(stepStatus, data.stepStatus)
        if (data.step1Form) Object.assign(step1Form, data.step1Form)
        if (data.step2Form) Object.assign(step2Form, data.step2Form)
        if (data.step3Form) Object.assign(step3Form, data.step3Form)
      }
    } catch (e) {
      // fallback to default state
    }
  }

  const saveToBackend = async () => {
    try {
      await request.post('/internal/page-data/pathology-report', {
        currentStep: currentStep.value,
        stepStatus: { ...stepStatus },
        step1Form: { ...step1Form },
        step2Form: { ...step2Form },
        step3Form: { ...step3Form }
      })
    } catch (e) {
      console.error('保存失败:', e)
    }
  }

  // ==================== 操作 ====================
  const savePrimaryDiagnosis = async () => {
    if (!step1Form.primaryDoctor) {
      ElMessage.warning('请选择初诊医师')
      return
    }
    if (!step1Form.pathologicalDiagnosis) {
      ElMessage.warning('请输入病理诊断')
      return
    }
    currentStep.value = 2
    stepStatus[2] = 'active'
    await saveToBackend()
    ElMessage.success('初诊已保存，已提交复诊')
  }

  const approveReview = async () => {
    if (!step2Form.reviewDoctor) {
      ElMessage.warning('请选择复诊医师')
      return
    }
    currentStep.value = 3
    stepStatus[3] = 'active'
    await saveToBackend()
    ElMessage.success('复诊通过，已提交审核签发')
  }

  const backToStep = async (step: number) => {
    try {
      await ElMessageBox.confirm('确定要退回修改吗？', '确认退回', { type: 'warning' })
      currentStep.value = step
      for (let i = step + 1; i <= 3; i++) {
        stepStatus[i] = 'locked'
      }
      await saveToBackend()
      ElMessage.info('已退回修改')
    } catch (e) {
      if (e !== 'cancel') console.error('退回失败:', e)
    }
  }

  const authorizeReport = async () => {
    if (!step3Form.authorizeDoctor) {
      ElMessage.warning('请选择签发医师')
      return
    }
    currentStep.value = 4
    stepStatus[3] = 'completed'
    await saveToBackend()
    ElMessage.success('报告已审核签发')
  }

  let publishTimer: ReturnType<typeof setTimeout> | null = null
  const publishReport = async () => {
    ElMessage.success('报告已发布')
    await saveToBackend()
    publishTimer = setTimeout(() => router.push('/report-management'), 1500)
  }

  const printReport = () => {
    ElMessage.success('正在打印报告...')
  }

  onMounted(() => { loadData() })
  onUnmounted(() => { if (publishTimer) clearTimeout(publishTimer) })

  return {
    // 状态
    currentStep,
    previewVisible,
    stepStatus,
    specimenInfo,
    step1Form,
    step2Form,
    step3Form,
    // 计算属性
    reportDate,
    seniorDoctors,
    previewSections,
    // 数据
    doctorList: DOCTOR_LIST,
    steps: STEPS,
    // 工具函数
    getTATClass,
    getStepClass,
    getStepTagType,
    getStepStatusText,
    getDoctorName,
    // 操作
    savePrimaryDiagnosis,
    approveReview,
    backToStep,
    authorizeReport,
    publishReport,
    printReport
  }
}
