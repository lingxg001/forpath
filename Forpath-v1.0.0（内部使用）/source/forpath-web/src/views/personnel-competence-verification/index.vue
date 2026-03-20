<template>
  <div class="personnel-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><UserFilled /></el-icon> 人员能力验证</h3>
        <p>CNAS-CL02:2023 Clause 6.2 人员能力评价</p>
      </div>
      <div class="header-actions">
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-button @click="exportData">
          <el-icon><Download /></el-icon> 导出
        </el-button>
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon> 新增验证
        </el-button>
      </div>
    </div>

    <!-- Stats Cards -->
    <el-row :gutter="16" class="stats-row">
      <el-col :span="4">
        <div class="stat-card">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">验证人员</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card excellent">
          <div class="stat-value">{{ stats.excellent }}</div>
          <div class="stat-label">优秀(≥90)</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card good">
          <div class="stat-value">{{ stats.good }}</div>
          <div class="stat-label">良好(80-89)</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card competent">
          <div class="stat-value">{{ stats.competent }}</div>
          <div class="stat-label">合格(60-79)</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card warning">
          <div class="stat-value">{{ stats.needsImprovement }}</div>
          <div class="stat-label">需改进(&lt;60)</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card info">
          <div class="stat-value">{{ stats.unassessed }}</div>
          <div class="stat-label">待评估</div>
        </div>
      </el-col>
    </el-row>

    <!-- Filter -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="部门">
          <el-select v-model="filterForm.dept" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" value="" />
            <el-option label="诊断组" value="诊断组" />
            <el-option label="技术组" value="技术组" />
            <el-option label="细胞室" value="细胞室" />
            <el-option label="免疫组化" value="免疫组化" />
            <el-option label="分子病理" value="分子病理" />
          </el-select>
        </el-form-item>
        <el-form-item label="验证方法">
          <el-select v-model="filterForm.method" placeholder="全部" clearable style="width: 120px">
            <el-option label="全部" value="" />
            <el-option label="盲样测试" value="盲样测试" />
            <el-option label="留样再测" value="留样再测" />
            <el-option label="人员比对" value="人员比对" />
            <el-option label="监督评审" value="监督评审" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 100px">
            <el-option label="全部" value="" />
            <el-option label="合格" value="合格" />
            <el-option label="需改进" value="需改进" />
            <el-option label="不合格" value="不合格" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleFilter">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Personnel Table -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>人员能力矩阵</span>
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button label="matrix">能力矩阵</el-radio-button>
            <el-radio-button label="records">验证记录</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <!-- Matrix View -->
      <el-table v-if="viewMode === 'matrix'" :data="filteredPersonnel" border v-loading="loading">
        <el-table-column label="人员" min-width="140" fixed="left">
          <template #default="{ row }">
            <div class="person-cell">
              <el-avatar :size="32" :icon="UserFilled" />
              <div class="person-info">
                <el-link type="primary" @click="showDetail(row)">{{ row.name }}</el-link>
                <div class="text-muted">{{ row.position }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="dept" label="部门" width="100" />
        <el-table-column label="综合评分" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getScoreType(row.overallScore)" effect="dark">
              {{ row.overallScore }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          v-for="item in competenceItems"
          :key="item.id"
          :label="item.name"
          min-width="90"
          align="center"
        >
          <template #default="{ row }">
            <span :class="getLevelClass(row.competences[item.id]?.level)">
              {{ row.competences[item.id]?.score ?? '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="showDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- Records View -->
      <el-table v-else :data="filteredRecords" border v-loading="loading">
        <el-table-column type="index" width="50" align="center" />
        <el-table-column prop="personnelName" label="人员" width="100" />
        <el-table-column prop="dept" label="部门" width="100" />
        <el-table-column prop="item" label="能力项" width="120" />
        <el-table-column prop="method" label="验证方法" width="120">
          <template #default="{ row }">
            <el-tag :type="getMethodType(row.method)" size="small">{{ row.method }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="result" label="验证结果" width="100" />
        <el-table-column prop="score" label="得分" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="getScoreType(row.score)" size="small">{{ row.score }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="conclusion" label="结论" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.conclusion === '合格' ? 'success' : 'danger'" size="small">
              {{ row.conclusion }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="date" label="验证日期" width="110" />
        <el-table-column prop="assessor" label="评估人" width="100" />
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="editRecord(row)">编辑</el-button>
            <el-button type="danger" link @click="deleteRecord(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑验证记录' : '新增能力验证'"
      width="650px"
    >
      <el-form :model="form" label-width="100px" :rules="rules" ref="formRef">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="人员" prop="personnelId">
              <el-select v-model="form.personnelId" placeholder="选择人员" style="width: 100%" @change="onPersonChange">
                <el-option v-for="p in personnelList" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证日期" prop="date">
              <el-date-picker v-model="form.date" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="能力项" prop="item">
              <el-select v-model="form.item" placeholder="选择能力项" style="width: 100%">
                <el-option v-for="item in competenceItems" :key="item.id" :label="item.name" :value="item.name" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证方法" prop="method">
              <el-select v-model="form.method" placeholder="选择方法" style="width: 100%">
                <el-option label="盲样测试" value="盲样测试" />
                <el-option label="留样再测" value="留样再测" />
                <el-option label="人员比对" value="人员比对" />
                <el-option label="监督评审" value="监督评审" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="评判标准" prop="standard">
              <el-input v-model="form.standard" placeholder="如：符合率≥90%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证结果" prop="result">
              <el-input v-model="form.result" placeholder="如：95%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="得分" prop="score">
              <el-slider v-model="form.score" :max="100" show-input />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结论" prop="conclusion">
              <el-radio-group v-model="form.conclusion">
                <el-radio label="合格">合格</el-radio>
                <el-radio label="需改进">需改进</el-radio>
                <el-radio label="不合格">不合格</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="评估人" prop="assessor">
          <el-input v-model="form.assessor" placeholder="输入评估人" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remarks" type="textarea" :rows="2" placeholder="输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecord">保存</el-button>
      </template>
    </el-dialog>

    <!-- Detail Dialog -->
    <el-dialog v-model="detailVisible" title="人员能力详情" width="700px">
      <div v-if="currentPerson">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-card>
              <template #header>基本信息</template>
              <p><strong>姓名：</strong>{{ currentPerson.name }}</p>
              <p><strong>部门：</strong>{{ currentPerson.dept }}</p>
              <p><strong>岗位：</strong>{{ currentPerson.position }}</p>
              <p>
                <strong>综合评分：</strong>
                <el-tag :type="getScoreType(currentPerson.overallScore)">
                  {{ currentPerson.overallScore }}分
                </el-tag>
              </p>
            </el-card>
          </el-col>
          <el-col :span="16">
            <el-card>
              <template #header>能力详情</template>
              <div v-for="item in competenceItems" :key="item.id" class="competence-item">
                <span class="item-name">{{ item.name }}</span>
                <el-progress
                  :percentage="currentPerson.competences[item.id]?.score || 0"
                  :color="progressColors"
                  :status="getProgressStatus(currentPerson.competences[item.id]?.score)"
                />
                <span class="item-score">{{ currentPerson.competences[item.id]?.score || 0 }}分</span>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  UserFilled, Download, Plus, Search, ArrowLeft
} from '@element-plus/icons-vue'

// Types
interface CompetenceItem {
  id: string
  name: string
  category: string
}

interface Competence {
  score: number
  level: string
}

interface Personnel {
  id: number
  name: string
  dept: string
  position: string
  competences: Record<string, Competence>
  overallScore: number
}

interface VerificationRecord {
  id: number
  personnelId: number
  personnelName: string
  dept: string
  position: string
  item: string
  method: string
  standard: string
  result: string
  score: number
  conclusion: string
  date: string
  assessor: string
  remarks?: string
}

// Constants
const competenceItems: CompetenceItem[] = [
  { id: 'diagnosis', name: '病理诊断', category: '诊断' },
  { id: 'frozen', name: '术中冰冻', category: '诊断' },
  { id: 'cytology', name: '细胞学检查', category: '诊断' },
  { id: 'ihc', name: '免疫组化', category: '技术' },
  { id: 'molecular', name: '分子病理', category: '技术' },
  { id: 'sampling', name: '取材技术', category: '技术' },
  { id: 'sectioning', name: '制片技术', category: '技术' },
  { id: 'staining', name: '染色技术', category: '技术' },
  { id: 'quality', name: '质控管理', category: '管理' },
  { id: 'safety', name: '生物安全', category: '管理' }
]

// Router
const router = useRouter()

// 返回向导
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
const formRef = ref()

const filterForm = reactive({
  dept: '',
  method: '',
  status: ''
})

const stats = reactive({
  total: 0,
  excellent: 0,
  good: 0,
  competent: 0,
  needsImprovement: 0,
  unassessed: 0
})

const form = reactive({
  id: 0,
  personnelId: null as number | null,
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

const rules = {
  personnelId: [{ required: true, message: '请选择人员', trigger: 'change' }],
  date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  item: [{ required: true, message: '请选择能力项', trigger: 'change' }],
  method: [{ required: true, message: '请选择验证方法', trigger: 'change' }],
  standard: [{ required: true, message: '请输入评判标准', trigger: 'blur' }],
  result: [{ required: true, message: '请输入验证结果', trigger: 'blur' }],
  assessor: [{ required: true, message: '请输入评估人', trigger: 'blur' }]
}

const progressColors = [
  { color: '#ef4444', percentage: 60 },
  { color: '#f59e0b', percentage: 80 },
  { color: '#10b981', percentage: 100 }
]

// Mock Data
const mockPersonnel: Personnel[] = [
  { id: 1, name: '张主任', dept: '诊断组', position: '主任医师', competences: {}, overallScore: 95 },
  { id: 2, name: '李医师', dept: '诊断组', position: '主治医师', competences: {}, overallScore: 88 },
  { id: 3, name: '王医师', dept: '诊断组', position: '副主任医师', competences: {}, overallScore: 92 },
  { id: 4, name: '赵医师', dept: '细胞室', position: '主治医师', competences: {}, overallScore: 78 },
  { id: 5, name: '王技师', dept: '技术组', position: '主管技师', competences: {}, overallScore: 94 },
  { id: 6, name: '刘技师', dept: '技术组', position: '技师', competences: {}, overallScore: 58 },
  { id: 7, name: '陈技师', dept: '免疫组化', position: '技师', competences: {}, overallScore: 82 },
  { id: 8, name: '杨医师', dept: '分子病理', position: '主治医师', competences: {}, overallScore: 90 }
]

const mockRecords: VerificationRecord[] = [
  { id: 1, personnelId: 1, personnelName: '张主任', dept: '诊断组', position: '主任医师', item: '病理诊断', method: '盲样测试', standard: '符合率≥90%', result: '95%', score: 95, conclusion: '合格', date: '2025-01-15', assessor: '质控委员会', remarks: '诊断准确率高' },
  { id: 2, personnelId: 2, personnelName: '李医师', dept: '诊断组', position: '主治医师', item: '术中冰冻', method: '人员比对', standard: '准确率≥95%', result: '92%', score: 88, conclusion: '合格', date: '2025-02-10', assessor: '张主任', remarks: '' },
  { id: 3, personnelId: 3, personnelName: '王医师', dept: '诊断组', position: '副主任医师', item: '细胞学检查', method: '留样再测', standard: '准确率≥90%', result: '96%', score: 92, conclusion: '合格', date: '2025-03-05', assessor: '细胞室主任', remarks: '' },
  { id: 4, personnelId: 4, personnelName: '赵医师', dept: '细胞室', position: '主治医师', item: '免疫组化判读', method: '监督评审', standard: '准确率≥85%', result: '82%', score: 78, conclusion: '合格', date: '2025-03-20', assessor: '免疫组化组长', remarks: '需加强' },
  { id: 5, personnelId: 5, personnelName: '王技师', dept: '技术组', position: '主管技师', item: '制片技术', method: '盲样测试', standard: '合格率≥95%', result: '97%', score: 94, conclusion: '合格', date: '2025-04-08', assessor: '技术组长', remarks: '' },
  { id: 6, personnelId: 6, personnelName: '刘技师', dept: '技术组', position: '技师', item: '取材技术', method: '监督评审', standard: '规范率≥90%', result: '75%', score: 58, conclusion: '需改进', date: '2025-05-12', assessor: '技术组长', remarks: '建议重新培训' },
  { id: 7, personnelId: 7, personnelName: '陈技师', dept: '免疫组化', position: '技师', item: '免疫组化操作', method: '人员比对', standard: '成功率≥90%', result: '89%', score: 82, conclusion: '合格', date: '2025-06-18', assessor: '免疫组化组长', remarks: '' },
  { id: 8, personnelId: 8, personnelName: '杨医师', dept: '分子病理', position: '主治医师', item: '分子病理检测', method: '盲样测试', standard: '准确率≥85%', result: '91%', score: 90, conclusion: '合格', date: '2025-07-22', assessor: '分子病理主任', remarks: '' }
]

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

function getLevelClass(level: string): string {
  const map: Record<string, string> = {
    'excellent': 'level-excellent',
    'good': 'level-good',
    'competent': 'level-competent',
    'needs-improvement': 'level-needs-improvement'
  }
  return map[level] || 'level-none'
}

function getScoreType(score: number): 'success' | 'warning' | 'danger' | 'info' {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
}

function getMethodType(method: string): 'success' | 'warning' | 'info' | 'primary' {
  const map: Record<string, 'success' | 'warning' | 'info' | 'primary'> = {
    '盲样测试': 'success',
    '留样再测': 'warning',
    '人员比对': 'info',
    '监督评审': 'primary'
  }
  return map[method] || 'info'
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

function openAddDialog() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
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

function onPersonChange(personId: number) {
  const person = personnelList.value.find(p => p.id === personId)
  if (person) {
    form.personnelName = person.name
    form.dept = person.dept
    form.position = person.position
  }
}

function saveRecord() {
  formRef.value?.validate((valid: boolean) => {
    if (!valid) return
    
    if (isEdit.value) {
      const index = recordsList.value.findIndex(r => r.id === form.id)
      if (index > -1) {
        recordsList.value[index] = { ...form as unknown as VerificationRecord }
      }
      ElMessage.success('更新成功')
    } else {
      const newRecord: VerificationRecord = {
        ...form as unknown as VerificationRecord,
        id: Date.now()
      }
      recordsList.value.push(newRecord)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
  })
}

function editRecord(row: VerificationRecord) {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

function deleteRecord(row: VerificationRecord) {
  ElMessageBox.confirm(`确定删除 ${row.personnelName} 的验证记录吗？`, '提示', {
    type: 'warning'
  }).then(() => {
    recordsList.value = recordsList.value.filter(r => r.id !== row.id)
    ElMessage.success('删除成功')
  })
}

function showDetail(row: Personnel) {
  currentPerson.value = row
  detailVisible.value = true
}

function exportData() {
  ElMessage.success('数据导出成功')
}

// Lifecycle
onMounted(() => {
  loading.value = true
  setTimeout(() => {
    personnelList.value = mockPersonnel.map(p => ({
      ...p,
      competences: generateCompetenceData(p),
      overallScore: calculateOverallScore(generateCompetenceData(p))
    }))
    recordsList.value = [...mockRecords]
    updateStats()
    loading.value = false
  }, 300)
})
</script>

<style scoped lang="scss">
.personnel-page {
  min-height: 100vh;
  background: #f8fafc;
}

.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.9;
    font-size: 0.9rem;
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;
  }
}

.stats-row {
  padding: 1.5rem 2rem 0;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1.25rem;
  text-align: center;
  border-left: 4px solid #cbd5e0;

  &.excellent { border-left-color: #10b981; }
  &.good { border-left-color: #3b82f6; }
  &.competent { border-left-color: #f59e0b; }
  &.warning { border-left-color: #ef4444; }
  &.info { border-left-color: #6b7280; }
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: #333;
}

.stat-label {
  color: #666;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.filter-card {
  margin: 1.5rem 2rem;
}

.table-card {
  margin: 0 2rem 2rem;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.person-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;

  .person-info {
    .text-muted {
      font-size: 0.75rem;
      color: #909399;
    }
  }
}

.level-excellent {
  background: #d1fae5;
  color: #065f46;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

.level-good {
  background: #dbeafe;
  color: #1e40af;
  font-weight: 500;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

.level-competent {
  background: #fef3c7;
  color: #92400e;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

.level-needs-improvement {
  background: #fee2e2;
  color: #991b1b;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

.level-none {
  color: #999;
}

.competence-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;

  .item-name {
    width: 100px;
    font-size: 0.875rem;
  }

  :deep(.el-progress) {
    flex: 1;
  }

  .item-score {
    width: 50px;
    text-align: right;
    font-size: 0.875rem;
    color: #666;
  }
}
</style>
