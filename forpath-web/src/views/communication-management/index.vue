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
        <el-button type="primary" @click="showAddDialog" class="btn-primary-custom">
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
                  {{ TYPE_MAP[row.communicationType]?.name || row.communicationType }}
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
                  {{ PRIORITY_MAP[row.priorityLevel] || row.priorityLevel }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="沟通方式" width="100" align="center">
              <template #default="{ row }">
                {{ METHOD_MAP[row.communicationMethod] || row.communicationMethod }}
              </template>
            </el-table-column>
            <el-table-column label="目标对象" width="120" align="center">
              <template #default="{ row }">
                {{ TARGET_MAP[row.targetType] || row.targetType }}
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
                  {{ STATUS_MAP[row.status] || row.status }}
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
          {{ TYPE_MAP[currentRow.communicationType]?.name || currentRow.communicationType }}
        </el-descriptions-item>
        <el-descriptions-item label="发起人">{{ currentRow.initiatorName }}</el-descriptions-item>
        <el-descriptions-item label="沟通方式">
          {{ METHOD_MAP[currentRow.communicationMethod] || currentRow.communicationMethod }}
        </el-descriptions-item>
        <el-descriptions-item label="目标对象">
          {{ TARGET_MAP[currentRow.targetType] || currentRow.targetType }}
        </el-descriptions-item>
        <el-descriptions-item label="优先级">
          {{ PRIORITY_MAP[currentRow.priorityLevel] || currentRow.priorityLevel }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :class="'status-' + currentRow.status" size="small">
            {{ STATUS_MAP[currentRow.status] || currentRow.status }}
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
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  ChatDotRound, ArrowLeft, Calendar, Plus, Search, RefreshRight,
  List, ChatSquare, Timer, Warning, CircleCheck, View, Check,
  CircleCheckFilled, ArrowRight
} from '@element-plus/icons-vue'

// Composables
import {
  useCommunicationData,
  useCommunicationForm,
  useMeetingDialog,
  useDetailDialog
} from './composables'

// API
import { communicationApi } from './api/communication'

// Utils
import {
  TYPE_MAP, METHOD_MAP, TARGET_MAP, PRIORITY_MAP, STATUS_MAP,
  formatDate
} from './utils'
import request from '@/utils/request'

const router = useRouter()

// ===== 数据管理 =====
const {
  loading,
  communicationList,
  currentView,
  filters,
  pagination,
  statistics,
  personnelList,
  calendarMonth,
  calendarDays,
  loadCommunications,
  loadStatistics,
  handleSizeChange,
  handleCurrentChange,
  resetFilters,
  changeMonth,
  goToToday,
  handleStatClick,
  initMockData,
  initData
} = useCommunicationData()

const loadData = async () => {
  try {
    const res: any = await request.get('/internal/page-data/communication-management')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      communicationList.value = res.data
    } else {
      initData()
    }
  } catch (e) {
    initData()
  }
}

const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/communication-management', communicationList.value)
  } catch (e) {
    console.error('保存数据失败', e)
  }
}

// ===== 表单管理 =====
const {
  dialogVisible,
  formRef,
  form,
  formRules,
  showAddDialog,
  saveCommunication
} = useCommunicationForm(initMockData, () => {
  loadCommunications()
  loadStatistics()
}, saveToBackend)

// ===== 会议对话框 =====
const {
  meetingDialogVisible,
  meetingList,
  showMeetingDialog
} = useMeetingDialog()

// ===== 详情对话框 =====
const {
  detailDialogVisible,
  currentRow,
  viewCommunication
} = useDetailDialog()

