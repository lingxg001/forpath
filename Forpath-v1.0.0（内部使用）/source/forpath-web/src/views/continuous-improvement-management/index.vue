<template>
  <div class="continuous-improvement-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><CircleCheck /></el-icon>持续改进</h3>
        <p>CNAS-CL02:2023 Clause 8.6 持续改进</p>
      </div>
      <div class="header-actions">
        <el-button plain class="btn-outline-light" @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增改进项目
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        title="CNAS-CL02:2023 条款 8.6.2 - 实验室应通过实施质量方针和目标、应用审核结果、数据分析、纠正措施、管理评审、人员建议以及风险评估来持续改进管理体系的有效性"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-total">
            <div class="stat-icon"><el-icon><Collection /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statTotal }}</div>
              <div class="stat-label">改进项目</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-progress">
            <div class="stat-icon"><el-icon><Loading /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statProgress }}</div>
              <div class="stat-label">进行中</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-completed">
            <div class="stat-icon"><el-icon><CircleCheck /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statCompleted }}</div>
              <div class="stat-label">已完成</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-verification">
            <div class="stat-icon"><el-icon><Search /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statVerification }}</div>
              <div class="stat-label">效果验证</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- PDCA循环可视化 -->
      <el-card class="pdca-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><Refresh /></el-icon> PDCA 持续改进循环</span>
          </div>
        </template>
        <div class="pdca-container">
          <div class="pdca-cycle">
            <div class="pdca-item plan" :class="{ active: activePDCA === 'plan' }" @click="activePDCA = 'plan'">
              <div class="pdca-icon"><el-icon><EditPen /></el-icon></div>
              <div class="pdca-title">Plan 计划</div>
              <div class="pdca-desc">识别问题、分析原因、制定目标与措施</div>
            </div>
            <div class="pdca-arrow">→</div>
            <div class="pdca-item do" :class="{ active: activePDCA === 'do' }" @click="activePDCA = 'do'">
              <div class="pdca-icon"><el-icon><VideoPlay /></el-icon></div>
              <div class="pdca-title">Do 执行</div>
              <div class="pdca-desc">实施改进措施、执行改进计划</div>
            </div>
            <div class="pdca-arrow">→</div>
            <div class="pdca-item check" :class="{ active: activePDCA === 'check' }" @click="activePDCA = 'check'">
              <div class="pdca-icon"><el-icon><Search /></el-icon></div>
              <div class="pdca-title">Check 检查</div>
              <div class="pdca-desc">验证效果、对比分析、评估结果</div>
            </div>
            <div class="pdca-arrow">→</div>
            <div class="pdca-item act" :class="{ active: activePDCA === 'act' }" @click="activePDCA = 'act'">
              <div class="pdca-icon"><el-icon><RefreshRight /></el-icon></div>
              <div class="pdca-title">Act 处理</div>
              <div class="pdca-desc">标准化成果、遗留问题转入下一循环</div>
            </div>
          </div>
          <div class="pdca-detail" v-if="activePDCA">
            <el-alert :title="pdcaDetail.title" :type="pdcaDetail.type" :description="pdcaDetail.content" :closable="false" show-icon />
          </div>
        </div>
      </el-card>

      <!-- 改进类别 -->
      <el-row :gutter="16" class="category-row">
        <el-col :xs="12" :sm="6" :md="6" :lg="6" v-for="cat in categories" :key="cat.key">
          <div class="category-card" :class="{ active: activeCategory === cat.key }" @click="filterByCategory(cat.key)">
            <div class="category-icon" :style="{ background: cat.gradient }">
              <el-icon><component :is="cat.icon" /></el-icon>
            </div>
            <div class="category-info">
              <div class="category-name">{{ cat.name }}</div>
              <div class="category-count">{{ cat.count }} 个项目</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- KPI 跟踪 -->
      <el-row :gutter="16" class="kpi-row">
        <el-col :xs="24" :sm="12" :md="8" v-for="kpi in kpiList" :key="kpi.name">
          <div class="kpi-card">
            <div class="kpi-header">
              <span class="kpi-name">{{ kpi.name }}</span>
              <el-tag :type="kpi.trend === 'up' ? 'success' : 'danger'" size="small">
                <el-icon><component :is="kpi.trend === 'up' ? 'ArrowUp' : 'ArrowDown'" /></el-icon>
                {{ kpi.change }}%
              </el-tag>
            </div>
            <div class="kpi-value">{{ kpi.value }}</div>
            <div class="kpi-target">
              目标: {{ kpi.target }} 
              <el-progress :percentage="kpi.progress" :color="kpiColor" :stroke-width="8" />
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 改进项目列表 -->
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 改进项目列表</span>
            <div class="header-filters">
              <el-input 
                v-model="searchKeyword" 
                placeholder="搜索项目编号或主题" 
                clearable 
                style="width: 200px"
                size="small"
              >
                <template #prefix><el-icon><Search /></el-icon></template>
              </el-input>
              <el-select v-model="filterStatus" placeholder="状态筛选" clearable size="small" style="width: 120px">
                <el-option label="全部" value="" />
                <el-option label="待启动" value="待启动" />
                <el-option label="进行中" value="进行中" />
                <el-option label="效果验证" value="效果验证" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </div>
          </div>
        </template>

        <el-table
          :data="filteredImprovementList"
          stripe
          style="width: 100%"
          v-loading="loading"
          empty-text="暂无数据"
        >
          <el-table-column prop="code" label="编号" min-width="110">
            <template #default="{ row }">
              <el-tag type="primary" size="small">{{ row.code }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="theme" label="主题" min-width="160">
            <template #default="{ row }">
              <strong>{{ row.theme }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="category" label="类别" min-width="90">
            <template #default="{ row }">
              <el-tag :type="getCategoryType(row.category)" size="small">{{ row.category }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="currentStatus" label="现状" min-width="120" show-overflow-tooltip />
          <el-table-column prop="target" label="目标" min-width="120" show-overflow-tooltip />
          <el-table-column prop="measures" label="措施" min-width="140" show-overflow-tooltip />
          <el-table-column prop="owner" label="负责人" min-width="90" />
          <el-table-column prop="status" label="状态" min-width="90" fixed="right">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small" effect="dark">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="120">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="viewImprovement(row)">
                <el-icon><View /></el-icon>查看
              </el-button>
              <el-button link type="success" size="small" @click="showComparison(row)">
                <el-icon><ScaleToOriginal /></el-icon>对比
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            :total="filteredTotal"
            layout="total, sizes, prev, pager, next"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑改进项目对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
      class="improvement-dialog"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        class="improvement-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目编号" prop="code">
              <el-input v-model="form.code" placeholder="如: IM-2024-004" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="改进类别" prop="category">
              <el-select v-model="form.category" placeholder="请选择" style="width: 100%">
                <el-option label="流程优化" value="流程优化" />
                <el-option label="质量提升" value="质量提升" />
                <el-option label="成本控制" value="成本控制" />
                <el-option label="效率提高" value="效率提高" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="改进主题" prop="theme">
              <el-input v-model="form.theme" placeholder="改进项目主题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人" prop="owner">
              <el-input v-model="form.owner" placeholder="负责人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="现状描述" prop="currentStatus">
              <el-input
                v-model="form.currentStatus"
                type="textarea"
                :rows="2"
                placeholder="描述当前存在的问题或现状..."
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="改进目标" prop="target">
              <el-input
                v-model="form.target"
                type="textarea"
                :rows="2"
                placeholder="描述期望达到的目标..."
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="改进措施" prop="measures">
              <el-input
                v-model="form.measures"
                type="textarea"
                :rows="2"
                placeholder="描述具体的改进措施..."
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="PDCA阶段" prop="pdcaStage">
              <el-select v-model="form.pdcaStage" placeholder="请选择" style="width: 100%">
                <el-option label="Plan 计划" value="plan" />
                <el-option label="Do 执行" value="do" />
                <el-option label="Check 检查" value="check" />
                <el-option label="Act 处理" value="act" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option label="待启动" value="待启动" />
                <el-option label="进行中" value="进行中" />
                <el-option label="效果验证" value="效果验证" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="form.startDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="完成期限" prop="deadline">
              <el-date-picker
                v-model="form.deadline"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input
            v-model="form.remarks"
            type="textarea"
            :rows="2"
            placeholder="其他说明..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="success" @click="saveImprovement">
          <el-icon><Check /></el-icon>保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="改进项目详情"
      width="800px"
      class="view-dialog"
      destroy-on-close
    >
      <div class="detail-content" v-if="currentItem">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目编号" :span="1">
            <el-tag type="primary">{{ currentItem.code }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="状态" :span="1">
            <el-tag :type="getStatusType(currentItem.status)" effect="dark">{{ currentItem.status }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="改进主题" :span="2">
            <strong>{{ currentItem.theme }}</strong>
          </el-descriptions-item>
          <el-descriptions-item label="类别">{{ currentItem.category }}</el-descriptions-item>
          <el-descriptions-item label="负责人">{{ currentItem.owner }}</el-descriptions-item>
          <el-descriptions-item label="开始日期">{{ currentItem.startDate }}</el-descriptions-item>
          <el-descriptions-item label="完成期限">{{ currentItem.deadline }}</el-descriptions-item>
          <el-descriptions-item label="PDCA阶段" :span="2">
            <el-tag :type="getPDCAStatusType(currentItem.pdcaStage)">{{ getPDCALabel(currentItem.pdcaStage) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="现状描述" :span="2">
            <div class="detail-text">{{ currentItem.currentStatus || '暂无说明' }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="改进目标" :span="2">
            <div class="detail-text">{{ currentItem.target || '暂无说明' }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="改进措施" :span="2">
            <div class="detail-text">{{ currentItem.measures || '暂无说明' }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2" v-if="currentItem.remarks">
            <div class="detail-text">{{ currentItem.remarks }}</div>
          </el-descriptions-item>
        </el-descriptions>

        <!-- Before/After 对比 -->
        <div class="comparison-section" v-if="currentItem.beforeValue !== undefined">
          <h4><el-icon><ScaleToOriginal /></el-icon> 改进前后对比</h4>
          <el-row :gutter="20">
            <el-col :span="12">
              <div class="comparison-card before">
                <div class="comparison-label">改进前</div>
                <div class="comparison-value">{{ currentItem.beforeValue }}</div>
                <div class="comparison-unit">{{ currentItem.unit }}</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="comparison-card after">
                <div class="comparison-label">改进后</div>
                <div class="comparison-value">{{ currentItem.afterValue }}</div>
                <div class="comparison-unit">{{ currentItem.unit }}</div>
                <div class="improvement-badge" v-if="currentItem.improvementPercent">
                  <el-icon><Top /></el-icon> {{ currentItem.improvementPercent }}%
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="editCurrentImprovement">
          <el-icon><Edit /></el-icon>编辑
        </el-button>
      </template>
    </el-dialog>

    <!-- Before/After 对比对话框 -->
    <el-dialog
      v-model="comparisonDialogVisible"
      title="改进前后对比"
      width="600px"
      class="comparison-dialog"
    >
      <div class="comparison-content" v-if="comparisonItem">
        <h4>{{ comparisonItem.theme }}</h4>
        <div class="comparison-timeline">
          <div class="timeline-item">
            <div class="timeline-dot before"></div>
            <div class="timeline-content">
              <div class="timeline-title">改进前</div>
              <div class="timeline-desc">{{ comparisonItem.currentStatus }}</div>
              <div class="timeline-value" v-if="comparisonItem.beforeValue">
                {{ comparisonItem.beforeValue }} {{ comparisonItem.unit }}
              </div>
            </div>
          </div>
          <div class="timeline-arrow">
            <el-icon><Bottom /></el-icon>
          </div>
          <div class="timeline-item">
            <div class="timeline-dot after"></div>
            <div class="timeline-content">
              <div class="timeline-title">改进后</div>
              <div class="timeline-desc">{{ comparisonItem.target }}</div>
              <div class="timeline-value" v-if="comparisonItem.afterValue">
                {{ comparisonItem.afterValue }} {{ comparisonItem.unit }}
              </div>
            </div>
          </div>
        </div>
        <div class="improvement-summary" v-if="comparisonItem.improvementPercent">
          <el-statistic title="改进幅度" :value="comparisonItem.improvementPercent" suffix="%">
            <template #prefix>
              <el-icon color="#67c23a"><Top /></el-icon>
            </template>
          </el-statistic>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  CircleCheck, ArrowLeft, Plus, List, View, Edit, Check,
  Collection, Loading, Search, Refresh, EditPen, VideoPlay,
  RefreshRight, ArrowUp, ArrowDown, ScaleToOriginal, Bottom,
  TrendCharts, Money, Timer, Cpu
} from '@element-plus/icons-vue'

const router = useRouter()
const loading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const comparisonDialogVisible = ref(false)
const dialogTitle = ref('新增改进项目')
const formRef = ref<FormInstance>()
const activePDCA = ref('')
const activeCategory = ref('')
const searchKeyword = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(10)

// 当前查看/编辑的项目
const currentItem = ref<ImprovementItem | null>(null)
const comparisonItem = ref<ImprovementItem | null>(null)

// 改进项目数据
const improvementList = ref<ImprovementItem[]>([])

// 统计数据
const statTotal = computed(() => improvementList.value.length)
const statProgress = computed(() => improvementList.value.filter(item => item.status === '进行中').length)
const statCompleted = computed(() => improvementList.value.filter(item => item.status === '已完成').length)
const statVerification = computed(() => improvementList.value.filter(item => item.status === '效果验证').length)

// KPI 进度条颜色
const kpiColor = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 }
]

// 改进类别
const categories = computed(() => [
  { key: '流程优化', name: '流程优化', icon: 'Timer', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', count: improvementList.value.filter(i => i.category === '流程优化').length },
  { key: '质量提升', name: '质量提升', icon: 'TrendCharts', gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', count: improvementList.value.filter(i => i.category === '质量提升').length },
  { key: '成本控制', name: '成本控制', icon: 'Money', gradient: 'linear-gradient(135deg, #fc4a1a 0%, #f7b733 100%)', count: improvementList.value.filter(i => i.category === '成本控制').length },
  { key: '效率提高', name: '效率提高', icon: 'Cpu', gradient: 'linear-gradient(135deg, #2193b0 0%, #6dd5ed 100%)', count: improvementList.value.filter(i => i.category === '效率提高').length }
])

// KPI 列表
const kpiList = ref([
  { name: '流程效率', value: '85%', target: '90%', change: 12, trend: 'up', progress: 85 },
  { name: '质量合格率', value: '98.5%', target: '99%', change: 2.5, trend: 'up', progress: 98.5 },
  { name: '成本节约', value: '¥45,000', target: '¥50,000', change: 15, trend: 'up', progress: 90 }
])

// PDCA 详情
const pdcaDetail = computed(() => {
  const details: Record<string, { title: string; type: 'info' | 'success' | 'warning' | 'error'; content: string }> = {
    plan: { title: 'Plan 计划阶段', type: 'info', content: '识别改进机会，分析根本原因，制定具体的改进目标和行动计划，明确资源需求和时间表。' },
    do: { title: 'Do 执行阶段', type: 'warning', content: '按照计划实施改进措施，执行改进方案，收集过程数据，记录实施过程中的问题和调整。' },
    check: { title: 'Check 检查阶段', type: 'success', content: '验证改进效果，对比分析改进前后的数据，评估是否达到预期目标，识别新的问题点。' },
    act: { title: 'Act 处理阶段', type: 'error', content: '将有效的改进措施标准化，纳入日常管理体系，未解决的问题转入下一个PDCA循环持续改进。' }
  }
  return details[activePDCA.value] || { title: '', type: 'info', content: '' }
})

// 表单数据
const form = ref<ImprovementForm>({
  id: undefined,
  code: '',
  category: '',
  theme: '',
  currentStatus: '',
  target: '',
  measures: '',
  owner: '',
  pdcaStage: 'plan',
  status: '进行中',
  startDate: '',
  deadline: '',
  remarks: ''
})

// 表单验证规则
const formRules: FormRules = {
  code: [{ required: true, message: '请输入项目编号', trigger: 'blur' }],
  category: [{ required: true, message: '请选择改进类别', trigger: 'change' }],
  theme: [{ required: true, message: '请输入改进主题', trigger: 'blur' }],
  owner: [{ required: true, message: '请输入负责人', trigger: 'blur' }],
  currentStatus: [{ required: true, message: '请输入现状描述', trigger: 'blur' }],
  target: [{ required: true, message: '请输入改进目标', trigger: 'blur' }],
  measures: [{ required: true, message: '请输入改进措施', trigger: 'blur' }],
  pdcaStage: [{ required: true, message: '请选择PDCA阶段', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  deadline: [{ required: true, message: '请选择完成期限', trigger: 'change' }]
}

// 接口定义
interface ImprovementItem {
  id: number
  code: string
  category: string
  theme: string
  currentStatus: string
  target: string
  measures: string
  owner: string
  pdcaStage: string
  status: string
  startDate: string
  deadline: string
  remarks: string
  beforeValue?: string
  afterValue?: string
  unit?: string
  improvementPercent?: number
}

interface ImprovementForm {
  id?: number
  code: string
  category: string
  theme: string
  currentStatus: string
  target: string
  measures: string
  owner: string
  pdcaStage: string
  status: string
  startDate: string
  deadline: string
  remarks: string
}

// 初始化模拟数据
const initMockData = () => {
  const mockData: ImprovementItem[] = [
    { 
      id: 1, 
      code: 'IM-2024-001', 
      category: '流程优化',
      theme: '检验流程优化', 
      currentStatus: '检验报告审批流程繁琐，平均需要5个工作日',
      target: '简化审批流程，缩短至3个工作日',
      measures: '引入电子审批系统，优化审核节点',
      owner: '张三',
      pdcaStage: 'act',
      startDate: '2024-03-15',
      deadline: '2024-06-30', 
      status: '已完成', 
      remarks: '已完成流程优化，效果显著',
      beforeValue: '5天',
      afterValue: '2天',
      unit: '',
      improvementPercent: 60
    },
    { 
      id: 2, 
      code: 'IM-2024-002', 
      category: '质量提升',
      theme: '设备维护计划改进', 
      currentStatus: '设备故障率较高，影响检测进度',
      target: '降低设备故障率至5%以下',
      measures: '实施预防性维护计划，定期保养',
      owner: '李四',
      pdcaStage: 'check',
      startDate: '2024-02-10',
      deadline: '2024-05-31', 
      status: '效果验证', 
      remarks: '故障率已明显下降',
      beforeValue: '12%',
      afterValue: '4%',
      unit: '',
      improvementPercent: 67
    },
    { 
      id: 3, 
      code: 'IM-2024-003', 
      category: '效率提高',
      theme: '报告审核流程简化', 
      currentStatus: '人工审核耗时较长，容易出错',
      target: '引入自动审核，提高效率50%',
      measures: '开发智能审核系统，设置规则引擎',
      owner: '王五',
      pdcaStage: 'do',
      startDate: '2024-01-20',
      deadline: '2024-04-30', 
      status: '进行中', 
      remarks: ''
    },
    { 
      id: 4, 
      code: 'IM-2024-004', 
      category: '成本控制',
      theme: '试剂耗材成本优化', 
      currentStatus: '试剂库存积压，采购成本高',
      target: '降低试剂成本15%',
      measures: '优化采购计划，批量采购谈判',
      owner: '赵六',
      pdcaStage: 'plan',
      startDate: '2024-04-01',
      deadline: '2024-07-31', 
      status: '待启动', 
      remarks: '正在制定详细方案'
    },
    { 
      id: 5, 
      code: 'IM-2024-005', 
      category: '质量提升',
      theme: '室内质控改进项目', 
      currentStatus: '质控合格率95%，存在波动',
      target: '质控合格率提升至98%以上',
      measures: '加强质控品管理，优化质控规则',
      owner: '钱七',
      pdcaStage: 'check',
      startDate: '2024-03-01',
      deadline: '2024-06-15', 
      status: '效果验证', 
      remarks: '',
      beforeValue: '95%',
      afterValue: '98.5%',
      unit: '',
      improvementPercent: 3.7
    },
    { 
      id: 6, 
      code: 'IM-2024-006', 
      category: '流程优化',
      theme: '样本流转效率提升', 
      currentStatus: '样本从接收到检测平均耗时2小时',
      target: '缩短至1小时以内',
      measures: '优化样本前处理流程，增加设备',
      owner: '孙八',
      pdcaStage: 'do',
      startDate: '2024-02-15',
      deadline: '2024-05-15', 
      status: '进行中', 
      remarks: ''
    }
  ]
  improvementList.value = mockData
}

// 过滤后的列表
const filteredImprovementList = computed(() => {
  let result = improvementList.value

  // 按类别筛选
  if (activeCategory.value) {
    result = result.filter(item => item.category === activeCategory.value)
  }

  // 按状态筛选
  if (filterStatus.value) {
    result = result.filter(item => item.status === filterStatus.value)
  }

  // 按关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item => 
      item.code.toLowerCase().includes(keyword) || 
      item.theme.toLowerCase().includes(keyword) ||
      item.owner.toLowerCase().includes(keyword)
    )
  }

  // 分页
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return result.slice(start, end)
})

// 过滤后的总数
const filteredTotal = computed(() => {
  let result = improvementList.value

  if (activeCategory.value) {
    result = result.filter(item => item.category === activeCategory.value)
  }

  if (filterStatus.value) {
    result = result.filter(item => item.status === filterStatus.value)
  }

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item => 
      item.code.toLowerCase().includes(keyword) || 
      item.theme.toLowerCase().includes(keyword) ||
      item.owner.toLowerCase().includes(keyword)
    )
  }

  return result.length
})

// 获取状态标签类型
const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    '已完成': 'success',
    '进行中': 'warning',
    '效果验证': 'info',
    '待启动': ''
  }
  return typeMap[status] || 'info'
}

// 获取类别标签类型
const getCategoryType = (category: string): string => {
  const typeMap: Record<string, string> = {
    '流程优化': 'primary',
    '质量提升': 'success',
    '成本控制': 'warning',
    '效率提高': 'info'
  }
  return typeMap[category] || ''
}

// 获取PDCA阶段标签类型
const getPDCAStatusType = (stage: string): string => {
  const typeMap: Record<string, string> = {
    'plan': 'info',
    'do': 'warning',
    'check': 'success',
    'act': 'danger'
  }
  return typeMap[stage] || 'info'
}

// 获取PDCA阶段显示文本
const getPDCALabel = (stage: string): string => {
  const labelMap: Record<string, string> = {
    'plan': 'Plan 计划',
    'do': 'Do 执行',
    'check': 'Check 检查',
    'act': 'Act 处理'
  }
  return labelMap[stage] || stage
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 按类别筛选
const filterByCategory = (key: string) => {
  if (activeCategory.value === key) {
    activeCategory.value = ''
  } else {
    activeCategory.value = key
  }
  currentPage.value = 1
}

// 打开新增模态框
const openAddModal = () => {
  dialogTitle.value = '新增改进项目'
  form.value = {
    id: undefined,
    code: '',
    category: '',
    theme: '',
    currentStatus: '',
    target: '',
    measures: '',
    owner: '',
    pdcaStage: 'plan',
    status: '进行中',
    startDate: '',
    deadline: '',
    remarks: ''
  }
  dialogVisible.value = true
}

// 查看改进项目详情
const viewImprovement = (row: ImprovementItem) => {
  currentItem.value = { ...row }
  viewDialogVisible.value = true
}

// 显示对比对话框
const showComparison = (row: ImprovementItem) => {
  comparisonItem.value = { ...row }
  comparisonDialogVisible.value = true
}

// 编辑当前项目
const editCurrentImprovement = () => {
  if (!currentItem.value) return
  
  viewDialogVisible.value = false
  dialogTitle.value = '编辑改进项目'
  form.value = {
    id: currentItem.value.id,
    code: currentItem.value.code,
    category: currentItem.value.category,
    theme: currentItem.value.theme,
    currentStatus: currentItem.value.currentStatus,
    target: currentItem.value.target,
    measures: currentItem.value.measures,
    owner: currentItem.value.owner,
    pdcaStage: currentItem.value.pdcaStage,
    status: currentItem.value.status,
    startDate: currentItem.value.startDate,
    deadline: currentItem.value.deadline,
    remarks: currentItem.value.remarks || ''
  }
  dialogVisible.value = true
}

// 保存改进项目
const saveImprovement = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (valid) {
      const formData = { ...form.value }
      
      if (formData.id) {
        // 更新
        const index = improvementList.value.findIndex(i => i.id === formData.id)
        if (index !== -1) {
          improvementList.value[index] = { ...formData as ImprovementItem }
        }
        ElMessage.success('修改成功！')
      } else {
        // 新增
        const newId = improvementList.value.length > 0 
          ? Math.max(...improvementList.value.map(i => i.id)) + 1 
          : 1
        improvementList.value.push({ ...formData, id: newId } as ImprovementItem)
        ElMessage.success('新增成功！')
      }
      
      dialogVisible.value = false
    }
  })
}

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

onMounted(() => {
  loading.value = true
  initMockData()
  setTimeout(() => {
    loading.value = false
  }, 300)
})
</script>

<style lang="scss" scoped>
// 紫色渐变主题配色
$primary-purple: #5a67d8;
$secondary-purple: #6b46c1;
$accent-purple: #805ad5;
$light-purple: #e9d8fd;
$bg-purple: #f3f0ff;

.continuous-improvement-page {
  min-height: 100vh;
  background-color: #f8fafc;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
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
      gap: 8px;
      font-size: 1.5rem;
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .header-icon {
    font-size: 1.3rem;
  }
}

.header-actions {
  display: flex;
  gap: 12px;

  .btn-outline-light {
    background: transparent;
    border-color: rgba(255, 255, 255, 0.5);
    color: white;

    &:hover {
      background: rgba(255, 255, 255, 0.9);
      color: $primary-purple;
    }
  }

  .btn-action {
    background: #10b981;
    border-color: #10b981;

    &:hover {
      background: #059669;
      border-color: #059669;
    }
  }
}

// CNAS条款提示条
.cnas-notice {
  padding: 16px 24px 0;
  background-color: #f8fafc;
}

// 内容区域
.content-wrapper {
  padding: 16px 24px 24px;
}

// 统计卡片
.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(90, 103, 216, 0.15);
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;

    .el-icon {
      color: white;
    }
  }

  .stat-info {
    flex: 1;
  }

  .stat-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #1f2937;
    line-height: 1.2;
  }

  .stat-label {
    color: #6b7280;
    font-size: 0.875rem;
    margin-top: 4px;
  }

  &.stat-total .stat-icon { background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%); }
  &.stat-progress .stat-icon { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }
  &.stat-completed .stat-icon { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
  &.stat-verification .stat-icon { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
}

// PDCA卡片
.pdca-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #e8ecf1;

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #e5e7eb;
    background: linear-gradient(135deg, #f3f0ff 0%, #e9d8fd 100%);
  }

  .card-header {
    display: flex;
    align-items: center;
    font-weight: 600;
    color: $secondary-purple;

    .el-icon {
      margin-right: 8px;
    }
  }
}

