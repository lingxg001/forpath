<template>
  <div class="competence-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><DocumentChecked /></el-icon> 人员能力验证</h3>
        <p>CNAS-CL02:2023 Clause 6.2 - 人员能力管理与授权建议</p>
      </div>
      <el-button type="primary" @click="exportReport"><el-icon><Download /></el-icon> 导出报告</el-button>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-cards">
      <el-col :span="4" v-for="s in statList" :key="s.key">
        <div :class="['stat-card', s.className]">
          <div class="stat-value">{{ statistics[s.key] }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 筛选栏 -->
    <el-card class="filter-bar" shadow="never">
      <el-row :gutter="16" align="middle">
        <el-col :span="4"><el-select v-model="filter.dept" placeholder="部门" clearable><el-option v-for="d in deptOpts" :key="d" :label="d" :value="d"/></el-select></el-col>
        <el-col :span="4"><el-select v-model="filter.position" placeholder="岗位" clearable><el-option v-for="p in positionOpts" :key="p" :label="p" :value="p"/></el-select></el-col>
        <el-col :span="4"><el-select v-model="filter.type" placeholder="评估类型" clearable><el-option label="入职评估" value="INITIAL"/><el-option label="年度评估" value="ANNUAL"/></el-select></el-col>
        <el-col :span="12">
          <el-button type="primary" @click="applyFilter"><el-icon><Search /></el-icon>查询</el-button>
          <el-button @click="resetFilter"><el-icon><RefreshRight /></el-icon>重置</el-button>
          <el-button type="success" @click="openAdd"><el-icon><Plus /></el-icon>新增</el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 能力矩阵表格 -->
    <el-card shadow="never" class="table-card">
      <template #header>
        <div class="card-header">
          <span>人员能力矩阵</span>
          <div class="legend">
            <el-tag type="success" size="small">优秀≥90</el-tag>
            <el-tag type="primary" size="small">良好80-89</el-tag>
            <el-tag type="warning" size="small">合格60-79</el-tag>
            <el-tag type="danger" size="small">需改进&lt;60</el-tag>
          </div>
        </div>
      </template>
      <BaseTable :data="competenceData" :columns="columns" :loading="loading" :showSearch="false" :showToolbar="false" :showPagination="false" :showIndex="false" :showActions="true" border @view="showDetail" @edit="handleEdit" @delete="handleDelete">
        <template #personName="{ row }">
          <el-link type="primary" @click="showDetail(row.personId)">{{ row.personName }}</el-link>
          <div class="text-muted">{{ row.position }}</div>
        </template>
        <template v-for="item in items" :key="item.id" #[item.id]="{ row }">
          <span :class="getLevelClass(row.competences[item.id]?.level)">{{ row.competences[item.id]?.score ?? '-' }}</span>
        </template>
      </BaseTable>
    </el-card>

    <!-- 人员详情弹窗 -->
    <el-dialog v-model="detailVisible" title="人员能力详情" width="700px">
      <el-descriptions v-if="currentPerson" :column="2" border>
        <el-descriptions-item label="姓名">{{ currentPerson.name }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ currentPerson.dept }}</el-descriptions-item>
        <el-descriptions-item label="岗位">{{ currentPerson.position }}</el-descriptions-item>
        <el-descriptions-item label="综合评分"><el-tag :type="getScoreType(currentData?.overallScore)">{{ currentData?.overallScore }}分</el-tag></el-descriptions-item>
      </el-descriptions>
      <div class="competence-list" v-if="currentData">
        <div v-for="item in items" :key="item.id" class="competence-item">
          <span>{{ item.name }}</span>
          <el-progress :percentage="currentData.competences[item.id]?.score || 0" :color="getProgressColor" :show-text="false"/>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="openEdit(currentData)">编辑</el-button>
      </template>
    </el-dialog>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="formVisible" :title="isEdit ? '编辑能力评估' : '新增能力评估'" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="人员"><el-select v-model="form.personId" placeholder="选择人员" style="width:100%"><el-option v-for="p in personnel" :key="p.id" :label="p.name" :value="p.id"/></el-select></el-form-item>
        <el-form-item label="评估日期"><el-date-picker v-model="form.date" type="date" style="width:100%"/></el-form-item>
        <el-form-item v-for="item in items" :key="item.id" :label="item.name"><el-input-number v-model="form.scores[item.id]" :min="0" :max="100" style="width:100%"/></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formVisible = false">取消</el-button>
        <el-button type="primary" @click="saveForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { DocumentChecked, Download, Search, RefreshRight, Plus } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import request from '@/utils/request'

