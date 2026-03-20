<template>
  <div class="communication-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-title">
        <h3><el-icon class="header-icon"><ChatDotRound /></el-icon>沟通机制管理</h3>
        <p>CNAS-CL02:2023 Clause 5.4 - 沟通与协调机制</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button class="btn-outline-primary" @click="showMeetingDialog">
          <el-icon><Calendar /></el-icon> 会议安排
        </el-button>
        <el-button type="primary" @click="showAddDialog">
          <el-icon><Plus /></el-icon> 新增沟通
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        :title="'CNAS-CL02:2023 条款要求'"
        :description="'实验室应建立、实施和保持与利益相关方的沟通机制，包括内部沟通和外部沟通，确保质量管理体系的有效性'"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <!-- 页面内容 -->
    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="6">
          <div class="stat-card border-primary" @click="handleStatClick('total')">
            <div class="stat-card-content">
              <div class="stat-icon bg-primary">
                <el-icon><ChatSquare /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.total }}</div>
                <div class="stat-label">总沟通记录</div>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning" @click="handleStatClick('pending')">
            <div class="stat-card-content">
              <div class="stat-icon bg-warning">
                <el-icon><Timer /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.pending }}</div>
                <div class="stat-label">待处理</div>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger" @click="handleStatClick('overdue')">
            <div class="stat-card-content">
              <div class="stat-icon bg-danger">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.overdue }}</div>
                <div class="stat-label">即将逾期</div>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success" @click="handleStatClick('completed')">
            <div class="stat-card-content">
              <div class="stat-icon bg-success">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.completed }}</div>
                <div class="stat-label">本周已完成</div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <div class="filter-bar">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="filters.keyword"
              placeholder="搜索主题/内容..."
              clearable
              :prefix-icon="Search"
            />
          </el-col>
          <el-col :span="4">
            <el-select v-model="filters.type" placeholder="沟通类型" clearable>
              <el-option label="内部沟通" value="INTERNAL" />
              <el-option label="外部沟通" value="EXTERNAL" />
              <el-option label="监管沟通" value="REGULATORY" />
              <el-option label="客户沟通" value="CUSTOMER" />
              <el-option label="紧急沟通" value="EMERGENCY" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="filters.priority" placeholder="优先级" clearable>
              <el-option label="高" value="HIGH" />
              <el-option label="中" value="MEDIUM" />
              <el-option label="低" value="LOW" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="filters.status" placeholder="状态" clearable>
              <el-option label="待处理" value="PENDING" />
              <el-option label="处理中" value="PROCESSING" />
              <el-option label="已完成" value="COMPLETED" />
              <el-option label="已逾期" value="OVERDUE" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" @click="loadCommunications">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilters">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 沟通记录列表 -->
      <el-card class="content-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-tabs v-model="currentView" type="card" class="view-tabs">
              <el-tab-pane name="list">
                <template #label>
                  <span><el-icon><List /></el-icon> 列表视图</span>
                </template>
              </el-tab-pane>
              <el-tab-pane name="calendar">
                <template #label>
                  <span><el-icon><Calendar /></el-icon> 日历视图</span>
                </template>
              </el-tab-pane>
            </el-tabs>
          </div>
        </template>

        <!-- 列表视图 -->
        <div v-show="currentView === 'list'" class="list-view">
          <el-table
            :data="communicationList"
            stripe
            style="width: 100%"
            v-loading="loading"
          >
            <el-table-column label="类型" width="100" align="center">
              <template #default="{ row }">
                <el-tag
                  :class="'type-' + row.communicationType"
                  effect="plain"
                  size="small"
                >
                  {{ typeMap[row.communicationType]?.name || row.communicationType }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="主题" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                <strong>{{ row.subject }}</strong>
              </template>
            </el-table-column>
            <el-table-column label="优先级" width="90" align="center">
              <template #default="{ row }">
                <el-tag
                  :class="'priority-' + row.priorityLevel"
                  size="small"
                >
                  {{ priorityMap[row.priorityLevel] || row.priorityLevel }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="沟通方式" width="100" align="center">
              <template #default="{ row }">
                {{ methodMap[row.communicationMethod] || row.communicationMethod }}
              </template>
            </el-table-column>
            <el-table-column label="目标对象" width="120" align="center">
              <template #default="{ row }">
                {{ targetMap[row.targetType] || row.targetType }}
              </template>
            </el-table-column>
            <el-table-column label="创建时间" width="120" align="center">
              <template #default="{ row }">
                {{ formatDate(row.createTime || row.createdAt) }}
              </template>
            </el-table-column>
            <el-table-column label="需回复" width="80" align="center">
              <template #default="{ row }">
                <el-icon v-if="row.requiresReply || row.needReply" class="text-warning">
                  <CircleCheckFilled />
                </el-icon>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100" align="center">
              <template #default="{ row }">
                <el-tag
                  :class="'status-' + row.status"
                  size="small"
                >
                  {{ statusMap[row.status] || row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120" align="center" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  link
                  size="small"
                  @click="viewCommunication(row)"
                >
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button
                  v-if="row.status !== 'COMPLETED'"
                  type="success"
                  link
                  size="small"
                  @click="handleCommunication(row)"
                >
                  <el-icon><Check /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <div class="pagination-wrapper">
            <span class="pagination-info">共 {{ pagination.total }} 条记录</span>
            <el-pagination
              v-model:current-page="pagination.currentPage"
              v-model:page-size="pagination.pageSize"
              :total="pagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </div>

        <!-- 日历视图 -->
        <div v-show="currentView === 'calendar'" class="calendar-view">
          <div class="calendar-header">
            <h5>{{ calendarMonth }}</h5>
            <el-button-group>
              <el-button @click="changeMonth(-1)">
                <el-icon><ArrowLeft /></el-icon>
              </el-button>
              <el-button @click="goToToday">今天</el-button>
              <el-button @click="changeMonth(1)">
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </el-button-group>
          </div>
          <div class="calendar-weekdays">
            <div class="weekday">日</div>
            <div class="weekday">一</div>
            <div class="weekday">二</div>
            <div class="weekday">三</div>
            <div class="weekday">四</div>
            <div class="weekday">五</div>
            <div class="weekday">六</div>
          </div>
          <div class="calendar-grid">
            <div
              v-for="(day, index) in calendarDays"
              :key="index"
              class="calendar-day"
              :class="{
                'bg-light': !day.isCurrentMonth,
                'is-today': day.isToday,
                'has-event': day.hasEvent
              }"
            >
              <div class="day-number" :class="{ 'text-primary': day.isToday }">
                {{ day.date }}
              </div>
              <div v-if="day.hasEvent" class="day-events">
                <span class="meeting-dot bg-primary"></span>
                <small class="text-muted">质量会议</small>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑沟通模态框 -->
    <el-dialog
      v-model="dialogVisible"
      title="新增沟通记录"
      width="800px"
      :close-on-click-modal="false"
      class="communication-dialog"
    >
      <template #header>
        <div class="dialog-header">
          <el-icon class="dialog-icon"><ChatDotRound /></el-icon>
          <span>新增沟通记录</span>
        </div>
      </template>
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="120px"
        class="communication-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="沟通类型" prop="communicationType">
              <el-select v-model="form.communicationType" placeholder="请选择沟通类型" style="width: 100%">
                <el-option label="内部沟通" value="INTERNAL" />
                <el-option label="外部沟通" value="EXTERNAL" />
                <el-option label="监管沟通" value="REGULATORY" />
                <el-option label="客户沟通" value="CUSTOMER" />
                <el-option label="紧急沟通" value="EMERGENCY" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priorityLevel">
              <el-select v-model="form.priorityLevel" placeholder="请选择优先级" style="width: 100%">
                <el-option label="高" value="HIGH" />
                <el-option label="中" value="MEDIUM" />
                <el-option label="低" value="LOW" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="主题" prop="subject">
          <el-input v-model="form.subject" placeholder="请输入沟通主题" />
        </el-form-item>
        <el-form-item label="沟通内容">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="4"
            placeholder="请输入沟通内容"
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="沟通方式">
              <el-select v-model="form.communicationMethod" placeholder="请选择沟通方式" style="width: 100%">
                <el-option label="会议" value="MEETING" />
                <el-option label="邮件" value="EMAIL" />
                <el-option label="电话" value="PHONE" />
                <el-option label="备忘录" value="MEMO" />
                <el-option label="报告" value="REPORT" />
                <el-option label="通知" value="NOTICE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="目标对象类型">
              <el-select v-model="form.targetType" placeholder="请选择目标对象类型" style="width: 100%">
                <el-option label="内部员工" value="INTERNAL_STAFF" />
                <el-option label="部门" value="DEPARTMENT" />
                <el-option label="管理层" value="MANAGEMENT" />
                <el-option label="外部机构" value="EXTERNAL_ORG" />
                <el-option label="客户" value="CUSTOMER" />
                <el-option label="监管部门" value="REGULATOR" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="具体对象">
              <el-input
                v-model="form.targetName"
                placeholder="部门名称/人员姓名/机构名称"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发起人" prop="initiatorId">
              <el-select v-model="form.initiatorId" placeholder="选择发起人" style="width: 100%">
                <el-option
                  v-for="person in personnelList"
                  :key="person.id"
                  :label="person.name + ' - ' + person.position"
                  :value="person.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item>
          <el-checkbox v-model="form.requiresReply">需要回复</el-checkbox>
        </el-form-item>
        <el-row :gutter="16" v-if="form.requiresReply">
          <el-col :span="12">
            <el-form-item label="回复截止日期">
              <el-date-picker
                v-model="form.replyDeadline"
                type="date"
                placeholder="选择回复截止日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="沟通日期">
          <el-date-picker
            v-model="form.communicationDate"
            type="date"
            placeholder="选择沟通日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveCommunication">
            <el-icon><Check /></el-icon> 保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 会议安排模态框 -->
    <el-dialog
      v-model="meetingDialogVisible"
      title="定期会议安排"
      width="600px"
      class="meeting-dialog"
    >
      <template #header>
        <div class="dialog-header">
          <el-icon class="dialog-icon"><Calendar /></el-icon>
          <span>定期会议安排</span>
        </div>
      </template>
      <div class="meeting-list">
        <div
          v-for="(meeting, index) in meetingList"
          :key="index"
          class="meeting-item"
        >
          <div class="meeting-info">
            <h6>{{ meeting.name }}</h6>
            <p class="text-muted">{{ meeting.description }}</p>
          </div>
          <el-tag :type="meeting.status === '已安排' ? 'primary' : 'info'" size="small">
            {{ meeting.status }}
          </el-tag>
        </div>
      </div>
    </el-dialog>

    <!-- 查看详情模态框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="沟通详情"
      width="600px"
    >
      <el-descriptions :column="2" border v-if="currentRow">
        <el-descriptions-item label="主题" :span="2">{{ currentRow.subject }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          {{ typeMap[currentRow.communicationType]?.name || currentRow.communicationType }}
        </el-descriptions-item>
        <el-descriptions-item label="发起人">{{ currentRow.initiatorName }}</el-descriptions-item>
        <el-descriptions-item label="沟通方式">
          {{ methodMap[currentRow.communicationMethod] || currentRow.communicationMethod }}
        </el-descriptions-item>
        <el-descriptions-item label="目标对象">
          {{ targetMap[currentRow.targetType] || currentRow.targetType }}
        </el-descriptions-item>
        <el-descriptions-item label="优先级">
          {{ priorityMap[currentRow.priorityLevel] || currentRow.priorityLevel }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :class="'status-' + currentRow.status" size="small">
            {{ statusMap[currentRow.status] || currentRow.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="需回复">
          {{ (currentRow.requiresReply || currentRow.needReply) ? '是' : '否' }}
        </el-descriptions-item>
        <el-descriptions-item label="沟通内容" :span="2">
          {{ currentRow.content || '无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ChatDotRound,
  ArrowLeft,
  Calendar,
  Plus,
  Search,
  RefreshRight,
  List,
  ChatSquare,
  Timer,
  Warning,
  CircleCheck,
  View,
  Check,
  CircleCheckFilled,
  ArrowRight
} from '@element-plus/icons-vue'
const router = useRouter()

// 数据映射
const typeMap: Record<string, { name: string; class: string }> = {
  INTERNAL: { name: '内部', class: 'type-INTERNAL' },
  EXTERNAL: { name: '外部', class: 'type-EXTERNAL' },
  REGULATORY: { name: '监管', class: 'type-REGULATORY' },
  CUSTOMER: { name: '客户', class: 'type-CUSTOMER' },
  EMERGENCY: { name: '紧急', class: 'type-EMERGENCY' }
}

const methodMap: Record<string, string> = {
  MEETING: '会议',
  EMAIL: '邮件',
  PHONE: '电话',
  MEMO: '备忘录',
  REPORT: '报告',
  NOTICE: '通知'
}

const targetMap: Record<string, string> = {
  INTERNAL_STAFF: '内部员工',
  DEPARTMENT: '部门',
  MANAGEMENT: '管理层',
  EXTERNAL_ORG: '外部机构',
  CUSTOMER: '客户',
  REGULATOR: '监管部门',
  SUPPLIER: '供应商',
  PATIENT: '患者',
  GROUP: '小组'
}

const priorityMap: Record<string, string> = {
  HIGH: '高',
  MEDIUM: '中',
  LOW: '低',
  NORMAL: '中',
  URGENT: '高'
}

const statusMap: Record<string, string> = {
  PENDING: '待处理',
  PROCESSING: '处理中',
  COMPLETED: '已完成',
  OVERDUE: '已逾期'
}

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const meetingDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const currentView = ref('list')
const currentRow = ref<any>(null)
const formRef = ref()

const statistics = reactive({
  total: 0,
  pending: 0,
  overdue: 0,
  completed: 0
})

const filters = reactive({
  keyword: '',
  type: '',
  priority: '',
  status: ''
})

const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

const form = reactive({
  communicationType: 'INTERNAL',
  priorityLevel: 'MEDIUM',
  subject: '',
  content: '',
  communicationMethod: 'MEETING',
  targetType: 'INTERNAL_STAFF',
  targetName: '',
  initiatorId: null as number | null,
  requiresReply: false,
  replyDeadline: '',
  communicationDate: ''
})

const formRules = {
  communicationType: [{ required: true, message: '请选择沟通类型', trigger: 'change' }],
  priorityLevel: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  subject: [{ required: true, message: '请输入沟通主题', trigger: 'blur' }],
  initiatorId: [{ required: true, message: '请选择发起人', trigger: 'change' }]
}

// 日历相关
const currentMonth = ref(new Date())

const calendarMonth = computed(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth() + 1
  return `${year}年${month}月`
})

const calendarDays = computed(() => {
  const year = currentMonth.value.getFullYear()
  const month = currentMonth.value.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const today = new Date()

  const days = []

  // 填充月初空白
  for (let i = 0; i < firstDay; i++) {
    days.push({ date: '', isCurrentMonth: false, isToday: false, hasEvent: false })
  }

  // 填充日期
  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = today.getDate() === day &&
                   today.getMonth() === month &&
                   today.getFullYear() === year
    // 模拟每7天有会议
    const hasEvent = day % 7 === 3
    days.push({ date: day, isCurrentMonth: true, isToday, hasEvent })
  }

  return days
})

// 模拟数据
const mockPersonnel = [
  { id: 1, name: '张主任', position: '主任医师' },
  { id: 2, name: '李副主任', position: '副主任医师' },
  { id: 3, name: '王医生', position: '主治医师' },
  { id: 4, name: '刘技师', position: '主管技师' },
  { id: 5, name: '周质控', position: '质控员' }
]

const personnelList = ref(mockPersonnel)

const meetingList = [
  {
    name: '管理评审会议',
    description: '频率：每年一次 | 参与：管理层、质量负责人、技术负责人',
    status: '已安排'
  },
  {
    name: '内部审核会议',
    description: '频率：每年一次 | 参与：审核组、被审核部门',
    status: '已安排'
  },
  {
    name: '质量改进会议',
    description: '频率：每季度 | 参与：质量负责人、各部门代表',
    status: '已安排'
  },
  {
    name: '安全委员会会议',
    description: '频率：每季度 | 参与：安全负责人、实验室人员',
    status: '待安排'
  }
]

const communicationList = ref<any[]>([])

// 初始化模拟数据
function initMockData() {
  const saved = localStorage.getItem('mockCommunications')
  if (saved) {
    return JSON.parse(saved)
  }

  const defaultData = [
    {
      id: 1,
      communicationType: 'INTERNAL',
      communicationMethod: 'MEETING',
      subject: '月度质量例会',
      targetObject: '病理科全体成员',
      targetType: 'DEPARTMENT',
      initiatorName: '张主任',
      content: '讨论本月质控指标及改进措施',
      priorityLevel: 'NORMAL',
      status: 'COMPLETED',
      createdAt: '2024-03-15T09:00:00',
      replyDeadline: '2024-03-15',
      needReply: false
    },
    {
      id: 2,
      communicationType: 'EXTERNAL',
      communicationMethod: 'EMAIL',
      subject: '设备维修进度确认',
      targetObject: '设备供应商',
      targetType: 'SUPPLIER',
      initiatorName: '李工程师',
      content: '确认切片机维修完成时间及验收安排',
      priorityLevel: 'HIGH',
      status: 'PENDING',
      createdAt: '2024-03-20T14:30:00',
      replyDeadline: '2024-03-25',
      needReply: true
    },
    {
      id: 3,
      communicationType: 'REGULATORY',
      communicationMethod: 'REPORT',
      subject: 'CNAS年度监督评审报告',
      targetObject: '认可委评审组',
      targetType: 'REGULATOR',
      initiatorName: '王质控员',
      content: '提交年度监督评审所需资料',
      priorityLevel: 'URGENT',
      status: 'PENDING',
      createdAt: '2024-03-22T10:00:00',
      replyDeadline: '2024-03-30',
      needReply: true
    },
    {
      id: 4,
      communicationType: 'CUSTOMER',
      communicationMethod: 'PHONE',
      subject: '检验结果咨询',
      targetObject: '患者家属',
      targetType: 'PATIENT',
      initiatorName: '刘医生',
      content: '解答患者关于病理报告疑问',
      priorityLevel: 'HIGH',
      status: 'COMPLETED',
      createdAt: '2024-03-18T16:20:00',
      replyDeadline: '2024-03-18',
      needReply: false
    },
    {
      id: 5,
      communicationType: 'INTERNAL',
      communicationMethod: 'MEMO',
      subject: '新设备操作规程培训',
      targetObject: '技术员组',
      targetType: 'GROUP',
      initiatorName: '陈技师长',
      content: '组织新脱水机操作培训',
      priorityLevel: 'NORMAL',
      status: 'COMPLETED',
      createdAt: '2024-03-10T11:00:00',
      replyDeadline: '2024-03-12',
      needReply: true
    }
  ]

  localStorage.setItem('mockCommunications', JSON.stringify(defaultData))
  return defaultData
}

// 方法
function goBack() {
  router.back()
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

function loadStatistics() {
  const mockData = initMockData()
  statistics.total = mockData.length
  statistics.pending = mockData.filter((c: any) => c.status === 'PENDING').length
  statistics.overdue = mockData.filter((c: any) => {
    return c.status === 'PENDING' && c.replyDeadline && new Date(c.replyDeadline) < new Date()
  }).length
  statistics.completed = mockData.filter((c: any) => c.status === 'COMPLETED').length
}

function loadCommunications() {
  loading.value = true

  const mockData = initMockData()
  let filtered = [...mockData]

  if (filters.type) {
    filtered = filtered.filter((c: any) => c.communicationType === filters.type)
  }
  if (filters.priority) {
    filtered = filtered.filter((c: any) => c.priorityLevel === filters.priority)
  }
  if (filters.status) {
    filtered = filtered.filter((c: any) => c.status === filters.status)
  }
  if (filters.keyword) {
    filtered = filtered.filter((c: any) =>
      c.subject?.includes(filters.keyword) ||
      c.content?.includes(filters.keyword)
    )
  }

  // 分页
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  communicationList.value = filtered.slice(start, end)
  pagination.total = filtered.length

  setTimeout(() => {
    loading.value = false
  }, 300)
}

function resetFilters() {
  filters.keyword = ''
  filters.type = ''
  filters.priority = ''
  filters.status = ''
  pagination.currentPage = 1
  loadCommunications()
}

function handleSizeChange(val: number) {
  pagination.pageSize = val
  loadCommunications()
}

function handleCurrentChange(val: number) {
  pagination.currentPage = val
  loadCommunications()
}

function showAddDialog() {
  // 重置表单
  Object.assign(form, {
    communicationType: 'INTERNAL',
    priorityLevel: 'MEDIUM',
    subject: '',
    content: '',
    communicationMethod: 'MEETING',
    targetType: 'INTERNAL_STAFF',
    targetName: '',
    initiatorId: null,
    requiresReply: false,
    replyDeadline: '',
    communicationDate: new Date().toISOString().split('T')[0]
  })
  dialogVisible.value = true
}

function showMeetingDialog() {
  meetingDialogVisible.value = true
}

function saveCommunication() {
  formRef.value?.validate((valid: boolean) => {
    if (!valid) return

    const mockData = initMockData()
    const newCommunication = {
      id: Date.now(),
      communicationType: form.communicationType,
      priorityLevel: form.priorityLevel,
      subject: form.subject,
      content: form.content,
      communicationMethod: form.communicationMethod,
      targetType: form.targetType,
      targetObject: form.targetName,
      initiatorName: mockPersonnel.find(p => p.id === form.initiatorId)?.name || '未知',
      requiresReply: form.requiresReply,
      replyDeadline: form.replyDeadline,
      communicationDate: form.communicationDate,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    }

    mockData.push(newCommunication)
    localStorage.setItem('mockCommunications', JSON.stringify(mockData))

    dialogVisible.value = false
    ElMessage.success('创建成功')
    loadCommunications()
    loadStatistics()
  })
}

function viewCommunication(row: any) {
  currentRow.value = row
  detailDialogVisible.value = true
}

async function handleCommunication(row: any) {
  try {
    await ElMessageBox.confirm('确认处理该沟通记录？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const mockData = initMockData()
    const index = mockData.findIndex((c: any) => c.id === row.id)
    if (index !== -1) {
      mockData[index].status = 'COMPLETED'
      mockData[index].handlingDate = new Date().toISOString().split('T')[0]
      mockData[index].handlingResult = '已处理'
      localStorage.setItem('mockCommunications', JSON.stringify(mockData))
      ElMessage.success('处理成功')
      loadCommunications()
      loadStatistics()
    }
  } catch {
    // 取消操作
  }
}

function changeMonth(delta: number) {
  const newDate = new Date(currentMonth.value)
  newDate.setMonth(newDate.getMonth() + delta)
  currentMonth.value = newDate
}

function goToToday() {
  currentMonth.value = new Date()
}

function handleStatClick(type: string) {
  if (type === 'pending') {
    filters.status = 'PENDING'
  } else if (type === 'overdue') {
    filters.status = 'PENDING'
  } else if (type === 'completed') {
    filters.status = 'COMPLETED'
  } else {
    filters.status = ''
  }
  loadCommunications()
}

onMounted(() => {
  loadStatistics()
  loadCommunications()
})
</script>

<style scoped lang="scss">
// 明亮医疗科技风格配色
$medical-primary: #0077b6;
$medical-secondary: #00b4d8;
$medical-accent: #48cae4;
$medical-light: #e6f4f9;
$medical-bg: #f0f5f9;

.communication-management {
  min-height: 100vh;
  background-color: $medical-bg;

  // 渐变头部 - 医疗科技蓝
  .page-header {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 50%, #48cae4 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4px 16px rgba(0, 119, 182, 0.25);
    position: relative;
    overflow: hidden;

    // 装饰性光晕效果
    &::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -10%;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
    }

    .header-title {
      h3 {
        margin: 0;
        font-weight: 600;
        font-size: 1.5rem;
        display: flex;
        align-items: center;
        gap: 8px;
        text-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
      }

      .header-icon {
        font-size: 1.5rem;
        color: #e6f4f9;
      }
    }

    .header-actions {
      display: flex;
      gap: 8px;

      .btn-outline-light {
        background: rgba(255, 255, 255, 0.95);
        border: 1px solid rgba(255, 255, 255, 0.9);
        color: #0077b6;
        font-weight: 500;

        &:hover {
          background: white;
          color: #005a8c;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
      }

      .btn-outline-primary {
        background: rgba(255, 255, 255, 0.95);
        border: 1px solid rgba(255, 255, 255, 0.9);
        color: #0077b6;
        font-weight: 500;

        &:hover {
          background: white;
          color: #005a8c;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
      }

      .el-button--primary {
        background: #004d7a;
        border-color: #004d7a;
        color: white;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);

        &:hover {
          background: #003d5c;
          border-color: #003d5c;
        }
      }
    }
  }

  // CNAS条款提示条
  .cnas-notice {
    padding: 16px 24px 0;
    background-color: $medical-bg;
  }

  // 页面内容
  .page-content {
    padding: 16px 24px;
  }

  // 统计卡片 - 添加顶部渐变条
  .stat-cards {
    margin-bottom: 16px;

    .stat-card {
      background: white;
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid rgba(0, 119, 182, 0.08);
      cursor: pointer;
      transition: all 0.25s ease;
      position: relative;
      overflow: hidden;

      // 顶部渐变条
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 4px;
        background: linear-gradient(90deg, #0077b6 0%, #00b4d8 100%);
      }

      &:hover {
        border-color: $medical-primary;
        box-shadow: 0 8px 24px rgba(0, 119, 182, 0.15);
        transform: translateY(-2px);
      }

      &.border-primary::before {
        background: linear-gradient(90deg, #0077b6 0%, #00b4d8 100%);
      }

      &.border-warning::before {
        background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
      }

      &.border-danger::before {
        background: linear-gradient(90deg, #dc2626 0%, #ef4444 100%);
      }

      &.border-success::before {
        background: linear-gradient(90deg, #059669 0%, #10b981 100%);
      }

      .stat-card-content {
        display: flex;
        align-items: center;

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 16px;
          font-size: 24px;

          &.bg-primary {
            background-color: rgba(0, 119, 182, 0.1);
            color: #0077b6;
          }

          &.bg-warning {
            background-color: rgba(245, 158, 11, 0.1);
            color: #f59e0b;
          }

          &.bg-danger {
            background-color: rgba(220, 38, 38, 0.1);
            color: #dc2626;
          }

          &.bg-success {
            background-color: rgba(5, 150, 105, 0.1);
            color: #059669;
          }
        }

        .stat-info {
          .stat-value {
            font-size: 2rem;
            font-weight: 700;
            color: $medical-primary;
          }

          .stat-label {
            color: #6c757d;
            font-size: 0.875rem;
            margin-top: 0.25rem;
          }
        }
      }
    }
  }

  // 筛选栏 - 医疗科技风格
  .filter-bar {
    background: white;
    padding: 16px;
    border-radius: 12px;
    margin-bottom: 16px;
    border: 1px solid rgba(0, 119, 182, 0.08);
    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.06);
  }

  // 内容卡片
  .content-card {
    background: white;
    border-radius: 12px;
    border: 1px solid #e8ecf1;
    transition: all 0.25s ease;
    overflow: hidden;
    
    &:hover {
      border-color: $medical-primary;
      box-shadow: 0 8px 24px rgba(0, 119, 182, 0.15);
    }

    :deep(.el-card__header) {
      background: #f8f9fa;
      padding: 0;
      border-bottom: 1px solid #e9ecef;
    }

    .card-header {
      padding: 0;

      .view-tabs {
        :deep(.el-tabs__header) {
          margin: 0;
          border: none;
        }

        :deep(.el-tabs__nav) {
          border: none;
        }

        :deep(.el-tabs__item) {
          border: none;
          height: 48px;
          line-height: 48px;
          padding: 0 20px;
          color: #666;
          font-weight: 500;

          &.is-active {
            color: $medical-primary;
            border-bottom: 2px solid $medical-primary;
            background: white;
          }

          &:hover {
            color: $medical-primary;
          }
        }

        :deep(.el-tabs__nav-wrap::after) {
          display: none;
        }
      }
    }

    // 列表视图
    .list-view {
      padding: 16px;

      // 类型标签样式 - 医疗科技风格
      :deep(.type-INTERNAL) {
        background-color: rgba(0, 119, 182, 0.1);
        color: #0077b6;
        border: 1px solid rgba(0, 119, 182, 0.2);
      }

      :deep(.type-EXTERNAL) {
        background-color: rgba(0, 180, 216, 0.1);
        color: #00b4d8;
        border: 1px solid rgba(0, 180, 216, 0.2);
      }

      :deep(.type-REGULATORY) {
        background-color: rgba(123, 31, 162, 0.1);
        color: #7b1fa2;
        border: 1px solid rgba(123, 31, 162, 0.2);
      }

      :deep(.type-CUSTOMER) {
        background-color: rgba(5, 150, 105, 0.1);
        color: #059669;
        border: 1px solid rgba(5, 150, 105, 0.2);
      }

      :deep(.type-EMERGENCY) {
        background-color: rgba(220, 38, 38, 0.1);
        color: #dc2626;
        border: 1px solid rgba(220, 38, 38, 0.2);
      }

      // 优先级标签
      :deep(.priority-HIGH) {
        background: #fef2f2;
        color: #dc2626;
        border: 1px solid rgba(220, 38, 38, 0.2);
      }

      :deep(.priority-MEDIUM),
      :deep(.priority-NORMAL) {
        background: #fffbeb;
        color: #d97706;
        border: 1px solid rgba(217, 119, 6, 0.2);
      }

      :deep(.priority-LOW) {
        background: #f0fdf4;
        color: #16a34a;
        border: 1px solid rgba(22, 163, 74, 0.2);
      }

      // 状态标签
      :deep(.status-PENDING) {
        background: #fef3c7;
        color: #92400e;
        border: 1px solid rgba(146, 64, 14, 0.2);
      }

      :deep(.status-PROCESSING) {
        background: #dbeafe;
        color: #1e40af;
        border: 1px solid rgba(30, 64, 175, 0.2);
      }

      :deep(.status-COMPLETED) {
        background: #d1fae5;
        color: #065f46;
        border: 1px solid rgba(6, 95, 70, 0.2);
      }

      :deep(.status-OVERDUE) {
        background: #fee2e2;
        color: #991b1b;
        border: 1px solid rgba(153, 27, 27, 0.2);
      }

      .pagination-wrapper {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid #e9ecef;

        .pagination-info {
          color: #909399;
          font-size: 14px;
        }
      }
    }

    // 日历视图
    .calendar-view {
      padding: 16px;

      .calendar-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;

        h5 {
          margin: 0;
          font-size: 1.1rem;
        }
      }

      .calendar-weekdays {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        text-align: center;
        font-weight: bold;
        margin-bottom: 8px;

        .weekday {
          padding: 8px;
        }
      }

      .calendar-grid {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 8px;

        .calendar-day {
          min-height: 100px;
          border: 1px solid #e5e7eb;
          border-radius: 4px;
          padding: 8px;
          background: white;

          &:hover {
            background: #f9fafb;
          }

          &.bg-light {
            background: #f3f4f6;
          }

          &.is-today {
            background: rgba(0, 119, 182, 0.1);

            .day-number {
              color: $medical-primary;
              font-weight: bold;
            }
          }

          .day-number {
            font-weight: 500;
            margin-bottom: 4px;
          }

          .day-events {
            margin-top: 4px;

            .meeting-dot {
              width: 8px;
              height: 8px;
              border-radius: 50%;
              display: inline-block;
              margin-right: 4px;

              &.bg-primary {
                background: $medical-primary;
              }
            }
          }
        }
      }
    }
  }

  // 对话框样式 - 医疗科技风格
  .communication-dialog,
  .meeting-dialog {
    :deep(.el-dialog__header) {
      margin: 0;
      padding: 16px 20px;
      background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
      border-bottom: none;

      .el-dialog__title {
        color: white;
        font-weight: 600;
      }
    }

    :deep(.el-dialog__headerbtn) {
      top: 16px;
      right: 16px;

      .el-dialog__close {
        color: white;

        &:hover {
          color: #e6f4f9;
        }
      }
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;

      .dialog-icon {
        color: white;
        font-size: 20px;
      }
    }

    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
  }

  // 会议列表
  .meeting-list {
    .meeting-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      margin-bottom: 12px;

      &:last-child {
        margin-bottom: 0;
      }

      .meeting-info {
        h6 {
          margin: 0 0 4px 0;
          font-size: 1rem;
        }

        p {
          margin: 0;
          font-size: 0.875rem;
        }
      }
    }
  }

  // 通用样式
  .text-warning {
    color: #f59e0b;
  }

  .text-muted {
    color: #6c757d;
  }

  .text-primary {
    color: $medical-primary;
  }

  // Element Plus 按钮主色覆盖 - 医疗科技蓝
  :deep(.el-button--primary) {
    --el-button-bg-color: #0077b6;
    --el-button-border-color: #0077b6;
    --el-button-hover-bg-color: #005a8c;
    --el-button-hover-border-color: #005a8c;
  }
}
</style>
