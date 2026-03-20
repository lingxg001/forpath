<template>
  <div class="competence-verification-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><DocumentChecked /></el-icon> 人员能力验证</h3>
        <p>CNAS-CL02:2023 Clause 6.2 - 人员能力对比、趋势分析与授权建议</p>
      </div>
      <div class="header-right">
        <el-button type="info" plain @click="exportReport">
          <el-icon><Download /></el-icon> 导出报告
        </el-button>
        <el-button type="primary" @click="openComparisonModal">
          <el-icon><User /></el-icon> 多人员对比
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      type="info"
      :closable="false"
      class="cnas-alert"
    >
      <template #title>
        <div class="cnas-title">
          <el-icon><CollectionTag /></el-icon>
          <strong>CNAS-CL02:2023 Clause 6.2 人员能力验证</strong> - 定期评估人员能力，识别培训需求，确保授权合理性。
        </div>
      </template>
      <div class="cnas-files">
        <el-icon><Document /></el-icon> 关联文件: 《人员能力验证程序》《培训管理程序》《人员授权管理程序》
      </div>
    </el-alert>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="4">
          <div class="stat-card border-primary" @click="showCompetenceDetail('all')">
            <div class="stat-value">{{ statistics.total }}</div>
            <div class="stat-label">评估人员</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-success" @click="showCompetenceDetail('excellent')">
            <div class="stat-value">{{ statistics.excellent }}</div>
            <div class="stat-label">优秀(≥90分)</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-info" @click="showCompetenceDetail('good')">
            <div class="stat-value">{{ statistics.good }}</div>
            <div class="stat-label">良好(80-89分)</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-warning" @click="showCompetenceDetail('competent')">
            <div class="stat-value">{{ statistics.competent }}</div>
            <div class="stat-label">合格(60-79分)</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-danger" @click="showCompetenceDetail('needs-improvement')">
            <div class="stat-value">{{ statistics.needsImprovement }}</div>
            <div class="stat-label">需改进(<60分)</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-secondary" @click="showCompetenceDetail('unassessed')">
            <div class="stat-value">{{ statistics.unassessed }}</div>
            <div class="stat-label">未评估</div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-bar" shadow="never">
        <el-row :gutter="16" align="middle">
          <el-col :span="4">
            <el-form-item label="部门" class="filter-item">
              <el-select v-model="filterForm.dept" placeholder="全部部门" clearable>
                <el-option label="全部部门" value="" />
                <el-option label="诊断组" value="诊断组" />
                <el-option label="技术组" value="技术组" />
                <el-option label="细胞室" value="细胞室" />
                <el-option label="免疫组化" value="免疫组化" />
                <el-option label="分子病理" value="分子病理" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="岗位" class="filter-item">
              <el-select v-model="filterForm.position" placeholder="全部岗位" clearable>
                <el-option label="全部岗位" value="" />
                <el-option label="诊断医师" value="诊断医师" />
                <el-option label="技术人员" value="技术人员" />
                <el-option label="质控人员" value="质控人员" />
                <el-option label="科室主任" value="科室主任" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="评估类型" class="filter-item">
              <el-select v-model="filterForm.assessmentType" placeholder="全部类型" clearable>
                <el-option label="全部类型" value="" />
                <el-option label="入职评估" value="INITIAL" />
                <el-option label="年度评估" value="ANNUAL" />
                <el-option label="复评" value="REASSESSMENT" />
                <el-option label="晋升评估" value="PROMOTION" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="能力项" class="filter-item">
              <el-select v-model="filterForm.competence" placeholder="全部能力项" clearable>
                <el-option label="全部能力项" value="" />
                <el-option label="病理诊断" value="diagnosis" />
                <el-option label="术中冰冻" value="frozen" />
                <el-option label="细胞学检查" value="cytology" />
                <el-option label="免疫组化" value="ihc" />
                <el-option label="分子病理" value="molecular" />
                <el-option label="取材技术" value="sampling" />
                <el-option label="制片技术" value="sectioning" />
                <el-option label="染色技术" value="staining" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-button type="primary" @click="applyFilter">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilter">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
            <el-button type="info" plain @click="loadData">
              <el-icon><Refresh /></el-icon> 刷新
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" class="main-tabs" type="border-card">
        <!-- 能力矩阵 -->
        <el-tab-pane name="matrix">
          <template #label>
            <span class="tab-label"><el-icon><Grid /></el-icon> 能力矩阵</span>
          </template>
          <el-card class="content-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span><el-icon><Grid /></el-icon> 人员能力矩阵</span>
                <div class="level-legend">
                  <el-tag type="success" size="small">优秀 ≥90</el-tag>
                  <el-tag type="primary" size="small">良好 80-89</el-tag>
                  <el-tag type="warning" size="small">合格 60-79</el-tag>
                  <el-tag type="danger" size="small">需改进 <60</el-tag>
                  <el-tag type="info" size="small">未评估</el-tag>
                </div>
              </div>
            </template>
            <div class="competence-matrix">
              <el-table
                :data="competenceData"
                border
                stripe
                style="width: 100%"
                :header-cell-style="{ background: '#f8f9fa', fontWeight: 600 }"
              >
                <el-table-column label="人员" min-width="120" fixed="left">
                  <template #default="{ row }">
                    <el-link type="primary" @click="showPersonDetail(row.personId)">
                      {{ row.personName }}
                    </el-link>
                    <div class="text-muted">{{ row.position }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="dept" label="部门" min-width="100" />
                <el-table-column label="综合评分" width="100" align="center">
                  <template #default="{ row }">
                    <strong>{{ row.overallScore }}</strong>
                  </template>
                </el-table-column>
                <el-table-column
                  v-for="item in competenceItems"
                  :key="item.id"
                  :label="item.name"
                  min-width="100"
                  align="center"
                >
                  <template #default="{ row }">
                    <span :class="getLevelClass(row.competences[item.id]?.level)">
                      {{ row.competences[item.id]?.score ?? '-' }}
                    </span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- 趋势分析 -->
        <el-tab-pane name="trend">
          <template #label>
            <span class="tab-label"><el-icon><TrendCharts /></el-icon> 趋势分析</span>
          </template>
          <el-row :gutter="16">
            <el-col :span="16">
              <el-card class="content-card" shadow="never">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><TrendCharts /></el-icon> 能力趋势分析</span>
                    <el-select v-model="selectedPersonForTrend" placeholder="选择人员..." style="width: 200px" @change="loadTrendChart">
                      <el-option
                        v-for="person in allPersonnel"
                        :key="person.id"
                        :label="person.name + ' (' + person.dept + ')'"
                        :value="person.id"
                      />
                    </el-select>
                  </div>
                </template>
                <div ref="trendChartRef" class="chart-container-lg"></div>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card class="content-card" shadow="never">
                <template #header>
                  <span><el-icon><Clock /></el-icon> 历史评估记录</span>
                </template>
                <div v-if="historyRecords.length === 0" class="empty-text">
                  请选择人员查看历史记录
                </div>
                <div v-else class="history-list">
                  <div v-for="record in historyRecords" :key="record.month" class="history-item">
                    <div class="history-header">
                      <span><el-icon><Calendar /></el-icon> {{ record.month }}</span>
                      <el-tag :type="getScoreTagType(record.score)">{{ record.score }}分</el-tag>
                    </div>
                  </div>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 能力对比 -->
        <el-tab-pane name="comparison">
          <template #label>
            <span class="tab-label"><el-icon><Histogram /></el-icon> 能力对比</span>
          </template>
          <el-card class="content-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span><el-icon><Histogram /></el-icon> 多人员能力对比</span>
                <el-button size="small" @click="openComparisonModal">
                  <el-icon><User /></el-icon> 选择对比人员
                </el-button>
              </div>
            </template>
            <div ref="comparisonChartRef" class="chart-container-lg"></div>
            <div class="comparison-legend">
              <div v-for="(person, idx) in selectedPersonsData" :key="person.personId" class="legend-item">
                <div class="legend-color" :style="{ background: comparisonColors[idx % comparisonColors.length] }"></div>
                <span>{{ person.personName }} ({{ person.overallScore }}分)</span>
              </div>
            </div>
          </el-card>
        </el-tab-pane>

        <!-- 差距分析 -->
        <el-tab-pane name="gap">
          <template #label>
            <span class="tab-label"><el-icon><Warning /></el-icon> 差距分析</span>
          </template>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-card class="content-card" shadow="never">
                <template #header>
                  <span><el-icon><Warning /></el-icon> 关键能力差距</span>
                </template>
                <div v-if="gapAnalysis.length === 0" class="empty-text">
                  未发现关键能力差距
                </div>
                <div v-else class="gap-list">
                  <div
                    v-for="(gap, idx) in gapAnalysis.slice(0, 10)"
                    :key="idx"
                    :class="['gap-item', 'gap-' + gap.priority]"
                  >
                    <div class="gap-header">
                      <div>
                        <strong>{{ gap.person }}</strong>
                        <span class="text-muted">({{ gap.dept }})</span>
                        <div class="gap-detail">{{ gap.item }}: <span class="fw-bold">{{ gap.score }}分</span></div>
                      </div>
                      <el-tag :type="gap.priority === 'critical' ? 'danger' : 'warning'">
                        {{ gap.priority === 'critical' ? '关键差距' : '需要关注' }}
                      </el-tag>
                    </div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card class="content-card" shadow="never">
                <template #header>
                  <span><el-icon><Odometer /></el-icon> 能力分布统计</span>
                </template>
                <div ref="distributionChartRef" class="chart-container"></div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 培训需求 -->
        <el-tab-pane name="training">
          <template #label>
            <span class="tab-label"><el-icon><Document /></el-icon> 培训需求</span>
          </template>
          <el-row :gutter="16">
            <el-col :span="14">
              <el-card class="content-card" shadow="never">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><Document /></el-icon> 培训需求识别</span>
                    <el-button type="primary" size="small" @click="generateTrainingPlan">
                      <el-icon><Plus /></el-icon> 生成培训计划
                    </el-button>
                  </div>
                </template>
                <div v-if="trainingNeeds.length === 0" class="empty-text">
                  未发现培训需求
                </div>
                <div v-else class="training-list">
                  <div v-for="(needs, name) in groupedTrainingNeeds" :key="name" class="training-item">
                    <div class="training-header">
                      <div>
                        <strong>{{ name }}</strong>
                        <div class="training-tags">
                          <el-tag
                            v-for="need in needs"
                            :key="need.item"
                            type="info"
                            size="small"
                            class="training-tag"
                          >
                            {{ need.item }} ({{ need.score }}分)
                          </el-tag>
                        </div>
                      </div>
                      <el-button size="small" @click="createTrainingForPersonId(needs[0].personId)">
                        安排培训
                      </el-button>
                    </div>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="10">
              <el-card class="content-card" shadow="never">
                <template #header>
                  <span><el-icon><FirstAidKit /></el-icon> 培训建议</span>
                </template>
                <div v-if="categoryStats.length === 0" class="empty-text">
                  暂无培训建议
                </div>
                <div v-else class="suggestion-list">
                  <el-alert
                    v-for="stat in categoryStats"
                    :key="stat.category"
                    type="info"
                    :closable="false"
                    class="suggestion-alert"
                  >
                    <template #title>
                      <strong>{{ stat.category }}类培训</strong>
                    </template>
                    <div>建议开展: {{ stat.items.join('、') }}</div>
                    <div class="small">涉及 {{ stat.count }} 人次</div>
                  </el-alert>
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 授权建议 -->
        <el-tab-pane name="authorization">
          <template #label>
            <span class="tab-label"><el-icon><Key /></el-icon> 授权建议</span>
          </template>
          <el-card class="content-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span><el-icon><Key /></el-icon> 人员授权建议</span>
                <div class="auth-legend">
                  <el-tag type="success" size="small">建议授权</el-tag>
                  <el-tag type="warning" size="small">条件授权</el-tag>
                  <el-tag type="danger" size="small">暂不授权</el-tag>
                </div>
              </div>
            </template>
            <div class="auth-list">
              <div
                v-for="suggestion in authSuggestions"
                :key="suggestion.person"
                :class="['auth-suggestion', suggestion.className]"
              >
                <div class="auth-info">
                  <div class="auth-header">
                    <strong>{{ suggestion.person }}</strong>
                    <el-tag type="info">{{ suggestion.score }}分</el-tag>
                  </div>
                  <div class="text-muted">{{ suggestion.dept }} - {{ suggestion.position }}</div>
                  <div class="auth-tags">
                    <el-tag type="success" size="small">强项: {{ suggestion.strengths.join('、') }}</el-tag>
                    <el-tag v-if="suggestion.score < 80" type="warning" size="small">
                      待提升: {{ suggestion.weaknesses.join('、') }}
                    </el-tag>
                  </div>
                </div>
                <div class="auth-result">
                  <el-tag :type="getAuthTagType(suggestion.className)">{{ suggestion.suggestion }}</el-tag>
                  <div class="auth-reason">{{ suggestion.reason }}</div>
                </div>
              </div>
            </div>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 人员选择弹窗 -->
    <el-dialog
      v-model="comparisonModalVisible"
      title="选择对比人员"
      width="700px"
    >
      <el-form :model="comparisonForm" label-position="top">
        <el-form-item label="筛选部门">
          <el-select v-model="comparisonForm.dept" placeholder="全部部门" clearable @change="filterModalPersons">
            <el-option label="全部部门" value="" />
            <el-option label="诊断组" value="诊断组" />
            <el-option label="技术组" value="技术组" />
            <el-option label="细胞室" value="细胞室" />
            <el-option label="免疫组化" value="免疫组化" />
            <el-option label="分子病理" value="分子病理" />
          </el-select>
        </el-form-item>
        <el-form-item label="选择人员（最多5人）">
          <div class="person-selector">
            <el-checkbox-group v-model="comparisonForm.selectedPersons">
              <el-checkbox
                v-for="person in filteredModalPersons"
                :key="person.id"
                :label="person.id"
                class="person-checkbox"
              >
                {{ person.name }} - {{ person.dept }} - {{ person.position }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </el-form-item>
      </el-form>
      <el-alert type="info" :closable="false" show-icon>
        已选择 {{ comparisonForm.selectedPersons.length }} 人
      </el-alert>
      <template #footer>
        <el-button @click="comparisonModalVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmComparison">
          <el-icon><Check /></el-icon> 确认对比
        </el-button>
      </template>
    </el-dialog>

    <!-- 人员详情弹窗 -->
    <el-dialog
      v-model="personDetailModalVisible"
      title="人员能力详情"
      width="900px"
    >
      <el-row :gutter="16" v-if="currentDetailPerson">
        <el-col :span="8">
          <el-card>
            <template #header>
              <span><el-icon><User /></el-icon> 基本信息</span>
            </template>
            <div class="person-info">
              <p><strong>姓名:</strong> {{ currentDetailPerson.name }}</p>
              <p><strong>部门:</strong> {{ currentDetailPerson.dept }}</p>
              <p><strong>职称:</strong> {{ currentDetailPerson.position }}</p>
              <p><strong>岗位:</strong> {{ currentDetailPerson.post || '-' }}</p>
              <p>
                <strong>综合评分:</strong>
                <el-tag :type="getScoreTagType(currentDetailData?.overallScore || 0)">
                  {{ currentDetailData?.overallScore }}分
                </el-tag>
              </p>
            </div>
          </el-card>
        </el-col>
        <el-col :span="16">
          <el-card>
            <template #header>
              <span><el-icon><Grid /></el-icon> 能力详情</span>
            </template>
            <el-row :gutter="8">
              <el-col :span="12" v-for="item in competenceItems" :key="item.id" class="competence-progress-item">
                <div class="progress-header">
                  <span>{{ item.name }}</span>
                  <el-tag :type="getScoreTagType(currentDetailData?.competences?.[item.id]?.score || 0)" size="small">
                    {{ currentDetailData?.competences[item.id]?.score }}分
                  </el-tag>
                </div>
                <el-progress
                  :percentage="currentDetailData?.competences?.[item.id]?.score || 0"
                  :color="getProgressColor(currentDetailData?.competences?.[item.id]?.score || 0)"
                  :show-text="false"
                  :stroke-width="8"
                />
              </el-col>
            </el-row>
          </el-card>
        </el-col>
      </el-row>
      <template #footer>
        <el-button @click="personDetailModalVisible = false">关闭</el-button>
        <el-button type="primary" @click="createTrainingForPerson">
          <el-icon><Document /></el-icon> 安排培训
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  DocumentChecked, Download, User, CollectionTag, Document, Search, RefreshRight, Refresh,
  Grid, TrendCharts, Clock, Calendar, Histogram, Warning, Odometer, Plus
} from '@element-plus/icons-vue'
const router = useRouter()

// ==================== 类型定义 ====================
interface CompetenceItem {
  id: string
  name: string
  category: string

}
interface Competence {
  score: number
  level: string
  lastAssessed?: string
  assessor?: string
}

interface CompetenceData {
  personId: number
  personName: string
  dept: string
  position: string
  post?: string
  competences: Record<string, Competence>
  overallScore: number
  assessmentDate?: string
  nextAssessmentDate?: string
  status: string
}

interface Personnel {
  id: number
  name: string
  dept: string
  position: string
  post?: string
  email?: string
  phone?: string
}

interface HistoryRecord {
  month: string
  score: number
}

interface GapItem {
  person: string
  dept: string
  item: string
  score: number
  priority: 'critical' | 'warning'
}

interface TrainingNeed {
  person: string
  personId: number
  item: string
  itemId: string
  score: number
  category: string
}

interface AuthSuggestion {
  person: string
  dept: string
  position: string
  score: number
  suggestion: string
  reason: string
  className: string
  strengths: string[]
  weaknesses: string[]
}

// ==================== 常量定义 ====================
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

const comparisonColors = ['#5a67d8', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

// ==================== 响应式数据 ====================
const activeTab = ref('matrix')
const allPersonnel = ref<Personnel[]>([])
const competenceData = ref<CompetenceData[]>([])
const selectedPersonForTrend = ref<number | null>(null)
const historyRecords = ref<HistoryRecord[]>([])

// 筛选表单
const filterForm = reactive({
  dept: '',
  position: '',
  assessmentType: '',
  competence: ''
})

// 统计数据
const statistics = reactive({
  total: 0,
  excellent: 0,
  good: 0,
  competent: 0,
  needsImprovement: 0,
  unassessed: 0
})

// 对比弹窗
const comparisonModalVisible = ref(false)
const comparisonForm = reactive({
  dept: '',
  selectedPersons: [] as number[]
})
const selectedPersonsData = ref<CompetenceData[]>([])

// 详情弹窗
const personDetailModalVisible = ref(false)
const currentDetailPerson = ref<Personnel | null>(null)
const currentDetailData = computed(() => {
  if (!currentDetailPerson.value) return null
  return competenceData.value.find(d => d.personId === currentDetailPerson.value?.id)
})

// 图表引用
const trendChartRef = ref<HTMLElement>()
const comparisonChartRef = ref<HTMLElement>()
const distributionChartRef = ref<HTMLElement>()

// 图表实例
let trendChart: echarts.ECharts | null = null
let comparisonChart: echarts.ECharts | null = null
let distributionChart: echarts.ECharts | null = null

// ==================== 计算属性 ====================
const filteredModalPersons = computed(() => {
  if (!comparisonForm.dept) return allPersonnel.value
  return allPersonnel.value.filter(p => p.dept === comparisonForm.dept)
})

const gapAnalysis = computed((): GapItem[] => {
  const gaps: GapItem[] = []
  competenceData.value.forEach(data => {
    competenceItems.forEach(item => {
      const score = data.competences[item.id]?.score || 0
      if (score < 60) {
        gaps.push({
          person: data.personName,
          dept: data.dept,
          item: item.name,
          score,
          priority: 'critical'
        })
      } else if (score < 70) {
        gaps.push({
          person: data.personName,
          dept: data.dept,
          item: item.name,
          score,
          priority: 'warning'
        })
      }
    })
  })
  return gaps.sort((a, b) => a.score - b.score)
})

const trainingNeeds = computed((): TrainingNeed[] => {
  const needs: TrainingNeed[] = []
  competenceData.value.forEach(data => {
    competenceItems.forEach(item => {
      const score = data.competences[item.id]?.score || 0
      if (score < 70) {
        needs.push({
          person: data.personName,
          personId: data.personId,
          item: item.name,
          itemId: item.id,
          score,
          category: item.category
        })
      }
    })
  })
  return needs
})

const groupedTrainingNeeds = computed(() => {
  const grouped: Record<string, TrainingNeed[]> = {}
  trainingNeeds.value.forEach(need => {
    if (!grouped[need.person]) {
      grouped[need.person] = []
    }
    grouped[need.person].push(need)
  })
  return grouped
})

const categoryStats = computed(() => {
  const stats: Record<string, { count: number; items: string[] }> = {}
  trainingNeeds.value.forEach(need => {
    if (!stats[need.category]) {
      stats[need.category] = { count: 0, items: [] }
    }
    stats[need.category].count++
    if (!stats[need.category].items.includes(need.item)) {
      stats[need.category].items.push(need.item)
    }
  })
  return Object.entries(stats).map(([category, stat]) => ({
    category,
    ...stat
  }))
})

const authSuggestions = computed((): AuthSuggestion[] => {
  return competenceData.value.map(data => {
    const avgScore = data.overallScore
    let suggestion: string
    let reason: string
    let className: string

    if (avgScore >= 85) {
      suggestion = '建议授权'
      reason = '综合能力优秀，建议扩大授权范围'
      className = 'auth-recommended'
    } else if (avgScore >= 70) {
      suggestion = '条件授权'
      reason = '综合能力良好，可在监督下授权'
      className = 'auth-conditional'
    } else if (avgScore >= 60) {
      suggestion = '限制授权'
      reason = '综合能力合格，建议限制授权范围'
      className = 'auth-conditional'
    } else {
      suggestion = '暂不授权'
      reason = '综合能力不足，建议先进行培训'
      className = 'auth-not-recommended'
    }

    const competences = Object.entries(data.competences)
    competences.sort((a, b) => b[1].score - a[1].score)
    const strengths = competences.slice(0, 2).map(c => competenceItems.find(i => i.id === c[0])?.name || '')
    const weaknesses = competences.slice(-2).map(c => competenceItems.find(i => i.id === c[0])?.name || '')

    return {
      person: data.personName,
      dept: data.dept,
      position: data.position,
      score: avgScore,
      suggestion,
      reason,
      className,
      strengths,
      weaknesses
    }
  })
})

// ==================== 方法 ====================
function getLevelClass(level: string): string {
  const map: Record<string, string> = {
    'excellent': 'level-excellent',
    'good': 'level-good',
    'competent': 'level-competent',
    'needs-improvement': 'level-needs-improvement',
    'not-assessed': 'level-not-assessed'
  }
  return map[level] || 'level-not-assessed'
}

function getLevelText(level: string): string {
  const map: Record<string, string> = {
    'excellent': '优秀',
    'good': '良好',
    'competent': '合格',
    'needs-improvement': '需改进',
    'not-assessed': '未评估'
  }
  return map[level] || level
}

function getLevelByScore(score: number): string {
  if (score >= 90) return 'excellent'
  if (score >= 80) return 'good'
  if (score >= 60) return 'competent'
  return 'needs-improvement'
}

function getScoreTagType(score: number): 'success' | 'warning' | 'danger' | 'info' {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'danger'
}

function getProgressColor(score: number): string {
  if (score >= 80) return '#10b981'
  if (score >= 60) return '#f59e0b'
  return '#ef4444'
}

function getAuthTagType(className: string): 'success' | 'warning' | 'danger' {
  if (className === 'auth-recommended') return 'success'
  if (className === 'auth-conditional') return 'warning'
  return 'danger'
}

function updateStatistics() {
  let excellent = 0, good = 0, competent = 0, needsImprovement = 0, unassessed = 0
  
  competenceData.value.forEach(d => {
    const level = getLevelByScore(d.overallScore)
    if (level === 'excellent') excellent++
    else if (level === 'good') good++
    else if (level === 'competent') competent++
    else if (level === 'needs-improvement') needsImprovement++
    else unassessed++
  })
  
  statistics.total = competenceData.value.length
  statistics.excellent = excellent
  statistics.good = good
  statistics.competent = competent
  statistics.needsImprovement = needsImprovement
  statistics.unassessed = unassessed
}

function loadTrendChart() {
  const personId = selectedPersonForTrend.value
  if (!personId) {
    historyRecords.value = []
    if (trendChart) {
      trendChart.dispose()
      trendChart = null
    }
    return
  }

  const data = competenceData.value.find(d => d.personId === personId)
  const baseScore = data?.overallScore || 80
  
  // 生成历史数据（模拟）
  const months = ['2025-01', '2025-03', '2025-06', '2025-09', '2025-12']
  historyRecords.value = months.map((month, idx) => ({
    month,
    score: Math.max(50, baseScore - (4 - idx) * 3 + Math.floor(Math.random() * 10))
  }))

  nextTick(() => {
    if (!trendChartRef.value) return
    
    if (trendChart) {
      trendChart.dispose()
    }

    trendChart = echarts.init(trendChartRef.value)
    trendChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['综合评分'], top: 10 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: months
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        axisLabel: { formatter: '{value}分' }
      },
      series: [{
        name: '综合评分',
        type: 'line',
        smooth: true,
        data: historyRecords.value.map(h => h.score),
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(90, 103, 216, 0.3)' },
            { offset: 1, color: 'rgba(90, 103, 216, 0.05)' }
          ])
        },
        itemStyle: { color: '#5a67d8' },
        lineStyle: { color: '#5a67d8', width: 2 }
      }]
    })
  })
}