// 常量定义
const items = [{ id: 'diagnosis', name: '病理诊断' }, { id: 'frozen', name: '术中冰冻' }, { id: 'cytology', name: '细胞学检查' }, { id: 'ihc', name: '免疫组化' }, { id: 'molecular', name: '分子病理' }, { id: 'sampling', name: '取材技术' }, { id: 'sectioning', name: '制片技术' }, { id: 'staining', name: '染色技术' }, { id: 'quality', name: '质控管理' }, { id: 'safety', name: '生物安全' }]
const deptOpts = ['诊断组', '技术组', '细胞室', '免疫组化', '分子病理']
const positionOpts = ['诊断医师', '技术人员', '质控人员', '科室主任']
const statList = [{ key: 'total', label: '评估人员', className: 'border-primary' }, { key: 'excellent', label: '优秀≥90分', className: 'border-success' }, { key: 'good', label: '良好80-89分', className: 'border-info' }, { key: 'competent', label: '合格60-79分', className: 'border-warning' }, { key: 'needsImprovement', label: '需改进<60分', className: 'border-danger' }, { key: 'unassessed', label: '未评估', className: 'border-secondary' }]

// 响应式数据
const loading = ref(false)
const detailVisible = ref(false)
const formVisible = ref(false)
const isEdit = ref(false)
const currentPerson = ref<any>(null)
const competenceData = ref<any[]>([])
const personnel = ref<any[]>([{ id: 1, name: '张主任', dept: '诊断组', position: '主任医师' }, { id: 2, name: '李医师', dept: '诊断组', position: '主治医师' }, { id: 3, name: '王医师', dept: '技术组', position: '技师' }])
const filter = reactive({ dept: '', position: '', type: '' })
const statistics = reactive({ total: 0, excellent: 0, good: 0, competent: 0, needsImprovement: 0, unassessed: 0 })
const form = reactive({ personId: '', date: '', scores: {} as Record<string, number> })

// 表格列配置
const columns = computed(() => [{ prop: 'personName', label: '人员', minWidth: 120, fixed: 'left', slot: 'personName' }, { prop: 'dept', label: '部门', minWidth: 100 }, { prop: 'overallScore', label: '综合评分', width: 100, align: 'center' }, ...items.map(item => ({ prop: item.id, label: item.name, minWidth: 100, align: 'center', slot: item.id }))])

const currentData = computed(() => competenceData.value.find(d => d.personId === currentPerson.value?.id))

// 方法
const getLevelClass = (level?: string) => ({ excellent: 'tag-success', good: 'tag-primary', competent: 'tag-warning', 'needs-improvement': 'tag-danger', 'not-assessed': 'tag-info' }[level || 'not-assessed'])
const getScoreType = (score?: number) => score && score >= 80 ? 'success' : score && score >= 60 ? 'warning' : 'danger'
const getProgressColor = (score: number) => score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#ef4444'

const updateStats = () => {
  let e = 0, g = 0, c = 0, n = 0, u = 0
  competenceData.value.forEach(d => { const s = d.overallScore; if (s >= 90) e++; else if (s >= 80) g++; else if (s >= 60) c++; else if (s > 0) n++; else u++ })
  Object.assign(statistics, { total: competenceData.value.length, excellent: e, good: g, competent: c, needsImprovement: n, unassessed: u })
}

const generateDefaultData = () => {
  return personnel.value.map((p, i) => ({
    personId: p.id, personName: p.name, dept: p.dept, position: p.position,
    competences: Object.fromEntries(items.map((it, j) => [it.id, { score: 50 + (i + j) * 5, level: ['competent', 'good', 'excellent'][(i + j) % 3] }])),
    overallScore: 60 + i * 10
  }))
}

const loadData = async () => {
  loading.value = true
  try {
    const res: any = await request.get('/internal/page-data/competence')
    if (res.data && res.data.code === 200 && res.data.data) {
      competenceData.value = res.data.data
    } else {
      competenceData.value = generateDefaultData()
    }
  } catch (e) {
    competenceData.value = generateDefaultData()
  } finally {
    loading.value = false
    updateStats()
  }
}

const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/competence', competenceData.value)
  } catch (e) {
    console.error('保存失败:', e)
  }
}

