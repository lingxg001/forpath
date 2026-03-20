<template>
  <TechPageLayout
    title="文件管理"
    subtitle="CNAS-CL02:2023 Clause 7.5 文件控制"
    :icon="Document"
    show-back
    show-add
    add-text="新增文件"
    @back="$router.back()"
    @add="openAddModal"
    :clause="{
      code: '7.5 文件控制',
      title: '实验室应控制管理体系要求的文件，包括定期评审和更新',
      docs: '文件控制程序'
    }"
  >
    <!-- 统计卡片 -->
    <el-row :gutter="12" class="mb-4">
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <TechStatCard 
          :value="statistics.total" 
          label="文件总数" 
          type="primary"
          trend="+12%"
          :trend-up="true"
          clickable
          @click="filterByType('')"
        />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <TechStatCard 
          :value="statistics.active" 
          label="现行有效" 
          type="success"
          trend="98%"
          :trend-up="true"
          clickable
          @click="filterByStatus('PUBLISHED')"
        />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <TechStatCard 
          :value="statistics.obsolete" 
          label="作废保留" 
          type="warning"
          clickable
          @click="filterByStatus('OBSOLETE')"
        />
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6">
        <TechStatCard 
          :value="statistics.draft" 
          label="草稿待审" 
          type="info"
          clickable
          @click="filterByStatus('DRAFT')"
        />
      </el-col>
    </el-row>

    <!-- 主内容面板 -->
    <div class="tech-panel">
      <div class="panel-header">
        <el-tabs v-model="activeTab" class="tech-tabs" @tab-change="handleTabChange">
          <el-tab-pane name="documentList">
            <template #label>
              <span><el-icon><Folder /></el-icon> 文件清单</span>
            </template>
          </el-tab-pane>
          <el-tab-pane name="workflow">
            <template #label>
              <span><el-icon><VideoPlay /></el-icon> 审批流程</span>
            </template>
          </el-tab-pane>
          <el-tab-pane name="distribution">
            <template #label>
              <span><el-icon><PieChart /></el-icon> 类型分布</span>
            </template>
          </el-tab-pane>
        </el-tabs>
      </div>
      
      <div class="panel-body">
        <!-- 文件清单 -->
        <div v-if="activeTab === 'documentList'">
          <!-- 搜索筛选 -->
          <div class="tech-filter-section">
            <el-row :gutter="12" class="tech-form">
              <el-col :xs="24" :sm="12" :md="6" :lg="6">
                <el-input 
                  v-model="searchForm.keyword" 
                  placeholder="搜索文件编号/名称..." 
                  clearable 
                  @keyup.enter="searchData"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :xs="24" :sm="12" :md="4" :lg="4">
                <el-select v-model="searchForm.type" placeholder="全部类型" clearable @change="searchData">
                  <el-option label="全部类型" value="" />
                  <el-option label="质量手册" value="QUALITY_MANUAL" />
                  <el-option label="程序文件" value="PROCEDURE" />
                  <el-option label="作业指导书" value="WORK_INSTRUCTION" />
                  <el-option label="记录表单" value="RECORD_FORM" />
                </el-select>
              </el-col>
              <el-col :xs="24" :sm="12" :md="4" :lg="4">
                <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="searchData">
                  <el-option label="全部状态" value="" />
                  <el-option label="草稿" value="DRAFT" />
                  <el-option label="审核中" value="REVIEWING" />
                  <el-option label="已批准" value="APPROVED" />
                  <el-option label="已发布" value="PUBLISHED" />
                  <el-option label="已作废" value="OBSOLETE" />
                </el-select>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6" :lg="6" class="text-end">
                <el-button class="tech-btn" @click="searchData">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button class="tech-btn" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3);" @click="exportData">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 文件表格 -->
          <div class="tech-table">
            <el-table :data="documentList" v-loading="loading" stripe>
              <el-table-column prop="code" label="文件编号" min-width="140">
                <template #default="{ row }">
                  <span class="doc-code">{{ row.code }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="文件名称" min-width="200" show-overflow-tooltip>
                <template #default="{ row }">
                  <div class="file-name-cell">
                    <el-icon class="file-icon" :size="18" :color="getFileIconColor(row.type)">
                      <Document />
                    </el-icon>
                    <span class="file-name">{{ row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="version" label="版本" min-width="80" align="center">
                <template #default="{ row }">
                  <span class="version-tag">v{{ row.version }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="effectiveDate" label="生效日期" min-width="110" />
              <el-table-column prop="status" label="状态" min-width="100" align="center">
                <template #default="{ row }">
                  <span :class="['status-badge', `status-${row.status}`]">
                    {{ getStatusLabel(row.status) }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="creator" label="编制人" min-width="100" />
              <el-table-column label="操作" fixed="right" min-width="260">
                <template #default="{ row }">
                  <el-button size="small" class="tech-btn" @click="viewDocument(row)">
                    <el-icon><View /></el-icon> 查看
                  </el-button>
                  <el-button size="small" class="tech-btn" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3);" @click="editDocument(row)">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button size="small" class="tech-btn" style="color: #f59e0b; border-color: rgba(245, 158, 11, 0.3);" @click="viewVersionHistory(row)">
                    <el-icon><Timer /></el-icon> 版本
                  </el-button>
                  <el-button size="small" class="tech-btn" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.3);" @click="deleteDocument(row)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <!-- 分页 -->
          <div class="tech-pagination mt-4">
            <el-pagination
              v-model:current-page="pagination.current"
              v-model:page-size="pagination.size"
              :total="pagination.total"
              layout="total, sizes, prev, pager, next, jumper"
              :page-sizes="[10, 20, 50]"
              @current-change="handlePageChange"
              @size-change="handleSizeChange"
            />
          </div>
        </div>

        <!-- 审批流程 -->
        <div v-if="activeTab === 'workflow'" class="workflow-section">
          <el-steps :active="activeWorkflowStep" finish-status="success" class="tech-steps">
            <el-step title="起草" description="文件起草编制">
              <template #icon>
                <el-icon><EditPen /></el-icon>
              </template>
            </el-step>
            <el-step title="审核" description="技术/质量审核">
              <template #icon>
                <el-icon><View /></el-icon>
              </template>
            </el-step>
            <el-step title="批准" description="管理层批准">
              <template #icon>
                <el-icon><CircleCheck /></el-icon>
              </template>
            </el-step>
            <el-step title="发布" description="正式发布生效">
              <template #icon>
                <el-icon><Flag /></el-icon>
              </template>
            </el-step>
            <el-step title="培训" description="相关人员培训">
              <template #icon>
                <el-icon><User /></el-icon>
              </template>
            </el-step>
          </el-steps>
          
          <div class="workflow-cards">
            <div 
              v-for="(step, index) in workflowSteps" 
              :key="index" 
              class="workflow-card"
              :class="{ active: activeWorkflowStep === index, completed: index < activeWorkflowStep }"
            >
              <div class="workflow-card-header">
                <span class="workflow-title">
                  <el-icon><component :is="step.icon" /></el-icon>
                  {{ step.title }}
                </span>
                <span :class="['workflow-status', step.statusType]">{{ step.status }}</span>
              </div>
              <div class="workflow-card-body">
                <p><strong>负责人：</strong>{{ step.assignee }}</p>
                <p><strong>完成时间：</strong>{{ step.completedAt || '待完成' }}</p>
                <p><strong>备注：</strong>{{ step.remark || '无' }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- 类型分布 -->
        <div v-if="activeTab === 'distribution'">
          <el-row :gutter="16">
            <el-col :xs="24" :sm="12" :md="12" :lg="12" v-for="(item, index) in typeCards" :key="index">
              <div class="type-stat-card" :class="item.type">
                <div class="type-icon-wrapper">
                  <el-icon><component :is="item.icon" /></el-icon>
                </div>
                <div class="type-info">
                  <div class="type-count">{{ item.count }}</div>
                  <div class="type-label">{{ item.label }}</div>
                </div>
                <div class="type-percent">{{ item.percent }}%</div>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
      class="tech-dialog"
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" class="tech-form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件编号" prop="code">
              <el-input v-model="formData.code" placeholder="例如：QM-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件名称" prop="name">
              <el-input v-model="formData.name" placeholder="输入文件名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件类型" prop="type">
              <el-select v-model="formData.type" placeholder="选择类型" style="width: 100%">
                <el-option label="质量手册" value="QUALITY_MANUAL" />
                <el-option label="程序文件" value="PROCEDURE" />
                <el-option label="作业指导书" value="WORK_INSTRUCTION" />
                <el-option label="记录表单" value="RECORD_FORM" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="formData.version" placeholder="例如：1.0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formData.status" placeholder="选择状态" style="width: 100%">
                <el-option label="草稿" value="DRAFT" />
                <el-option label="审核中" value="REVIEWING" />
                <el-option label="已批准" value="APPROVED" />
                <el-option label="已发布" value="PUBLISHED" />
                <el-option label="已作废" value="OBSOLETE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="生效日期" prop="effectiveDate">
              <el-date-picker
                v-model="formData.effectiveDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="编制人" prop="creator">
              <el-select v-model="formData.creator" placeholder="选择编制人" style="width: 100%">
                <el-option v-for="person in personnelList" :key="person.id" :label="person.name" :value="person.name" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核人" prop="reviewer">
              <el-select v-model="formData.reviewer" placeholder="选择审核人" style="width: 100%">
                <el-option v-for="person in personnelList" :key="person.id" :label="person.name" :value="person.name" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="文件摘要" prop="summary">
          <el-input
            v-model="formData.summary"
            type="textarea"
            :rows="3"
            placeholder="输入文件摘要说明"
          />
        </el-form-item>
        <el-form-item label="附件上传">
          <el-upload
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
            drag
            class="tech-upload"
          >
            <el-icon class="el-icon--upload"><Upload /></el-icon>
            <div class="el-upload__text">
              拖拽文件到此处或 <em>点击上传</em>
            </div>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button class="tech-btn" @click="dialogVisible = false">取消</el-button>
        <el-button class="tech-btn primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </TechPageLayout>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document,
  Folder,
  VideoPlay,
  PieChart,
  Search,
  Download,
  View,
  Edit,
  Timer,
  Delete,
  EditPen,
  CircleCheck,
  Flag,
  User,
  Upload,
  Notebook,
  DocumentCopy,
  Reading,
  Grid
} from '@element-plus/icons-vue'
import { TechPageLayout, TechStatCard } from '@/components/TechLayout'

const router = useRouter()

// 统计数据
const statistics = reactive({
  total: 128,
  active: 98,
  obsolete: 18,
  draft: 12
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

// 当前标签页
const activeTab = ref('documentList')

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 128
})

// 加载状态
const loading = ref(false)

// 文件列表
const documentList = ref([])

// 人员列表（用于表单选择）
const personnelList = ref([
  { id: 1, name: '张主任' },
  { id: 2, name: '李医生' },
  { id: 3, name: '王技师' },
  { id: 4, name: '赵护士' }
])

// 类型分布卡片数据
const typeCards = computed(() => [
  { 
    type: 'quality', 
    icon: Notebook, 
    count: typeCount.value.qualityManual, 
    label: '质量手册',
    percent: Math.round((typeCount.value.qualityManual / statistics.total) * 100)
  },
  { 
    type: 'procedure', 
    icon: DocumentCopy, 
    count: typeCount.value.procedure, 
    label: '程序文件',
    percent: Math.round((typeCount.value.procedure / statistics.total) * 100)
  },
  { 
    type: 'instruction', 
    icon: Reading, 
    count: typeCount.value.workInstruction, 
    label: '作业指导书',
    percent: Math.round((typeCount.value.workInstruction / statistics.total) * 100)
  },
  { 
    type: 'form', 
    icon: Grid, 
    count: typeCount.value.recordForm, 
    label: '记录表单',
    percent: Math.round((typeCount.value.recordForm / statistics.total) * 100)
  }
])

// 类型统计
const typeCount = reactive({
  qualityManual: 1,
  procedure: 24,
  workInstruction: 56,
  recordForm: 47
})

// 审批流程步骤
const activeWorkflowStep = ref(2)
const workflowSteps = ref([
  { title: '起草', icon: EditPen, assignee: '张医生', completedAt: '2024-01-15', remark: '已完成初稿', status: '已完成', statusType: 'success' },
  { title: '审核', icon: View, assignee: '李主任', completedAt: '2024-01-18', remark: '审核通过', status: '已完成', statusType: 'success' },
  { title: '批准', icon: CircleCheck, assignee: '王院长', completedAt: '', remark: '', status: '进行中', statusType: 'primary' },
  { title: '发布', icon: Flag, assignee: '质管部', completedAt: '', remark: '', status: '待处理', statusType: 'info' },
  { title: '培训', icon: User, assignee: '培训组', completedAt: '', remark: '', status: '待处理', statusType: 'info' }
])

// 弹窗相关
const dialogVisible = ref(false)
const dialogTitle = ref('新增文件')
const formRef = ref()
const fileList = ref([])

const formData = reactive({
  code: '',
  name: '',
  type: '',
  version: '',
  status: '',
  effectiveDate: '',
  creator: '',
  reviewer: '',
  summary: ''
})

const formRules = {
  code: [{ required: true, message: '请输入文件编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择文件类型', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 状态标签
const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    DRAFT: '草稿',
    REVIEWING: '审核中',
    APPROVED: '已批准',
    PUBLISHED: '已发布',
    OBSOLETE: '已作废'
  }
  return labels[status] || status
}

// 文件图标颜色
const getFileIconColor = (type: string) => {
  const colors: Record<string, string> = {
    QUALITY_MANUAL: '#667eea',
    PROCEDURE: '#10b981',
    WORK_INSTRUCTION: '#f59e0b',
    RECORD_FORM: '#06b6d4'
  }
  return colors[type] || '#94a3b8'
}

// 搜索数据
const searchData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    loadData()
  }, 300)
}

// 按类型筛选
const filterByType = (type: string) => {
  searchForm.type = type
  activeTab.value = 'documentList'
  searchData()
}

// 按状态筛选
const filterByStatus = (status: string) => {
  searchForm.status = status
  activeTab.value = 'documentList'
  searchData()
}

// 标签页切换
const handleTabChange = (tab: string) => {
  console.log('切换到标签页:', tab)
}

// 分页变化
const handlePageChange = (page: number) => {
  pagination.current = page
  searchData()
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  searchData()
}

// 加载数据
const loadData = () => {
  documentList.value = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    code: `QM-2024-${String(i + 1).padStart(3, '0')}`,
    name: ['质量手册', '文件控制程序', '设备操作规程', '标本接收记录表'][i % 4],
    type: ['QUALITY_MANUAL', 'PROCEDURE', 'WORK_INSTRUCTION', 'RECORD_FORM'][i % 4],
    version: `1.${i % 5}`,
    effectiveDate: '2024-01-01',
    status: ['DRAFT', 'REVIEWING', 'APPROVED', 'PUBLISHED', 'OBSOLETE'][i % 5],
    creator: ['张医生', '李医生', '王医生'][i % 3]
  }))
}

