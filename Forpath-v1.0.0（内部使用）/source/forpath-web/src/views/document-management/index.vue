<template>
  <div class="document-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><Document /></el-icon> 文件管理</h3>
        <p>CNAS-CL02:2023 Clause 7.5 文件控制</p>
      </div>
      <div>
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增文件
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><Collection /></el-icon>
            <div>
              <strong>7.5 文件控制</strong> 实验室应控制管理体系要求的文件，包括定期评审和更新
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 文件控制程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statistics.total }}</div>
            <div class="stat-label">文件总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.active }}</div>
            <div class="stat-label">现行有效</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.obsolete }}</div>
            <div class="stat-label">作废保留</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statistics.draft }}</div>
            <div class="stat-label">草稿</div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签页 -->
      <el-tabs v-model="activeTab" class="nav-tabs-custom" type="border-card">
        <!-- 文件列表 -->
        <el-tab-pane name="documentList">
          <template #label>
            <span><el-icon><Folder /></el-icon> 文件清单</span>
          </template>
          
          <!-- 搜索筛选 -->
          <div class="filter-section mb-3">
            <el-row :gutter="12">
              <el-col :span="6">
                <el-input v-model="searchForm.keyword" placeholder="搜索文件编号/名称..." clearable @keyup.enter="searchData">
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.type" placeholder="全部类型" clearable @change="searchData">
                  <el-option label="全部类型" value="" />
                  <el-option label="质量手册" value="QUALITY_MANUAL" />
                  <el-option label="程序文件" value="PROCEDURE" />
                  <el-option label="作业指导书" value="WORK_INSTRUCTION" />
                  <el-option label="记录表单" value="RECORD_FORM" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="searchData">
                  <el-option label="全部状态" value="" />
                  <el-option label="草稿" value="DRAFT" />
                  <el-option label="审核中" value="REVIEWING" />
                  <el-option label="已批准" value="APPROVED" />
                  <el-option label="已发布" value="PUBLISHED" />
                  <el-option label="已作废" value="OBSOLETE" />
                </el-select>
              </el-col>
              <el-col :span="6" class="text-end">
                <el-button type="primary" plain @click="searchData">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button type="success" plain @click="exportData">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 文件列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><List /></el-icon> 文件列表</span>
              <span class="text-muted small">共 {{ pagination.total }} 条记录</span>
            </div>
            <el-table :data="documentList" class="table-modern" v-loading="loading" stripe>
              <el-table-column prop="code" label="文件编号" min-width="140">
                <template #default="{ row }">
                  <span class="fw-medium text-primary">{{ row.code }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="文件名称" min-width="200" show-overflow-tooltip>
                <template #default="{ row }">
                  <div class="d-flex align-items-center">
                    <el-icon class="me-2" :size="18" :color="getFileIconColor(row.type)">
                      <Document />
                    </el-icon>
                    <span class="fw-medium">{{ row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="version" label="版本" min-width="80" align="center">
                <template #default="{ row }">
                  <el-tag size="small" type="info">v{{ row.version }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="effectiveDate" label="生效日期" min-width="110" />
              <el-table-column prop="status" label="状态" min-width="100" align="center">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
                    {{ getStatusLabel(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="creator" label="编制人" min-width="100" />
              <el-table-column label="操作" fixed="right" min-width="280">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewDocument(row)">
                    <el-icon><View /></el-icon> 查看
                  </el-button>
                  <el-button size="small" type="success" plain @click="editDocument(row)">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button size="small" type="warning" plain @click="viewVersionHistory(row)">
                    <el-icon><Timer /></el-icon> 版本
                  </el-button>
                  <el-button size="small" type="danger" plain @click="deleteDocument(row)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="card-footer">
              <el-pagination
                v-model:current-page="pagination.current"
                v-model:page-size="pagination.size"
                :total="pagination.total"
                layout="prev, pager, next, sizes, total"
                :page-sizes="[10, 20, 50]"
                @current-change="handlePageChange"
                @size-change="handleSizeChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 审批流程 -->
        <el-tab-pane name="workflow">
          <template #label>
            <span><el-icon><VideoPlay /></el-icon> 审批流程</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><VideoPlay /></el-icon> 文件审批流程</span>
            </div>
            <div class="workflow-flow p-4">
              <el-steps :active="activeWorkflowStep" finish-status="success" process-status="process">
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
                    <el-icon><Promotion /></el-icon>
                  </template>
                </el-step>
                <el-step title="培训" description="相关人员培训">
                  <template #icon>
                    <el-icon><User /></el-icon>
                  </template>
                </el-step>
              </el-steps>
              
              <div class="workflow-detail mt-4">
                <el-card v-for="(step, index) in workflowSteps" :key="index" class="workflow-card mb-3" :class="{ 'active': activeWorkflowStep === index }">
                  <template #header>
                    <div class="d-flex justify-content-between align-items-center">
                      <span class="fw-medium">
                        <el-icon class="me-2"><component :is="step.icon" /></el-icon>
                        {{ step.title }}
                      </span>
                      <el-tag :type="step.statusType" size="small" effect="dark">{{ step.status }}</el-tag>
                    </div>
                  </template>
                  <div class="workflow-info">
                    <p class="mb-2"><strong>负责人：</strong>{{ step.assignee }}</p>
                    <p class="mb-2"><strong>完成时间：</strong>{{ step.completedAt || '待完成' }}</p>
                    <p class="mb-0"><strong>备注：</strong>{{ step.remark || '无' }}</p>
                  </div>
                </el-card>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 文件类型分布 -->
        <el-tab-pane name="distribution">
          <template #label>
            <span><el-icon><PieChart /></el-icon> 类型分布</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><PieChart /></el-icon> 文件类型分布</span>
            </div>
            <div class="p-4">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-card class="type-card mb-3" shadow="hover">
                    <div class="d-flex align-items-center">
                      <div class="type-icon bg-primary">
                        <el-icon><Notebook /></el-icon>
                      </div>
                      <div class="ms-3">
                        <div class="type-count">{{ typeCount.qualityManual }}</div>
                        <div class="type-label">质量手册</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="12">
                  <el-card class="type-card mb-3" shadow="hover">
                    <div class="d-flex align-items-center">
                      <div class="type-icon bg-success">
                        <el-icon><DocumentCopy /></el-icon>
                      </div>
                      <div class="ms-3">
                        <div class="type-count">{{ typeCount.procedure }}</div>
                        <div class="type-label">程序文件</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="12">
                  <el-card class="type-card mb-3" shadow="hover">
                    <div class="d-flex align-items-center">
                      <div class="type-icon bg-warning">
                        <el-icon><Reading /></el-icon>
                      </div>
                      <div class="ms-3">
                        <div class="type-count">{{ typeCount.workInstruction }}</div>
                        <div class="type-label">作业指导书</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="12">
                  <el-card class="type-card mb-3" shadow="hover">
                    <div class="d-flex align-items-center">
                      <div class="type-icon bg-info">
                        <el-icon><Grid /></el-icon>
                      </div>
                      <div class="ms-3">
                        <div class="type-count">{{ typeCount.recordForm }}</div>
                        <div class="type-label">记录表单</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑文件弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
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
          >
            <el-icon class="el-icon--upload"><Upload /></el-icon>
            <div class="el-upload__text">
              拖拽文件到此处或 <em>点击上传</em>
            </div>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDocument">保存</el-button>
      </template>
    </el-dialog>

    <!-- 文件详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="文件详情"
      width="800px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="currentDocument">
        <el-descriptions-item label="文件编号">{{ currentDocument.code }}</el-descriptions-item>
        <el-descriptions-item label="文件名称">{{ currentDocument.name }}</el-descriptions-item>
        <el-descriptions-item label="文件类型">
          <el-tag>{{ getTypeLabel(currentDocument.type) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="版本号">{{ currentDocument.version }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentDocument.status)" effect="dark">
            {{ getStatusLabel(currentDocument.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ currentDocument.effectiveDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="编制人">{{ currentDocument.creator }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentDocument.reviewer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentDocument.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ currentDocument.updateTime }}</el-descriptions-item>
        <el-descriptions-item label="文件摘要" :span="2">{{ currentDocument.summary || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="downloadDocument" v-if="currentDocument">
          <el-icon><Download /></el-icon> 下载文件
        </el-button>
      </template>
    </el-dialog>

    <!-- 版本历史弹窗 -->
    <el-dialog
      v-model="versionDialogVisible"
      title="版本历史"
      width="700px"
      destroy-on-close
    >
      <el-timeline v-if="currentDocument">
        <el-timeline-item
          v-for="(version, index) in versionHistory"
          :key="index"
          :type="index === 0 ? 'primary' : ''"
          :color="index === 0 ? '#5a67d8' : ''"
          :timestamp="version.updateTime"
          placement="top"
        >
          <el-card>
            <h4 class="mb-2">版本 {{ version.version }}</h4>
            <p class="text-muted mb-1"><strong>变更说明：</strong>{{ version.changeDesc }}</p>
            <p class="text-muted mb-1"><strong>修改人：</strong>{{ version.modifier }}</p>
            <p class="text-muted mb-0"><strong>状态：</strong>
              <el-tag :type="getStatusType(version.status)" size="small">
                {{ getStatusLabel(version.status) }}
              </el-tag>
            </p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document, ArrowLeft, Plus, Collection, Folder, List,
  Search, Download, View, Edit, Delete, Timer, VideoPlay,
  PieChart, Notebook, DocumentCopy, Reading, Grid,
  EditPen, CircleCheck, Promotion, User, Upload
} from '@element-plus/icons-vue'

// 当前激活的标签页
const activeTab = ref('documentList')

// 加载状态
const loading = ref(false)

// 统计数据
const statistics = reactive({
  total: 0,
  active: 0,
  obsolete: 0,
  draft: 0
})

// 类型统计
const typeCount = reactive({
  qualityManual: 0,
  procedure: 0,
  workInstruction: 0,
  recordForm: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 文件列表
const documentList = ref<Document[]>([])

// 人员列表
const personnelList = ref([
  { id: 1, name: '张主任' },
  { id: 2, name: '李副主任' },
  { id: 3, name: '王医生' },
  { id: 4, name: '刘技师' },
  { id: 5, name: '陈技师' }
])

// 弹窗控制
const dialogVisible = ref(false)
const dialogTitle = ref('新增文件')
const detailDialogVisible = ref(false)
const versionDialogVisible = ref(false)
const currentDocument = ref<Document | null>(null)
const isEditing = ref(false)

// 表单引用
const formRef = ref()

// 表单数据
const formData = reactive({
  id: 0,
  code: '',
  name: '',
  type: '',
  version: '1.0',
  status: 'DRAFT',
  effectiveDate: '',
  creator: '',
  reviewer: '',
  summary: ''
})

// 文件列表
const fileList = ref([])

// 表单校验规则
const formRules = {
  code: [{ required: true, message: '请输入文件编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择文件类型', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }]
}

// 版本历史
const versionHistory = ref<VersionHistory[]>([])

// 审批流程步骤
const activeWorkflowStep = ref(2)

const workflowSteps = ref([
  { title: '起草', icon: 'EditPen', status: '已完成', statusType: 'success', assignee: '张主任', completedAt: '2024-01-15 10:30', remark: '初稿已完成' },
  { title: '审核', icon: 'View', status: '已完成', statusType: 'success', assignee: '李副主任', completedAt: '2024-01-16 14:20', remark: '审核通过' },
  { title: '批准', icon: 'CircleCheck', status: '进行中', statusType: 'primary', assignee: '张主任', completedAt: '', remark: '等待批准' },
  { title: '发布', icon: 'Promotion', status: '待开始', statusType: 'info', assignee: '质量管理组', completedAt: '', remark: '' },
  { title: '培训', icon: 'User', status: '待开始', statusType: 'info', assignee: '培训专员', completedAt: '', remark: '' }
])

// 类型定义
interface Document {
  id: number
  code: string
  name: string
  type: string
  version: string
  status: string
  effectiveDate: string
  creator: string
  reviewer?: string
  summary?: string
  createTime: string
  updateTime: string
}

interface VersionHistory {
  version: string
  changeDesc: string
  modifier: string
  updateTime: string
  status: string
}

// 初始化 Mock 数据
const initMockData = () => {
  const stored = localStorage.getItem('mockDocuments')
  if (stored) {
    documentList.value = JSON.parse(stored)
  } else {
    const now = new Date()
    const formatDate = (date: Date) => date.toISOString().split('T')[0]
    const formatDateTime = (date: Date) => date.toISOString().replace('T', ' ').substring(0, 19)
    
    documentList.value = [
      {
        id: 1,
        code: 'QM-2024-001',
        name: '质量手册',
        type: 'QUALITY_MANUAL',
        version: '1.0',
        status: 'PUBLISHED',
        effectiveDate: formatDate(new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)),
        creator: '张主任',
        reviewer: '李副主任',
        summary: '定义质量管理体系的总体要求和框架',
        createTime: formatDateTime(new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000))
      },
      {
        id: 2,
        code: 'PF-7.2-001',
        name: '人员管理程序',
        type: 'PROCEDURE',
        version: '2.1',
        status: 'PUBLISHED',
        effectiveDate: formatDate(new Date(now.getTime() - 50 * 24 * 60 * 60 * 1000)),
        creator: '李副主任',
        reviewer: '张主任',
        summary: '规范人员招聘、培训、考核等流程',
        createTime: formatDateTime(new Date(now.getTime() - 80 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000))
      },
      {
        id: 3,
        code: 'PF-7.4-001',
        name: '设备管理程序',
        type: 'PROCEDURE',
        version: '1.5',
        status: 'PUBLISHED',
        effectiveDate: formatDate(new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000)),
        creator: '王医生',
        reviewer: '李副主任',
        summary: '规范设备采购、验收、维护、校准等流程',
        createTime: formatDateTime(new Date(now.getTime() - 75 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000))
      },
      {
        id: 4,
        code: 'SOP-5.4-001',
        name: '标本接收作业指导书',
        type: 'WORK_INSTRUCTION',
        version: '3.0',
        status: 'PUBLISHED',
        effectiveDate: formatDate(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)),
        creator: '刘技师',
        reviewer: '王医生',
        summary: '标本接收、登记、分检的标准操作流程',
        createTime: formatDateTime(new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000))
      },
      {
        id: 5,
        code: 'SOP-7.2-002',
        name: 'HE染色操作规程',
        type: 'WORK_INSTRUCTION',
        version: '2.2',
        status: 'PUBLISHED',
        effectiveDate: formatDate(new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000)),
        creator: '陈技师',
        reviewer: '刘技师',
        summary: 'HE染色的标准操作步骤和质控要求',
        createTime: formatDateTime(new Date(now.getTime() - 50 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000))
      },
      {
        id: 6,
        code: 'SOP-7.2-003',
        name: '免疫组化检测规程',
        type: 'WORK_INSTRUCTION',
        version: '1.0',
        status: 'DRAFT',
        effectiveDate: '',
        creator: '张主任',
        reviewer: '',
        summary: '免疫组化检测的标准操作流程和判读标准',
        createTime: formatDateTime(new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000))
      },
      {
        id: 7,
        code: 'QR-7.3-001',
        name: '室内质控记录表',
        type: 'RECORD_FORM',
        version: '1.0',
        status: 'PUBLISHED',
        effectiveDate: formatDate(new Date(now.getTime() - 85 * 24 * 60 * 60 * 1000)),
        creator: '李副主任',
        reviewer: '张主任',
        summary: '每日室内质控数据记录表单',
        createTime: formatDateTime(new Date(now.getTime() - 85 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 85 * 24 * 60 * 60 * 1000))
      },
      {
        id: 8,
        code: 'QR-7.4-002',
        name: '设备维护保养记录',
        type: 'RECORD_FORM',
        version: '1.0',
        status: 'PUBLISHED',
        effectiveDate: formatDate(new Date(now.getTime() - 70 * 24 * 60 * 60 * 1000)),
        creator: '王医生',
        reviewer: '李副主任',
        summary: '设备日常维护、保养、校准记录表单',
        createTime: formatDateTime(new Date(now.getTime() - 70 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 70 * 24 * 60 * 60 * 1000))
      },
      {
        id: 9,
        code: 'PF-4.1-001',
        name: '文件控制程序',
        type: 'PROCEDURE',
        version: '1.2',
        status: 'OBSOLETE',
        effectiveDate: formatDate(new Date(now.getTime() - 200 * 24 * 60 * 60 * 1000)),
        creator: '张主任',
        reviewer: '李副主任',
        summary: '旧版文件控制程序，已作废保留',
        createTime: formatDateTime(new Date(now.getTime() - 300 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 100 * 24 * 60 * 60 * 1000))
      },
      {
        id: 10,
        code: 'QR-5.8-001',
        name: '标本接收登记表',
        type: 'RECORD_FORM',
        version: '2.0',
        status: 'REVIEWING',
        effectiveDate: '',
        creator: '刘技师',
        reviewer: '王医生',
        summary: '新版标本接收登记表，审核中',
        createTime: formatDateTime(new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000))
      }
    ]
    localStorage.setItem('mockDocuments', JSON.stringify(documentList.value))
  }
  updateStatistics()
}

// 更新统计数据
const updateStatistics = () => {
  const list = documentList.value
  statistics.total = list.length
  statistics.active = list.filter(d => d.status === 'PUBLISHED').length
  statistics.obsolete = list.filter(d => d.status === 'OBSOLETE').length
  statistics.draft = list.filter(d => d.status === 'DRAFT' || d.status === 'REVIEWING' || d.status === 'APPROVED').length
  
  typeCount.qualityManual = list.filter(d => d.type === 'QUALITY_MANUAL').length
  typeCount.procedure = list.filter(d => d.type === 'PROCEDURE').length
  typeCount.workInstruction = list.filter(d => d.type === 'WORK_INSTRUCTION').length
  typeCount.recordForm = list.filter(d => d.type === 'RECORD_FORM').length
  
  pagination.total = list.length
}

// 搜索数据
const searchData = () => {
  loading.value = true
  setTimeout(() => {
    let filtered = JSON.parse(localStorage.getItem('mockDocuments') || '[]')
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      filtered = filtered.filter((d: Document) => 
        d.code.toLowerCase().includes(keyword) || 
        d.name.toLowerCase().includes(keyword)
      )
    }
    
    if (searchForm.type) {
      filtered = filtered.filter((d: Document) => d.type === searchForm.type)
    }
    
    if (searchForm.status) {
      filtered = filtered.filter((d: Document) => d.status === searchForm.status)
    }
    
    documentList.value = filtered
    pagination.total = filtered.length
    loading.value = false
  }, 300)
}

// 分页处理
const handlePageChange = (page: number) => {
  pagination.current = page
}

const handleSizeChange = (size: number) => {
  pagination.size = size
}

// 获取状态类型
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    'DRAFT': 'info',
    'REVIEWING': 'warning',
    'APPROVED': 'success',
    'PUBLISHED': 'success',
    'OBSOLETE': 'danger'
  }
  return map[status] || 'info'
}

// 获取状态标签
const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    'DRAFT': '草稿',
    'REVIEWING': '审核中',
    'APPROVED': '已批准',
    'PUBLISHED': '已发布',
    'OBSOLETE': '已作废'
  }
  return map[status] || status
}

// 获取类型标签
const getTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    'QUALITY_MANUAL': '质量手册',
    'PROCEDURE': '程序文件',
    'WORK_INSTRUCTION': '作业指导书',
    'RECORD_FORM': '记录表单'
  }
  return map[type] || type
}

