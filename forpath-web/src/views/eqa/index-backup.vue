<template>
  <div class="eqa-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div>
        <h3><i class="el-icon-medal"></i> 室间质评管理 (EQA)</h3>
        <p class="subtitle">CNAS-CL02:2023 室间质量评价</p>
      </div>
      <div>
        <el-button type="primary" plain @click="openPlanModal">
          <i class="el-icon-plus"></i> 新建质评计划
        </el-button>
        <el-button type="primary" plain class="ml-2" @click="openResultModal">
          <i class="el-icon-document-add"></i> 录入质评结果
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-tips">
      <el-alert
        title="CNAS-CL02:2023 医学实验室质量和能力认可准则"
        description="实验室应参加适宜的外部质量评价计划（室间质评），监测检验结果的可比性和准确性。室间质评是评价实验室检测能力的重要手段，也是CNAS评审的必查内容。"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="6">
          <div class="stat-card primary">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.totalPlans }}</div>
                <div class="stat-label">年度计划数</div>
              </div>
              <i class="el-icon-date stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card success">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.satisfactionRate }}%</div>
                <div class="stat-label">满意数</div>
              </div>
              <i class="el-icon-success stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card danger">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.unsatisfactoryCount }}</div>
                <div class="stat-label">不满意数</div>
              </div>
              <i class="el-icon-warning stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card warning">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.pendingCount }}</div>
                <div class="stat-label">待处理结果</div>
              </div>
              <i class="el-icon-time stat-icon"></i>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" class="eqa-tabs" @tab-change="handleTabChange">
        <!-- 质评计划 -->
        <el-tab-pane label="质评计划" name="plan">
          <template #label>
            <span><i class="el-icon-s-order"></i> 质评计划</span>
          </template>
          <el-card>
            <!-- 搜索筛选 -->
            <el-row :gutter="16" class="search-row">
              <el-col :span="6">
                <el-input
                  v-model="planQuery.keyword"
                  placeholder="搜索编号/名称"
                  clearable
                />
              </el-col>
              <el-col :span="6">
                <el-select v-model="planQuery.year" placeholder="所有年度" clearable style="width: 100%">
                  <el-option
                    v-for="year in yearOptions"
                    :key="year"
                    :label="year"
                    :value="year"
                  />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-select v-model="planQuery.status" placeholder="所有状态" clearable style="width: 100%">
                  <el-option
                    v-for="(label, key) in planStatusOptions"
                    :key="key"
                    :label="label"
                    :value="key"
                  />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-button type="primary" @click="loadPlans">
                  <i class="el-icon-search"></i> 查询
                </el-button>
              </el-col>
            </el-row>

            <!-- 计划表格 -->
            <el-table :data="planList" v-loading="planLoading" stripe>
              <el-table-column prop="planCode" label="计划编号" min-width="140" />
              <el-table-column prop="planName" label="计划名称" min-width="180" show-overflow-tooltip>
                <template #default="{ row }">
                  <strong>{{ row.planName }}</strong>
                </template>
              </el-table-column>
              <el-table-column prop="organization" label="组织机构" min-width="160" show-overflow-tooltip />
              <el-table-column prop="year" label="年度" width="80" />
              <el-table-column prop="round" label="轮次" width="80">
                <template #default="{ row }">
                  第{{ row.round }}轮
                </template>
              </el-table-column>
              <el-table-column prop="sampleCount" label="样品" width="80">
                <template #default="{ row }">
                  {{ row.sampleCount || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="deadline" label="截止日期" width="110">
                <template #default="{ row }">
                  {{ row.deadline || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getPlanStatusType(row.status)">
                    {{ planStatusOptions[row.status] || row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" fixed="right">
                <template #default="{ row }">
                  <el-button type="primary" link @click="editPlan(row)">
                    <i class="el-icon-edit"></i>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <!-- 质评结果 -->
        <el-tab-pane label="质评结果" name="result">
          <template #label>
            <span><i class="el-icon-document-checked"></i> 质评结果</span>
          </template>
          <el-card>
            <!-- 搜索筛选 -->
            <el-row :gutter="16" class="search-row">
              <el-col :span="6">
                <el-select v-model="resultQuery.planId" placeholder="选择质评计划" clearable style="width: 100%">
                  <el-option
                    v-for="plan in planOptions"
                    :key="plan.id"
                    :label="plan.planCode + ' - ' + plan.planName"
                    :value="plan.id"
                  />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-select v-model="resultQuery.grade" placeholder="所有成绩" clearable style="width: 100%">
                  <el-option
                    v-for="(label, key) in gradeOptions"
                    :key="key"
                    :label="label"
                    :value="key"
                  />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-select v-model="resultQuery.handleStatus" placeholder="处理状态" clearable style="width: 100%">
                  <el-option
                    v-for="(label, key) in handleStatusOptions"
                    :key="key"
                    :label="label"
                    :value="key"
                  />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-button type="primary" @click="loadResults">
                  <i class="el-icon-search"></i> 查询
                </el-button>
              </el-col>
            </el-row>

            <!-- 结果表格 -->
            <el-table :data="resultList" v-loading="resultLoading" stripe>
              <el-table-column prop="sampleCode" label="样品编号" min-width="120" />
              <el-table-column prop="testItem" label="检测项目" min-width="140" />
              <el-table-column prop="testResult" label="检测结果" min-width="120" />
              <el-table-column prop="targetValue" label="靶值" min-width="100">
                <template #default="{ row }">
                  {{ row.targetValue || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="grade" label="成绩判定" width="100">
                <template #default="{ row }">
                  <span :class="getGradeClass(row.grade)">
                    {{ gradeOptions[row.grade] || row.grade }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="ptScore" label="PT得分" width="90">
                <template #default="{ row }">
                  <span :class="getPtScoreClass(row.ptScore)">
                    {{ row.ptScore !== null ? row.ptScore + '%' : '-' }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="handleStatus" label="处理状态" width="100">
                <template #default="{ row }">
                  {{ handleStatusOptions[row.handleStatus] || row.handleStatus }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="80" fixed="right">
                <template #default="{ row }">
                  <el-button type="primary" link @click="editResult(row)">
                    <i class="el-icon-edit"></i>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <!-- 统计分析 -->
        <el-tab-pane label="统计分析" name="stats">
          <template #label>
            <span><i class="el-icon-data-line"></i> 统计分析</span>
          </template>
          <el-row :gutter="16">
            <el-col :span="12">
              <el-card>
                <template #header>
                  <span><i class="el-icon-pie-chart"></i> 成绩分布</span>
                </template>
                <div ref="gradePieChart" class="chart-container"></div>
              </el-card>
            </el-col>
            <el-col :span="12">
              <el-card>
                <template #header>
                  <span><i class="el-icon-s-data"></i> 年度趋势</span>
                </template>
                <div ref="trendBarChart" class="chart-container"></div>
              </el-card>
            </el-col>
          </el-row>
          <el-row :gutter="16" class="mt-4">
            <el-col :span="24">
              <el-card>
                <template #header>
                  <span><i class="el-icon-data-line"></i> 各项目PT得分趋势</span>
                </template>
                <div ref="ptScoreChart" class="chart-container"></div>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 质评计划弹窗 -->
    <el-dialog
      v-model="planDialogVisible"
      :title="planForm.id ? '编辑质评计划' : '新建质评计划'"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="planFormRef"
        :model="planForm"
        :rules="planRules"
        label-width="100px"
        class="plan-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="计划编号" prop="planCode">
              <el-input v-model="planForm.planCode" placeholder="如：EQA-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划名称" prop="planName">
              <el-input v-model="planForm.planName" placeholder="如：2024年第一次室间质评" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="组织机构" prop="organization">
              <el-input v-model="planForm.organization" placeholder="如：国家卫健委临床检验中心" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年度" prop="year">
              <el-select v-model="planForm.year" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="year in yearOptions"
                  :key="year"
                  :label="year"
                  :value="year"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="轮次" prop="round">
              <el-select v-model="planForm.round" placeholder="请选择" style="width: 100%">
                <el-option label="第一轮" :value="1" />
                <el-option label="第二轮" :value="2" />
                <el-option label="第三轮" :value="3" />
                <el-option label="第四轮" :value="4" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样品数量" prop="sampleCount">
              <el-input-number v-model="planForm.sampleCount" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="截止日期" prop="deadline">
              <el-date-picker
                v-model="planForm.deadline"
                type="date"
                placeholder="请选择"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="planForm.status" placeholder="请选择" style="width: 100%">
                <el-option label="计划中" value="PLANNED" />
                <el-option label="进行中" value="IN_PROGRESS" />
                <el-option label="已完成" value="COMPLETED" />
                <el-option label="已取消" value="CANCELLED" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="检测项目" prop="testItems">
          <el-input
            v-model="planForm.testItems"
            placeholder="多个项目用逗号分隔，如：HPV, TB, 乳腺癌"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="planForm.remarks"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="planDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePlan">保存</el-button>
      </template>
    </el-dialog>

    <!-- 质评结果弹窗 -->
    <el-dialog
      v-model="resultDialogVisible"
      :title="resultForm.id ? '编辑质评结果' : '录入质评结果'"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="resultFormRef"
        :model="resultForm"
        :rules="resultRules"
        label-width="120px"
        class="result-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="质评计划" prop="planId">
              <el-select v-model="resultForm.planId" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="plan in planOptions"
                  :key="plan.id"
                  :label="plan.planCode + ' - ' + plan.planName"
                  :value="plan.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样品编号" prop="sampleCode">
              <el-input v-model="resultForm.sampleCode" placeholder="如：S001" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="检测项目" prop="testItem">
              <el-input v-model="resultForm.testItem" placeholder="如：HPV分型检测" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检测结果" prop="testResult">
              <el-input v-model="resultForm.testResult" placeholder="如：16型阳性" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="靶值" prop="targetValue">
              <el-input v-model="resultForm.targetValue" placeholder="如：16型阳性" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="成绩判定" prop="grade">
              <el-select v-model="resultForm.grade" placeholder="请选择" style="width: 100%">
                <el-option label="满意" value="SATISFACTORY" />
                <el-option label="可疑" value="QUESTIONABLE" />
                <el-option label="不满意" value="UNSATISFACTORY" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="PT得分 (%)" prop="ptScore">
              <el-input-number
                v-model="resultForm.ptScore"
                :min="0"
                :max="100"
                :precision="2"
                style="width: 100%"
                placeholder="如：100"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处理状态" prop="handleStatus">
              <el-select v-model="resultForm.handleStatus" placeholder="请选择" style="width: 100%">
                <el-option label="待处理" value="PENDING" />
                <el-option label="处理中" value="PROCESSING" />
                <el-option label="已完成" value="COMPLETED" />
                <el-option label="忽略" value="IGNORED" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="结果分析/纠正措施" prop="analysis">
          <el-input
            v-model="resultForm.analysis"
            type="textarea"
            :rows="3"
            placeholder="如不满意，请说明原因及纠正措施"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="resultForm.remarks"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resultDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveResult">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import type { FormInstance } from 'element-plus'

// ==================== 类型定义 ====================
interface Plan {
  id?: number
  planCode: string
  planName: string
  organization: string
  year: number
  round: number
  sampleCount?: number
  deadline?: string
  status: string
  testItems?: string
  remarks?: string
}

interface Result {
  id?: number
  eqaPlan?: { id: number; planName: string }
  planId?: number
  sampleCode: string
  testItem: string
  testResult: string
  targetValue?: string
  grade: string
  ptScore?: number
  handleStatus: string
  analysis?: string
  remarks?: string
  testDate?: string
}

interface Statistics {
  totalPlans: number
  satisfactionRate: number
  unsatisfactoryCount: number
  pendingCount: number
}

// ==================== 响应式状态 ====================
const activeTab = ref('plan')
const planLoading = ref(false)
const resultLoading = ref(false)
const planDialogVisible = ref(false)
const resultDialogVisible = ref(false)

// 统计
const statistics = reactive<Statistics>({
  totalPlans: 0,
  satisfactionRate: 0,
  unsatisfactoryCount: 0,
  pendingCount: 0
})

// 查询条件
const planQuery = reactive({
  keyword: '',
  year: null as number | null,
  status: ''
})

const resultQuery = reactive({
  planId: null as number | null,
  grade: '',
  handleStatus: ''
})

// 数据列表
const planList = ref<Plan[]>([])
const resultList = ref<Result[]>([])
const planOptions = ref<Plan[]>([])

// 选项
const yearOptions = ref<number[]>([])
const planStatusOptions = reactive<Record<string, string>>({
  PLANNED: '计划中',
  IN_PROGRESS: '进行中',
  COMPLETED: '已完成',
  CANCELLED: '已取消'
})
const gradeOptions = reactive<Record<string, string>>({
  SATISFACTORY: '满意',
  QUESTIONABLE: '可疑',
  UNSATISFACTORY: '不满意'
})
const handleStatusOptions = reactive<Record<string, string>>({
  PENDING: '待处理',
  PROCESSING: '处理中',
  COMPLETED: '已完成',
  IGNORED: '忽略'
})

// 表单
const planFormRef = ref<FormInstance>()
const resultFormRef = ref<FormInstance>()

const planForm = reactive<Partial<Plan>>({
  id: undefined,
  planCode: '',
  planName: '',
  organization: '',
  year: new Date().getFullYear(),
  round: 1,
  sampleCount: undefined,
  deadline: '',
  status: 'PLANNED',
  testItems: '',
  remarks: ''
})

const resultForm = reactive<Partial<Result>>({
  id: undefined,
  planId: undefined,
  sampleCode: '',
  testItem: '',
  testResult: '',
  targetValue: '',
  grade: '',
  ptScore: undefined,
  handleStatus: 'PENDING',
  analysis: '',
  remarks: ''
})

// 表单校验规则
const planRules = {
  planCode: [{ required: true, message: '请输入计划编号', trigger: 'blur' }],
  planName: [{ required: true, message: '请输入计划名称', trigger: 'blur' }],
  organization: [{ required: true, message: '请输入组织机构', trigger: 'blur' }],
  year: [{ required: true, message: '请选择年度', trigger: 'change' }],
  round: [{ required: true, message: '请选择轮次', trigger: 'change' }],
  sampleCount: [{ required: true, message: '请输入样品数量', trigger: 'blur' }],
  deadline: [{ required: true, message: '请选择截止日期', trigger: 'change' }]
}

const resultRules = {
  planId: [{ required: true, message: '请选择质评计划', trigger: 'change' }],
  sampleCode: [{ required: true, message: '请输入样品编号', trigger: 'blur' }],
  testItem: [{ required: true, message: '请输入检测项目', trigger: 'blur' }],
  testResult: [{ required: true, message: '请输入检测结果', trigger: 'blur' }],
  grade: [{ required: true, message: '请选择成绩判定', trigger: 'change' }]
}

// 图表实例
const gradePieChart = ref<HTMLDivElement>()
const trendBarChart = ref<HTMLDivElement>()
const ptScoreChart = ref<HTMLDivElement>()
let gradePieChartInstance: echarts.ECharts | null = null
let trendBarChartInstance: echarts.ECharts | null = null
let ptScoreChartInstance: echarts.ECharts | null = null

// ==================== 方法 ====================

// 初始化年份选项
const initYearOptions = () => {
  const currentYear = new Date().getFullYear()
  yearOptions.value = []
  for (let i = currentYear - 2; i <= currentYear + 1; i++) {
    yearOptions.value.push(i)
  }
}

// 获取计划状态标签类型
const getPlanStatusType = (status: string): string => {
  switch (status) {
    case 'PLANNED': return 'info'
    case 'IN_PROGRESS': return 'primary'
    case 'COMPLETED': return 'success'
    case 'CANCELLED': return 'info'
    default: return ''
  }
}

// 获取成绩样式类
const getGradeClass = (grade: string): string => {
  switch (grade) {
    case 'SATISFACTORY': return 'grade-satisfactory'
    case 'QUESTIONABLE': return 'grade-questionable'
    case 'UNSATISFACTORY': return 'grade-unsatisfactory'
    default: return ''
  }
}

// 获取PT得分样式类
const getPtScoreClass = (score: number | null | undefined): string => {
  if (score === null || score === undefined) return ''
  if (score >= 80) return 'pt-score-good'
  if (score >= 60) return 'pt-score-normal'
  return 'pt-score-bad'
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    // TODO: 替换为实际API调用
    // const res = await fetch('/api/eqa/statistics')
    // const data = await res.json()
    // Object.assign(statistics, data)
    
    // Mock数据
    statistics.totalPlans = 12
    statistics.satisfactionRate = 85
    statistics.unsatisfactoryCount = 2
    statistics.pendingCount = 5
  } catch (error) {
    console.error('加载统计失败:', error)
  }
}

// 加载计划列表
const loadPlans = async () => {
  planLoading.value = true
  try {
    // TODO: 替换为实际API调用
    // const params = new URLSearchParams()
    // if (planQuery.keyword) params.append('keyword', planQuery.keyword)
    // if (planQuery.year) params.append('year', planQuery.year.toString())
    // if (planQuery.status) params.append('status', planQuery.status)
    // const res = await fetch(`/api/eqa/plans?${params}`)
    // const data = await res.json()
    // planList.value = data.content || []
    
    // Mock数据
    planList.value = [
      { id: 1, planCode: 'EQA2026-001', planName: '2026年血液学室间质评', organization: '中华医学会', year: 2026, round: 1, sampleCount: 5, deadline: '2026-06-30', status: 'ACTIVE' },
      { id: 2, planCode: 'EQA2026-002', planName: '2026年生化检验室间质评', organization: '国家临床检验中心', year: 2026, round: 1, sampleCount: 10, deadline: '2026-07-15', status: 'ACTIVE' },
      { id: 3, planCode: 'EQA2026-003', planName: '2026年免疫学室间质评', organization: '省临床检验中心', year: 2026, round: 2, sampleCount: 8, deadline: '2026-08-20', status: 'COMPLETED' }
    ]
    planOptions.value = planList.value
  } catch (error) {
    console.error('加载计划失败:', error)
    ElMessage.error('加载计划失败')
  } finally {
    planLoading.value = false
  }
}

// 加载结果列表
const loadResults = async () => {
  resultLoading.value = true
  try {
    // TODO: 替换为实际API调用
    // const params = new URLSearchParams()
    // if (resultQuery.planId) params.append('eqaPlanId', resultQuery.planId.toString())
    // if (resultQuery.grade) params.append('grade', resultQuery.grade)
    // if (resultQuery.handleStatus) params.append('handleStatus', resultQuery.handleStatus)
    // const res = await fetch(`/api/eqa/results?${params}`)
    // const data = await res.json()
    // resultList.value = data.content || []
    
    // Mock数据
    resultList.value = [
      { id: 1, eqaPlan: { id: 1, planName: '2026年血液学室间质评' }, sampleCode: 'S001', testItem: 'WBC', testResult: '5.2', targetValue: '5.0', grade: 'SATISFACTORY', ptScore: 95, handleStatus: 'COMPLETED', testDate: '2026-02-15' },
      { id: 2, eqaPlan: { id: 1, planName: '2026年血液学室间质评' }, sampleCode: 'S002', testItem: 'RBC', testResult: '4.5', targetValue: '4.8', grade: 'QUESTIONABLE', ptScore: 80, handleStatus: 'PROCESSING', testDate: '2026-02-15' },
      { id: 3, eqaPlan: { id: 2, planName: '2026年生化检验室间质评' }, sampleCode: 'S101', testItem: 'GLU', testResult: '5.8', targetValue: '6.0', grade: 'UNSATISFACTORY', ptScore: 65, handleStatus: 'PENDING', testDate: '2026-03-01' }
    ]
  } catch (error) {
    console.error('加载结果失败:', error)
    ElMessage.error('加载结果失败')
  } finally {
    resultLoading.value = false
  }
}

// 打开计划弹窗
const openPlanModal = () => {
  planForm.id = undefined
  planForm.planCode = ''
  planForm.planName = ''
  planForm.organization = ''
  planForm.year = new Date().getFullYear()
  planForm.round = 1
  planForm.sampleCount = undefined
  planForm.deadline = ''
  planForm.status = 'PLANNED'
  planForm.testItems = ''
  planForm.remarks = ''
  planDialogVisible.value = true
}

// 编辑计划
const editPlan = (row: Plan) => {
  Object.assign(planForm, row)
  planDialogVisible.value = true
}

// 保存计划
const savePlan = async () => {
  if (!planFormRef.value) return
  
  await planFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // TODO: 替换为实际API调用
        // const url = planForm.id ? `/api/eqa/plans/${planForm.id}` : '/api/eqa/plans'
        // const method = planForm.id ? 'PUT' : 'POST'
        // await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(planForm) })
        
        ElMessage.success(planForm.id ? '计划更新成功' : '计划创建成功')
        planDialogVisible.value = false
        loadPlans()
        loadStatistics()
      } catch (error) {
        console.error('保存失败:', error)
        ElMessage.error('保存失败')
      }
    }
  })
}

// 打开结果弹窗
const openResultModal = () => {
  resultForm.id = undefined
  resultForm.planId = undefined
  resultForm.sampleCode = ''
  resultForm.testItem = ''
  resultForm.testResult = ''
  resultForm.targetValue = ''
  resultForm.grade = ''
  resultForm.ptScore = undefined
  resultForm.handleStatus = 'PENDING'
  resultForm.analysis = ''
  resultForm.remarks = ''
  resultDialogVisible.value = true
}

// 编辑结果
const editResult = (row: Result) => {
  Object.assign(resultForm, {
    ...row,
    planId: row.eqaPlan?.id
  })
  resultDialogVisible.value = true
}

// 保存结果
const saveResult = async () => {
  if (!resultFormRef.value) return
  
  await resultFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // TODO: 替换为实际API调用
        // const url = resultForm.id ? `/api/eqa/results/${resultForm.id}` : '/api/eqa/results'
        // const method = resultForm.id ? 'PUT' : 'POST'
        // await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(resultForm) })
        
        ElMessage.success(resultForm.id ? '结果更新成功' : '结果录入成功')
        resultDialogVisible.value = false
        loadResults()
        loadStatistics()
      } catch (error) {
        console.error('保存失败:', error)
        ElMessage.error('保存失败')
      }
    }
  })
}

// 渲染成绩分布饼图
const renderGradePieChart = () => {
  if (!gradePieChart.value) return
  
  gradePieChartInstance = echarts.init(gradePieChart.value)
  gradePieChartInstance.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: '5%' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
      data: [
        { value: 8, name: '满意', itemStyle: { color: '#22c55e' } },
        { value: 3, name: '可疑', itemStyle: { color: '#f59e0b' } },
        { value: 2, name: '不满意', itemStyle: { color: '#ef4444' } }
      ]
    }]
  })
}