// 打开新增弹窗
const openAddModal = () => {
  dialogTitle.value = '新增文件'
  dialogVisible.value = true
}

// 查看文件
const viewDocument = (row: any) => {
  router.push(`/document/${row.id}`)
}

// 编辑文件
const editDocument = (row: any) => {
  dialogTitle.value = '编辑文件'
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 查看版本历史
const viewVersionHistory = (row: any) => {
  ElMessage.info(`查看 ${row.name} 的版本历史`)
}

// 删除文件
const deleteDocument = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除文件 "${row.name}" 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
  })
}

// 导出数据
const exportData = () => {
  ElMessage.success('文件清单导出成功')
}

// 文件上传变化
const handleFileChange = (file: any) => {
  console.log('文件变化:', file)
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid: boolean) => {
    if (valid) {
      ElMessage.success(dialogTitle.value === '新增文件' ? '新增成功' : '保存成功')
      dialogVisible.value = false
    }
  })
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use "@/styles/tech-theme.scss" as *;

// 文件编号样式
.doc-code {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  color: $tech-accent-cyan;
  background: rgba(6, 182, 212, 0.1);
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid rgba(6, 182, 212, 0.3);
}

// 文件名单元格
.file-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  
  .file-icon {
    flex-shrink: 0;
  }
  
  .file-name {
    color: $tech-text-primary;
    font-weight: 500;
  }
}

