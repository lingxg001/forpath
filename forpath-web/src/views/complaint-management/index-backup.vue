<template>
  <div class="complaint-management">
    <!-- Purple Gradient Header -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-title">
          <el-icon class="header-icon"><ChatDotSquare /></el-icon>
          <div class="title-wrapper">
            <h2>投诉管理</h2>
            <p class="subtitle">CNAS-CL02:2023 Clause 7.6 投诉处理</p>
          </div>
        </div>
        <div class="header-actions">
          <el-button type="info" plain @click="$router.back()">
            <el-icon><ArrowLeft /></el-icon>返回
          </el-button>
          <el-button type="primary" @click="openAddDialog">
            <el-icon><Plus /></el-icon>登记投诉
          </el-button>
        </div>
      </div>
    </div>

    <!-- CNAS Clause Alert -->
    <div class="cnas-alert">
      <el-alert
        :title="'投诉处理流程：接收→调查→处理→回复→关闭'"
        type="info"
        :closable="false"
        show-icon
      >
        <template #icon>
          <el-icon class="alert-icon"><InfoFilled /></el-icon>
        </template>
        <div class="alert-content">
          <p>投诉类型包括：服务态度、检验质量、报告差错、时间延误、其他。每起投诉需记录调查过程和最终解决方案，确保符合ISO 15189要求。</p>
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
              <div class="stat-label">投诉总数</div>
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
              <div class="stat-label">处理中</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-icon-wrapper bg-success-light">
              <el-icon class="stat-icon"><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-success">{{ statistics.resolved }}</div>
              <div class="stat-label">已解决</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- Search and Filter -->
    <div class="filter-container">
      <el-card shadow="never">
        <el-form :model="searchForm" inline>
          <el-form-item label="投诉编号">
            <el-input
              v-model="searchForm.code"
              placeholder="请输入投诉编号"
              clearable
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item label="投诉人">
            <el-input
              v-model="searchForm.complainant"
              placeholder="请输入投诉人"
              clearable
              style="width: 150px"
            />
          </el-form-item>
          <el-form-item label="投诉类型">
            <el-select
              v-model="searchForm.type"
              placeholder="请选择类型"
              clearable
              style="width: 150px"
            >
              <el-option label="服务态度" value="服务态度" />
              <el-option label="检验质量" value="检验质量" />
              <el-option label="报告差错" value="报告差错" />
              <el-option label="时间延误" value="时间延误" />
              <el-option label="其他" value="其他" />
            </el-select>
          </el-form-item>
          <el-form-item label="处理状态">
            <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 150px"
            >
              <el-option label="待接收" value="待接收" />
              <el-option label="调查中" value="调查中" />
              <el-option label="处理中" value="处理中" />
              <el-option label="已回复" value="已回复" />
              <el-option label="已关闭" value="已关闭" />
            </el-select>
          </el-form-item>
          <el-form-item label="投诉日期">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 260px"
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

    <!-- Complaint List -->
    <div class="table-container">
      <el-card shadow="never">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon>投诉处理列表</span>
            <el-button type="success" size="small" @click="exportData">
              <el-icon><Download /></el-icon>导出
            </el-button>
          </div>
        </template>

        <el-table
          :data="filteredComplaints"
          stripe
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column type="index" width="50" label="#" />
          <el-table-column prop="code" label="投诉编号" width="130" />
          <el-table-column prop="date" label="投诉日期" width="110" />
          <el-table-column prop="complainant" label="投诉人" width="100" />
          <el-table-column prop="type" label="投诉类型" width="110">
            <template #default="{ row }">
              <el-tag :type="getTypeType(row.type)" size="small">
                {{ row.type }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="summary" label="内容摘要" min-width="200" show-overflow-tooltip />
          <el-table-column prop="status" label="处理状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="dark" size="small">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="handler" label="处理人" width="100" />
          <el-table-column prop="deadline" label="处理期限" width="110" />
          <el-table-column label="操作" width="200" fixed="right">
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
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="complaintFormRef"
        :model="complaintForm"
        :rules="complaintRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="投诉编号" prop="code">
              <el-input v-model="complaintForm.code" placeholder="如: CP-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投诉日期" prop="date">
              <el-date-picker
                v-model="complaintForm.date"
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
            <el-form-item label="投诉人" prop="complainant">
              <el-input v-model="complaintForm.complainant" placeholder="请输入投诉人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="complaintForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="投诉类型" prop="type">
              <el-select v-model="complaintForm.type" placeholder="请选择类型" style="width: 100%">
                <el-option label="服务态度" value="服务态度" />
                <el-option label="检验质量" value="检验质量" />
                <el-option label="报告差错" value="报告差错" />
                <el-option label="时间延误" value="时间延误" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投诉来源" prop="source">
              <el-select v-model="complaintForm.source" placeholder="请选择来源" style="width: 100%">
                <el-option label="客户电话" value="客户电话" />
                <el-option label="电子邮件" value="电子邮件" />
                <el-option label="书面信函" value="书面信函" />
                <el-option label="现场来访" value="现场来访" />
                <el-option label="上级转办" value="上级转办" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="内容摘要" prop="summary">
          <el-input v-model="complaintForm.summary" placeholder="简要描述投诉内容" />
        </el-form-item>
        <el-form-item label="详细描述" prop="description">
          <el-input
            v-model="complaintForm.description"
            type="textarea"
            :rows="3"
            placeholder="详细描述投诉情况..."
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="处理期限" prop="deadline">
              <el-date-picker
                v-model="complaintForm.deadline"
                type="date"
                placeholder="选择期限"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任部门" prop="department">
              <el-select v-model="complaintForm.department" placeholder="请选择部门" style="width: 100%">
                <el-option label="客服部" value="客服部" />
                <el-option label="检验科" value="检验科" />
                <el-option label="病理科" value="病理科" />
                <el-option label="质量部" value="质量部" />
                <el-option label="管理部" value="管理部" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input
            v-model="complaintForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="其他说明..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveComplaint">保存</el-button>
      </template>
    </el-dialog>

    <!-- Process Flow Dialog -->
    <el-dialog
      v-model="processDialogVisible"
      title="投诉处理流程"
      width="800px"
      destroy-on-close
    >
      <div v-if="currentComplaint" class="process-flow">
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
              <span><el-icon><InfoFilled /></el-icon>当前状态：{{ currentComplaint.status }}</span>
              <el-tag :type="getStatusType(currentComplaint.status)" effect="dark">
                {{ currentComplaint.status }}
              </el-tag>
            </div>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="投诉编号">{{ currentComplaint.code }}</el-descriptions-item>
            <el-descriptions-item label="投诉人">{{ currentComplaint.complainant }}</el-descriptions-item>
            <el-descriptions-item label="投诉类型">
              <el-tag :type="getTypeType(currentComplaint.type)" size="small">
                {{ currentComplaint.type }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="投诉日期">{{ currentComplaint.date }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- Investigation Record -->
        <el-card class="investigation-card">
          <template #header>
            <span><el-icon><Search /></el-icon>调查记录</span>
          </template>
          <el-form :model="processForm" label-width="100px">
            <el-form-item label="调查人员">
              <el-input v-model="processForm.investigator" placeholder="请输入调查人员" />
            </el-form-item>
            <el-form-item label="调查日期">
              <el-date-picker
                v-model="processForm.investigateDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item label="调查过程">
              <el-input
                v-model="processForm.investigationProcess"
                type="textarea"
                :rows="3"
                placeholder="记录调查过程和发现的问题..."
              />
            </el-form-item>
            <el-form-item label="原因分析">
              <el-input
                v-model="processForm.rootCause"
                type="textarea"
                :rows="2"
                placeholder="分析问题产生的根本原因..."
              />
            </el-form-item>
          </el-form>
        </el-card>

        <!-- Resolution -->
        <el-card class="resolution-card">
          <template #header>
            <span><el-icon><CircleCheck /></el-icon>处理结果</span>
          </template>
          <el-form :model="processForm" label-width="100px">
            <el-form-item label="处理措施">
              <el-input
                v-model="processForm.solution"
                type="textarea"
                :rows="3"
                placeholder="描述采取的处理措施..."
              />
            </el-form-item>
            <el-form-item label="处理结果">
              <el-radio-group v-model="processForm.result">
                <el-radio label="已解决">已解决</el-radio>
                <el-radio label="待跟进">待跟进</el-radio>
                <el-radio label="无法解决">无法解决</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="客户反馈">
              <el-radio-group v-model="processForm.customerFeedback">
                <el-radio label="满意">满意</el-radio>
                <el-radio label="基本满意">基本满意</el-radio>
                <el-radio label="不满意">不满意</el-radio>
              </el-radio-group>
            </el-form-item>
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
        <el-button type="success" @click="closeComplaint" v-if="canClose">
          <el-icon><CircleCheck /></el-icon>关闭投诉
        </el-button>
      </template>
    </el-dialog>

    <!-- Detail Dialog -->
    <el-dialog
      v-model="detailDialogVisible"
      title="投诉详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentComplaint">
        <el-descriptions-item label="投诉编号" :span="2">{{ currentComplaint.code }}</el-descriptions-item>
        <el-descriptions-item label="投诉日期">{{ currentComplaint.date }}</el-descriptions-item>
        <el-descriptions-item label="投诉人">{{ currentComplaint.complainant }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentComplaint.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="投诉来源">{{ currentComplaint.source }}</el-descriptions-item>
        <el-descriptions-item label="投诉类型">
          <el-tag :type="getTypeType(currentComplaint.type)" size="small">
            {{ currentComplaint.type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="责任部门">{{ currentComplaint.department }}</el-descriptions-item>
        <el-descriptions-item label="处理状态">
          <el-tag :type="getStatusType(currentComplaint.status)" effect="dark" size="small">
            {{ currentComplaint.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentComplaint.handler || '-' }}</el-descriptions-item>
        <el-descriptions-item label="处理期限">{{ currentComplaint.deadline || '-' }}</el-descriptions-item>
        <el-descriptions-item label="内容摘要" :span="2">{{ currentComplaint.summary }}</el-descriptions-item>
        <el-descriptions-item label="详细描述" :span="2">{{ currentComplaint.description || '-' }}</el-descriptions-item>
        <el-descriptions-item label="调查记录" :span="2">{{ currentComplaint.investigation || '-' }}</el-descriptions-item>
        <el-descriptions-item label="解决方案" :span="2">{{ currentComplaint.solution || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentComplaint.remarks || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ChatDotSquare,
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

// Complaint type definition
interface Complaint {
  id: number
  code: string
  date: string
  complainant: string
  phone?: string
  type: string
  source: string
  summary: string
  description?: string
  department: string
  deadline?: string
  status: string
  handler?: string
  investigation?: string
  solution?: string
  remarks?: string
  investigator?: string
  investigateDate?: string
  investigationProcess?: string
  rootCause?: string
  result?: string
  customerFeedback?: string
}

// Statistics
const statistics = reactive({
  total: 0,
  pending: 0,
  processing: 0,
  resolved: 0
})

// Search form
const searchForm = reactive({
  code: '',
  complainant: '',
  type: '',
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
const dialogTitle = ref('登记投诉')
const isEdit = ref(false)

// Current complaint for process/detail
const currentComplaint = ref<Complaint | null>(null)

// Form refs
const complaintFormRef = ref()

// Complaint form
const complaintForm = reactive<Partial<Complaint>>({
  code: '',
  date: '',
  complainant: '',
  phone: '',
  type: '',
  source: '客户电话',
  summary: '',
  description: '',
  department: '',
  deadline: '',
  remarks: ''
})

// Process form
const processForm = reactive({
  investigator: '',
  investigateDate: '',
  investigationProcess: '',
  rootCause: '',
  solution: '',
  result: '已解决',
  customerFeedback: '满意',
  nextStatus: ''
})

// Process steps
const processSteps = [
  { label: '接收', value: '待接收' },
  { label: '调查', value: '调查中' },
  { label: '处理', value: '处理中' },
  { label: '回复', value: '已回复' },
  { label: '关闭', value: '已关闭' }
]

// Form rules
const complaintRules = {
  code: [{ required: true, message: '请输入投诉编号', trigger: 'blur' }],
  date: [{ required: true, message: '请选择投诉日期', trigger: 'change' }],
  complainant: [{ required: true, message: '请输入投诉人', trigger: 'blur' }],
  type: [{ required: true, message: '请选择投诉类型', trigger: 'change' }],
  summary: [{ required: true, message: '请输入内容摘要', trigger: 'blur' }],
  department: [{ required: true, message: '请选择责任部门', trigger: 'change' }]
}

// Mock data
const complaints = ref<Complaint[]>([
  {
    id: 1,
    code: 'CP-2024-001',
    date: '2024-03-01',
    complainant: '王某某',
    phone: '138****1234',
    type: '时间延误',
    source: '客户电话',
    summary: '病理报告出具延迟超过承诺时间',
    description: '患者于2月25日送检样本，承诺3个工作日内出具报告，但至今已超过5个工作日仍未收到报告，影响患者后续治疗安排。',
    department: '病理科',
    deadline: '2024-03-05',
    status: '已关闭',
    handler: '张医生',
    investigation: '经调查，该样本在切片环节出现技术问题，需要重新制片，但未及时通知客户。',
    solution: '已优先完成报告并电话致歉，承诺今后如有延迟将提前通知。',
    remarks: '客户表示满意'
  },
  {
    id: 2,
    code: 'CP-2024-002',
    date: '2024-03-05',
    complainant: '李某某',
    phone: '139****5678',
    type: '服务态度',
    source: '现场来访',
    summary: '前台接待人员服务态度不佳',
    description: '投诉人反映3月5日上午到院送检时，前台工作人员态度冷淡，回答问题不耐烦。',
    department: '客服部',
    deadline: '2024-03-10',
    status: '处理中',
    handler: '刘主管',
    investigation: '经调取监控和询问当事人，确认工作人员当时因身体不适影响了服务态度。',
    solution: '已对当事人进行批评教育，安排调休并补位培训。'
  },
  {
    id: 3,
    code: 'CP-2024-003',
    date: '2024-03-08',
    complainant: '张某某',
    phone: '137****9012',
    type: '检验质量',
    source: '电子邮件',
    summary: '对免疫组化染色结果有疑问',
    description: '患者在外院会诊时，对方病理科对本次免疫组化染色结果提出质疑，建议复核。',
    department: '病理科',
    deadline: '2024-03-15',
    status: '调查中',
    handler: '赵主任',
    investigation: '正在组织技术组复染并进行对照实验。',
    solution: ''
  },
  {
    id: 4,
    code: 'CP-2024-004',
    date: '2024-03-10',
    complainant: '陈某某',
    phone: '136****3456',
    type: '报告差错',
    source: '客户电话',
    summary: '病理报告中患者姓名有误',
    description: '报告上患者姓名与实际不符，怀疑样本混淆或录入错误。',
    department: '病理科',
    deadline: '2024-03-12',
    status: '已关闭',
    handler: '钱医生',
    investigation: '经查系录入时选错患者信息，样本本身无误。',
    solution: '已更正报告并重新发放，对录入人员进行提醒。',
    remarks: '客户接受解释'
  },
  {
    id: 5,
    code: 'CP-2024-005',
    date: '2024-03-12',
    complainant: '刘某某',
    phone: '135****7890',
    type: '服务态度',
    source: '上级转办',
    summary: '电话咨询时被告知无法查询',
    description: '患者家属致电查询报告进度，被告知无法查询且未给出解决方案。',
    department: '客服部',
    deadline: '2024-03-18',
    status: '待接收',
    handler: '',
    investigation: '',
    solution: ''
  },
  {
    id: 6,
    code: 'CP-2024-006',
    date: '2024-03-15',
    complainant: '赵某某',
    phone: '134****2468',
    type: '其他',
    source: '书面信函',
    summary: '对收费项目有疑问',
    description: '患者认为部分收费项目未提前告知，要求解释收费标准。',
    department: '管理部',
    deadline: '2024-03-20',
    status: '已回复',
    handler: '孙经理',
    investigation: '经查收费符合标准，但确实存在未充分告知的情况。',
    solution: '已详细解释收费依据并致歉，承诺完善知情同意流程。',
    remarks: '客户表示理解'
  },
  {
    id: 7,
    code: 'CP-2024-007',
    date: '2024-03-18',
    complainant: '孙某某',
    phone: '133****1357',
    type: '检验质量',
    source: '客户电话',
    summary: '样本拒收理由不充分',
    description: '送检样本被以"固定不充分"为由拒收，但患者认为送检时间符合要求。',
    department: '病理科',
    deadline: '2024-03-25',
    status: '处理中',
    handler: '周技师',
    investigation: '经复核，样本确实固定时间不足，但工作人员解释不到位。',
    solution: '已详细解释固定液要求，协助重新采样。'
  },
  {
    id: 8,
    code: 'CP-2024-008',
    date: '2024-03-20',
    complainant: '周某某',
    phone: '132****9753',
    type: '时间延误',
    source: '电子邮件',
    summary: '冰冻快速病理报告延迟',
    description: '术中冰冻病理报告延迟30分钟，导致手术等待时间延长。',
    department: '病理科',
    deadline: '2024-03-22',
    status: '已关闭',
    handler: '吴主任',
    investigation: '当天同时段多台手术送检，人手不足导致延迟。',
    solution: '已向外科科室致歉，优化冰冻排班制度。',
    remarks: '外科科室接受'
  },
  {
    id: 9,
    code: 'CP-2024-009',
    date: '2024-03-22',
    complainant: '吴某某',
    phone: '131****8642',
    type: '报告差错',
    source: '现场来访',
    summary: '报告临床诊断描述有误',
    description: '报告中的临床诊断描述与送检申请单不符，可能影响诊断判断。',
    department: '病理科',
    deadline: '2024-03-28',
    status: '调查中',
    handler: '郑医生',
    investigation: '正在核查录入流程，初步判断为系统问题。',
    solution: ''
  },
  {
    id: 10,
    code: 'CP-2024-010',
    date: '2024-03-25',
    complainant: '郑某某',
    phone: '130****7531',
    type: '其他',
    source: '客户电话',
    summary: '建议增加报告查询方式',
    description: '建议开通微信公众号查询报告功能，方便患者自助查询。',
    department: '管理部',
    deadline: '2024-04-01',
    status: '已回复',
    handler: '冯主任',
    investigation: '此投诉实为建议，已转信息科评估。',
    solution: '感谢建议，已纳入系统升级计划，预计下季度上线。',
    remarks: '客户表示感谢'
  }
])

// Filtered complaints
const filteredComplaints = computed(() => {
  let result = complaints.value

  if (searchForm.code) {
    result = result.filter(c => c.code.toLowerCase().includes(searchForm.code.toLowerCase()))
  }
  if (searchForm.complainant) {
    result = result.filter(c => c.complainant.includes(searchForm.complainant))
  }
  if (searchForm.type) {
    result = result.filter(c => c.type === searchForm.type)
  }
  if (searchForm.status) {
    result = result.filter(c => c.status === searchForm.status)
  }
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    result = result.filter(c => c.date >= searchForm.dateRange[0] && c.date <= searchForm.dateRange[1])
  }

  total.value = result.length
  
  // Pagination
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return result.slice(start, end)
})

// Available next statuses based on current status
const availableNextStatuses = computed(() => {
  if (!currentComplaint.value) return []
  const status = currentComplaint.value.status
  const flow = ['待接收', '调查中', '处理中', '已回复', '已关闭']
  const currentIndex = flow.indexOf(status)
  if (currentIndex === -1 || currentIndex === flow.length - 1) return []
  return flow.slice(currentIndex + 1)
})

// Can close complaint
const canClose = computed(() => {
  return currentComplaint.value?.status === '已回复'
})

// Get status type for tag
const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    '待接收': 'danger',
    '调查中': 'warning',
    '处理中': 'primary',
    '已回复': 'info',
    '已关闭': 'success'
  }
  return types[status] || 'info'
}

// Get complaint type tag type
const getTypeType = (type: string) => {
  const types: Record<string, string> = {
    '服务态度': 'danger',
    '检验质量': 'warning',
    '报告差错': 'danger',
    '时间延误': 'info',
    '其他': ''
  }
  return types[type] || ''
}

// Get step class for flow display
const getStepClass = (stepValue: string) => {
  if (!currentComplaint.value) return ''
  const flow = ['待接收', '调查中', '处理中', '已回复', '已关闭']
  const currentIndex = flow.indexOf(currentComplaint.value.status)
  const stepIndex = flow.indexOf(stepValue)
  
  if (stepIndex < currentIndex) return 'completed'
  if (stepIndex === currentIndex) return 'active'
  return 'pending'
}

// Update statistics
const updateStatistics = () => {
  statistics.total = complaints.value.length
  statistics.pending = complaints.value.filter(c => c.status === '待接收').length
  statistics.processing = complaints.value.filter(c => ['调查中', '处理中'].includes(c.status)).length
  statistics.resolved = complaints.value.filter(c => c.status === '已关闭').length
}

// Open add dialog
const openAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '登记投诉'
  Object.assign(complaintForm, {
    code: `CP-${new Date().getFullYear()}-${String(complaints.value.length + 1).padStart(3, '0')}`,
    date: new Date().toISOString().split('T')[0],
    complainant: '',
    phone: '',
    type: '',
    source: '客户电话',
    summary: '',
    description: '',
    department: '',
    deadline: '',
    remarks: ''
  })
  dialogVisible.value = true
}

// Open edit dialog
const openEditDialog = (row: Complaint) => {
  isEdit.value = true
  dialogTitle.value = '编辑投诉'
  Object.assign(complaintForm, { ...row })
  dialogVisible.value = true
}

// Open process dialog
const openProcessDialog = (row: Complaint) => {
  currentComplaint.value = row
  Object.assign(processForm, {
    investigator: row.investigator || '',
    investigateDate: row.investigateDate || '',
    investigationProcess: row.investigationProcess || '',
    rootCause: row.rootCause || '',
    solution: row.solution || '',
    result: row.result || '已解决',
    customerFeedback: row.customerFeedback || '满意',
    nextStatus: ''
  })
  processDialogVisible.value = true
}

// View detail
const viewDetail = (row: Complaint) => {
  currentComplaint.value = row
  detailDialogVisible.value = true
}

// Save complaint
const saveComplaint = async () => {
  await complaintFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      if (isEdit.value) {
        const index = complaints.value.findIndex(c => c.id === complaintForm.id)
        if (index !== -1) {
          complaints.value[index] = { ...complaints.value[index], ...complaintForm } as Complaint
        }
        ElMessage.success('修改成功')
      } else {
        const newId = Math.max(...complaints.value.map(c => c.id), 0) + 1
        complaints.value.push({ ...complaintForm, id: newId } as Complaint)
        ElMessage.success('登记成功')
      }
      dialogVisible.value = false
      updateStatistics()
    }
  })
}

// Save process
const saveProcess = () => {
  if (!currentComplaint.value) return
  
  const index = complaints.value.findIndex(c => c.id === currentComplaint.value?.id)
  if (index !== -1) {
    complaints.value[index] = {
      ...complaints.value[index],
      investigator: processForm.investigator,
      investigateDate: processForm.investigateDate,
      investigationProcess: processForm.investigationProcess,
      rootCause: processForm.rootCause,
      solution: processForm.solution,
      result: processForm.result,
      customerFeedback: processForm.customerFeedback,
      status: processForm.nextStatus || complaints.value[index].status,
      handler: processForm.investigator || complaints.value[index].handler
    }
    ElMessage.success('处理记录已保存')
    processDialogVisible.value = false
    updateStatistics()
  }
}

// Close complaint
const closeComplaint = () => {
  ElMessageBox.confirm('确定要关闭此投诉吗？关闭后投诉流程将结束。', '确认关闭', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    if (!currentComplaint.value) return
    const index = complaints.value.findIndex(c => c.id === currentComplaint.value?.id)
    if (index !== -1) {
      complaints.value[index].status = '已关闭'
      ElMessage.success('投诉已关闭')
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
  searchForm.complainant = ''
  searchForm.type = ''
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
.complaint-management {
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
  .resolution-card {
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
