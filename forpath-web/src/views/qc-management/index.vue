<template>
  <div class="qc-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><TrendCharts /></el-icon>室内质控管理 (IQC)</h3>
        <p class="mb-0 opacity-75">CNAS-CL02:2023 室内质量控制</p>
      </div>
      <div>
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-button type="default" @click="openPlanModal">
          <el-icon><Plus /></el-icon> 新建质控计划
        </el-button>
        <el-button type="default" plain class="ms-2" @click="openResultModal">
          <el-icon><DocumentAdd /></el-icon> 录入质控结果
        </el-button>
      </div>
    </div>
    
    <!-- 内容区 -->
    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.totalPlans }}</div>
                <div class="text-muted">质控计划</div>
              </div>
              <el-icon class="stat-icon text-primary"><Document /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.inControlCount }}</div>
                <div class="text-muted">本月在控</div>
              </div>
              <el-icon class="stat-icon text-success"><CircleCheck /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.warningCount }}</div>
                <div class="text-muted">本月警告</div>
              </div>
              <el-icon class="stat-icon text-warning"><Warning /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.outOfControlCount }}</div>
                <div class="text-muted">本月失控</div>
              </div>
              <el-icon class="stat-icon text-danger"><CircleClose /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>
      
      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" type="border-card" class="qc-tabs">
        <!-- 质控计划 -->
        <el-tab-pane name="plan">
          <template #label>
            <el-icon><List /></el-icon>
            <span>质控计划</span>
          </template>
          <div class="tab-content">
            <!-- 筛选 -->
            <el-row :gutter="12" class="mb-3">
              <el-col :span="8">
                <el-input v-model="planFilters.keyword" placeholder="搜索检测项或编号" clearable />
              </el-col>
              <el-col :span="6">
                <el-select v-model="planFilters.status" placeholder="所有状态" clearable style="width: 100%">
                  <el-option v-for="(label, value) in planStatuses" :key="value" :label="label" :value="value" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-select v-model="planFilters.level" placeholder="所有水平" clearable style="width: 100%">
                  <el-option v-for="(label, value) in controlLevels" :key="value" :label="label" :value="value" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-button type="primary" @click="loadPlans" style="width: 100%">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
              </el-col>
            </el-row>
            
            <!-- 表格 -->
            <el-table :data="planList" stripe v-loading="planLoading">
              <el-table-column prop="batchNo" label="计划编号" min-width="120" />
              <el-table-column prop="testItem" label="检测项" min-width="150" />
              <el-table-column prop="methodology" label="方法" min-width="120" />
              <el-table-column prop="level" label="质控水平" min-width="100">
                <template #default="{ row }">{{ controlLevels[row.level] || row.level }}</template>
              </el-table-column>
              <el-table-column prop="targetValue" label="靶值" min-width="80" />
              <el-table-column prop="sd" label="标准差" min-width="80" />
              <el-table-column prop="frequency" label="质控频率" min-width="100" />
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)">{{ planStatuses[row.status] || row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="100" fixed="right">
                <template #default="{ row }">
                  <el-button type="primary" link @click="editPlan(row)">编辑</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <!-- 质控结果 -->
        <el-tab-pane name="result">
          <template #label>
            <el-icon><Document /></el-icon>
            <span>质控结果</span>
          </template>
          <div class="tab-content">
            <!-- 筛选 -->
            <el-row :gutter="12" class="mb-3">
              <el-col :span="8">
                <el-select v-model="resultFilters.qcPlanId" placeholder="选择质控计划" clearable style="width: 100%">
                  <el-option v-for="plan in planOptions" :key="plan.id" :label="plan.batchNo + ' - ' + plan.testItem" :value="plan.id" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-select v-model="resultFilters.status" placeholder="所有状态" clearable style="width: 100%">
                  <el-option v-for="(label, value) in resultStatuses" :key="value" :label="label" :value="value" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-date-picker v-model="resultFilters.date" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
              </el-col>
              <el-col :span="4">
                <el-button type="primary" @click="loadResults" style="width: 100%">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
              </el-col>
            </el-row>
            
            <!-- 表格 -->
            <el-table :data="resultList" stripe v-loading="resultLoading">
              <el-table-column prop="date" label="日期" min-width="110" />
              <el-table-column prop="testItem" label="检测项" min-width="150" />
              <el-table-column prop="batchNo" label="批号" min-width="120" />
              <el-table-column prop="result" label="结果" min-width="80" />
              <el-table-column prop="targetValue" label="靶值" min-width="80" />
              <el-table-column prop="sd" label="SD" min-width="80" />
              <el-table-column prop="cv" label="CV%" min-width="80">
                <template #default="{ row }">{{ row.cv ? row.cv + '%' : '-' }}</template>
              </el-table-column>
              <el-table-column prop="status" label="控制状态" min-width="100">
                <template #default="{ row }">
                  <span :class="getControlStatusClass(row.status)">{{ resultStatuses[row.status] || row.status }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="operator" label="操作者" min-width="100" />
            </el-table>
          </div>
        </el-tab-pane>
        
        <!-- 质控图 -->
        <el-tab-pane name="chart">
          <template #label>
            <el-icon><TrendCharts /></el-icon>
            <span>质控图</span>
          </template>
          <div class="tab-content">
            <!-- 筛选 -->
            <el-row :gutter="12" class="mb-3">
              <el-col :span="8">
                <el-select v-model="chartFilters.planId" placeholder="选择质控计划" clearable style="width: 100%">
                  <el-option v-for="plan in planOptions" :key="plan.id" :label="plan.batchNo + ' - ' + plan.testItem" :value="plan.id" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-date-picker v-model="chartFilters.startDate" type="date" placeholder="开始日期" value-format="YYYY-MM-DD" style="width: 100%" />
              </el-col>
              <el-col :span="6">
                <el-date-picker v-model="chartFilters.endDate" type="date" placeholder="结束日期" value-format="YYYY-MM-DD" style="width: 100%" />
              </el-col>
              <el-col :span="4">
                <el-button type="primary" @click="loadQCChart" style="width: 100%">
                  <el-icon><TrendCharts /></el-icon> 生成图表
                </el-button>
              </el-col>
            </el-row>
            
            <!-- 图表 -->
            <div ref="chartRef" class="chart-container"></div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <!-- 新建/编辑质控计划弹窗 -->
    <el-dialog v-model="planModalVisible" :title="planForm.id ? '编辑质控计划' : '新建质控计划'" width="700px">
      <el-form ref="planFormRef" :model="planForm" :rules="planFormRules" label-width="140px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划编号" prop="batchNo">
              <el-input v-model="planForm.batchNo" placeholder="请输入计划编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检测项目名称" prop="testItem">
              <el-input v-model="planForm.testItem" placeholder="请输入检测项目名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="方法">
              <el-input v-model="planForm.methodology" placeholder="请输入方法" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="质控频率">
              <el-select v-model="planForm.frequency" placeholder="请选择" style="width: 100%">
                <el-option label="每日" value="DAILY" />
                <el-option label="每周" value="WEEKLY" />
                <el-option label="每月" value="MONTHLY" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="靶值">
              <el-input-number v-model="planForm.targetValue" :precision="6" :step="0.01" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标准差(SD)">
              <el-input-number v-model="planForm.sd" :precision="6" :step="0.01" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="planModalVisible = false">取消</el-button>
        <el-button type="primary" @click="savePlan" :loading="planSubmitLoading">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { TrendCharts, Plus, List, Search, Document, CircleCheck, Warning, CircleClose, DocumentAdd, ArrowLeft } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// ==================== 类型定义 ====================
interface QCPlan {
  id?: number
  batchNo: string
  testItem: string
  methodology?: string
  level?: string
  targetValue?: number
  sd?: number
  frequency?: string
  status?: string
}

interface QCResult {
  id?: number
  date: string
  testItem: string
  batchNo: string
  result: number
  targetValue?: number
  sd?: number
  cv?: number
  status?: string
  operator?: string
}

// ==================== 路由 ====================
const router = useRouter()

// 返回向导
const goBack = () => {
  router.push('/iso15189-wizard')
}

// ==================== 响应式状态 ====================
const activeTab = ref('plan')
const planLoading = ref(false)
const resultLoading = ref(false)
const planSubmitLoading = ref(false)

// 统计数据
const statistics = reactive({
  totalPlans: 12,
  inControlCount: 8,
  warningCount: 2,
  outOfControlCount: 2
})

// 列表数据
const planList = ref<QCPlan[]>([])
const resultList = ref<QCResult[]>([])
const planOptions = ref<QCPlan[]>([])

// 枚举
const planStatuses = ref<Record<string, string>>({ ACTIVE: '活动', PAUSED: '暂停', EXPIRED: '已过期' })
const controlLevels = ref<Record<string, string>>({ LEVEL_1: '水平1', LEVEL_2: '水平2', LEVEL_3: '水平3' })
const resultStatuses = ref<Record<string, string>>({ IN_CONTROL: '在控', WARNING: '警告', OUT_OF_CONTROL: '失控' })

// 筛选
const planFilters = reactive({ keyword: '', status: '', level: '' })
const resultFilters = reactive({ qcPlanId: '', status: '', date: '' })
const chartFilters = reactive({ planId: '', startDate: '', endDate: '' })

// 弹窗
const planModalVisible = ref(false)
const planFormRef = ref<FormInstance>()
const chartRef = ref<HTMLDivElement>()

const planForm = reactive({
  id: undefined,
  batchNo: '',
  testItem: '',
  methodology: '',
  frequency: '',
  targetValue: undefined,
  sd: undefined
})

const planFormRules: FormRules = {
  batchNo: [{ required: true, message: '请输入计划编号', trigger: 'blur' }],
  testItem: [{ required: true, message: '请输入检测项目名称', trigger: 'blur' }]
}

// 方法
const getStatusType = (status: string) => {
  const types: Record<string, any> = { ACTIVE: 'success', PAUSED: 'warning', EXPIRED: 'info' }
  return types[status] || 'info'
}

const getControlStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    IN_CONTROL: 'status-in-control',
    WARNING: 'status-warning',
    OUT_OF_CONTROL: 'status-out'
  }
  return classes[status] || ''
}

