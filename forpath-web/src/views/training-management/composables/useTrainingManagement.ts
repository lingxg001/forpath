// 培训管理 - 业务逻辑组合式函数 (API版本)

import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type {
  TrainingPlan,
  TrainingRecord,
  TrainingMaterial,
  TrainingFormState,
  RecordFormState,
  CompleteFormState,
  StatisticsState,
  Certificate,
  CertificateFormState
} from '../types'
import { resultMap, personnelList, certStatusMap } from '../utils/constants'
import { trainingApi, trainingRecordApi } from '../api/training'

// 默认培训表单
const defaultTrainingForm: TrainingFormState = {
  name: '',
  type: '',
  content: '',
  startDate: '',
  endDate: '',
  durationHours: 8,
  method: 'INTERNAL',
  budget: 0,
  trainer: '',
  location: '',
  trainees: [],
  attachments: [],
  remarks: ''
}

// 默认记录表单
const defaultRecordForm: RecordFormState = {
  trainingId: null,
  trainee: '',
  completionStatus: 'PASSED',
  score: null,
  trainingDate: new Date().toISOString().split('T')[0],
  certificateNo: '',
  remarks: ''
}

// 默认完成表单
const defaultCompleteForm: CompleteFormState = {
  trainingName: '',
  actualEndDate: '',
  summary: ''
}

// 默认证书表单
const defaultCertForm: CertificateFormState = {
  certNo: '',
  trainee: '',
  trainingName: '',
  trainingCode: '',
  issueDate: '',
  expiryDate: '',
  issuer: '',
  remarks: ''
}

// 计算证书状态
const getCertStatus = (expiryDate: string): string => {
  if (!expiryDate) return 'VALID'
  const now = new Date()
  const expiry = new Date(expiryDate)
  const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return 'EXPIRED'
  if (diffDays <= 30) return 'ABOUT_TO_EXPIRE'
  return 'VALID'
}