function openComparisonModal() {
  comparisonModalVisible.value = true
  comparisonForm.dept = ''
  comparisonForm.selectedPersons = []
}

function filterModalPersons() {
  // 筛选逻辑由计算属性处理
}

function confirmComparison() {
  if (comparisonForm.selectedPersons.length < 2) {
    ElMessage.warning('请至少选择2人进行对比')
    return
  }
  if (comparisonForm.selectedPersons.length > 5) {
    ElMessage.warning('最多选择5人进行对比')
    return
  }

  comparisonModalVisible.value = false
  selectedPersonsData.value = competenceData.value.filter(
    d => comparisonForm.selectedPersons.includes(d.personId)
  )

  activeTab.value = 'comparison'
  
  nextTick(() => {
    renderComparisonChart()
  })
}

function renderComparisonChart() {
  if (!comparisonChartRef.value) return
  
  if (comparisonChart) {
    comparisonChart.dispose()
  }

  comparisonChart = echarts.init(comparisonChartRef.value)
  
  const datasets = selectedPersonsData.value.map((data, idx) => ({
    name: data.personName,
    type: 'bar',
    data: competenceItems.map(item => data.competences[item.id]?.score || 0),
    itemStyle: { color: comparisonColors[idx % comparisonColors.length] + '80' },
    emphasis: {
      itemStyle: { color: comparisonColors[idx % comparisonColors.length] }
    }
  }))

  comparisonChart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { top: 10 },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: competenceItems.map(item => item.name),
      axisLabel: { rotate: 30 }
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      axisLabel: { formatter: '{value}分' }
    },
    series: datasets
  })
}