const loadPlans = () => {
  planLoading.value = true
  setTimeout(() => {
    planList.value = [
      { id: 1, batchNo: 'QC-2026-001', testItem: 'HE染色质控', methodology: '手工染色', level: 'LEVEL_2', targetValue: 95.0, sd: 2.5, frequency: '每日', status: 'ACTIVE' },
      { id: 2, batchNo: 'QC-2026-002', testItem: '免疫组化质控', methodology: '自动染色', level: 'LEVEL_1', targetValue: 92.5, sd: 3.0, frequency: '每日', status: 'ACTIVE' },
      { id: 3, batchNo: 'QC-2026-003', testItem: '特殊染色质控', methodology: '手工染色', level: 'LEVEL_2', targetValue: 88.0, sd: 4.0, frequency: '每周', status: 'PAUSED' },
      { id: 4, batchNo: 'QC-2025-012', testItem: 'PCR检测质控', methodology: '实时荧光定量', level: 'LEVEL_3', targetValue: 98.0, sd: 1.5, frequency: '每日', status: 'EXPIRED' }
    ]
    // 同步更新计划选项（用于下拉选择）
    planOptions.value = [...planList.value]
    planLoading.value = false
  }, 300)
}

const loadResults = () => {
  resultLoading.value = true
  setTimeout(() => {
    resultList.value = [
      { id: 1, date: '2026-03-19', testItem: 'HE染色质控', batchNo: 'QC-2026-001', result: 94.5, targetValue: 95.0, sd: 2.5, cv: 2.6, status: 'IN_CONTROL', operator: '张三' },
      { id: 2, date: '2026-03-19', testItem: '免疫组化质控', batchNo: 'QC-2026-002', result: 91.2, targetValue: 92.5, sd: 3.0, cv: 3.2, status: 'WARNING', operator: '李四' },
      { id: 3, date: '2026-03-18', testItem: 'HE染色质控', batchNo: 'QC-2026-001', result: 96.2, targetValue: 95.0, sd: 2.5, cv: 2.6, status: 'IN_CONTROL', operator: '张三' },
      { id: 4, date: '2026-03-18', testItem: '免疫组化质控', batchNo: 'QC-2026-002', result: 89.5, targetValue: 92.5, sd: 3.0, cv: 3.2, status: 'OUT_OF_CONTROL', operator: '王五' }
    ]
    resultLoading.value = false
  }, 300)
}
const loadQCChart = () => {
  if (!chartRef.value) return
  const chart = echarts.init(chartRef.value)
  chart.setOption({
    xAxis: { type: 'category', data: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'] },
    yAxis: { type: 'value' },
    series: [{
      data: [820, 932, 901, 934, 1290, 1330, 1320, 1200, 1100, 1050],
      type: 'line',
      smooth: true
    }]
  })
}

const openPlanModal = () => {
  planForm.id = undefined
  planForm.batchNo = ''
  planForm.testItem = ''
  planModalVisible.value = true
}

const editPlan = (row: any) => {
  planForm.id = row.id
  planForm.batchNo = row.batchNo
  planForm.testItem = row.testItem
  planModalVisible.value = true
}

const savePlan = async () => {
  if (!planFormRef.value) return
  await planFormRef.value.validate(async (valid) => {
    if (!valid) return
    planSubmitLoading.value = true
    setTimeout(() => {
      planSubmitLoading.value = false
      planModalVisible.value = false
      ElMessage.success('保存成功')
    }, 500)
  })
}

const openResultModal = () => {}

onMounted(() => {
  loadPlans()
  loadResults()
})
</script>

<style scoped lang="scss">
.qc-page {
  min-height: 100vh;
  background: #f8fafc;
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  h3 {
    margin: 0;
    font-weight: 600;
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  
  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
  }
  
  .el-button {
    background: white;
    border: none;
    color: #667eea;
    
    &:hover {
      background: #f0f9ff;
      color: #6b46c1;
    }
    
    &.is-plain {
      background: transparent;
      border: 1px solid white;
      color: white;
      
      &:hover {
        background: white;
        color: #667eea;
      }
    }
  }
}

.p-4 {
  padding: 1.5rem;
}

// 统计卡片
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border-left: 4px solid;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(0,0,0,0.12);
  }
  
  &.border-primary { border-left-color: #667eea; }
  &.border-success { border-left-color: #22c55e; }
  &.border-warning { border-left-color: #f59e0b; }
  &.border-danger { border-left-color: #ef4444; }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #64748b;
  font-size: 0.875rem;
}

.stat-icon {
  font-size: 2.5rem;
  opacity: 0.8;
}

.d-flex {
  display: flex;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-center {
  align-items: center;
}

.text-muted {
  color: #64748b;
}

.text-primary {
  color: #667eea;
}

.text-success {
  color: #22c55e;
}

.text-warning {
  color: #f59e0b;
}

.text-danger {
  color: #ef4444;
}

.me-2 {
  margin-right: 0.5rem;
}

.ms-2 {
  margin-left: 0.5rem;
}

.mb-0 {
  margin-bottom: 0;
}

.mb-3 {
  margin-bottom: 0.75rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

// Tab样式
.qc-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }
  
  :deep(.el-tabs__item) {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 0 20px;
    height: 44px;
    font-weight: 500;
  }
}

.tab-content {
  background: white;
  padding: 1.5rem;
  border: 1px solid #e4e7ed;
  border-top: none;
  border-radius: 0 0 4px 4px;
}

.chart-container {
  height: 300px;
}

// 状态样式
.status-in-control {
  color: #22c55e;
  font-weight: 600;
}

.status-warning {
  color: #f59e0b;
  font-weight: 600;
}

.status-out {
  color: #ef4444;
  font-weight: 600;
}
</style>