// 渲染年度趋势柱状图
const renderTrendBarChart = () => {
  if (!trendBarChart.value) return
  
  trendBarChartInstance = echarts.init(trendBarChart.value)
  trendBarChartInstance.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: ['2024', '2025', '2026'] },
    yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
    series: [{
      name: '满意率',
      type: 'bar',
      data: [85, 88, 82],
      itemStyle: { color: '#8b5cf6', borderRadius: [4, 4, 0, 0] }
    }]
  })
}

// 渲染PT得分趋势折线图
const renderPtScoreChart = () => {
  if (!ptScoreChart.value) return
  
  ptScoreChartInstance = echarts.init(ptScoreChart.value)
  ptScoreChartInstance.setOption({
    tooltip: { trigger: 'axis' },
    legend: { bottom: '5%' },
    grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
    xAxis: { type: 'category', data: ['S001', 'S002', 'S101', 'S102', 'S201'] },
    yAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
    series: [
      {
        name: 'WBC',
        type: 'line',
        data: [95, 90, null, null, null],
        smooth: true,
        itemStyle: { color: '#8b5cf6' }
      },
      {
        name: 'RBC',
        type: 'line',
        data: [null, 80, null, 85, null],
        smooth: true,
        itemStyle: { color: '#22c55e' }
      },
      {
        name: 'GLU',
        type: 'line',
        data: [null, null, 65, 70, 75],
        smooth: true,
        itemStyle: { color: '#f59e0b' }
      }
    ]
  })
}