function renderDistributionChart() {
  if (!distributionChartRef.value) return
  
  if (distributionChart) {
    distributionChart.dispose()
  }

  const distribution: Record<string, number> = { excellent: 0, good: 0, competent: 0, 'needs-improvement': 0 }
  competenceData.value.forEach(d => {
    const level = getLevelByScore(d.overallScore)
    distribution[level]++
  })

  distributionChart = echarts.init(distributionChartRef.value)
  distributionChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 10 },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 10,
        borderColor: '#fff',
        borderWidth: 2
      },
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 16, fontWeight: 'bold' }
      },
      data: [
        { value: distribution.excellent, name: '优秀', itemStyle: { color: '#10b981' } },
        { value: distribution.good, name: '良好', itemStyle: { color: '#3b82f6' } },
        { value: distribution.competent, name: '合格', itemStyle: { color: '#f59e0b' } },
        { value: distribution['needs-improvement'], name: '需改进', itemStyle: { color: '#ef4444' } }
      ]
    }]
  })
}

function showPersonDetail(personId: number) {
  currentDetailPerson.value = allPersonnel.value.find(p => p.id === personId) || null
  personDetailModalVisible.value = true
}

function showCompetenceDetail(type: string) {
  ElMessage.info(`正在查看${type === 'all' ? '全部' : getLevelText(type)}人员详情`)
}

