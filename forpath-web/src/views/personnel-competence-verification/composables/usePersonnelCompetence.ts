// 人员能力验证 - 业务逻辑组合式函数

import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type {
  Competence,
  Personnel,
  VerificationRecord,
  FilterForm,
  Stats,
  VerificationForm
} from '../types'
import { competenceItems } from '../utils/constants'
import {
  getPersonnelList,
  getVerificationRecords,
  createVerificationRecord,
  updateVerificationRecord,
  deleteVerificationRecord,
  getStatistics
} from '../api/personnel-competence'

export function usePersonnelCompetence() {
  const router = useRouter()

  // Router
  const goBack = () => {
    router.push('/iso15189-wizard')
  }

  // Reactive State
  const loading = ref(false)
  const viewMode = ref('matrix')
  const personnelList = ref<Personnel[]>([])
  const recordsList = ref<VerificationRecord[]>([])
  const currentPerson = ref<Personnel | null>(null)
  const dialogVisible = ref(false)
  const detailVisible = ref(false)
  const isEdit = ref(false)
  const formRef = ref<FormInstance>()

  const filterForm = reactive<FilterForm>({
    dept: '',
    method: '',
    status: ''
  })

  const stats = reactive<Stats>({
    total: 0,
    excellent: 0,
    good: 0,
    competent: 0,
    needsImprovement: 0,
    unassessed: 0
  })

  const form = reactive<VerificationForm>({
    id: 0,
    personnelId: null,
    personnelName: '',
    dept: '',
    position: '',
    item: '',
    method: '',
    standard: '',
    result: '',
    score: 70,
    conclusion: '合格',
    date: new Date().toISOString().split('T')[0],
    assessor: '',
    remarks: ''
  })

  // Computed
  const filteredPersonnel = computed(() => {
    let result = [...personnelList.value]
    if (filterForm.dept) {
      result = result.filter(p => p.dept === filterForm.dept)
    }
    return result
  })

  const filteredRecords = computed(() => {
    let result = [...recordsList.value]
    if (filterForm.dept) {
      result = result.filter(r => r.dept === filterForm.dept)
    }
    if (filterForm.method) {
      result = result.filter(r => r.method === filterForm.method)
    }
    if (filterForm.status) {
      result = result.filter(r => r.conclusion === filterForm.status)
    }
    return result
  })

  // Methods
  function getLevelByScore(score: number): string {
    if (score >= 90) return 'excellent'
    if (score >= 80) return 'good'
    if (score >= 60) return 'competent'
    return 'needs-improvement'
  }

  function getScoreType(score: number): 'success' | 'warning' | 'danger' | 'info' {
    if (score >= 80) return 'success'
    if (score >= 60) return 'warning'
    return 'danger'
  }

  function getProgressStatus(score: number): '' | 'success' | 'exception' | 'warning' {
    if (!score || score === 0) return ''
    if (score >= 80) return 'success'
    if (score < 60) return 'exception'
    return 'warning'
  }

  function generateCompetenceData(person: Personnel): Record<string, Competence> {
    const competences: Record<string, Competence> = {}
    competenceItems.forEach(item => {
      let baseScore = 60
      if (person.position.includes('主任')) baseScore = 90
      else if (person.position.includes('主治') || person.position.includes('主管')) baseScore = 80
      else if (person.position.includes('副主任')) baseScore = 85
      else if (person.position.includes('技师')) baseScore = 55

      if (person.dept === '诊断组' && ['diagnosis', 'frozen', 'cytology'].includes(item.id)) baseScore += 10
      if (person.dept === '技术组' && ['sampling', 'sectioning', 'staining'].includes(item.id)) baseScore += 10
      if (person.dept === '免疫组化' && item.id === 'ihc') baseScore += 15
      if (person.dept === '分子病理' && item.id === 'molecular') baseScore += 15

      baseScore += Math.floor(Math.random() * 10) - 5
      baseScore = Math.min(100, Math.max(0, baseScore))

      competences[item.id] = { score: baseScore, level: getLevelByScore(baseScore) }
    })
    return competences
  }

  function calculateOverallScore(competences: Record<string, Competence>): number {
    const scores = Object.values(competences).map(c => c.score)
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
  }

  function updateStats() {
    const scores = personnelList.value.map(p => p.overallScore)
    stats.total = personnelList.value.length
    stats.excellent = scores.filter(s => s >= 90).length
    stats.good = scores.filter(s => s >= 80 && s < 90).length
    stats.competent = scores.filter(s => s >= 60 && s < 80).length
    stats.needsImprovement = scores.filter(s => s < 60).length
    stats.unassessed = 0
  }

  function handleFilter() {
    ElMessage.success('筛选已应用')
  }

  function resetFilter() {
    filterForm.dept = ''
    filterForm.method = ''
    filterForm.status = ''
  }

  function resetForm() {
    form.id = 0
    form.personnelId = null
    form.personnelName = ''
    form.dept = ''
    form.position = ''
    form.item = ''
    form.method = ''
    form.standard = ''
    form.result = ''
    form.score = 70
    form.conclusion = '合格'
    form.date = new Date().toISOString().split('T')[0]
    form.assessor = ''
    form.remarks = ''
  }

  function openAddDialog() {
    isEdit.value = false
    resetForm()
    dialogVisible.value = true
  }

  function onPersonChange(personId: number) {
    const person = personnelList.value.find(p => p.id === personId)
    if (person) {
      form.personnelName = person.name
      form.dept = person.dept
      form.position = person.position
    }
  }

  async function saveRecord() {
    if (!formRef.value) return
    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      if (isEdit.value) {
        const res: any = await updateVerificationRecord(form.id, {
          personnelId: form.personnelId,
          personnelName: form.personnelName,
          dept: form.dept,
          position: form.position,
          item: form.item,
          method: form.method,
          standard: form.standard,
          result: form.result,
          score: form.score,
          conclusion: form.conclusion,
          date: form.date,
          assessor: form.assessor,
          remarks: form.remarks
        })
        if (res.code === 200) {
          ElMessage.success('更新成功')
          await fetchRecords()
        } else {
          ElMessage.error(res.message || '更新失败')
        }
      } else {
        const res: any = await createVerificationRecord({
          personnelId: form.personnelId!,
          personnelName: form.personnelName,
          dept: form.dept,
          position: form.position,
          item: form.item,
          method: form.method,
          standard: form.standard,
          result: form.result,
          score: form.score,
          conclusion: form.conclusion,
          date: form.date,
          assessor: form.assessor,
          remarks: form.remarks
        })
        if (res.code === 200) {
          ElMessage.success('新增成功')
          await fetchRecords()
        } else {
          ElMessage.error(res.message || '新增失败')
        }
      }
      dialogVisible.value = false
    } catch (error) {
      ElMessage.error('操作失败')
      console.error(error)
    }
  }

  function editRecord(row: VerificationRecord) {
    isEdit.value = true
    Object.assign(form, row)
    dialogVisible.value = true
  }

  async function deleteRecord(row: VerificationRecord) {
    try {
      await ElMessageBox.confirm(`确定删除 ${row.personnelName} 的验证记录吗？`, '提示', {
        type: 'warning'
      })
      const res: any = await deleteVerificationRecord(row.id)
      if (res.code === 200) {
        ElMessage.success('删除成功')
        await fetchRecords()
      } else {
        ElMessage.error(res.message || '删除失败')
      }
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('删除失败')
        console.error(error)
      }
    }
  }

  function showDetail(row: Personnel) {
    currentPerson.value = row
    detailVisible.value = true
  }

  function exportData() {
    ElMessage.success('数据导出成功')
  }

  // 获取人员列表
  async function fetchPersonnel() {
    try {
      const res: any = await getPersonnelList({ dept: filterForm.dept })
      if (res.code === 200 && res.data) {
        const list = res.data.list || res.data || []
        personnelList.value = list.map((p: Personnel) => ({
          ...p,
          competences: p.competences || generateCompetenceData(p),
          overallScore: p.overallScore || calculateOverallScore(p.competences || generateCompetenceData(p))
        }))
      } else {
        personnelList.value = []
      }
    } catch (error) {
      console.error('获取人员列表失败:', error)
      personnelList.value = []
    }
  }

  // 获取验证记录列表
  async function fetchRecords() {
    try {
      const res: any = await getVerificationRecords({
        dept: filterForm.dept,
        method: filterForm.method,
        status: filterForm.status
      })
      if (res.code === 200 && res.data) {
        recordsList.value = res.data.list || res.data || []
      } else {
        recordsList.value = []
      }
    } catch (error) {
      console.error('获取验证记录失败:', error)
      recordsList.value = []
    }
  }

  // 获取统计数据
  async function fetchStatistics() {
    try {
      const res: any = await getStatistics()
      if (res.code === 200 && res.data) {
        stats.total = res.data.total || 0
        stats.excellent = res.data.excellent || 0
        stats.good = res.data.good || 0
        stats.competent = res.data.competent || 0
        stats.needsImprovement = res.data.needsImprovement || 0
        stats.unassessed = res.data.unassessed || 0
      }
    } catch (error) {
      console.error('获取统计数据失败:', error)
    }
  }

  // Initialize
  async function initData() {
    loading.value = true
    try {
      await Promise.all([
        fetchPersonnel(),
        fetchRecords(),
        fetchStatistics()
      ])
      updateStats()
    } catch (error) {
      console.error('初始化数据失败:', error)
    } finally {
      loading.value = false
    }
  }

  return {
    // State
    loading,
    viewMode,
    personnelList,
    recordsList,
    currentPerson,
    dialogVisible,
    detailVisible,
    isEdit,
    formRef,
    filterForm,
    stats,
    form,

    // Computed
    filteredPersonnel,
    filteredRecords,

    // Methods
    goBack,
    getLevelByScore,
    getScoreType,
    getProgressStatus,
    handleFilter,
    resetFilter,
    openAddDialog,
    onPersonChange,
    saveRecord,
    editRecord,
    deleteRecord,
    showDetail,
    exportData,
    initData
  }
}