// 版本标签
.version-tag {
  display: inline-block;
  padding: 2px 8px;
  background: rgba(102, 126, 234, 0.15);
  color: #a5b4fc;
  border: 1px solid rgba(102, 126, 234, 0.3);
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

// 状态徽章
.status-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  
  &.status-DRAFT {
    background: rgba(107, 114, 128, 0.15);
    color: #9ca3af;
    border: 1px solid rgba(107, 114, 128, 0.3);
  }
  
  &.status-REVIEWING {
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
    border: 1px solid rgba(245, 158, 11, 0.3);
  }
  
  &.status-APPROVED {
    background: rgba(6, 182, 212, 0.15);
    color: #22d3ee;
    border: 1px solid rgba(6, 182, 212, 0.3);
  }
  
  &.status-PUBLISHED {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.3);
  }
  
  &.status-OBSOLETE {
    background: rgba(239, 68, 68, 0.15);
    color: #f87171;
    border: 1px solid rgba(239, 68, 68, 0.3);
  }
}

// 文本对齐
.text-end {
  text-align: right;
}

.mt-4 {
  margin-top: 1rem;
}

// 工作流区域
.workflow-section {
  padding: 1rem 0;
}

// 步骤条自定义
:deep(.tech-steps) {
  .el-step__head {
    .el-step__icon {
      background: rgba(255, 255, 255, 0.05);
      border-color: $tech-border;
      color: $tech-text-muted;
      
      &.is-process {
        background: rgba(102, 126, 234, 0.2);
        border-color: $tech-accent-purple;
        color: $tech-accent-purple;
        box-shadow: 0 0 15px rgba(102, 126, 234, 0.3);
      }
      
      &.is-success {
        background: rgba(16, 185, 129, 0.2);
        border-color: $tech-accent-green;
        color: $tech-accent-green;
      }
    }
  }
  
  .el-step__title {
    color: $tech-text-secondary;
    font-size: 0.9rem;
    
    &.is-process {
      color: $tech-accent-purple;
    }
    
    &.is-success {
      color: $tech-accent-green;
    }
  }
  
  .el-step__description {
    color: $tech-text-muted;
    font-size: 0.75rem;
  }
  
  .el-step__line {
    background: $tech-border;
  }
}