.pdca-container {
  .pdca-cycle {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    flex-wrap: wrap;
    padding: 20px;
  }

  .pdca-item {
    flex: 1;
    min-width: 160px;
    max-width: 200px;
    padding: 16px;
    border-radius: 12px;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s ease;
    border: 2px solid transparent;

    &.plan {
      background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
      .pdca-icon { background: #3b82f6; }
    }

    &.do {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      .pdca-icon { background: #f59e0b; }
    }

    &.check {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      .pdca-icon { background: #10b981; }
    }

    &.act {
      background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
      .pdca-icon { background: #ef4444; }
    }

    &.active {
      border-color: $primary-purple;
      transform: scale(1.05);
      box-shadow: 0 8px 24px rgba(90, 103, 216, 0.2);
    }

    &:hover:not(.active) {
      transform: translateY(-2px);
    }
  }

  .pdca-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 12px;

    .el-icon {
      color: white;
      font-size: 1.5rem;
    }
  }

  .pdca-title {
    font-weight: 600;
    font-size: 1rem;
    margin-bottom: 6px;
    color: #1f2937;
  }

  .pdca-desc {
    font-size: 0.75rem;
    color: #6b7280;
    line-height: 1.4;
  }

  .pdca-arrow {
    font-size: 1.5rem;
    color: $primary-purple;
    font-weight: bold;
  }

  .pdca-detail {
    padding: 0 20px 20px;
  }
}

// 类别卡片
.category-row {
  margin-bottom: 20px;
}

.category-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }

  &.active {
    border-color: $primary-purple;
    box-shadow: 0 8px 24px rgba(90, 103, 216, 0.2);
  }

  .category-icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;

    .el-icon {
      color: white;
      font-size: 1.25rem;
    }
  }

  .category-info {
    flex: 1;
  }

  .category-name {
    font-weight: 600;
    color: #1f2937;
    margin-bottom: 2px;
  }

  .category-count {
    font-size: 0.75rem;
    color: #6b7280;
  }
}

