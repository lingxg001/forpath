<template>
  <div class="nonconformity-management">
    <!-- Purple Gradient Header -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-title">
          <el-icon class="header-icon"><WarningFilled /></el-icon>
          <div class="title-wrapper">
            <h2>不符合项管理</h2>
            <p class="subtitle">CNAS-CL02:2023 Clause 7.10/8.7 不符合工作控制</p>
          </div>
        </div>
        <div class="header-actions">
          <el-button type="info" plain @click="$router.back()">
            <el-icon><ArrowLeft /></el-icon>返回
          </el-button>
          <el-button type="primary" @click="openAddDialog">
            <el-icon><Plus /></el-icon>登记不符合项
          </el-button>
        </div>
      </div>
    </div>

    <!-- CNAS Clause Alert -->
    <div class="cnas-alert">
      <el-alert
        title="不符合工作管理流程：识别→记录→评估→处置→跟踪验证→关闭"
        type="info"
        :closable="false"
        show-icon
      >
        <template #icon>
          <el-icon class="alert-icon"><InfoFilled /></el-icon>
        </template>
        <div class="alert-content">
          <p>发现不符合工作时应立即处理，评估影响程度，采取纠正措施。类型包括：体系运行、检验过程、设备管理、人员能力。严重程度分为：严重、一般。</p>
        </div>
      </el-alert>
    </div>

    <!-- Statistics Cards -->
    <div class="stats-container">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-icon-wrapper bg-primary-light">
              <el-icon class="stat-icon"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total }}</div>
              <div class="stat-label">不符合项总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-icon-wrapper bg-danger-light">
              <el-icon class="stat-icon"><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-danger">{{ statistics.pending }}</div>
              <div class="stat-label">待处理</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-icon-wrapper bg-warning-light">
              <el-icon class="stat-icon"><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-warning">{{ statistics.processing }}</div>
              <div class="stat-label">整改中</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-icon-wrapper bg-success-light">
              <el-icon class="stat-icon"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-success">{{ statistics.closed }}</div>
              <div class="stat-label">已关闭</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- Search and Filter -->
    <div class="filter-container">
      <el-card shadow="never">
        <el-form :model="searchForm" inline>
          <el-form-item label="NC编号">
            <el-input
              v-model="searchForm.code"
              placeholder="请输入编号"
              clearable
              style="width: 160px"
            />
          </el-form-item>
          <el-form-item label="来源">
            <el-select
              v-model="searchForm.source"
              placeholder="请选择来源"
              clearable
              style="width: 140px"
            >
              <el-option label="内部审核" value="内部审核" />
              <el-option label="客户投诉" value="客户投诉" />
              <el-option label="管理评审" value="管理评审" />
              <el-option label="日常监督" value="日常监督" />
              <el-option label="内部检查" value="内部检查" />
              <el-option label="外部评审" value="外部评审" />
            </el-select>
          </el-form-item>
          <el-form-item label="类型">
            <el-select
              v-model="searchForm.type"
              placeholder="请选择类型"
              clearable
              style="width: 140px"
            >
              <el-option label="体系运行" value="体系运行" />
              <el-option label="检验过程" value="检验过程" />
              <el-option label="设备管理" value="设备管理" />
              <el-option label="人员能力" value="人员能力" />
            </el-select>
          </el-form-item>
          <el-form-item label="责任部门">
            <el-select
              v-model="searchForm.department"
              placeholder="请选择部门"
              clearable
              style="width: 140px"
            >
              <el-option label="技术部" value="技术部" />
              <el-option label="检测部" value="检测部" />
              <el-option label="质量部" value="质量部" />
              <el-option label="管理部" value="管理部" />
              <el-option label="行政部" value="行政部" />
            </el-select>
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
            >
              <el-option label="待处理" value="待处理" />
              <el-option label="整改中" value="整改中" />
              <el-option label="已关闭" value="已关闭" />
            </el-select>
          </el-form-item>
          <el-form-item label="发现日期">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 220px"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon>查询
            </el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <!-- Nonconformity List -->
    <div class="table-container">
      <el-card shadow="never">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon>不符合事项列表</span>
            <el-button type="success" size="small" @click="exportData">
              <el-icon><Download /></el-icon>导出
            </el-button>
          </div>
        </template>

        <el-table
          :data="filteredNonconformities"
          stripe
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column type="index" width="50" label="#" />
          <el-table-column prop="code" label="编号" width="130">
            <template #default="{ row }">
              <el-tag type="danger" size="small">{{ row.code }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="source" label="来源" width="100">
            <template #default="{ row }">
              <el-tag size="small">{{ row.source }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeType(row.type)" size="small">
                {{ row.type }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="不符合描述" min-width="200" show-overflow-tooltip />
          <el-table-column prop="department" label="责任部门" width="100" />
          <el-table-column prop="discoveryDate" label="发现日期" width="110" />
          <el-table-column prop="deadline" label="整改期限" width="110" />
          <el-table-column prop="severity" label="严重度" width="80">
            <template #default="{ row }">
              <el-tag :type="row.severity === '严重' ? 'danger' : 'warning'" size="small" effect="dark">
                {{ row.severity }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="dark" size="small">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="viewDetail(row)">
                <el-icon><View /></el-icon>查看
              </el-button>
              <el-button type="primary" link size="small" @click="openEditDialog(row)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button type="success" link size="small" @click="openProcessDialog(row)">
                <el-icon><Promotion /></el-icon>处理
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- Pagination -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="750px"
      destroy-on-close
    >
      <el-form
        ref="ncFormRef"
        :model="ncForm"
        :rules="ncRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="NC编号" prop="code">
              <el-input v-model="ncForm.code" placeholder="如: NC-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发现日期" prop="discoveryDate">
              <el-date-picker
                v-model="ncForm.discoveryDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="来源" prop="source">
              <el-select v-model="ncForm.source" placeholder="请选择来源" style="width: 100%">
                <el-option label="内部审核" value="内部审核" />
                <el-option label="客户投诉" value="客户投诉" />
                <el-option label="管理评审" value="管理评审" />
                <el-option label="日常监督" value="日常监督" />
                <el-option label="内部检查" value="内部检查" />
                <el-option label="外部评审" value="外部评审" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类型" prop="type">
              <el-select v-model="ncForm.type" placeholder="请选择类型" style="width: 100%">
                <el-option label="体系运行" value="体系运行" />
                <el-option label="检验过程" value="检验过程" />
                <el-option label="设备管理" value="设备管理" />
                <el-option label="人员能力" value="人员能力" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="责任部门" prop="department">
              <el-select v-model="ncForm.department" placeholder="请选择部门" style="width: 100%">
                <el-option label="技术部" value="技术部" />
                <el-option label="检测部" value="检测部" />
                <el-option label="质量部" value="质量部" />
                <el-option label="管理部" value="管理部" />
                <el-option label="行政部" value="行政部" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="严重程度" prop="severity">
              <el-select v-model="ncForm.severity" placeholder="请选择严重程度" style="width: 100%">
                <el-option label="严重" value="严重" />
                <el-option label="一般" value="一般" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="整改期限" prop="deadline">
              <el-date-picker
                v-model="ncForm.deadline"
                type="date"
                placeholder="选择期限"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="ncForm.status" placeholder="请选择状态" style="width: 100%">
                <el-option label="待处理" value="待处理" />
                <el-option label="整改中" value="整改中" />
                <el-option label="已关闭" value="已关闭" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="不符合描述" prop="description">
          <el-input
            v-model="ncForm.description"
            type="textarea"
            :rows="3"
            placeholder="请详细描述不符合事项..."
          />
        </el-form-item>
        <el-form-item label="纠正措施">
          <el-input
            v-model="ncForm.correctiveAction"
            type="textarea"
            :rows="2"
            placeholder="请填写纠正措施..."
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="ncForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="其他说明..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveNonconformity">保存</el-button>
      </template>
    </el-dialog>

    <!-- Process Flow Dialog -->
    <el-dialog
      v-model="processDialogVisible"
      title="不符合项处理流程"
      width="850px"
      destroy-on-close
    >
      <div v-if="currentNC" class="process-flow">
        <!-- Flow Steps -->
        <div class="flow-steps">
          <div
            v-for="(step, index) in processSteps"
            :key="step.value"
            :class="['flow-step', getStepClass(step.value)]"
          >
            <div class="step-number">{{ index + 1 }}</div>
            <div class="step-label">{{ step.label }}</div>
          </div>
        </div>

        <!-- Current Status Info -->
        <el-card class="status-card">
          <template #header>
            <div class="status-header">
              <span><el-icon><InfoFilled /></el-icon>当前状态：{{ currentNC.status }}</span>
              <el-tag :type="getStatusType(currentNC.status)" effect="dark">
                {{ currentNC.status }}
              </el-tag>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="NC编号">{{ currentNC.code }}</el-descriptions-item>
            <el-descriptions-item label="发现日期">{{ currentNC.discoveryDate }}</el-descriptions-item>
            <el-descriptions-item label="来源">{{ currentNC.source }}</el-descriptions-item>
            <el-descriptions-item label="类型">
              <el-tag :type="getTypeType(currentNC.type)" size="small">
                {{ currentNC.type }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="责任部门">{{ currentNC.department }}</el-descriptions-item>
            <el-descriptions-item label="严重程度">
              <el-tag :type="currentNC.severity === '严重' ? 'danger' : 'warning'" size="small" effect="dark">
                {{ currentNC.severity }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- Investigation Record -->
        <el-card class="investigation-card">
          <template #header>
            <span><el-icon><Search /></el-icon>调查与评估</span>
          </template>
          <el-form :model="processForm" label-width="100px">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="调查人员">
                  <el-input v-model="processForm.investigator" placeholder="请输入调查人员" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="调查日期">
                  <el-date-picker
                    v-model="processForm.investigateDate"
                    type="date"
                    placeholder="选择日期"
                    value-format="YYYY-MM-DD"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="影响评估">
              <el-input
                v-model="processForm.impactAssessment"
                type="textarea"
                :rows="2"
                placeholder="评估不符合工作对检验结果的影响..."
              />
            </el-form-item>
            <el-form-item label="原因分析">
              <el-input
                v-model="processForm.rootCause"
                type="textarea"
                :rows="2"
                placeholder="分析不符合产生的根本原因..."
              />
            </el-form-item>
          </el-form>
        </el-card>

        <!-- Corrective Action -->
        <el-card class="action-card">
          <template #header>
            <span><el-icon><CircleCheck /></el-icon>整改措施</span>
          </template>
          <el-form :model="processForm" label-width="100px">
            <el-form-item label="整改措施">
              <el-input
                v-model="processForm.correctiveAction"
                type="textarea"
                :rows="3"
                placeholder="描述采取的整改措施..."
              />
            </el-form-item>
            <el-form-item label="责任人">
              <el-input v-model="processForm.responsiblePerson" placeholder="请输入整改责任人" />
            </el-form-item>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="完成日期">
                  <el-date-picker
                    v-model="processForm.completionDate"
                    type="date"
                    placeholder="选择日期"
                    value-format="YYYY-MM-DD"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="验证结果">
                  <el-select v-model="processForm.verificationResult" placeholder="请选择结果" style="width: 100%">
                    <el-option label="有效" value="有效" />
                    <el-option label="部分有效" value="部分有效" />
                    <el-option label="无效" value="无效" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="下一步状态">
              <el-select v-model="processForm.nextStatus" placeholder="请选择下一状态" style="width: 100%">
                <el-option
                  v-for="status in availableNextStatuses"
                  :key="status"
                  :label="status"
                  :value="status"
                />
              </el-select>
            </el-form-item>
          </el-form>
        </el-card>
      </div>
      <template #footer>
        <el-button @click="processDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProcess">保存处理记录</el-button>
        <el-button type="success" @click="closeNC" v-if="canClose">
          <el-icon><CircleCheck /></el-icon>关闭不符合项
        </el-button>
      </template>
    </el-dialog>

    <!-- Detail Dialog -->
    <el-dialog
      v-model="detailDialogVisible"
      title="不符合项详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentNC">
        <el-descriptions-item label="NC编号" :span="2">
          <el-tag type="danger">{{ currentNC.code }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发现日期">{{ currentNC.discoveryDate }}</el-descriptions-item>
        <el-descriptions-item label="来源">{{ currentNC.source }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag :type="getTypeType(currentNC.type)" size="small">
            {{ currentNC.type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="责任部门">{{ currentNC.department }}</el-descriptions-item>
        <el-descriptions-item label="严重程度">
          <el-tag :type="currentNC.severity === '严重' ? 'danger' : 'warning'" size="small" effect="dark">
            {{ currentNC.severity }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="整改期限">{{ currentNC.deadline || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentNC.status)" effect="dark" size="small">
            {{ currentNC.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="不符合描述" :span="2">
          <div class="description-box">{{ currentNC.description }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="纠正措施" :span="2">
          {{ currentNC.correctiveAction || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="调查人员">{{ currentNC.investigator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="调查日期">{{ currentNC.investigateDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="影响评估" :span="2">
          {{ currentNC.impactAssessment || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="原因分析" :span="2">
          {{ currentNC.rootCause || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="验证结果">{{ currentNC.verificationResult || '-' }}</el-descriptions-item>
        <el-descriptions-item label="关闭日期">{{ currentNC.closeDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ currentNC.remarks || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  WarningFilled,
  ArrowLeft,
  Plus,
  InfoFilled,
  Document,
  Warning,
  Loading,
  CircleCheck,
  Search,
  List,
  Download,
  View,
  Edit,
  Promotion
} from '@element-plus/icons-vue'

// Nonconformity type definition
interface Nonconformity {
  id: number
  code: string
  discoveryDate: string
  source: string
  type: string
  department: string
  description: string
  severity: string
  deadline: string
  status: string
  correctiveAction?: string
  remarks?: string
  investigator?: string
  investigateDate?: string
  impactAssessment?: string
  rootCause?: string
  responsiblePerson?: string
  completionDate?: string
  verificationResult?: string
  closeDate?: string
}

// Statistics
const statistics = reactive({
  total: 0,
  pending: 0,
  processing: 0,
  closed: 0
})

// Search form
const searchForm = reactive({
  code: '',
  source: '',
  type: '',
  department: '',
  status: '',
  dateRange: [] as string[]
})

// Loading state
const loading = ref(false)

// Pagination
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// Dialog visibility
const dialogVisible = ref(false)
const processDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const dialogTitle = ref('登记不符合项')
const isEdit = ref(false)

// Current NC for process/detail
const currentNC = ref<Nonconformity | null>(null)

// Form refs
const ncFormRef = ref()

// NC form
const ncForm = reactive<Partial<Nonconformity>>({
  code: '',
  discoveryDate: '',
  source: '',
  type: '',
  department: '',
  description: '',
  severity: '一般',
  deadline: '',
  status: '待处理',
  correctiveAction: '',
  remarks: ''
})

// Process form
const processForm = reactive({
  investigator: '',
  investigateDate: '',
  impactAssessment: '',
  rootCause: '',
  correctiveAction: '',
  responsiblePerson: '',
  completionDate: '',
  verificationResult: '',
  nextStatus: ''
})

// Process steps
const processSteps = [
  { label: '识别', value: '待处理' },
  { label: '评估', value: '待处理' },
  { label: '处置', value: '整改中' },
  { label: '验证', value: '整改中' },
  { label: '关闭', value: '已关闭' }
]

// Form rules
const ncRules = {
  code: [{ required: true, message: '请输入NC编号', trigger: 'blur' }],
  discoveryDate: [{ required: true, message: '请选择发现日期', trigger: 'change' }],
  source: [{ required: true, message: '请选择来源', trigger: 'change' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  department: [{ required: true, message: '请选择责任部门', trigger: 'change' }],
  description: [{ required: true, message: '请输入不符合描述', trigger: 'blur' }],
  severity: [{ required: true, message: '请选择严重程度', trigger: 'change' }]
}

// Mock data
const nonconformities = ref<Nonconformity[]>([
  {
    id: 1,
    code: 'NC-2024-001',
    discoveryDate: '2024-03-15',
    source: '内部审核',
    type: '设备管理',
    department: '技术部',
    description: '设备校准过期，未按时进行年度校准，影响检测准确性',
    severity: '一般',
    deadline: '2024-03-30',
    status: '整改中',
    correctiveAction: '已联系计量院安排校准，预计下周完成',
    investigator: '张质量',
    investigateDate: '2024-03-16',
    impactAssessment: '可能影响过去3个月的检测数据准确性',
    rootCause: '校准计划管理不完善，未设置提前预警'
  },
  {
    id: 2,
    code: 'NC-2024-002',
    discoveryDate: '2024-03-20',
    source: '客户投诉',
    type: '检验过程',
    department: '检测部',
    description: '报告数据与原始记录不一致，存在计算错误',
    severity: '严重',
    deadline: '2024-03-27',
    status: '待处理'
  },
  {
    id: 3,
    code: 'NC-2024-003',
    discoveryDate: '2024-02-10',
    source: '管理评审',
    type: '人员能力',
    department: '质量部',
    description: '培训记录缺失，新员工上岗培训文档不完整',
    severity: '一般',
    deadline: '2024-02-28',
    status: '已关闭',
    correctiveAction: '已补齐所有培训记录，建立培训档案管理系统',
    investigator: '李主任',
    investigateDate: '2024-02-12',
    impactAssessment: '无直接影响，但存在合规风险',
    rootCause: '培训记录管理流程不清晰',
    verificationResult: '有效',
    closeDate: '2024-02-25'
  },
  {
    id: 4,
    code: 'NC-2024-004',
    discoveryDate: '2024-03-22',
    source: '日常监督',
    type: '体系运行',
    department: '管理部',
    description: '文件控制程序执行不到位，现场发现过期作业指导书',
    severity: '一般',
    deadline: '2024-04-05',
    status: '整改中',
    correctiveAction: '全面清理现场文件，更新文件分发回收记录',
    investigator: '王审核',
    investigateDate: '2024-03-23',
    impactAssessment: '可能导致操作人员使用错误方法',
    rootCause: '文件变更后回收不及时'
  },
  {
    id: 5,
    code: 'NC-2024-005',
    discoveryDate: '2024-03-25',
    source: '外部评审',
    type: '检验过程',
    department: '检测部',
    description: '室内质控失控未按程序处理，未记录失控原因及纠正措施',
    severity: '严重',
    deadline: '2024-04-01',
    status: '待处理'
  },
  {
    id: 6,
    code: 'NC-2024-006',
    discoveryDate: '2024-03-18',
    source: '内部检查',
    type: '设备管理',
    department: '技术部',
    description: '温湿度监控系统报警记录未及时查看和处理',
    severity: '一般',
    deadline: '2024-04-02',
    status: '整改中',
    correctiveAction: '建立报警响应制度，指定专人负责',
    investigator: '赵工程师',
    investigateDate: '2024-03-19'
  },
  {
    id: 7,
    code: 'NC-2024-007',
    discoveryDate: '2024-03-10',
    source: '内部审核',
    type: '人员能力',
    department: '行政部',
    description: '关键岗位人员未按要求参加年度能力验证',
    severity: '一般',
    deadline: '2024-03-31',
    status: '已关闭',
    correctiveAction: '补报名当年能力验证计划，完善人员能力监控表',
    investigator: '陈质量',
    investigateDate: '2024-03-12',
    verificationResult: '有效',
    closeDate: '2024-03-28'
  },
  {
    id: 8,
    code: 'NC-2024-008',
    discoveryDate: '2024-03-28',
    source: '客户投诉',
    type: '体系运行',
    department: '质量部',
    description: '客户反馈投诉处理超过规定时限，未及时回复',
    severity: '一般',
    deadline: '2024-04-10',
    status: '待处理'
  },
  {
    id: 9,
    code: 'NC-2024-009',
    discoveryDate: '2024-03-12',
    source: '管理评审',
    type: '检验过程',
    department: '检测部',
    description: '样本接收记录信息不完整，缺少样本状态描述',
    severity: '一般',
    deadline: '2024-03-26',
    status: '整改中',
    correctiveAction: '修订样本接收记录表格，加强人员培训'
  },
  {
    id: 10,
    code: 'NC-2024-010',
    discoveryDate: '2024-03-05',
    source: '日常监督',
    type: '设备管理',
    department: '技术部',
    description: '冰箱温度记录不连续，周末缺失记录',
    severity: '一般',
    deadline: '2024-03-20',
    status: '已关闭',
    correctiveAction: '安装自动温度记录仪，实现24小时连续监控',
    investigator: '刘设备',
    investigateDate: '2024-03-06',
    verificationResult: '有效',
    closeDate: '2024-03-18'
  }
])

// Filtered nonconformities
const filteredNonconformities = computed(() => {
  let result = nonconformities.value

  if (searchForm.code) {
    result = result.filter(nc => nc.code.toLowerCase().includes(searchForm.code.toLowerCase()))
  }
  if (searchForm.source) {
    result = result.filter(nc => nc.source === searchForm.source)
  }
  if (searchForm.type) {
    result = result.filter(nc => nc.type === searchForm.type)
  }
  if (searchForm.department) {
    result = result.filter(nc => nc.department === searchForm.department)
  }
  if (searchForm.status) {
    result = result.filter(nc => nc.status === searchForm.status)
  }
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    result = result.filter(nc => nc.discoveryDate >= searchForm.dateRange[0] && nc.discoveryDate <= searchForm.dateRange[1])
  }

  total.value = result.length
  
  // Pagination
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return result.slice(start, end)
})

// Available next statuses based on current status
const availableNextStatuses = computed(() => {
  if (!currentNC.value) return []
  const status = currentNC.value.status
  const flow = ['待处理', '整改中', '已关闭']
  const currentIndex = flow.indexOf(status)
  if (currentIndex === -1 || currentIndex === flow.length - 1) return []
  return flow.slice(currentIndex + 1)
})

// Can close NC
const canClose = computed(() => {
  return currentNC.value?.status === '整改中' && processForm.verificationResult === '有效'
})

// Get status type for tag
const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    '待处理': 'danger',
    '整改中': 'warning',
    '已关闭': 'success'
  }
  return types[status] || 'info'
}

// Get NC type tag type
const getTypeType = (type: string) => {
  const types: Record<string, string> = {
    '体系运行': 'primary',
    '检验过程': 'danger',
    '设备管理': 'warning',
    '人员能力': 'success'
  }
  return types[type] || ''
}

// Get step class for flow display
const getStepClass = (stepValue: string) => {
  if (!currentNC.value) return ''
  const flow = ['待处理', '整改中', '已关闭']
  const currentIndex = flow.indexOf(currentNC.value.status)
  const stepIndex = flow.indexOf(stepValue)
  
  if (stepIndex < currentIndex) return 'completed'
  if (stepIndex === currentIndex) return 'active'
  return 'pending'
}

// Update statistics
const updateStatistics = () => {
  statistics.total = nonconformities.value.length
  statistics.pending = nonconformities.value.filter(nc => nc.status === '待处理').length
  statistics.processing = nonconformities.value.filter(nc => nc.status === '整改中').length
  statistics.closed = nonconformities.value.filter(nc => nc.status === '已关闭').length
}

// Open add dialog
const openAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '登记不符合项'
  Object.assign(ncForm, {
    code: `NC-${new Date().getFullYear()}-${String(nonconformities.value.length + 1).padStart(3, '0')}`,
    discoveryDate: new Date().toISOString().split('T')[0],
    source: '',
    type: '',
    department: '',
    description: '',
    severity: '一般',
    deadline: '',
    status: '待处理',
    correctiveAction: '',
    remarks: ''
  })
  dialogVisible.value = true
}

// Open edit dialog
const openEditDialog = (row: Nonconformity) => {
  isEdit.value = true
  dialogTitle.value = '编辑不符合项'
  Object.assign(ncForm, { ...row })
  dialogVisible.value = true
}

// Open process dialog
const openProcessDialog = (row: Nonconformity) => {
  currentNC.value = row
  Object.assign(processForm, {
    investigator: row.investigator || '',
    investigateDate: row.investigateDate || '',
    impactAssessment: row.impactAssessment || '',
    rootCause: row.rootCause || '',
    correctiveAction: row.correctiveAction || '',
    responsiblePerson: row.responsiblePerson || '',
    completionDate: row.completionDate || '',
    verificationResult: row.verificationResult || '',
    nextStatus: ''
  })
  processDialogVisible.value = true
}

// View detail
const viewDetail = (row: Nonconformity) => {
  currentNC.value = row
  detailDialogVisible.value = true
}

// Save nonconformity
const saveNonconformity = async () => {
  await ncFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      if (isEdit.value) {
        const index = nonconformities.value.findIndex(nc => nc.id === ncForm.id)
        if (index !== -1) {
          nonconformities.value[index] = { ...nonconformities.value[index], ...ncForm } as Nonconformity
        }
        ElMessage.success('修改成功')
      } else {
        const newId = Math.max(...nonconformities.value.map(nc => nc.id), 0) + 1
        nonconformities.value.push({ ...ncForm, id: newId } as Nonconformity)
        ElMessage.success('登记成功')
      }
      dialogVisible.value = false
      updateStatistics()
    }
  })
}

// Save process
const saveProcess = () => {
  if (!currentNC.value) return
  
  const index = nonconformities.value.findIndex(nc => nc.id === currentNC.value?.id)
  if (index !== -1) {
    nonconformities.value[index] = {
      ...nonconformities.value[index],
      investigator: processForm.investigator,
      investigateDate: processForm.investigateDate,
      impactAssessment: processForm.impactAssessment,
      rootCause: processForm.rootCause,
      correctiveAction: processForm.correctiveAction,
      responsiblePerson: processForm.responsiblePerson,
      completionDate: processForm.completionDate,
      verificationResult: processForm.verificationResult,
      status: processForm.nextStatus || nonconformities.value[index].status
    }
    ElMessage.success('处理记录已保存')
    processDialogVisible.value = false
    updateStatistics()
  }
}

// Close NC
const closeNC = () => {
  ElMessageBox.confirm('确定要关闭此不符合项吗？关闭后流程将结束。', '确认关闭', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (!currentNC.value) return
    const index = nonconformities.value.findIndex(nc => nc.id === currentNC.value?.id)
    if (index !== -1) {
      nonconformities.value[index].status = '已关闭'
      nonconformities.value[index].closeDate = new Date().toISOString().split('T')[0]
      ElMessage.success('不符合项已关闭')
      processDialogVisible.value = false
      updateStatistics()
    }
  })
}

// Search
const handleSearch = () => {
  currentPage.value = 1
}

// Reset search
const resetSearch = () => {
  searchForm.code = ''
  searchForm.source = ''
  searchForm.type = ''
  searchForm.department = ''
  searchForm.status = ''
  searchForm.dateRange = []
  currentPage.value = 1
}

// Export data
const exportData = () => {
  ElMessage.success('数据导出成功')
}

// Pagination handlers
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
}

onMounted(() => {
  updateStatistics()
})
</script>

<style scoped lang="scss">
.nonconformity-management {
  padding: 0;
  background: #f5f7fa;
  min-height: 100vh;
}

// Purple Gradient Header
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem 2rem;
  }

  .header-title {
    display: flex;
    align-items: center;
    gap: 1rem;

    .header-icon {
      font-size: 2rem;
      opacity: 0.9;
    }

    .title-wrapper {
      h2 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      }

      .subtitle {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
      }
    }
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;
  }
}

// CNAS Alert
.cnas-alert {
  padding: 1rem 2rem 0;

  .alert-icon {
    font-size: 1.2rem;
    color: #0ea5e9;
  }

  .alert-content {
    p {
      margin: 0.5rem 0 0 0;
      font-size: 0.9rem;
      color: #475569;
    }
  }
}

// Stats Container
.stats-container {
  padding: 1rem 2rem;

  .stat-card {
    background: white;
    border-radius: 10px;
    padding: 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
    border-left: 4px solid #6b46c1;
    transition: transform 0.2s, box-shadow 0.2s;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    &.border-primary { border-left-color: #5a67d8; }
    &.border-danger { border-left-color: #ef4444; }
    &.border-warning { border-left-color: #f59e0b; }
    &.border-success { border-left-color: #10b981; }

    .stat-icon-wrapper {
      width: 50px;
      height: 50px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;

      &.bg-primary-light { background: rgba(90, 103, 216, 0.1); }
      &.bg-danger-light { background: rgba(239, 68, 68, 0.1); }
      &.bg-warning-light { background: rgba(245, 158, 11, 0.1); }
      &.bg-success-light { background: rgba(16, 185, 129, 0.1); }

      .stat-icon {
        font-size: 1.5rem;

        &.bg-primary-light { color: #5a67d8; }
        &.bg-danger-light { color: #ef4444; }
        &.bg-warning-light { color: #f59e0b; }
        &.bg-success-light { color: #10b981; }
      }
    }

    .stat-info {
      flex: 1;

      .stat-value {
        font-size: 1.75rem;
        font-weight: 700;
        color: #1e293b;

        &.text-danger { color: #ef4444; }
        &.text-warning { color: #f59e0b; }
        &.text-success { color: #10b981; }
      }

      .stat-label {
        font-size: 0.85rem;
        color: #64748b;
        margin-top: 0.25rem;
      }
    }
  }
}

// Filter Container
.filter-container {
  padding: 0 2rem 1rem;
}

// Table Container
.table-container {
  padding: 0 2rem 2rem;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 500;
    color: #374151;

    .el-icon {
      margin-right: 0.5rem;
      vertical-align: middle;
    }
  }

  .pagination-wrapper {
    margin-top: 1rem;
    display: flex;
    justify-content: flex-end;
  }
}

// Process Flow Styles
.process-flow {
  .flow-steps {
    display: flex;
    justify-content: space-between;
    margin-bottom: 2rem;
    padding: 0 1rem;

    .flow-step {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
      flex: 1;

      &::after {
        content: '';
        position: absolute;
        top: 15px;
        right: -50%;
        width: 100%;
        height: 2px;
        background: #e5e7eb;
        z-index: 0;
      }

      &:last-child::after {
        display: none;
      }

      .step-number {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: #e5e7eb;
        color: #6b7280;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 600;
        font-size: 0.875rem;
        z-index: 1;
        transition: all 0.3s;
      }

      .step-label {
        margin-top: 0.5rem;
        font-size: 0.875rem;
        color: #6b7280;
      }

      &.completed {
        .step-number {
          background: #10b981;
          color: white;
        }

        .step-label {
          color: #10b981;
          font-weight: 500;
        }

        &::after {
          background: #10b981;
        }
      }

      &.active {
        .step-number {
          background: #5a67d8;
          color: white;
          box-shadow: 0 0 0 4px rgba(90, 103, 216, 0.2);
        }

        .step-label {
          color: #5a67d8;
          font-weight: 600;
        }
      }
    }
  }

  .status-card,
  .investigation-card,
  .action-card {
    margin-bottom: 1rem;

    .status-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .el-icon {
        margin-right: 0.5rem;
        vertical-align: middle;
      }
    }
  }
}

// Description box in detail dialog
.description-box {
  padding: 0.75rem;
  background: #f8fafc;
  border-radius: 6px;
  line-height: 1.6;
}

:deep(.el-card) {
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

:deep(.el-card__header) {
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  padding: 1rem 1.25rem;
}

:deep(.el-table) {
  font-size: 0.875rem;

  th {
    background: #f8fafc;
    color: #475569;
    font-weight: 600;
  }
}
</style>
