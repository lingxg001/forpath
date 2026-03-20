<template>
  <div class="audit-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="mr-2"><DocumentChecked /></el-icon>内部审核管理</h3>
        <p>CNAS-CL02:2023 Clause 8.8 - 内部审核</p>
      </div>
      <div>
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="ml-2" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增审核计划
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
        <div class="alert-content">
          <el-icon class="alert-icon"><Collection /></el-icon>
          <div>
            <strong>8.8 内部审核</strong> 定期进行内部审核，验证体系的符合性和有效性
            <div class="alert-sub">
              <el-icon><Document /></el-icon> 关联文件: 内部审核程序
            </div>
          </div>
        </div>
      </template>
    </el-alert>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ stats.annual }}</div>
            <div class="stat-label">年度计划</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">待执行</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ stats.inprogress }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ stats.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
      </el-row>

      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" class="audit-tabs" type="border-card">
        <!-- 审核计划 -->
        <el-tab-pane label="审核计划" name="plan">
          <template #label>
            <span class="tab-label">
              <el-icon><Calendar /></el-icon> 审核计划
            </span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <el-icon><List /></el-icon>
              <span>审核计划列表</span>
            </div>
            <el-table
              :data="auditList"
              class="audit-table"
              v-loading="loading"
              stripe
            >
              <el-table-column prop="auditNo" label="审核编号" min-width="120">
                <template #default="{ row }">
                  <span class="fw-medium">{{ row.auditNo }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="auditDate" label="审核日期" min-width="110" />
              <el-table-column prop="scope" label="审核范围" min-width="180" show-overflow-tooltip />
              <el-table-column prop="leader" label="审核组长" min-width="100" />
              <el-table-column prop="auditor" label="审核员" min-width="100" />
              <el-table-column prop="findings" label="审核发现" min-width="100" />
              <el-table-column prop="ncCount" label="不符合项数量" min-width="110">
                <template #default="{ row }">
                  <el-tag :type="row.ncCount > 0 ? 'warning' : 'success'" size="small">
                    {{ row.ncCount }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="conclusion" label="审核结论" min-width="120" show-overflow-tooltip />
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="150">
                <template #default="{ row }">
                  <el-button size="small" @click="viewAudit(row)">
                    <el-icon><View /></el-icon>
                  </el-button>
                  <el-button type="primary" size="small" @click="editAudit(row)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                  <el-button type="danger" size="small" @click="deleteAudit(row)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 审核实施 -->
        <el-tab-pane label="审核实施" name="implementation">
          <template #label>
            <span class="tab-label">
              <el-icon><VideoPlay /></el-icon> 审核实施
            </span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <el-icon><List /></el-icon>
              <span>审核实施列表</span>
            </div>
            <el-empty description="审核实施功能开发中..." />
          </div>
        </el-tab-pane>

        <!-- 不符合项 -->
        <el-tab-pane label="不符合项" name="nc">
          <template #label>
            <span class="tab-label">
              <el-icon><Warning /></el-icon> 不符合项
            </span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <el-icon><List /></el-icon>
              <span>不符合项列表</span>
            </div>
            <el-empty description="不符合项功能开发中..." />
          </div>
        </el-tab-pane>

        <!-- 审核报告 -->
        <el-tab-pane label="审核报告" name="report">
          <template #label>
            <span class="tab-label">
              <el-icon><Document /></el-icon> 审核报告
            </span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <el-icon><List /></el-icon>
              <span>审核报告列表</span>
            </div>
            <el-empty description="审核报告功能开发中..." />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="650px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="audit-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="审核编号" prop="auditNo">
              <el-input v-model="form.auditNo" placeholder="如：IA-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核类型" prop="auditType">
              <el-select v-model="form.auditType" placeholder="请选择" style="width: 100%">
                <el-option label="年度计划" value="年度计划" />
                <el-option label="月度审核" value="月度审核" />
                <el-option label="专项审核" value="专项审核" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="审核日期" prop="auditDate">
              <el-date-picker
                v-model="form.auditDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择" style="width: 100%">
                <el-option label="待执行" value="待执行" />
                <el-option label="进行中" value="进行中" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="审核范围" prop="scope">
          <el-input
            v-model="form.scope"
            type="textarea"
            :rows="2"
            placeholder="请输入审核范围"
          />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="审核组长" prop="leader">
              <el-input v-model="form.leader" placeholder="请输入审核组长" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核员" prop="auditor">
              <el-input v-model="form.auditor" placeholder="请输入审核员" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="审核发现" prop="findings">
              <el-input-number v-model="form.findings" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="不符合项数量" prop="ncCount">
              <el-input-number v-model="form.ncCount" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="审核结论" prop="conclusion">
          <el-input
            v-model="form.conclusion"
            type="textarea"
            :rows="2"
            placeholder="请输入审核结论"
          />
        </el-form-item>

        <el-form-item label="整改措施" prop="correctiveAction">
          <el-input
            v-model="form.correctiveAction"
            type="textarea"
            :rows="2"
            placeholder="请输入整改措施"
          />
        </el-form-item>

        <el-form-item label="描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="2"
            placeholder="请输入描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="审核详情"
      width="600px"
      destroy-on-close
    >
      <el-descriptions :column="2" border class="detail-descriptions">
        <el-descriptions-item label="审核编号">{{ currentAudit.auditNo }}</el-descriptions-item>
        <el-descriptions-item label="审核类型">{{ currentAudit.auditType }}</el-descriptions-item>
        <el-descriptions-item label="审核日期">{{ currentAudit.auditDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentAudit.status)">{{ currentAudit.status }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核组长">{{ currentAudit.leader }}</el-descriptions-item>
        <el-descriptions-item label="审核员">{{ currentAudit.auditor }}</el-descriptions-item>
        <el-descriptions-item label="审核发现">{{ currentAudit.findings }}</el-descriptions-item>
        <el-descriptions-item label="不符合项数量">
          <el-tag :type="currentAudit.ncCount > 0 ? 'warning' : 'success'">{{ currentAudit.ncCount }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="审核范围" :span="2">{{ currentAudit.scope }}</el-descriptions-item>
        <el-descriptions-item label="审核结论" :span="2">{{ currentAudit.conclusion || '-' }}</el-descriptions-item>
        <el-descriptions-item label="整改措施" :span="2">{{ currentAudit.correctiveAction || '-' }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ currentAudit.description || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  DocumentChecked, ArrowLeft, Plus, Collection, Document, Calendar, List,
  View, Edit, Delete, VideoPlay, Warning
} from '@element-plus/icons-vue'
// ==================== 类型定义 ====================
interface AuditItem {
  id?: number
  auditNo: string
  auditType: string
  scope: string
  auditDate: string
  auditor: string
  status: '待执行' | '进行中' | '已完成'
  findings: number
  correctiveAction: string
  leader: string
  ncCount: number
  description: string
  conclusion?: string

}
interface Stats {
  total: number
  annual: number
  monthly: number
  special: number
  pending: number
  inprogress: number
  completed: number
  totalFindings: number
}

// ==================== 默认数据 ====================
const defaultMockAudits: AuditItem[] = [
  {
    id: 1,
    auditNo: 'IA-2024-001',
    auditType: '年度计划',
    scope: '质量管理体系全要素审核',
    auditDate: '2024-01-15',
    auditor: '张三',
    status: '已完成',
    findings: 2,
    correctiveAction: '已制定整改措施，已完成验证',
    leader: '张三',
    ncCount: 2,
    description: '对质量管理体系所有要素进行全面审核',
    conclusion: '体系运行有效，符合CNAS-CL02:2023要求'
  },
  {
    id: 2,
    auditNo: 'IA-2024-002',
    auditType: '月度审核',
    scope: '样本采集流程',
    auditDate: '2024-02-20',
    auditor: '李四',
    status: '已完成',
    findings: 0,
    correctiveAction: '无不符合项',
    leader: '李四',
    ncCount: 0,
    description: '样本采集流程合规性检查',
    conclusion: '样本采集流程符合规范要求'
  },
  {
    id: 3,
    auditNo: 'IA-2024-003',
    auditType: '年度计划',
    scope: '设备管理与校准',
    auditDate: '2024-03-10',
    auditor: '王五',
    status: '进行中',
    findings: 1,
    correctiveAction: '待制定整改计划',
    leader: '王五',
    ncCount: 1,
    description: '设备管理程序执行情况审核',
    conclusion: ''
  },
  {
    id: 4,
    auditNo: 'IA-2024-004',
    auditType: '专项审核',
    scope: '信息系统安全',
    auditDate: '2024-04-05',
    auditor: '赵六',
    status: '待执行',
    findings: 0,
    correctiveAction: '',
    leader: '赵六',
    ncCount: 0,
    description: 'LIMS系统数据安全专项审核',
    conclusion: ''
  },
  {
    id: 5,
    auditNo: 'IA-2024-005',
    auditType: '月度审核',
    scope: '质量控制程序',
    auditDate: '2024-05-15',
    auditor: '钱七',
    status: '待执行',
    findings: 0,
    correctiveAction: '',
    leader: '钱七',
    ncCount: 0,
    description: '室内质控和室间质评执行情况',
    conclusion: ''
  },
  {
    id: 6,
    auditNo: 'IA-2024-006',
    auditType: '年度计划',
    scope: '人员培训与能力评估',
    auditDate: '2024-06-20',
    auditor: '孙八',
    status: '待执行',
    findings: 0,
    correctiveAction: '',
    leader: '孙八',
    ncCount: 0,
    description: '人员培训档案和能力评估审核',
    conclusion: ''
  }
]

// ==================== 响应式状态 ====================
const loading = ref(false)
const activeTab = ref('plan')
const auditList = ref<AuditItem[]>([])
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增审核计划')
const formRef = ref<FormInstance>()
const isEdit = ref(false)
const currentEditId = ref<number | null>(null)
const currentAudit = ref<AuditItem>({} as AuditItem)

const stats = reactive<Stats>({
  total: 0,
  annual: 0,
  monthly: 0,
  special: 0,
  pending: 0,
  inprogress: 0,
  completed: 0,
  totalFindings: 0
})

const form = reactive<AuditItem>({
  auditNo: '',
  auditType: '年度计划',
  scope: '',
  auditDate: '',
  auditor: '',
  status: '待执行',
  findings: 0,
  correctiveAction: '',
  leader: '',
  ncCount: 0,
  description: '',
  conclusion: ''
})

const rules: FormRules = {
  auditNo: [{ required: true, message: '请输入审核编号', trigger: 'blur' }],
  auditType: [{ required: true, message: '请选择审核类型', trigger: 'change' }],
  auditDate: [{ required: true, message: '请选择审核日期', trigger: 'change' }],
  scope: [{ required: true, message: '请输入审核范围', trigger: 'blur' }],
  leader: [{ required: true, message: '请输入审核组长', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// ==================== 方法 ====================
const initMockData = () => {
  const stored = localStorage.getItem('mockInternalAudits')
  if (stored) {
    auditList.value = JSON.parse(stored)
  } else {
    auditList.value = [...defaultMockAudits]
    saveMockData()
  }
}

const saveMockData = () => {
  localStorage.setItem('mockInternalAudits', JSON.stringify(auditList.value))
}

const calculateStats = () => {
  stats.total = auditList.value.length
  stats.annual = auditList.value.filter(a => a.auditType === '年度计划').length
  stats.monthly = auditList.value.filter(a => a.auditType === '月度审核').length
  stats.special = auditList.value.filter(a => a.auditType === '专项审核').length
  stats.pending = auditList.value.filter(a => a.status === '待执行').length
  stats.inprogress = auditList.value.filter(a => a.status === '进行中').length
  stats.completed = auditList.value.filter(a => a.status === '已完成').length
  stats.totalFindings = auditList.value.reduce((sum, a) => sum + (a.findings || 0), 0)
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, 'success' | 'warning' | 'primary' | 'danger'> = {
    '已完成': 'success',
    '进行中': 'warning',
    '待执行': 'primary'
  }
  return typeMap[status] || 'primary'
}

const resetForm = () => {
  form.auditNo = `IA-${new Date().getFullYear()}-${String(auditList.value.length + 1).padStart(3, '0')}`
  form.auditType = '年度计划'
  form.scope = ''
  form.auditDate = ''
  form.auditor = ''
  form.status = '待执行'
  form.findings = 0
  form.correctiveAction = ''
  form.leader = ''
  form.ncCount = 0
  form.description = ''
  form.conclusion = ''
}

const openAddModal = () => {
  isEdit.value = false
  currentEditId.value = null
  dialogTitle.value = '新增审核计划'
  resetForm()
  dialogVisible.value = true
}

const editAudit = (row: AuditItem) => {
  isEdit.value = true
  currentEditId.value = row.id || null
  dialogTitle.value = '编辑审核计划'
  Object.assign(form, row)
  dialogVisible.value = true
}

const viewAudit = (row: AuditItem) => {
  currentAudit.value = row
  viewDialogVisible.value = true
}

const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (valid) {
      if (isEdit.value && currentEditId.value) {
        // 编辑
        const index = auditList.value.findIndex(a => a.id === currentEditId.value)
        if (index !== -1) {
          auditList.value[index] = { ...form, id: currentEditId.value }
          ElMessage.success('内审计划更新成功')
        }
      } else {
        // 新增
        const newAudit: AuditItem = {
          ...form,
          id: Date.now()
        }
        auditList.value.push(newAudit)
        ElMessage.success('内审计划创建成功')
      }
      
      saveMockData()
      calculateStats()
      dialogVisible.value = false
    }
  })
}

const deleteAudit = (row: AuditItem) => {
  ElMessageBox.confirm('确定要删除这条审核记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = auditList.value.findIndex(a => a.id === row.id)
    if (index !== -1) {
      auditList.value.splice(index, 1)
      saveMockData()
      calculateStats()
      ElMessage.success('删除成功')
    }
  })
}

// ==================== 生命周期 ====================
onMounted(() => {
  initMockData()
  calculateStats()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$primary-light: #ede9fe;
$accent-green: #10b981;
$accent-yellow: #f59e0b;
$bg-color: #f8fafc;

.audit-management {
  min-height: 100vh;
  background-color: $bg-color;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  
  h3 {
    margin: 0;
    font-weight: 600;
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }
}

// CNAS条款提示条
.cnas-alert {
  margin: 1rem 2rem 0;
  
  :deep(.el-alert__title) {
    width: 100%;
  }
  
  .alert-content {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;
  }
  
  .alert-icon {
    margin-top: 0.25rem;
    flex-shrink: 0;
  }
  
  .alert-sub {
    font-size: 0.85rem;
    color: #909399;
    margin-top: 0.25rem;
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
.stats-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.1);
    transform: translateY(-2px);
  }
  
  &.border-primary {
    border-left: 4px solid $primary-color;
  }
  
  &.border-warning {
    border-left: 4px solid $accent-yellow;
  }
  
  &.border-info {
    border-left: 4px solid $primary-color;
  }
  
  &.border-success {
    border-left: 4px solid $accent-green;
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $primary-color;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

// Tab标签页
.audit-management-tabs {
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);

  :deep(.el-tabs__header) {
    margin: 0;
  }

  :deep(.el-tabs__content) {
    padding: 0;
  }

  .tab-label {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }
}

// 内容卡片
.content-card {
  .card-header {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
    font-weight: 500;
    color: #374151;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

// 表格样式
.audit-management-table {
  :deep(.el-table__header) {
    th {
      background: #f8fafc;
      color: #475569;
      font-weight: 600;
    }
  }

  :deep(.el-table__body) {
    td {
      padding: 0.75rem 0;
    }
  }
}

.fw-medium {
  font-weight: 500;
}

// 表单样式
.audit-management-form {
  .el-form-item {
    margin-bottom: 1rem;
  }
}

// 详情描述
.detail-descriptions {
  :deep(.el-descriptions__label) {
    width: 100px;
    font-weight: 500;
  }
}

// 工具类
.mr-2 {
  margin-right: 0.5rem;
}

.ml-2 {
  margin-left: 0.5rem;
}
</style>