// 工作流卡片
.workflow-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
  margin-top: 2rem;
}

.workflow-card {
  @include glass-effect(0.03, 10px);
  border-radius: 12px;
  padding: 1rem;
  border-left: 3px solid transparent;
  transition: all 0.3s ease;
  
  &.active {
    border-left-color: $tech-accent-purple;
    background: rgba(102, 126, 234, 0.08);
  }
  
  &.completed {
    border-left-color: $tech-accent-green;
    opacity: 0.8;
  }
  
  .workflow-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.75rem;
    
    .workflow-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      color: $tech-text-primary;
      
      .el-icon {
        color: $tech-accent-cyan;
      }
    }
    
    .workflow-status {
      padding: 2px 10px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
      
      &.success {
        background: rgba(16, 185, 129, 0.15);
        color: #34d399;
        border: 1px solid rgba(16, 185, 129, 0.3);
      }
      
      &.primary {
        background: rgba(102, 126, 234, 0.15);
        color: #a5b4fc;
        border: 1px solid rgba(102, 126, 234, 0.3);
        box-shadow: 0 0 10px rgba(102, 126, 234, 0.2);
      }
      
      &.info {
        background: rgba(107, 114, 128, 0.15);
        color: #9ca3af;
        border: 1px solid rgba(107, 114, 128, 0.3);
      }
    }
  }
  
  .workflow-card-body {
    p {
      margin: 0 0 0.5rem 0;
      font-size: 0.85rem;
      color: $tech-text-secondary;
      
      strong {
        color: $tech-text-muted;
        font-weight: 500;
      }
      
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

// 类型统计卡片
.type-stat-card {
  @include glass-effect(0.03, 10px);
  @include card-hover();
  border-radius: 12px;
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  border-left: 3px solid transparent;
  
  .type-icon-wrapper {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .el-icon {
      font-size: 24px;
    }
  }
  
  .type-info {
    flex: 1;
    
    .type-count {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }
    
    .type-label {
      font-size: 0.875rem;
      color: $tech-text-muted;
    }
  }
  
  .type-percent {
    font-size: 1.25rem;
    font-weight: 600;
    color: $tech-text-muted;
  }
  
  // 不同类型主题
  &.quality {
    border-left-color: $tech-accent-purple;
    .type-icon-wrapper {
      background: rgba(102, 126, 234, 0.15);
      border: 1px solid rgba(102, 126, 234, 0.4);
      box-shadow: 0 0 15px rgba(102, 126, 234, 0.2);
      .el-icon { color: #a5b4fc; }
    }
    .type-count { color: $tech-accent-purple; text-shadow: 0 0 15px rgba(102, 126, 234, 0.4); }
  }
  
  &.procedure {
    border-left-color: $tech-accent-green;
    .type-icon-wrapper {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.4);
      box-shadow: 0 0 15px rgba(16, 185, 129, 0.2);
      .el-icon { color: #34d399; }
    }
    .type-count { color: $tech-accent-green; text-shadow: 0 0 15px rgba(16, 185, 129, 0.4); }
  }
  
  &.instruction {
    border-left-color: $tech-accent-orange;
    .type-icon-wrapper {
      background: rgba(245, 158, 11, 0.15);
      border: 1px solid rgba(245, 158, 11, 0.4);
      box-shadow: 0 0 15px rgba(245, 158, 11, 0.2);
      .el-icon { color: #fbbf24; }
    }
    .type-count { color: $tech-accent-orange; text-shadow: 0 0 15px rgba(245, 158, 11, 0.4); }
  }
  
  &.form {
    border-left-color: $tech-accent-cyan;
    .type-icon-wrapper {
      background: rgba(6, 182, 212, 0.15);
      border: 1px solid rgba(6, 182, 212, 0.4);
      box-shadow: 0 0 15px rgba(6, 182, 212, 0.2);
      .el-icon { color: #22d3ee; }
    }
    .type-count { color: $tech-accent-cyan; text-shadow: 0 0 15px rgba(6, 182, 212, 0.4); }
  }
}

// 上传组件
:deep(.tech-upload) {
  .el-upload-dragger {
    background: rgba(255, 255, 255, 0.03);
    border: 2px dashed $tech-border;
    border-radius: 12px;
    
    &:hover {
      border-color: $tech-accent-cyan;
      background: rgba(6, 182, 212, 0.05);
    }
    
    .el-icon--upload {
      color: $tech-accent-cyan;
      font-size: 48px;
    }
    
    .el-upload__text {
      color: $tech-text-secondary;
      
      em {
        color: $tech-accent-cyan;
      }
    }
  }
}

// 响应式
@media (max-width: 768px) {
  .text-end {
    text-align: left;
    margin-top: 0.5rem;
  }
  
  .workflow-cards {
    grid-template-columns: 1fr;
  }
}
</style>