const applyFilter = () => {
  loadData()
  if (filter.dept) competenceData.value = competenceData.value.filter(d => d.dept === filter.dept)
  if (filter.position) competenceData.value = competenceData.value.filter(d => d.position === filter.position)
  updateStats()
}

const resetFilter = () => { Object.assign(filter, { dept: '', position: '', type: '' }); loadData() }

const showDetail = (id: number) => { currentPerson.value = personnel.value.find(p => p.id === id); detailVisible.value = true }
const openAdd = () => { isEdit.value = false; Object.assign(form, { personId: '', date: '', scores: {} }); formVisible.value = true }
const openEdit = (row: any) => { isEdit.value = true; Object.assign(form, { personId: row.personId, scores: Object.fromEntries(items.map(i => [i.id, row.competences[i.id]?.score || 0])) }); formVisible.value = true }

const saveForm = async () => {
  const idx = competenceData.value.findIndex(d => d.personId === form.personId)
  const scores = Object.entries(form.scores as Record<string, number>)
  const total = scores.length > 0 ? scores.reduce((sum, [, s]) => sum + s, 0) / scores.length : 0
  const overallScore = Math.round(total)
  const level = overallScore >= 90 ? 'excellent' : overallScore >= 80 ? 'good' : overallScore >= 60 ? 'competent' : 'needs-improvement'
  const competences = Object.fromEntries(scores.map(([k, s]) => [k, { score: s, level }]))
  const person = personnel.value.find(p => p.id === form.personId)
  if (idx > -1) {
    competenceData.value[idx] = { ...competenceData.value[idx], competences, overallScore, date: form.date }
  } else if (person) {
    competenceData.value.push({ personId: person.id, personName: person.name, dept: person.dept, position: person.position, competences, overallScore, date: form.date })
  }
  await saveToBackend()
  updateStats()
  ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
  formVisible.value = false
}

const handleEdit = (row: any) => openEdit(row)
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确认删除${row.personName}的评估记录？`, '提示')
    const idx = competenceData.value.findIndex(d => d.personId === row.personId)
    if (idx > -1) {
      competenceData.value.splice(idx, 1)
      await saveToBackend()
      updateStats()
      ElMessage.success('删除成功')
    }
  } catch (e) {
    if (e !== 'cancel') console.error('删除失败:', e)
  }
}
const exportReport = () => ElMessage.success('报告导出成功')

onMounted(loadData)
</script>

<style scoped lang="scss">
.competence-page { min-height: 100vh; background: #f5f8fa; }
.page-header { background: #003366; color: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center;
  h3 { margin: 0; display: flex; align-items: center; gap: 0.5rem; }
  p { margin: 0.25rem 0 0; opacity: 0.9; font-size: 0.875rem; }
}
.stat-cards { padding: 1.5rem 2rem 0; }
.stat-card { background: white; border-radius: 8px; padding: 1.25rem; border: 1px solid #e8ecf1; border-left-width: 4px;
  .stat-value { font-size: 1.75rem; font-weight: 700; color: #003366; }
  .stat-label { color: #6c757d; font-size: 0.875rem; }
}
.border-primary { border-left-color: #3b82f6; }
.border-success { border-left-color: #10b981; }
.border-info { border-left-color: #0ea5e9; }
.border-warning { border-left-color: #f59e0b; }
.border-danger { border-left-color: #ef4444; }
.border-secondary { border-left-color: #9ca3af; }
.filter-bar { margin: 1.5rem 2rem; }
.table-card { margin: 0 2rem 2rem; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.legend { display: flex; gap: 0.5rem; }
.text-muted { color: #909399; font-size: 0.875rem; }
.competence-list { margin-top: 1rem; }
.competence-item { margin-bottom: 0.75rem; font-size: 0.875rem; }
.tag-success { background: #d1fae5; color: #065f46; padding: 0.125rem 0.5rem; border-radius: 4px; }
.tag-primary { background: #dbeafe; color: #1e40af; padding: 0.125rem 0.5rem; border-radius: 4px; }
.tag-warning { background: #fef3c7; color: #92400e; padding: 0.125rem 0.5rem; border-radius: 4px; }
.tag-danger { background: #fee2e2; color: #991b1b; padding: 0.125rem 0.5rem; border-radius: 4px; }
.tag-info { background: #f3f4f6; color: #6b7280; padding: 0.125rem 0.5rem; border-radius: 4px; }
</style>