// KPI卡片
.kpi-row {
  margin-bottom: 20px;
}

.kpi-card {
  background: white;
  border-radius: 12px;
  padding: 16px;
  border: 1px solid #e8ecf1;

  .kpi-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .kpi-name {
      font-size: 0.875rem;
      color: #6b7280;
    }
  }

  .kpi-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 8px;
  }

  .kpi-target {
    font-size: 0.75rem;
    color: #6b7280;

    :deep(.el-progress) {
      margin-top: 6px;
    }
  }
}

// 内容卡片
.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #e5e7eb;
    background-color: #fafafa;
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
    color: #374151;

    .el-icon {
      margin-right: 8px;
      color: $primary-purple;
    }

    .header-filters {
      display: flex;
      gap: 12px;
    }
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0 0;
}

// 对话框样式
.improvement-dialog {
  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    margin: 0;
    padding: 16px 20px;

    .el-dialog__title {
      color: white;
      font-weight: 600;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }
}

.view-dialog {
  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    margin: 0;
    padding: 16px 20px;

    .el-dialog__title {
      color: white;
      font-weight: 600;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }
}

.comparison-dialog {
  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    margin: 0;
    padding: 16px 20px;

    .el-dialog__title {
      color: white;
      font-weight: 600;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }
}

// 详情样式
.detail-content {
  :deep(.el-descriptions__label) {
    font-weight: 600;
    color: #6b7280;
  }

  .detail-text {
    line-height: 1.6;
    color: #374151;
  }

  .comparison-section {
    margin-top: 24px;
    padding-top: 24px;
    border-top: 1px dashed #e5e7eb;

    h4 {
      margin: 0 0 16px 0;
      display: flex;
      align-items: center;
      gap: 8px;
      color: #374151;

      .el-icon {
        color: $primary-purple;
      }
    }
  }

  .comparison-card {
    padding: 16px;
    border-radius: 10px;
    text-align: center;
    position: relative;

    &.before {
      background: #f3f4f6;
      border: 1px solid #e5e7eb;

      .comparison-label { color: #6b7280; }
      .comparison-value { color: #6b7280; }
    }

    &.after {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      border: 1px solid #10b981;

      .comparison-label { color: #059669; }
      .comparison-value { color: #065f46; }
    }

    .comparison-label {
      font-size: 0.875rem;
      margin-bottom: 8px;
    }

    .comparison-value {
      font-size: 1.5rem;
      font-weight: 700;
    }

    .comparison-unit {
      font-size: 0.75rem;
      color: #6b7280;
      margin-top: 4px;
    }

    .improvement-badge {
      position: absolute;
      top: -10px;
      right: -10px;
      background: #10b981;
      color: white;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }
}

// 对比对话框样式
.comparison-content {
  h4 {
    margin: 0 0 20px 0;
    text-align: center;
    color: #374151;
  }

  .comparison-timeline {
    .timeline-item {
      display: flex;
      gap: 16px;
      padding: 16px;
      background: #f9fafb;
      border-radius: 10px;
      margin-bottom: 12px;

      .timeline-dot {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        flex-shrink: 0;
        margin-top: 4px;

        &.before { background: #9ca3af; }
        &.after { background: #10b981; }
      }

      .timeline-content {
        flex: 1;

        .timeline-title {
          font-weight: 600;
          color: #374151;
          margin-bottom: 4px;
        }

        .timeline-desc {
          font-size: 0.875rem;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .timeline-value {
          font-size: 1.25rem;
          font-weight: 700;
          color: $primary-purple;
        }
      }
    }

    .timeline-arrow {
      text-align: center;
      padding: 8px;
      color: $primary-purple;
    }
  }

  .improvement-summary {
    margin-top: 20px;
    padding: 20px;
    background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
    border-radius: 10px;
    text-align: center;
  }
}

// 响应式调整
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;

    .header-actions {
      width: 100%;
      justify-content: center;
    }
  }

  .content-wrapper {
    padding: 12px;
  }

  .stats-row,
  .category-row {
    .el-col {
      margin-bottom: 12px;
    }
  }

  .pdca-cycle {
    flex-direction: column;

    .pdca-arrow {
      transform: rotate(90deg);
    }
  }

  .card-header {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;

    .header-filters {
      width: 100%;
      flex-direction: column;

      .el-input,
      .el-select {
        width: 100% !important;
      }
    }
  }
}
</style>