// 获取文件图标颜色
const getFileIconColor = (type: string) => {
  const map: Record<string, string> = {
    'QUALITY_MANUAL': '#5a67d8',
    'PROCEDURE': '#52c41a',
    'WORK_INSTRUCTION': '#faad14',
    'RECORD_FORM': '#13c2c2'
  }
  return map[type] || '#909399'
}

// 打开新增弹窗
const openAddModal = () => {
  isEditing.value = false
  dialogTitle.value = '新增文件'
  Object.assign(formData, {
    id: 0,
    code: '',
    name: '',
    type: '',
    version: '1.0',
    status: 'DRAFT',
    effectiveDate: '',
    creator: '',
    reviewer: '',
    summary: ''
  })
  fileList.value = []
  dialogVisible.value = true
}

// 编辑文件
const editDocument = (row: Document) => {
  isEditing.value = true
  dialogTitle.value = '编辑文件'
  Object.assign(formData, { ...row })
  currentDocument.value = row
  fileList.value = []
  dialogVisible.value = true
}

// 查看文件详情
const viewDocument = (row: Document) => {
  currentDocument.value = row
  detailDialogVisible.value = true
}

// 查看版本历史
const viewVersionHistory = (row: Document) => {
  currentDocument.value = row
  // 生成版本历史
  const versions = [
    {
      version: row.version,
      changeDesc: '当前版本',
      modifier: row.creator,
      updateTime: row.updateTime,
      status: row.status
    }
  ]
  
  // 如果有历史版本，添加模拟数据
  if (row.version !== '1.0') {
    const versionNum = parseFloat(row.version)
    for (let i = 1.0; i < versionNum; i += 0.1) {
      versions.push({
        version: i.toFixed(1),
        changeDesc: `修订版本 ${i.toFixed(1)}`,
        modifier: row.creator,
        updateTime: row.createTime,
        status: 'OBSOLETE'
      })
    }
  }
  
  versionHistory.value = versions
  versionDialogVisible.value = true
}