function applyFilter() {
  let filtered = [...generateMockCompetenceData()]
  
  if (filterForm.dept) {
    filtered = filtered.filter(d => d.dept === filterForm.dept)
  }
  if (filterForm.position) {
    filtered = filtered.filter(d => d.position === filterForm.position)
  }
  
  competenceData.value = filtered
  updateStatistics()
}

function resetFilter() {
  filterForm.dept = ''
  filterForm.position = ''
  filterForm.assessmentType = ''
  filterForm.competence = ''
  loadData()
}

function loadData() {
  competenceData.value = generateMockCompetenceData()
  updateStatistics()
  nextTick(() => {
    renderDistributionChart()
  })
  ElMessage.success('数据已刷新')
}

function exportReport() {
  ElMessage.success('正在生成能力验证报告...')
  
  setTimeout(() => {
    const reportData = {
      title: '人员能力验证报告',
      date: new Date().toISOString().split('T')[0],
      personnel: competenceData.value,
      summary: {
        total: competenceData.value.length,
        excellent: competenceData.value.filter(d => d.overallScore >= 90).length,
        good: competenceData.value.filter(d => d.overallScore >= 80 && d.overallScore < 90).length,
        competent: competenceData.value.filter(d => d.overallScore >= 60 && d.overallScore < 80).length,
        needsImprovement: competenceData.value.filter(d => d.overallScore < 60).length
      }
    }
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `人员能力验证报告_${reportData.date}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, 500)
}

function generateTrainingPlan() {
  ElMessage.success('正在生成培训计划...')
  setTimeout(() => {
    router.push('/sop-management')
  }, 1000)
}

function createTrainingForPerson() {
  if (currentDetailPerson.value) {
    createTrainingForPersonId(currentDetailPerson.value.id)
  }
}

function createTrainingForPersonId(personId: number) {
  const person = allPersonnel.value.find(p => p.id === personId)
  if (person) {
    ElMessage.success(`正在为${person.name}安排培训`)
    personDetailModalVisible.value = false
  }
}

// ==================== Mock数据生成 ====================
const mockPersonnel: Personnel[] = [
  { id: 1, name: '张主任', dept: '诊断组', position: '主任医师', post: '科室主任', email: 'zhang@hospital.com', phone: '13800138001' },
  { id: 2, name: '李医师', dept: '诊断组', position: '主治医师', post: '诊断医师', email: 'li@hospital.com', phone: '13800138002' },
  { id: 3, name: '王医师', dept: '诊断组', position: '副主任医师', post: '诊断医师', email: 'wang@hospital.com', phone: '13800138003' },
  { id: 4, name: '赵医师', dept: '细胞室', position: '主治医师', post: '诊断医师', email: 'zhao@hospital.com', phone: '13800138004' },
  { id: 5, name: '王技师', dept: '技术组', position: '主管技师', post: '技术人员', email: 'wangtech@hospital.com', phone: '13800138005' },
  { id: 6, name: '刘技师', dept: '技术组', position: '技师', post: '技术人员', email: 'liu@hospital.com', phone: '13800138006' },
  { id: 7, name: '陈技师', dept: '免疫组化', position: '技师', post: '技术人员', email: 'chen@hospital.com', phone: '13800138007' },
  { id: 8, name: '杨医师', dept: '分子病理', position: '主治医师', post: '诊断医师', email: 'yang@hospital.com', phone: '13800138008' }
]

const mockCompetenceVerifications = [
  { id: 1, personnelId: 1, personnelName: '张主任', item: '病理诊断', method: '盲法复检', standard: '符合率≥90%', result: '95%', conclusion: '合格', date: '2025-01-15', dept: '诊断组', position: '主任医师', score: 95, level: 'excellent', assessor: '质控委员会', nextAssessmentDate: '2026-01-15', remarks: '诊断准确率高，建议继续保持' },
  { id: 2, personnelId: 2, personnelName: '李医师', item: '术中冰冻', method: '现场考核', standard: '准确率≥95%', result: '92%', conclusion: '合格', date: '2025-02-10', dept: '诊断组', position: '主治医师', score: 88, level: 'good', assessor: '张主任', nextAssessmentDate: '2026-02-10', remarks: '冰冻诊断能力良好，需加强疑难病例学习' },
  { id: 3, personnelId: 3, personnelName: '王医师', item: '细胞学检查', method: '涂片判读', standard: '准确率≥90%', result: '96%', conclusion: '合格', date: '2025-03-05', dept: '诊断组', position: '副主任医师', score: 92, level: 'excellent', assessor: '细胞室主任', nextAssessmentDate: '2026-03-05', remarks: '细胞学诊断能力优秀' },
  { id: 4, personnelId: 4, personnelName: '赵医师', item: '免疫组化判读', method: '案例测试', standard: '准确率≥85%', result: '82%', conclusion: '合格', date: '2025-03-20', dept: '细胞室', position: '主治医师', score: 78, level: 'competent', assessor: '免疫组化组长', nextAssessmentDate: '2025-09-20', remarks: '基础扎实，建议加强特殊染色识别' },
  { id: 5, personnelId: 5, personnelName: '王技师', item: '制片技术', method: '实操考核', standard: '合格率≥95%', result: '97%', conclusion: '合格', date: '2025-04-08', dept: '技术组', position: '主管技师', score: 94, level: 'excellent', assessor: '技术组长', nextAssessmentDate: '2026-04-08', remarks: '制片技术精湛，可作为培训师资' },
  { id: 6, personnelId: 6, personnelName: '刘技师', item: '取材技术', method: '现场操作', standard: '规范率≥90%', result: '75%', conclusion: '需改进', date: '2025-05-12', dept: '技术组', position: '技师', score: 58, level: 'needs-improvement', assessor: '技术组长', nextAssessmentDate: '2025-08-12', remarks: '取材规范性需加强，建议重新培训' },
  { id: 7, personnelId: 7, personnelName: '陈技师', item: '免疫组化操作', method: '实操考核', standard: '成功率≥90%', result: '89%', conclusion: '合格', date: '2025-06-18', dept: '免疫组化', position: '技师', score: 82, level: 'good', assessor: '免疫组化组长', nextAssessmentDate: '2026-06-18', remarks: '操作规范，染色效果良好' },
  { id: 8, personnelId: 8, personnelName: '杨医师', item: '分子病理检测', method: '案例分析', standard: '准确率≥85%', result: '91%', conclusion: '合格', date: '2025-07-22', dept: '分子病理', position: '主治医师', score: 90, level: 'excellent', assessor: '分子病理主任', nextAssessmentDate: '2026-07-22', remarks: '分子检测能力达标，可独立开展新项目' }
]

function convertVerificationsToCompetenceData(verifications: typeof mockCompetenceVerifications): CompetenceData[] {
  const personMap: Record<number, CompetenceData> = {}
  
  verifications.forEach(v => {
    if (!personMap[v.personnelId]) {
      const person = mockPersonnel.find(p => p.id === v.personnelId)
      personMap[v.personnelId] = {
        personId: v.personnelId,
        personName: v.personnelName,
        dept: v.dept || (person ? person.dept : ''),
        position: v.position || (person ? person.position : ''),
        post: person ? person.post : '',
        competences: {},
        overallScore: 0,
        assessmentDate: v.date,
        nextAssessmentDate: v.nextAssessmentDate,
        status: 'active'
      }
    }
    
    const itemId = competenceItems.find(item => v.item.includes(item.name))?.id || 'diagnosis'
    personMap[v.personnelId].competences[itemId] = {
      score: v.score,
      level: v.level,
      lastAssessed: v.date,
      assessor: v.assessor
    }
  })
  
  Object.values(personMap).forEach(personData => {
    let totalScore = 0
    let count = 0
    competenceItems.forEach(item => {
      if (personData.competences[item.id]) {
        totalScore += personData.competences[item.id].score
      } else {
        let baseScore = 60
        if (personData.post === '科室主任') baseScore = 90
        else if (personData.position.includes('主治') || personData.position.includes('主管')) baseScore = 80
        else if (personData.position.includes('副主任')) baseScore = 85
        else if (personData.position.includes('住院') || personData.position.includes('技师')) baseScore = 50
        
        if (personData.dept === '诊断组' && ['diagnosis', 'frozen', 'cytology'].includes(item.id)) baseScore += 10
        if (personData.dept === '技术组' && ['sampling', 'sectioning', 'staining'].includes(item.id)) baseScore += 10
        if (personData.dept === '免疫组化' && item.id === 'ihc') baseScore += 15
        if (personData.dept === '分子病理' && item.id === 'molecular') baseScore += 15
        if (personData.dept === '细胞室' && item.id === 'cytology') baseScore += 15
        
        personData.competences[item.id] = {
          score: baseScore,
          level: getLevelByScore(baseScore),
          lastAssessed: '-',
          assessor: '-'
        }
        totalScore += baseScore
      }
      count++
    })
    personData.overallScore = Math.round(totalScore / count)
  })
  
  return Object.values(personMap)
}

function generateMockCompetenceData(): CompetenceData[] {
  return convertVerificationsToCompetenceData(mockCompetenceVerifications)
}

// ==================== 生命周期 ====================
onMounted(() => {
  allPersonnel.value = mockPersonnel
  competenceData.value = generateMockCompetenceData()
  updateStatistics()
  
  nextTick(() => {
    renderDistributionChart()
  })
})

// 监听标签页变化
watch(activeTab, (newTab) => {
  if (newTab === 'gap' || newTab === 'comparison') {
    nextTick(() => {
      if (newTab === 'gap') {
        renderDistributionChart()
      }
    })
  }
})

// 窗口大小变化时重新渲染图表
window.addEventListener('resize', () => {
  trendChart?.resize()
  comparisonChart?.resize()
  distributionChart?.resize()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.competence-verification-page {
  min-height: 100vh;
  background: $cc-bg;
}

// 渐变头部
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  .header-left {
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
      opacity: 0.95;
      font-size: 0.9rem;
      
    }
  }

  .header-right {
    display: flex;
    gap: 0.5rem;
  }
}

// CNAS条款提示条
.cnas-alert {
  margin: 1rem 2rem 0;

  .cnas-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .cnas-files {
    margin-top: 0.25rem;
    font-size: 0.875rem;
    opacity: 0.8;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
}

// 页面内容
.page-content {
  padding: 1.5rem 2rem;
}

// 统计卡片
.stat-cards {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

// 筛选栏
.filter-bar {
  margin-bottom: 1.5rem;
  background: #f8f9fa;
  border: none;

  .filter-item {
    margin-bottom: 0;
  }
}

// Tab标签页
.main-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__content) {
    padding: 1.5rem;
    background: white;
    border: 1px solid #e4e7ed;
    border-top: none;
  }
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

// 内容卡片
.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  overflow: hidden;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
  }

  :deep(.el-card__header) {
    background: #f8f9fa;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e9ecef;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #495057;

  span {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

.level-legend {
  display: flex;
  gap: 0.5rem;
}

.auth-legend {
  display: flex;
  gap: 0.5rem;
}

// 能力矩阵
.competence-verification-page-matrix {
  :deep(.el-table) {
    th {
      background: #f8f9fa !important;
      font-weight: 600;
      color: #495057;
      text-align: center;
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

.level-not-assessed {
  background: #f3f4f6;
  color: #6b7280;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

// 图表容器
.chart-container {
  height: 300px;
}

.chart-container-lg {
  height: 400px;
}

// 历史记录
.empty-text {
  color: #909399;
  text-align: center;
  padding: 2rem 0;
}

.history-list {
  .history-item {
    padding: 0.75rem;
    border-radius: 6px;
    margin-bottom: 0.5rem;
    background: #f8f9fa;
    border: 1px solid #e9ecef;

    .history-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}

// 对比图例
.comparison-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;

  .legend-item {
    display: flex;
    align-items: center;
    font-size: 0.875rem;

    .legend-color {
      width: 16px;
      height: 16px;
      border-radius: 4px;
      margin-right: 0.5rem;
    }
  }
}

// 差距分析
.gap-list {
  .gap-item {
    padding: 0.75rem;
    border-radius: 6px;
    margin-bottom: 0.5rem;

    &.gap-critical {
      background: #fef2f2;
      border-left-color: #dc2626;
    }

    &.gap-warning {
      background: #fffbeb;
      border-left-color: #f59e0b;
    }

    .gap-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .gap-detail {
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }
  }
}

// 培训需求
.training-list {
  .training-item {
    padding: 0.75rem;
    border-radius: 6px;
    margin-bottom: 0.5rem;
    background: #f8f9fa;
    border: 1px solid #e9ecef;

    .training-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .training-tags {
      margin-top: 0.5rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
    }

    .training-tag {
      margin-right: 0;
    }
  }
}

.suggestion-list {
  .suggestion-alert {
    margin-bottom: 0.5rem;

    .small {
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }
  }
}

// 授权建议
.auth-list {
  .auth-suggestion {
    padding: 0.75rem 1rem;
    border-radius: 6px;
    margin-bottom: 0.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;

    &.auth-recommended {
      background: #d1fae5;
      border: 1px solid #86efac;
    }

    &.auth-conditional {
      background: #fef3c7;
      border: 1px solid #fcd34d;
    }

    &.auth-not-recommended {
      background: #fee2e2;
      border: 1px solid #fca5a5;
    }

    .auth-info {
      flex-grow: 1;

      .auth-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.25rem;
      }

      .auth-tags {
        margin-top: 0.5rem;
        display: flex;
        gap: 0.5rem;
      }
    }

    .auth-result {
      text-align: right;
      margin-left: 1rem;

      .auth-reason {
        font-size: 0.75rem;
        color: #666;
        margin-top: 0.25rem;
      }
    }
  }
}

// 人员选择器
.person-selector {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 0.5rem;

  .person-checkbox {
    display: block;
    padding: 0.5rem;
    margin: 0;

    &:hover {
      background: $cc-bg;
    }
  }
}

// 人员详情
.person-info {
  p {
    margin: 0.5rem 0;
  }
}

.competence-verification-page-progress-item {
  margin-bottom: 1rem;

  .progress-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.25rem;
    font-size: 0.875rem;
  }
}

// 通用样式
.text-muted {
  color: #909399;
  font-size: 0.875rem;
}

.fw-bold {
  font-weight: 600;
}
</style>
