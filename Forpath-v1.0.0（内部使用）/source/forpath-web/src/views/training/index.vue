<template>
  <div class="training-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3 class="header-title">
          <el-icon class="header-icon"><Document /></el-icon>
          培训管理
        </h3>
        <p class="header-subtitle">CNAS-CL02:2023 人员培训与能力评估</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus" @click="openPlanModal">
          新建培训计划
        </el-button>
        <el-button :icon="DocumentChecked" @click="openResultModal">
          录入培训记录
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #title>
          <span class="cnas-title">CNAS-CL02:2023 条款要求</span>
        </template>
        <template #default>
          <span class="cnas-content">
            实验室应确保所有人员具备相应的能力，通过培训、教育和经验评估等方式进行能力确认，
            并保持人员培训记录和资格证书的有效性。
          </span>
        </template>
      </el-alert>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="6">
          <div class="stat-card" style="border-left-color: #667eea;">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.monthPlanCount }}</div>
                <div class="stat-label">本月培训计划</div>
              </div>
              <el-icon class="stat-icon" style="color: #667eea;"><Calendar /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card" style="border-left-color: #22c55e;">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.completedCount }}</div>
                <div class="stat-label">已完成培训</div>
              </div>
              <el-icon class="stat-icon" style="color: #22c55e;"><CircleCheck /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card" style="border-left-color: #f59e0b;">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.pendingAssessmentCount }}</div>
                <div class="stat-label">待考核</div>
              </div>
              <el-icon class="stat-icon" style="color: #f59e0b;"><Timer /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card" style="border-left-color: #ef4444;">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.expiringCertCount }}</div>
                <div class="stat-label">即将过期证书</div>
              </div>
              <el-icon class="stat-icon" style="color: #ef4444;"><Warning /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" class="training-tabs" type="border-card">
        <el-tab-pane name="plans">
          <template #label>
            <span class="tab-label">
              <el-icon><List /></el-icon>
              培训计划
            </span>
          </template>
          
          <!-- 筛选区域 -->
          <div class="filter-section">
            <el-row :gutter="16">
              <el-col :span="6">
                <el-input
                  v-model="searchForm.keyword"
                  placeholder="培训主题/编号"
                  clearable
                  @keyup.enter="handleSearch"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.trainingType" placeholder="培训类型" clearable>
                  <el-option label="全部类型" value="" />
                  <el-option label="新员工入职培训" value="INDUCTION" />
                  <el-option label="在岗培训" value="ON_JOB" />
                  <el-option label="继续教育" value="CONTINUING_EDU" />
                  <el-option label="生物安全培训" value="SAFETY" />
                  <el-option label="质量管理培训" value="QUALITY_MANAGEMENT" />
                  <el-option label="技术操作培训" value="TECHNICAL_SKILL" />
                  <el-option label="设备操作培训" value="EQUIPMENT_OP" />
                  <el-option label="外部培训" value="EXTERNAL" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.status" placeholder="状态" clearable>
                  <el-option label="全部状态" value="" />
                  <el-option label="计划中" value="PLANNED" />
                  <el-option label="进行中" value="IN_PROGRESS" />
                  <el-option label="已完成" value="COMPLETED" />
                  <el-option label="已取消" value="CANCELLED" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-date-picker
                  v-model="searchForm.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                />
              </el-col>
              <el-col :span="4">
                <el-button type="primary" :icon="Search" @click="handleSearch" class="search-btn">
                  查询
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 状态筛选按钮组 -->
          <div class="status-filter-group">
            <el-button-group>
              <el-button 
                :type="planStatusFilter === 'ALL' ? 'primary' : 'default'"
                @click="planStatusFilter = 'ALL'"
              >全部</el-button>
              <el-button 
                :type="planStatusFilter === 'DRAFT' ? 'primary' : 'default'"
                @click="planStatusFilter = 'DRAFT'"
              >草稿</el-button>
              <el-button 
                :type="planStatusFilter === 'APPROVED' ? 'primary' : 'default'"
                @click="planStatusFilter = 'APPROVED'"
              >已批准</el-button>
              <el-button 
                :type="planStatusFilter === 'COMPLETED' ? 'primary' : 'default'"
                @click="planStatusFilter = 'COMPLETED'"
              >已完成</el-button>
            </el-button-group>
          </div>

          <!-- 培训计划表格 -->
          <el-card class="table-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">
                  <el-icon><List /></el-icon>
                  培训计划列表
                </span>
              </div>
            </template>
            <el-table :data="filteredPlanList" stripe style="width: 100%" v-loading="loading">
              <el-table-column prop="code" label="计划编号" width="140" />
              <el-table-column prop="name" label="培训主题" min-width="200" show-overflow-tooltip />
              <el-table-column prop="type" label="培训类型" width="140">
                <template #default="{ row }">
                  {{ trainingTypeMap[row.type] || row.type }}
                </template>
              </el-table-column>
              <el-table-column label="计划时间" width="180">
                <template #default="{ row }">
                  {{ row.startDate }} ~ {{ row.endDate }}
                </template>
              </el-table-column>
              <el-table-column prop="method" label="培训方式" width="100">
                <template #default="{ row }">
                  {{ trainingMethodMap[row.method] || row.method }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ statusMap[row.status]?.label || row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" :icon="View" @click="viewPlan(row)">查看</el-button>
                  <el-button link type="primary" :icon="Edit" @click="editPlan(row)">编辑</el-button>
                  <el-button link type="danger" :icon="Delete" @click="deletePlan(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <el-tab-pane name="records">
          <template #label>
            <span class="tab-label">
              <el-icon><Document /></el-icon>
              培训记录
            </span>
          </template>

          <!-- 培训记录表格 -->
          <el-card class="table-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">
                  <el-icon><Document /></el-icon>
                  培训记录列表
                </span>
              </div>
            </template>
            <el-table :data="recordList" stripe style="width: 100%" v-loading="recordLoading">
              <el-table-column prop="trainingCode" label="计划编号" width="140" />
              <el-table-column prop="trainingName" label="培训主题" min-width="200" show-overflow-tooltip />
              <el-table-column prop="trainee" label="参训人员" width="120" />
              <el-table-column prop="completionStatus" label="培训结果" width="100">
                <template #default="{ row }">
                  <el-tag :type="getResultType(row.completionStatus)" size="small">
                    {{ resultMap[row.completionStatus] || row.completionStatus }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="score" label="考核分数" width="100">
                <template #default="{ row }">
                  <span v-if="row.score !== null && row.score !== undefined">{{ row.score }}</span>
                  <span v-else class="text-muted">-</span>
                </template>
              </el-table-column>
              <el-table-column prop="trainingDate" label="培训日期" width="120" />
              <el-table-column prop="certificateNo" label="证书编号" width="160">
                <template #default="{ row }">
                  <span v-if="row.certificateNo">{{ row.certificateNo }}</span>
                  <span v-else class="text-muted">-</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" :icon="View" @click="viewRecord(row)">查看</el-button>
                  <el-button link type="danger" :icon="Delete" @click="deleteRecord(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <el-tab-pane name="certificates">
          <template #label>
            <span class="tab-label">
              <el-icon><Medal /></el-icon>
              证书管理
            </span>
          </template>

          <!-- 证书管理表格 -->
          <el-card class="table-card">
            <template #header>
              <div class="card-header">
                <span class="card-title">
                  <el-icon><Medal /></el-icon>
                  证书列表
                </span>
              </div>
            </template>
            <el-table :data="certificateList" stripe style="width: 100%" v-loading="certLoading">
              <el-table-column prop="certificateNo" label="证书编号" width="160" />
              <el-table-column prop="holderName" label="持证人" width="120" />
              <el-table-column prop="certType" label="证书类型" width="140">
                <template #default="{ row }">
                  {{ certTypeMap[row.certType] || row.certType }}
                </template>
              </el-table-column>
              <el-table-column prop="issuer" label="发证机构" width="160" show-overflow-tooltip />
              <el-table-column prop="issueDate" label="发证日期" width="120" />
              <el-table-column prop="expiryDate" label="有效期至" width="120" />
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <el-tag :type="getCertStatusType(row.status)" size="small">
                    {{ certStatusMap[row.status] || row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" :icon="View" @click="viewCertificate(row)">查看</el-button>
                  <el-button link type="danger" :icon="Delete" @click="deleteCertificate(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新建/编辑培训计划弹窗 -->
    <el-dialog
      v-model="planDialogVisible"
      :title="planForm.id ? '编辑培训计划' : '新建培训计划'"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="planFormRef"
        :model="planForm"
        :rules="planRules"
        label-width="120px"
        class="plan-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="培训主题" prop="trainingSubject">
              <el-input v-model="planForm.trainingSubject" placeholder="请输入培训主题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训类型" prop="trainingType">
              <el-select v-model="planForm.trainingType" placeholder="请选择培训类型" style="width: 100%">
                <el-option label="新员工入职培训" value="INDUCTION" />
                <el-option label="在岗培训" value="ON_JOB" />
                <el-option label="继续教育" value="CONTINUING_EDU" />
                <el-option label="生物安全培训" value="SAFETY" />
                <el-option label="质量管理培训" value="QUALITY_MANAGEMENT" />
                <el-option label="技术操作培训" value="TECHNICAL_SKILL" />
                <el-option label="设备操作培训" value="EQUIPMENT_OP" />
                <el-option label="外部培训" value="EXTERNAL" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="培训内容">
          <el-input
            v-model="planForm.trainingContent"
            type="textarea"
            :rows="3"
            placeholder="请输入培训内容"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划开始日期" prop="plannedStartDate">
              <el-date-picker
                v-model="planForm.plannedStartDate"
                type="date"
                placeholder="选择开始日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划结束日期" prop="plannedEndDate">
              <el-date-picker
                v-model="planForm.plannedEndDate"
                type="date"
                placeholder="选择结束日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="培训时长（小时）">
              <el-input-number v-model="planForm.durationHours" :min="0" :max="999" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="培训方式">
              <el-select v-model="planForm.trainingMethod" placeholder="请选择" style="width: 100%">
                <el-option label="内部培训" value="INTERNAL" />
                <el-option label="外部培训" value="EXTERNAL" />
                <el-option label="线上培训" value="ONLINE" />
                <el-option label="混合培训" value="MIXED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预算费用">
              <el-input-number v-model="planForm.budget" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="培训讲师">
              <el-input v-model="planForm.instructor" placeholder="请输入培训讲师" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训地点">
              <el-input v-model="planForm.location" placeholder="请输入培训地点" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="培训对象">
          <el-input v-model="planForm.targetAudience" placeholder="如：全体检验人员、新入职员工等" />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="planForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="planDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePlan" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 录入培训记录弹窗 -->
    <el-dialog
      v-model="resultDialogVisible"
      title="录入培训记录"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="resultFormRef"
        :model="resultForm"
        :rules="resultRules"
        label-width="120px"
        class="result-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="培训计划" prop="resultPlanId">
              <el-select v-model="resultForm.resultPlanId" placeholder="请选择培训计划" style="width: 100%">
                <el-option
                  v-for="plan in planOptions"
                  :key="plan.id"
                  :label="`${plan.code} - ${plan.name}`"
                  :value="plan.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参训人员" prop="traineeName">
              <el-input v-model="resultForm.traineeName" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="培训结果" prop="trainingResult">
              <el-select v-model="resultForm.trainingResult" placeholder="请选择结果" style="width: 100%">
                <el-option label="通过" value="PASSED" />
                <el-option label="未通过" value="FAILED" />
                <el-option label="缺席" value="ABSENT" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="考核分数">
              <el-input-number
                v-model="resultForm.examScore"
                :min="0"
                :max="100"
                placeholder="0-100"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="实际培训日期" prop="actualTrainingDate">
              <el-date-picker
                v-model="resultForm.actualTrainingDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="证书编号">
              <el-input v-model="resultForm.certificateNo" placeholder="如有证书请填写" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注">
          <el-input
            v-model="resultForm.resultRemarks"
            type="textarea"
            :rows="2"
            placeholder="其他说明信息..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resultDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTrainingResult" :loading="resultSaving">保存记录</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="培训计划详情"
      width="600px"
    >
      <el-descriptions :column="2" border v-if="currentPlan">
        <el-descriptions-item label="计划编号">{{ currentPlan.code }}</el-descriptions-item>
        <el-descriptions-item label="培训主题">{{ currentPlan.name }}</el-descriptions-item>
        <el-descriptions-item label="培训类型">
          {{ trainingTypeMap[currentPlan.type] || currentPlan.type }}
        </el-descriptions-item>
        <el-descriptions-item label="培训方式">
          {{ trainingMethodMap[currentPlan.method] || currentPlan.method }}
        </el-descriptions-item>
        <el-descriptions-item label="计划开始日期">{{ currentPlan.startDate }}</el-descriptions-item>
        <el-descriptions-item label="计划结束日期">{{ currentPlan.endDate }}</el-descriptions-item>
        <el-descriptions-item label="培训时长">{{ currentPlan.durationHours }} 小时</el-descriptions-item>
        <el-descriptions-item label="预算费用">¥{{ currentPlan.budget }}</el-descriptions-item>
        <el-descriptions-item label="培训讲师">{{ currentPlan.trainer }}</el-descriptions-item>
        <el-descriptions-item label="培训地点">{{ currentPlan.location }}</el-descriptions-item>
        <el-descriptions-item label="培训对象" :span="2">{{ currentPlan.target }}</el-descriptions-item>
        <el-descriptions-item label="培训内容" :span="2">{{ currentPlan.content }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentPlan.remarks }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentPlan.status)">
            {{ statusMap[currentPlan.status]?.label || currentPlan.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentPlan.createTime }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Document, Plus, List, Search, View, Edit, Delete, Calendar, CircleCheck, Timer, Warning, DocumentChecked } from '@element-plus/icons-vue'
import request from '@/utils/request'
// ==================== 类型定义 ====================
interface TrainingPlan {
  id: number
  code: string
  name: string
  type: string
  target: string
  startDate: string
  endDate: string
  trainer: string
  status: string
  method: string
  durationHours: number
  location: string
  budget: number
  content: string
  remarks: string
  createTime: string
  updateTime?: string

}
interface TrainingRecord {
  id: number
  trainingId: number
  trainingCode: string
  trainingName: string
  trainee: string
  completionStatus: string
  score: number | null
  certificateNo: string
  trainingDate: string
  remarks: string
  createTime: string
}

interface Certificate {
  id: number
  certificateNo: string
  holderName: string
  certType: string
  issuer: string
  issueDate: string
  expiryDate: string
  status: string
}

interface Statistics {
  monthPlanCount: number
  completedCount: number
  pendingAssessmentCount: number
  expiringCertCount: number
}

// ==================== 响应式数据 ====================
const activeTab = ref('plans')
const loading = ref(false)
const recordLoading = ref(false)
const certLoading = ref(false)
const saving = ref(false)
const resultSaving = ref(false)

// 统计
const statistics = reactive<Statistics>({
  monthPlanCount: 0,
  completedCount: 0,
  pendingAssessmentCount: 0,
  expiringCertCount: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  trainingType: '',
  status: '',
  dateRange: [] as string[]
})

// 计划状态筛选
const planStatusFilter = ref('ALL')

// 数据列表
const planList = ref<TrainingPlan[]>([])
const recordList = ref<TrainingRecord[]>([])
const certificateList = ref<Certificate[]>([])
const planOptions = ref<TrainingPlan[]>([])

// 当前选中项
const currentPlan = ref<TrainingPlan | null>(null)

// ==================== 映射常量 ====================
const trainingTypeMap: Record<string, string> = {
  'INDUCTION': '新员工入职培训',
  'ON_JOB': '在岗培训',
  'CONTINUING_EDU': '继续教育',
  'SAFETY': '生物安全培训',
  'QUALITY_MANAGEMENT': '质量管理培训',
  'TECHNICAL_SKILL': '技术操作培训',
  'EQUIPMENT_OP': '设备操作培训',
  'EXTERNAL': '外部培训'
}

const trainingMethodMap: Record<string, string> = {
  'INTERNAL': '内部培训',
  'EXTERNAL': '外部培训',
  'ONLINE': '线上培训',
  'MIXED': '混合培训'
}

const statusMap: Record<string, { label: string; type: string }> = {
  'PLANNED': { label: '计划中', type: 'info' },
  'IN_PROGRESS': { label: '进行中', type: 'warning' },
  'COMPLETED': { label: '已完成', type: 'success' },
  'CANCELLED': { label: '已取消', type: 'danger' },
  'DRAFT': { label: '草稿', type: 'info' },
  'APPROVED': { label: '已批准', type: 'primary' }
}

const resultMap: Record<string, string> = {
  'PASSED': '通过',
  'FAILED': '未通过',
  'ABSENT': '缺席'
}

const certTypeMap: Record<string, string> = {
  'QUALIFICATION': '资格证书',
  'TRAINING': '培训证书',
  'SKILL': '技能证书',
  'SAFETY': '安全证书'
}

const certStatusMap: Record<string, string> = {
  'VALID': '有效',
  'EXPIRED': '已过期',
  'EXPIRING': '即将过期'
}

// ==================== 计算属性 ====================
const filteredPlanList = computed(() => {
  let result = [...planList.value]
  
  // 状态筛选
  if (planStatusFilter.value !== 'ALL') {
    result = result.filter(item => item.status === planStatusFilter.value)
  }
  
  return result
})

// ==================== 弹窗控制 ====================
const planDialogVisible = ref(false)
const resultDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const planFormRef = ref<FormInstance>()
const resultFormRef = ref<FormInstance>()

// 培训计划表单
const planForm = reactive({
  id: null as number | null,
  trainingSubject: '',
  trainingType: '',
  trainingContent: '',
  plannedStartDate: '',
  plannedEndDate: '',
  durationHours: 8,
  trainingMethod: 'INTERNAL',
  budget: 0,
  instructor: '',
  location: '',
  targetAudience: '',
  remarks: ''
})

// 培训记录表单
const resultForm = reactive({
  resultPlanId: null as number | null,
  traineeName: '',
  trainingResult: 'PASSED',
  examScore: null as number | null,
  actualTrainingDate: '',
  certificateNo: '',
  resultRemarks: ''
})

// 表单验证规则
const planRules: FormRules = {
  trainingSubject: [{ required: true, message: '请输入培训主题', trigger: 'blur' }],
  trainingType: [{ required: true, message: '请选择培训类型', trigger: 'change' }],
  plannedStartDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  plannedEndDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }]
}

const resultRules: FormRules = {
  resultPlanId: [{ required: true, message: '请选择培训计划', trigger: 'change' }],
  traineeName: [{ required: true, message: '请输入参训人员姓名', trigger: 'blur' }],
  trainingResult: [{ required: true, message: '请选择培训结果', trigger: 'change' }],
  actualTrainingDate: [{ required: true, message: '请选择实际培训日期', trigger: 'change' }]
}

// ==================== 方法 ====================
// 获取状态标签类型
const getStatusType = (status: string): string => {
  return statusMap[status]?.type || 'info'
}

// 获取培训结果标签类型
const getResultType = (result: string): string => {
  const map: Record<string, string> = {
    'PASSED': 'success',
    'FAILED': 'danger',
    'ABSENT': 'warning'
  }
  return map[result] || 'info'
}

// 获取证书状态标签类型
const getCertStatusType = (status: string): string => {
  const map: Record<string, string> = {
    'VALID': 'success',
    'EXPIRED': 'danger',
    'EXPIRING': 'warning'
  }
  return map[status] || 'info'
}

// 查询
const handleSearch = () => {
  loadPlanList()
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    const data: any = await request.get('/trainings/statistics')
    if (data) {
      Object.assign(statistics, data)
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

// 加载培训计划列表
const loadPlanList = async () => {
  loading.value = true
  try {
    const params: any = {}
    if (searchForm.keyword) params.keyword = searchForm.keyword
    if (searchForm.trainingType) params.type = searchForm.trainingType
    if (searchForm.status) params.status = searchForm.status
    if (searchForm.dateRange?.[0]) params.dateFrom = searchForm.dateRange[0]
    if (searchForm.dateRange?.[1]) params.dateTo = searchForm.dateRange[1]
    
    const data: any = await request.get('/trainings', { params })
    if (data) {
      planList.value = data.list || data || []
      planOptions.value = planList.value.filter((p: TrainingPlan) => 
        p.status !== 'CANCELLED' && p.status !== 'DRAFT'
      )
    }
  } catch (error) {
    console.error('加载培训计划失败:', error)
    ElMessage.error('加载培训计划失败')
  } finally {
    loading.value = false
  }
}

// 加载培训记录列表
const loadRecordList = async () => {
  recordLoading.value = true
  try {
    const data: any = await request.get('/training-records')
    if (data) {
      recordList.value = data.list || data || []
    }
  } catch (error) {
    console.error('加载培训记录失败:', error)
    ElMessage.error('加载培训记录失败')
  } finally {
    recordLoading.value = false
  }
}

// 加载证书列表
const loadCertificateList = async () => {
  certLoading.value = true
  try {
    const data: any = await request.get('/certificates')
    if (data) {
      certificateList.value = data.list || data || []
    }
  } catch (error) {
    console.error('加载证书列表失败:', error)
    // 证书API可能不存在，使用空数组
    certificateList.value = []
  } finally {
    certLoading.value = false
  }
}

// 打开培训计划弹窗
const openPlanModal = () => {
  resetPlanForm()
  planDialogVisible.value = true
}

// 重置培训计划表单
const resetPlanForm = () => {
  planForm.id = null
  planForm.trainingSubject = ''
  planForm.trainingType = ''
  planForm.trainingContent = ''
  planForm.plannedStartDate = ''
  planForm.plannedEndDate = ''
  planForm.durationHours = 8
  planForm.trainingMethod = 'INTERNAL'
  planForm.budget = 0
  planForm.instructor = ''
  planForm.location = ''
  planForm.targetAudience = ''
  planForm.remarks = ''
}

// 编辑培训计划
const editPlan = (row: TrainingPlan) => {
  planForm.id = row.id
  planForm.trainingSubject = row.name
  planForm.trainingType = row.type
  planForm.trainingContent = row.content
  planForm.plannedStartDate = row.startDate
  planForm.plannedEndDate = row.endDate
  planForm.durationHours = row.durationHours
  planForm.trainingMethod = row.method
  planForm.budget = row.budget
  planForm.instructor = row.trainer
  planForm.location = row.location
  planForm.targetAudience = row.target
  planForm.remarks = row.remarks
  planDialogVisible.value = true
}

// 查看培训计划
const viewPlan = (row: TrainingPlan) => {
  currentPlan.value = row
  detailDialogVisible.value = true
}

// 保存培训计划
const savePlan = async () => {
  if (!planFormRef.value) return
  
  await planFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    saving.value = true
    try {
      const isEdit = !!planForm.id
      
      if (isEdit) {
        await request.put(`/trainings/${planForm.id}`, planForm)
        ElMessage.success('培训计划更新成功')
      } else {
        await request.post('/trainings', planForm)
        ElMessage.success('培训计划创建成功')
      }
      planDialogVisible.value = false
      loadPlanList()
      loadStatistics()
    } catch (error) {
      console.error('保存培训计划失败:', error)
      ElMessage.error('保存失败')
    } finally {
      saving.value = false
    }
  })
}

// 删除培训计划
const deletePlan = async (row: TrainingPlan) => {
  try {
    await ElMessageBox.confirm('确定要删除该培训计划吗？', '提示', {
      type: 'warning'
    })
    
    await request.delete(`/trainings/${row.id}`)
    ElMessage.success('删除成功')
    loadPlanList()
    loadStatistics()
  } catch (error: any) {
    if (error !== 'cancel' && error?.message !== 'cancel') {
      console.error('删除培训计划失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 打开培训记录弹窗
const openResultModal = () => {
  resetResultForm()
  resultDialogVisible.value = true
}

// 重置培训记录表单
const resetResultForm = () => {
  resultForm.resultPlanId = null
  resultForm.traineeName = ''
  resultForm.trainingResult = 'PASSED'
  resultForm.examScore = null
  resultForm.actualTrainingDate = ''
  resultForm.certificateNo = ''
  resultForm.resultRemarks = ''
}

// 保存培训记录
const saveTrainingResult = async () => {
  if (!resultFormRef.value) return
  
  await resultFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    resultSaving.value = true
    try {
      await request.post('/training-records', resultForm)
      ElMessage.success('培训记录录入成功')
      resultDialogVisible.value = false
      loadRecordList()
      loadStatistics()
    } catch (error) {
      console.error('保存培训记录失败:', error)
      ElMessage.error('保存失败')
    } finally {
      resultSaving.value = false
    }
  })
}

// 查看培训记录
const viewRecord = (row: TrainingRecord) => {
  ElMessage.info(`查看培训记录: ${row.trainee} - ${row.trainingName}`)
}

// 删除培训记录
const deleteRecord = async (row: TrainingRecord) => {
  try {
    await ElMessageBox.confirm('确定要删除该培训记录吗？', '提示', {
      type: 'warning'
    })
    
    await request.delete(`/training-records/${row.id}`)
    ElMessage.success('删除成功')
    loadRecordList()
    loadStatistics()
  } catch (error: any) {
    if (error !== 'cancel' && error?.message !== 'cancel') {
      console.error('删除培训记录失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 查看证书
const viewCertificate = (row: Certificate) => {
  ElMessage.info(`查看证书: ${row.certificateNo}`)
}

// 删除证书
const deleteCertificate = async (row: Certificate) => {
  try {
    await ElMessageBox.confirm('确定要删除该证书吗？', '提示', {
      type: 'warning'
    })
    
    await request.delete(`/certificates/${row.id}`)
    ElMessage.success('删除成功')
    loadCertificateList()
  } catch (error: any) {
    if (error !== 'cancel' && error?.message !== 'cancel') {
      console.error('删除证书失败:', error)
    }
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  loadStatistics()
  loadPlanList()
  loadRecordList()
  loadCertificateList()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.training-management {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 页面头部
.page-header {
  background: $cc-primary;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 4px solid $cc-accent;

  .header-left {
    .header-title {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        font-size: 1.5rem;
        color: $cc-accent;
      }
    }

    .header-subtitle {
      margin: 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;

    .el-button {
      background: white;
      border-color: white;
      color: $cc-primary;

      &:hover {
        background: $cc-light;
        border-color: $cc-light;
      }

      &:last-child {
        background: transparent;
        border-color: rgba(255, 255, 255, 0.5);
        color: white;

        &:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: white;
        }
      }
    }
  }
}

// CNAS提示条
.cnas-notice {
  padding: 1rem 2rem 0;
  background-color: $cc-bg;

  :deep(.el-alert) {
    background-color: $cc-light;
    border: 1px solid #b8d4e3;

    .el-alert__title {
      color: $cc-primary;
      font-weight: 600;
    }

    .el-alert__description {
      color: #5a6a7a;
      font-size: 0.85rem;
    }
  }

  .cnas-title {
    font-weight: 600;
  }

  .cnas-content {
    color: #5a6a7a;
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

  .stat-card-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .stat-info {
    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: $cc-primary;
      line-height: 1.2;
    }

    .stat-label {
      color: #6c757d;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }
  }

  .stat-icon {
    font-size: 2.5rem;
    color: $cc-primary;
    opacity: 0.15;
  }
}

// Tab标签页
.training-management-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
    background: white;
    border-radius: 8px 8px 0 0;
    border: 1px solid #e0e6eb;
    border-bottom: none;
  }

  :deep(.el-tabs__content) {
    background: white;
    padding: 1.5rem;
    border-radius: 0 0 8px 8px;
    border: 1px solid #e0e6eb;
    border-top: none;
    min-height: 400px;
  }

  .tab-label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

// 筛选区域
.filter-section {
  background: $cc-light;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  border: 1px solid #e0e6eb;

  .search-btn {
    width: 100%;
  }
}

// 状态筛选按钮组
.status-filter-group {
  margin-bottom: 1rem;

  .el-button-group {
    .el-button {
      &.is-active,
      &:focus {
        background-color: var(--el-color-primary);
        border-color: var(--el-color-primary);
        color: white;
      }
    }
  }
}

// 表格卡片
.table-card {
  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e2e8f0;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .card-title {
      font-weight: 600;
      color: #1e293b;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
  }
}

// 表单样式
.plan-form,
.result-form {
  .el-form-item {
    margin-bottom: 1.25rem;
  }
}

// 文本样式
.text-muted {
  color: #94a3b8;
}

// 响应式适配
@media (max-width: 1200px) {
  .stat-cards {
    .el-col {
      margin-bottom: 1rem;
    }
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;

    .header-actions {
      width: 100%;
      justify-content: center;
    }
  }

  .page-content {
    padding: 1rem;
  }

  .filter-section {
    .el-col {
      margin-bottom: 0.75rem;
    }
  }
}
</style>