// 保存文件
const saveDocument = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  const now = new Date()
  const formatDateTime = (date: Date) => date.toISOString().replace('T', ' ').substring(0, 19)
  
  const stored = JSON.parse(localStorage.getItem('mockDocuments') || '[]')
  
  if (isEditing.value && currentDocument.value) {
    const index = stored.findIndex((d: Document) => d.id === currentDocument.value?.id)
    if (index !== -1) {
      stored[index] = {
        ...stored[index],
        ...formData,
        updateTime: formatDateTime(now)
      }
      ElMessage.success('文件更新成功')
    }
  } else {
    const newId = stored.length > 0 ? Math.max(...stored.map((d: Document) => d.id)) + 1 : 1
    stored.unshift({
      ...formData,
      id: newId,
      createTime: formatDateTime(now),
      updateTime: formatDateTime(now)
    })
    ElMessage.success('文件创建成功')
  }
  
  localStorage.setItem('mockDocuments', JSON.stringify(stored))
  documentList.value = stored
  updateStatistics()
  dialogVisible.value = false
}

// 删除文件
const deleteDocument = (row: Document) => {
  ElMessageBox.confirm(
    `确定要删除文件 "${row.name}" 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const stored = JSON.parse(localStorage.getItem('mockDocuments') || '[]')
    const filtered = stored.filter((d: Document) => d.id !== row.id)
    localStorage.setItem('mockDocuments', JSON.stringify(filtered))
    documentList.value = filtered
    updateStatistics()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

// 下载文件
const downloadDocument = () => {
  ElMessage.success('开始下载文件')
}

// 导出数据
const exportData = () => {
  ElMessage.success('数据导出成功')
}

// 文件上传处理
const handleFileChange = (file: any) => {
  fileList.value = [file]
}

// 页面加载时初始化
onMounted(() => {
  initMockData()
})
</script>

<style scoped lang="scss">
.document-management {
  min-height: 100vh;
  background-color: #f5f7fa;

  .page-header {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

    h3 {
      margin: 0;
      font-weight: 600;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    }
  }

  .alert-clause {
    background-color: #e6f7ff;
    border: 1px solid #91d5ff;

    :deep(.el-alert__title) {
      color: #096dd9;
      font-size: 14px;
    }
  }

  .stat-card {
    background: white;
    border-radius: 8px;
    padding: 1.25rem;
    border-left: 4px solid;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: transform 0.2s, box-shadow 0.2s;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    &.border-primary {
      border-left-color: #5a67d8;
      .stat-value {
        color: #5a67d8;
      }
    }

    &.border-success {
      border-left-color: #52c41a;
      .stat-value {
        color: #52c41a;
      }
    }

    &.border-warning {
      border-left-color: #faad14;
      .stat-value {
        color: #faad14;
      }
    }

    &.border-info {
      border-left-color: #13c2c2;
      .stat-value {
        color: #13c2c2;
      }
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }

    .stat-label {
      color: #6c757d;
      font-size: 0.875rem;
    }
  }

  .content-card {
    background: white;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    overflow: hidden;

    .card-header {
      padding: 1rem 1.25rem;
      background-color: #f8f9fa;
      border-bottom: 1px solid #e9ecef;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .el-icon {
        margin-right: 0.5rem;
        color: #5a67d8;
      }
    }

    .card-footer {
      padding: 1rem 1.25rem;
      border-top: 1px solid #e9ecef;
      display: flex;
      justify-content: flex-end;
    }
  }

  .table-modern {
    width: 100%;

    :deep(.el-table__header) {
      th {
        background-color: #f8f9fa;
        font-weight: 600;
        color: #495057;
      }
    }

    :deep(.el-table__row) {
      transition: background-color 0.2s;

      &:hover {
        background-color: #f8f9fa;
      }
    }
  }

  .filter-section {
    background: white;
    padding: 1rem;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .workflow-flow {
    .workflow-card {
      transition: all 0.3s;

      &.active {
        border-color: #5a67d8;
        box-shadow: 0 0 0 2px rgba(90, 103, 216, 0.2);
      }

      :deep(.el-card__header) {
        padding: 12px 20px;
        background-color: #f8f9fa;
      }
    }

    .workflow-info {
      p {
        color: #6c757d;
      }
    }
  }

  .type-card {
    :deep(.el-card__body) {
      padding: 1.25rem;
    }

    .type-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: white;

      &.bg-primary {
        background: linear-gradient(135deg, #5a67d8, #6b46c1);
      }

      &.bg-success {
        background: linear-gradient(135deg, #52c41a, #389e0d);
      }

      &.bg-warning {
        background: linear-gradient(135deg, #faad14, #d48806);
      }

      &.bg-info {
        background: linear-gradient(135deg, #13c2c2, #08979c);
      }
    }

    .type-count {
      font-size: 1.5rem;
      font-weight: 700;
      color: #2d3748;
      line-height: 1.2;
    }

    .type-label {
      color: #6c757d;
      font-size: 0.875rem;
      margin-top: 4px;
    }
  }

  :deep(.nav-tabs-custom) {
    .el-tabs__header {
      margin-bottom: 1rem;
    }

    .el-tabs__item {
      font-weight: 500;

      &.is-active {
        color: #5a67d8;
      }
    }

    .el-tabs__active-bar {
      background-color: #5a67d8;
    }
  }
}

// 工具类
.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

.mb-3 {
  margin-bottom: 1rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

.p-4 {
  padding: 1.5rem;
}

.ms-3 {
  margin-left: 1rem;
}

.me-1 {
  margin-right: 0.25rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-4 {
  margin-top: 1.5rem;
}

.fw-medium {
  font-weight: 500;
}

.text-primary {
  color: #5a67d8;
}

.text-muted {
  color: #6c757d;
}

.text-end {
  text-align: right;
}

.d-flex {
  display: flex;
}

.align-items-center {
  align-items: center;
}

.align-items-start {
  align-items: flex-start;
}

.justify-content-between {
  justify-content: space-between;
}

.small {
  font-size: 0.875rem;
}

.bg-primary {
  background-color: #5a67d8;
}

.bg-success {
  background-color: #52c41a;
}

.bg-warning {
  background-color: #faad14;
}

.bg-info {
  background-color: #13c2c2;
}
</style>