export function useTrainingManagement() {
  // 状态
  const activeTab = ref('plans')
  const loading = ref(false)
  const recordLoading = ref(false)
  const certLoading = ref(false)

  // 统计数据
  const statistics = reactive<StatisticsState>({
    totalPlans: 0,
    completed: 0,
    inProgress: 0,
    pendingAssessment: 0
  })

  // 数据列表
  const trainingList = ref<TrainingPlan[]>([])
  const recordList = ref<TrainingRecord[]>([])
  const materialList = ref<TrainingMaterial[]>([])
  const certList = ref<Certificate[]>([])

  // 计算属性
  const completedPlans = computed(() => 
    trainingList.value.filter(t => t.status === 'COMPLETED' || t.status === 'IN_PROGRESS')
  )

  // Modal 状态
  const trainingModal = reactive<{ visible: boolean; isEdit: boolean; currentId: number | null }>({ visible: false, isEdit: false, currentId: null })
  const trainingForm = reactive<TrainingFormState>({ ...defaultTrainingForm })
  const trainingFormRef = ref<FormInstance>()

  const detailModal = reactive<{ visible: boolean; data: TrainingPlan | null }>({ visible: false, data: null })

  const recordModal = reactive<{ visible: boolean; isEdit: boolean; currentId: number | null }>({ visible: false, isEdit: false, currentId: null })
  const recordForm = reactive<RecordFormState>({ ...defaultRecordForm })
  const recordFormRef = ref<FormInstance>()

  const completeModal = reactive<{ visible: boolean; trainingId: number | null }>({ visible: false, trainingId: null })
  const completeForm = reactive<CompleteFormState>({ ...defaultCompleteForm })

  // 证书 Modal 状态
  const certModal = reactive<{ visible: boolean; isEdit: boolean; currentId: number | null }>({ visible: false, isEdit: false, currentId: null })
  const certForm = reactive<CertificateFormState>({ ...defaultCertForm })
  const certFormRef = ref<FormInstance>()

  // 数据加载 - 使用API
  const loadTrainingList = async () => {
    loading.value = true
    try {
      const res: any = await trainingApi.getList({ size: 999 })
      if (res.code === 200 && res.data) {
        trainingList.value = res.data.list || []
      }
    } catch (error) {
      console.error('加载培训列表失败:', error)
    } finally {
      loading.value = false
    }
  }

  const loadStatistics = async () => {
    try {
      const stats = await trainingApi.getStatistics()
      Object.assign(statistics, stats)
    } catch (error) {
      console.error('加载统计失败:', error)
    }
  }

  const loadRecords = async () => {
    recordLoading.value = true
    try {
      const res: any = await trainingRecordApi.getList({ size: 999 })
      if (res.code === 200 && res.data) {
        recordList.value = res.data.list || []
      }
    } catch (error) {
      console.error('加载记录失败:', error)
    } finally {
      recordLoading.value = false
    }
  }

  const loadMaterials = () => {
    // 培训资料暂时使用静态数据，后续可扩展为API
    materialList.value = [
      { id: 1, name: '生物安全培训手册.pdf', type: 'pdf', size: '2.5MB', uploadTime: '2024-01-10' },
      { id: 2, name: '新员工入职培训PPT.pptx', type: 'ppt', size: '15.8MB', uploadTime: '2024-01-15' },
      { id: 3, name: '质量管理体系培训视频.mp4', type: 'video', size: '256MB', uploadTime: '2024-02-01' },
      { id: 4, name: '设备操作规范.docx', type: 'doc', size: '1.2MB', uploadTime: '2024-02-20' }
    ]
  }

  const loadCerts = () => {
    // 证书功能可后续扩展
    certList.value = []
  }

  const searchCerts = (f: any) => {
    // 证书搜索功能可后续扩展
  }

  // 搜索
  const searchTrainings = async (f: any) => {
    loading.value = true
    try {
      const res: any = await trainingApi.search({
        keyword: f?.keyword,
        type: f?.type,
        status: f?.status,
        size: 999
      })
      if (res.code === 200 && res.data) {
        trainingList.value = res.data.list || []
      }
    } catch (error) {
      console.error('搜索失败:', error)
    } finally {
      loading.value = false
    }
  }

  // Tab 切换
  const handleTabChange = (t: string) => {
    if (t === 'records') loadRecords()
    else if (t === 'materials') loadMaterials()
    else if (t === 'certificates') loadCerts()
  }

  // 重置表单
  const resetTrainingForm = () => {
    Object.assign(trainingForm, { ...defaultTrainingForm })
  }

  const resetRecordForm = () => {
    Object.assign(recordForm, { ...defaultRecordForm })
  }

  const resetCertForm = () => {
    Object.assign(certForm, { ...defaultCertForm })
  }

  // 打开培训弹窗
  const openTrainingModal = (r?: TrainingPlan) => {
    if (r) {
      trainingModal.isEdit = true
      trainingModal.currentId = r.id
      Object.assign(trainingForm, {
        name: r.name || '',
        type: r.type || '',
        content: r.content || '',
        startDate: r.startDate || '',
        endDate: r.endDate || '',
        durationHours: r.durationHours || 8,
        method: r.method || 'INTERNAL',
        budget: r.budget || 0,
        trainer: r.trainer || '',
        location: r.location || '',
        trainees: r.trainees || [],
        attachments: r.attachments || [],
        remarks: r.remarks || ''
      })
    } else {
      trainingModal.isEdit = false
      trainingModal.currentId = null
      resetTrainingForm()
    }
    trainingModal.visible = true
  }

  // 保存培训
  const saveTraining = async () => {
    if (!trainingFormRef.value) return
    const valid = await trainingFormRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      const data = {
        ...trainingForm,
        id: trainingModal.currentId || undefined
      }
      const res: any = await trainingApi.save(data)
      if (res.code === 200) {
        ElMessage.success(trainingModal.isEdit ? '培训计划更新成功' : '培训计划创建成功')
        trainingModal.visible = false
        await loadTrainingList()
        await loadStatistics()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      console.error('保存培训失败:', error)
      ElMessage.error('保存失败')
    }
  }

  // 查看详情
  const viewTrainingDetail = (r: TrainingPlan) => {
    detailModal.data = r
    detailModal.visible = true
  }

  // 从详情编辑
  const editFromDetail = () => {
    detailModal.visible = false
    if (detailModal.data) {
      openTrainingModal(detailModal.data)
    }
  }

  // 删除培训
  const deleteTraining = (r: TrainingPlan) => {
    ElMessageBox.confirm('确定要删除该培训计划吗？', '提示', { type: 'warning' })
      .then(async () => {
        try {
          const res: any = await trainingApi.delete(r.id)
          if (res.code === 200) {
            ElMessage.success('删除成功')
            await loadTrainingList()
            await loadStatistics()
          } else {
            ElMessage.error(res.message || '删除失败')
          }
        } catch (error) {
          console.error('删除培训失败:', error)
          ElMessage.error('删除失败')
        }
      })
      .catch(() => {})
  }

  // 完成培训
  const completeTraining = (r: TrainingPlan) => {
    completeModal.trainingId = r.id
    completeForm.trainingName = r.name
    completeForm.actualEndDate = new Date().toISOString().split('T')[0]
    completeForm.summary = ''
    completeModal.visible = true
  }

  const confirmComplete = async () => {
    if (!completeModal.trainingId) return
    try {
      const res: any = await trainingApi.update(completeModal.trainingId.toString(), {
        status: 'COMPLETED',
        actualEndDate: completeForm.actualEndDate,
        summary: completeForm.summary
      })
      if (res.code === 200) {
        ElMessage.success('培训已完成')
        await loadTrainingList()
        await loadStatistics()
      } else {
        ElMessage.error(res.message || '操作失败')
      }
    } catch (error) {
      console.error('完成培训失败:', error)
      ElMessage.error('操作失败')
    }
    completeModal.visible = false
  }

  // 记录相关
  const openRecordModal = (r?: TrainingRecord) => {
    if (r) {
      recordModal.isEdit = true
      recordModal.currentId = r.id
      Object.assign(recordForm, {
        trainingId: r.trainingId,
        trainee: r.trainee,
        completionStatus: r.completionStatus,
        score: r.score,
        trainingDate: r.trainingDate,
        certificateNo: r.certificateNo,
        remarks: r.remarks
      })
    } else {
      recordModal.isEdit = false
      recordModal.currentId = null
      resetRecordForm()
    }
    recordModal.visible = true
  }

  const saveRecord = async () => {
    if (!recordFormRef.value) return
    const valid = await recordFormRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      const data = {
        ...recordForm,
        id: recordModal.currentId || undefined
      }
      const res: any = await trainingRecordApi.save(data)
      if (res.code === 200) {
        ElMessage.success(recordModal.isEdit ? '培训记录更新成功' : '培训记录录入成功')
        recordModal.visible = false
        await loadRecords()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      console.error('保存记录失败:', error)
      ElMessage.error('保存失败')
    }
  }

  const viewRecordDetail = (r: TrainingRecord) => {
    const scoreText = r.score ? r.score + '分' : '-'
    const certText = r.certificateNo || '-'
    const remarksText = r.remarks || '-'
    ElMessageBox.alert(
      `培训计划：${r.trainingName}\n参训人员：${r.trainee}\n培训结果：${resultMap[r.completionStatus]}\n考核分数：${scoreText}\n培训日期：${r.trainingDate}\n证书编号：${certText}\n备注：${remarksText}`,
      '培训记录详情'
    )
  }

  const deleteRecord = (r: TrainingRecord) => {
    ElMessageBox.confirm('确定要删除该培训记录吗？', '提示', { type: 'warning' })
      .then(async () => {
        try {
          const res: any = await trainingRecordApi.delete(r.id)
          if (res.code === 200) {
            ElMessage.success('删除成功')
            await loadRecords()
          } else {
            ElMessage.error(res.message || '删除失败')
          }
        } catch (error) {
          console.error('删除记录失败:', error)
          ElMessage.error('删除失败')
        }
      })
      .catch(() => {})
  }

  // 证书相关
  const openCertModal = (c?: Certificate) => {
    if (c) {
      certModal.isEdit = true
      certModal.currentId = c.id
      Object.assign(certForm, {
        certNo: c.certNo,
        trainee: c.trainee,
        trainingName: c.trainingName,
        trainingCode: c.trainingCode,
        issueDate: c.issueDate,
        expiryDate: c.expiryDate,
        issuer: c.issuer,
        remarks: c.remarks
      })
    } else {
      certModal.isEdit = false
      certModal.currentId = null
      resetCertForm()
    }
    certModal.visible = true
  }

  const saveCert = async () => {
    if (!certFormRef.value) return
    // 证书功能可后续扩展
    certModal.visible = false
  }

  const viewCertDetail = (c: Certificate) => {
    const statusText = certStatusMap[c.status] || c.status
    ElMessageBox.alert(
      `证书编号：${c.certNo}\n持证人：${c.trainee}\n培训项目：${c.trainingName}\n计划编号：${c.trainingCode}\n签发日期：${c.issueDate}\n有效期至：${c.expiryDate}\n状态：${statusText}\n签发机构：${c.issuer || '-'}\n备注：${c.remarks || '-'}`,
      '证书详情'
    )
  }

  const deleteCert = (c: Certificate) => {
    ElMessageBox.confirm('确定要删除该证书吗？', '提示', { type: 'warning' })
      .then(() => {
        // 证书功能可后续扩展
        ElMessage.success('删除成功')
      })
      .catch(() => {})
  }

  const exportCerts = () => ElMessage.info('导出证书功能开发中')

  // 资料相关
  const openUpload = () => ElMessage.info('上传功能开发中')

  const deleteMaterial = (m: TrainingMaterial) => {
    ElMessageBox.confirm('确定要删除该资料吗？', '提示', { type: 'warning' })
      .then(() => {
        materialList.value = materialList.value.filter(x => x.id !== m.id)
        ElMessage.success('删除成功')
      })
      .catch(() => {})
  }

  // 导出
  const exportTrainings = () => ElMessage.info('导出培训计划功能开发中')
  const exportRecords = () => ElMessage.info('导出培训记录功能开发中')

  // 初始化
  const initData = () => {
    loadTrainingList()
    loadStatistics()
  }

  return {
    // State
    activeTab,
    loading,
    recordLoading,
    certLoading,
    statistics,
    trainingList,
    recordList,
    materialList,
    certList,
    personnelList,
    completedPlans,

    // Modals
    trainingModal,
    trainingForm,
    trainingFormRef,
    detailModal,
    recordModal,
    recordForm,
    recordFormRef,
    completeModal,
    completeForm,
    certModal,
    certForm,
    certFormRef,

    // Methods
    loadTrainingList,
    loadStatistics,
    loadRecords,
    loadMaterials,
    loadCerts,
    searchTrainings,
    searchCerts,
    handleTabChange,
    openTrainingModal,
    saveTraining,
    viewTrainingDetail,
    editFromDetail,
    deleteTraining,
    completeTraining,
    confirmComplete,
    openRecordModal,
    saveRecord,
    viewRecordDetail,
    deleteRecord,
    openCertModal,
    saveCert,
    viewCertDetail,
    deleteCert,
    openUpload,
    deleteMaterial,
    exportTrainings,
    exportRecords,
    exportCerts,
    initData
  }
}