// Tab切换处理
const handleTabChange = (tabName: string) => {
  if (tabName === 'stats') {
    nextTick(() => {
      renderGradePieChart()
      renderTrendBarChart()
      renderPtScoreChart()
    })
  }
}

// 窗口大小变化时重新渲染图表
const handleResize = () => {
  gradePieChartInstance?.resize()
  trendBarChartInstance?.resize()
  ptScoreChartInstance?.resize()
}

// ==================== 生命周期 ====================
onMounted(() => {
  initYearOptions()
  loadStatistics()
  loadPlans()
  loadResults()
  window.addEventListener('resize', handleResize)
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$sky-primary: #667eea;
$sky-secondary: #6b46c1;
$sky-bg: #f8fafc;

.eqa-management {
  min-height: 100vh;
  background-color: $sky-bg;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: white;

    i {
      margin-right: 0.5rem;
    }
  }

  .subtitle {
    margin: 0.5rem 0 0;
    opacity: 0.9;
    font-size: 0.9rem;
    color: white;
  }
}

.cnas-tips {
  padding: 1rem 2rem 0;
}

.page-content {
  padding: 1.5rem 2rem;
}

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
    border-color: $sky-primary;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.12);
    transform: translateY(-2px);
  }

  &.primary .stat-icon { color: #667eea; }
  &.success .stat-icon { color: #22c55e; }
  &.danger .stat-icon { color: #ef4444; }
  &.warning .stat-icon { color: #f59e0b; }
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.stat-icon {
  font-size: 2.5rem;
}

.eqa-management-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 1rem;
  }

  :deep(.el-tabs__item) {
    font-weight: 500;

    i {
      margin-right: 0.25rem;
    }
  }

  :deep(.el-tabs__item.is-active) {
    color: #667eea;
  }

  :deep(.el-tabs__active-bar) {
    background-color: #667eea;
  }
}

.search-row {
  margin-bottom: 1rem;
}

.chart-container {
  height: 300px;
}

// 成绩样式 - 质评结果颜色：合格-绿色，不合格-红色，待评价-黄色
.grade-satisfactory {
  color: #22c55e;
  font-weight: 600;
}

.grade-questionable {
  color: #eab308;
  font-weight: 600;
}

.grade-unsatisfactory {
  color: #ef4444;
  font-weight: 600;
}

.pt-score-good {
  background: #dcfce7;
  color: #166534;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 600;
}

.pt-score-normal {
  background: #dbeafe;
  color: #1e40af;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 600;
}

.pt-score-bad {
  background: #fee2e2;
  color: #991b1b;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 600;
}

.ml-2 {
  margin-left: 0.5rem;
}

.mt-4 {
  margin-top: 1rem;
}

// Element Plus 按钮颜色覆盖
:deep(.el-button--primary) {
  --el-button-bg-color: #667eea;
  --el-button-border-color: #667eea;
  --el-button-hover-bg-color: #6b46c1;
  --el-button-hover-border-color: #6b46c1;
}

:deep(.el-button--primary.is-plain) {
  --el-button-bg-color: #ede9fe;
  --el-button-border-color: #667eea;
  --el-button-text-color: #667eea;
  --el-button-hover-bg-color: #667eea;
  --el-button-hover-border-color: #667eea;
  --el-button-hover-text-color: #ffffff;
}

:deep(.el-tag--primary) {
  --el-tag-bg-color: #ede9fe;
  --el-tag-border-color: #ddd6fe;
  --el-tag-text-color: #667eea;
}

// el-card 圆角设置
:deep(.el-card) {
  border-radius: 12px;
}
</style>