// ===== 处理沟通 =====
const handleCommunication = async (row: any) => {
  try {
    await ElMessageBox.confirm('确认处理该沟通记录？', '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 使用 API 更新沟通记录状态
    const res: any = await communicationApi.update(row.id, {
      status: 'COMPLETED',
      handlingDate: new Date().toISOString().split('T')[0],
      handlingResult: '已处理'
    })
    
    if (res.code === 200) {
      ElMessage.success('处理成功')
      loadCommunications()
      loadStatistics()
      await saveToBackend()
    } else {
      ElMessage.error(res.message || '处理失败')
    }
  } catch {
    // 取消操作
  }
}

// ===== 导航 =====
const goBack = () => {
  router.back()
}

// ===== 初始化 =====
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
// 明亮医疗科技风格配色
$medical-primary: var(--medical-blue);
$medical-secondary: var(--medical-blue-light);
$medical-accent: var(--medical-blue-lighter);
$medical-light: #e6f4f9;
$medical-bg: #f0f5f9;

.communication-management {
  min-height: 100vh;
  background-color: $medical-bg;

  // 渐变头部 - 医疗科技蓝
  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4px 16px rgba(var(--medical-blue-rgb), 0.25);
    position: relative;
    overflow: hidden;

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
      position: relative;
      z-index: 1;

      h3 {
        margin: 0;
        font-weight: 600;
        font-size: 1.6rem;
        display: flex;
        align-items: center;
        gap: 10px;
        text-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      p {
        margin: 0.5rem 0 0 0;
        opacity: 0.95;
        font-size: 0.95rem;
        font-weight: 400;
        letter-spacing: 0.3px;
      }
    }

    .header-icon {
      font-size: 1.6rem;
      filter: drop-shadow(0 2px 2px rgba(0,0,0,0.1));
    }

    .header-actions {
      display: flex;
      gap: 12px;
      position: relative;
      z-index: 1;
    }
  }

  // 按钮样式
  .btn-outline-light {
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.9);
    color: var(--medical-blue);
    font-weight: 500;

    &:hover {
      background: white;
      color: #005a8c;
      border-color: white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
  }

  .btn-outline-primary {
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.9);
    color: var(--medical-blue);
    font-weight: 500;

    &:hover {
      background: white;
      color: #005a8c;
      border-color: white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
  }

  .btn-primary-custom {
    background: var(--medical-blue-dark);
    color: white;
    border: 1px solid var(--medical-blue-dark);
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);

    &:hover {
      background: #003d5c;
      border-color: #003d5c;
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(0,0,0,0.25);
    }
  }

  // CNAS提示条
  .cnas-notice {
    padding: 16px 24px 0;

    :deep(.el-alert) {
      background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.08) 0%, rgba(var(--medical-blue-light-rgb), 0.08) 100%);
      border: 1px solid rgba(var(--medical-blue-rgb), 0.15);
      border-radius: 12px;

      .el-alert__title {
        font-weight: 600;
        color: $medical-primary;
      }

      .el-alert__description {
        margin-top: 8px;
        color: #4a5568;
      }
    }
  }

  // 页面内容
  .page-content {
    padding: 1.5rem;
    max-width: 1600px;
    margin: 0 auto;
  }

  // 统计卡片
  .stat-cards {
    margin-bottom: 1.5rem;
  }

  .stat-card {
    background: white;
    border-radius: 16px;
    padding: 1.5rem;
    border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
    box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.06);
    transition: all 0.3s ease;
    cursor: pointer;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: linear-gradient(90deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    }

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.12);
      border-color: rgba(var(--medical-blue-rgb), 0.15);
    }

    &.border-primary::before {
      background: linear-gradient(90deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    }

    &.border-warning::before {
      background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
    }

    &.border-danger::before {
      background: linear-gradient(90deg, #ef4444 0%, #f87171 100%);
    }

    &.border-success::before {
      background: linear-gradient(90deg, #00b894 0%, #00d4aa 100%);
    }
  }

  .stat-card-content {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;

    &.bg-primary {
      background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
      color: $medical-primary;
    }

    &.bg-warning {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      color: #f59e0b;
    }

    &.bg-danger {
      background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
      color: #ef4444;
    }

    &.bg-success {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      color: #00b894;
    }
  }

  .stat-info {
    flex: 1;
  }

  .stat-value {
    font-size: 2rem;
    font-weight: 700;
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .stat-label {
    color: #64748b;
    font-size: 0.9rem;
    margin-top: 0.25rem;
    font-weight: 500;
  }

  // 筛选栏
  .filter-bar {
    background: white;
    padding: 1.25rem;
    border-radius: 16px;
    margin-bottom: 1.5rem;
    border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
    box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.04);
  }

  // 内容卡片
  .content-card {
    border-radius: 16px;
    border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
    box-shadow: 0 4px 16px rgba(var(--medical-blue-rgb), 0.05);

    :deep(.el-card__header) {
      background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
      padding: 12px 20px;
      border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.1);
      border-radius: 16px 16px 0 0;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .view-tabs {
      :deep(.el-tabs__header) {
        margin: 0;
        border-bottom: none;
      }

      :deep(.el-tabs__item) {
        border-radius: 8px;
        margin-right: 8px;
        transition: all 0.3s ease;

        &.is-active {
          background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
          color: white;
          border-color: transparent;
        }

        &:hover:not(.is-active) {
          color: $medical-primary;
          background: rgba(var(--medical-blue-rgb), 0.05);
        }
      }

      :deep(.el-tabs__nav) {
        border: none;
      }
    }
  }

  // 列表视图
  .list-view {
    .el-table {
      :deep(thead th) {
        background: #f8fafc;
        font-weight: 600;
        color: #475569;
        border-bottom: 2px solid #e2e8f0;
      }

      :deep(tbody td) {
        border-bottom: 1px solid #f1f5f9;
      }

      :deep(.el-table__row:hover) {
        background: #f8fafc;
      }
    }
  }

  // 类型标签样式
  .type-INTERNAL {
    background: rgba(var(--medical-blue-rgb), 0.1);
    border-color: rgba(var(--medical-blue-rgb), 0.3);
    color: var(--medical-blue);
  }

  .type-EXTERNAL {
    background: rgba(0, 184, 148, 0.1);
    border-color: rgba(0, 184, 148, 0.3);
    color: #00b894;
  }

  .type-REGULATORY {
    background: rgba(245, 158, 11, 0.1);
    border-color: rgba(245, 158, 11, 0.3);
    color: #f59e0b;
  }

  .type-CUSTOMER {
    background: rgba(124, 58, 237, 0.1);
    border-color: rgba(124, 58, 237, 0.3);
    color: #7c3aed;
  }

  .type-EMERGENCY {
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.3);
    color: #ef4444;
  }

  // 优先级标签
  .priority-HIGH, .priority-URGENT {
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.3);
    color: #ef4444;
  }

  .priority-MEDIUM, .priority-NORMAL {
    background: rgba(245, 158, 11, 0.1);
    border-color: rgba(245, 158, 11, 0.3);
    color: #f59e0b;
  }

  .priority-LOW {
    background: rgba(100, 116, 139, 0.1);
    border-color: rgba(100, 116, 139, 0.3);
    color: #64748b;
  }

  // 状态标签
  .status-PENDING {
    background: rgba(245, 158, 11, 0.1);
    border-color: rgba(245, 158, 11, 0.3);
    color: #f59e0b;
  }

  .status-PROCESSING {
    background: rgba(var(--medical-blue-rgb), 0.1);
    border-color: rgba(var(--medical-blue-rgb), 0.3);
    color: var(--medical-blue);
  }

  .status-COMPLETED {
    background: rgba(0, 184, 148, 0.1);
    border-color: rgba(0, 184, 148, 0.3);
    color: #00b894;
  }

  .status-OVERDUE {
    background: rgba(239, 68, 68, 0.1);
    border-color: rgba(239, 68, 68, 0.3);
    color: #ef4444;
  }

  // 分页
  .pagination-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 0;
    border-top: 1px solid #f1f5f9;
    margin-top: 1rem;

    .pagination-info {
      color: #64748b;
      font-size: 0.9rem;
    }
  }

  // 日历视图
  .calendar-view {
    .calendar-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;

      h5 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        color: #1e293b;
      }
    }

    .calendar-weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 8px;
      margin-bottom: 8px;

      .weekday {
        text-align: center;
        font-weight: 600;
        color: #64748b;
        padding: 8px;
        font-size: 0.875rem;
      }
    }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 8px;

      .calendar-day {
        aspect-ratio: 1;
        border-radius: 12px;
        background: white;
        border: 1px solid #e2e8f0;
        padding: 8px;
        display: flex;
        flex-direction: column;
        transition: all 0.3s ease;

        &:hover {
          border-color: $medical-primary;
          box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.1);
        }

        &.bg-light {
          background: #f8fafc;
        }

        &.is-today {
          border-color: $medical-primary;
          background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%);
        }

        &.has-event {
          .day-number {
            color: $medical-primary;
            font-weight: 600;
          }
        }

        .day-number {
          font-size: 0.875rem;
          color: #475569;
        }

        .day-events {
          margin-top: auto;
          display: flex;
          align-items: center;
          gap: 4px;

          .meeting-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
          }
        }
      }
    }
  }

  // 对话框样式
  .communication-dialog, .meeting-dialog {
    :deep(.el-dialog__header) {
      background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
      color: white;
      padding: 16px 20px;
      margin-right: 0;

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
          color: #f0f0f0;
        }
      }
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 8px;
      color: white;

      .dialog-icon {
        font-size: 1.25rem;
      }
    }
  }

  .communication-form {
    :deep(.el-form-item__label) {
      font-weight: 500;
      color: #475569;
    }

    :deep(.el-input__wrapper),
    :deep(.el-textarea__inner) {
      box-shadow: 0 0 0 1px rgba(var(--medical-blue-rgb), 0.2) inset;

      &:hover, &:focus {
        box-shadow: 0 0 0 1px $medical-primary inset;
      }
    }
  }

  // 会议列表
  .meeting-list {
    .meeting-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-bottom: 1px solid #f1f5f9;
      transition: all 0.3s ease;

      &:hover {
        background: #f8fafc;
        border-radius: 8px;
      }

      &:last-child {
        border-bottom: none;
      }

      .meeting-info {
        flex: 1;

        h6 {
          margin: 0 0 4px 0;
          font-size: 1rem;
          font-weight: 600;
          color: #1e293b;
        }

        p {
          margin: 0;
          font-size: 0.875rem;
        }
      }
    }
  }

  // 文本警告色
  .text-warning {
    color: #f59e0b;
  }

  .text-primary {
    color: $medical-primary;
  }

  .bg-primary {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  }
}
</style>
