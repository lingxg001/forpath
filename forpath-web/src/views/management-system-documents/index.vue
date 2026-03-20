<template>
  <div class="management-system-documents">
    <!-- Purple Gradient Header -->
    <div class="page-header purple-gradient">
      <div class="header-left">
        <h3>
          <el-icon class="me-2"><DocumentChecked /></el-icon>
          体系文件
        </h3>
        <p class="subtitle">质量管理体系文件架构 | ISO 15189:2022 Clause 8.2</p>
        <p class="small mt-1">
          <el-icon><InfoFilled /></el-icon>
          CNAS-CL02:2023《医学实验室质量和能力认可准则》
        </p>
      </div>
      <div class="header-actions">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddDocumentModal">
          <el-icon><Plus /></el-icon> 新增文件
        </el-button>
      </div>
    </div>

    <!-- Clause Requirements Alert -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><Collection /></el-icon>
            <div>
              <strong>8.2 管理体系文件</strong> 
              实验室应建立、编制、实施并保持文件化的管理体系，包括质量手册、程序文件、作业指导书和记录表格等。管理体系文件应传达至所有相关人员，并确保其理解和执行。
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <!-- Statistics Cards -->
    <div class="p-4">
      <el-row :gutter="12" class="mb-4">
        <el-col :span="4">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statistics.total }}</div>
            <div class="stat-label">文件总数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.published }}</div>
            <div class="stat-label">已发布</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.draft }}</div>
            <div class="stat-label">草稿</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statistics.revising }}</div>
            <div class="stat-label">修订中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statistics.obsolete }}</div>
            <div class="stat-label">已作废</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card progress-card">
            <div class="progress-header">
              <span class="stat-label">完成率</span>
              <span class="fw-bold">{{ completionRate }}%</span>
            </div>
            <el-progress :percentage="completionRate" :show-text="false" :stroke-width="8" :color="progressColors" />
          </div>
        </el-col>
      </el-row>

      <!-- Document Hierarchy Tree -->
      <el-row :gutter="16" class="mb-4">
        <!-- Level 1: 质量手册 -->
        <el-col :span="12">
          <el-card class="doc-level-card level-1" shadow="hover">
            <template #header>
              <div class="level-header">
                <div class="level-title">
                  <div class="level-icon bg-primary">
                    <el-icon><Notebook /></el-icon>
                  </div>
                  <div>
                    <h5>一级：质量手册</h5>
                    <span class="level-desc">纲领性文件</span>
                  </div>
                </div>
                <el-button size="small" type="primary" plain @click="addDocument('quality_manual')">
                  <el-icon><Plus /></el-icon> 新增
                </el-button>
              </div>
            </template>
            <div class="doc-list">
              <div v-for="doc in qualityManualDocs" :key="doc.id" class="doc-item" @click="viewDocument(doc)">
                <div class="doc-info">
                  <div class="doc-title">
                    <el-icon class="me-1"><Document /></el-icon>
                    {{ doc.name }}
                  </div>
                  <div class="doc-meta">
                    <span class="doc-code">{{ doc.code }}</span>
                    <el-tag size="small" type="info">v{{ doc.version }}</el-tag>
                    <span v-if="doc.isoClause" class="iso-clause">{{ doc.isoClause }}</span>
                  </div>
                </div>
                <div class="doc-status">
                  <el-tag :type="getStatusType(doc.status)" size="small" effect="dark">
                    {{ getStatusLabel(doc.status) }}
                  </el-tag>
                  <el-button size="small" circle text @click.stop="editDocument(doc)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
              </div>
              <el-empty v-if="qualityManualDocs.length === 0" description="暂无质量手册" :image-size="60" />
            </div>
          </el-card>
        </el-col>

        <!-- Level 2: 程序文件 -->
        <el-col :span="12">
          <el-card class="doc-level-card level-2" shadow="hover">
            <template #header>
              <div class="level-header">
                <div class="level-title">
                  <div class="level-icon bg-success">
                    <el-icon><FolderOpened /></el-icon>
                  </div>
                  <div>
                    <h5>二级：程序文件</h5>
                    <span class="level-desc">跨部门流程</span>
                  </div>
                </div>
                <el-button size="small" type="success" plain @click="addDocument('procedure')">
                  <el-icon><Plus /></el-icon> 新增
                </el-button>
              </div>
            </template>
            <div class="doc-list">
              <div v-for="doc in procedureDocs" :key="doc.id" class="doc-item" @click="viewDocument(doc)">
                <div class="doc-info">
                  <div class="doc-title">
                    <el-icon class="me-1"><DocumentCopy /></el-icon>
                    {{ doc.name }}
                  </div>
                  <div class="doc-meta">
                    <span class="doc-code">{{ doc.code }}</span>
                    <el-tag size="small" type="info">v{{ doc.version }}</el-tag>
                    <span v-if="doc.isoClause" class="iso-clause">{{ doc.isoClause }}</span>
                  </div>
                </div>
                <div class="doc-status">
                  <el-tag :type="getStatusType(doc.status)" size="small" effect="dark">
                    {{ getStatusLabel(doc.status) }}
                  </el-tag>
                  <el-button size="small" circle text @click.stop="editDocument(doc)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
              </div>
              <el-empty v-if="procedureDocs.length === 0" description="暂无程序文件" :image-size="60" />
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="16" class="mb-4">
        <!-- Level 3: 作业指导书 -->
        <el-col :span="12">
          <el-card class="doc-level-card level-3" shadow="hover">
            <template #header>
              <div class="level-header">
                <div class="level-title">
                  <div class="level-icon bg-warning">
                    <el-icon><Reading /></el-icon>
                  </div>
                  <div>
                    <h5>三级：作业指导书</h5>
                    <span class="level-desc">操作层面文件</span>
                  </div>
                </div>
                <el-button size="small" type="warning" plain @click="addDocument('instruction')">
                  <el-icon><Plus /></el-icon> 新增
                </el-button>
              </div>
            </template>
            <div class="doc-list">
              <div v-for="doc in instructionDocs" :key="doc.id" class="doc-item" @click="viewDocument(doc)">
                <div class="doc-info">
                  <div class="doc-title">
                    <el-icon class="me-1"><Document /></el-icon>
                    {{ doc.name }}
                  </div>
                  <div class="doc-meta">
                    <span class="doc-code">{{ doc.code }}</span>
                    <el-tag size="small" type="info">v{{ doc.version }}</el-tag>
                    <span v-if="doc.isoClause" class="iso-clause">{{ doc.isoClause }}</span>
                  </div>
                </div>
                <div class="doc-status">
                  <el-tag :type="getStatusType(doc.status)" size="small" effect="dark">
                    {{ getStatusLabel(doc.status) }}
                  </el-tag>
                  <el-button size="small" circle text @click.stop="editDocument(doc)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
              </div>
              <el-empty v-if="instructionDocs.length === 0" description="暂无作业指导书" :image-size="60" />
            </div>
          </el-card>
        </el-col>

        <!-- Level 4: 记录表单 -->
        <el-col :span="12">
          <el-card class="doc-level-card level-4" shadow="hover">
            <template #header>
              <div class="level-header">
                <div class="level-title">
                  <div class="level-icon bg-info">
                    <el-icon><Grid /></el-icon>
                  </div>
                  <div>
                    <h5>四级：记录表单</h5>
                    <span class="level-desc">证据性文件</span>
                  </div>
                </div>
                <el-button size="small" type="info" plain @click="addDocument('record')">
                  <el-icon><Plus /></el-icon> 新增
                </el-button>
              </div>
            </template>
            <div class="doc-list">
              <div v-for="doc in recordDocs" :key="doc.id" class="doc-item" @click="viewDocument(doc)">
                <div class="doc-info">
                  <div class="doc-title">
                    <el-icon class="me-1"><List /></el-icon>
                    {{ doc.name }}
                  </div>
                  <div class="doc-meta">
                    <span class="doc-code">{{ doc.code }}</span>
                    <el-tag size="small" type="info">v{{ doc.version }}</el-tag>
                    <span v-if="doc.isoClause" class="iso-clause">{{ doc.isoClause }}</span>
                  </div>
                </div>
                <div class="doc-status">
                  <el-tag :type="getStatusType(doc.status)" size="small" effect="dark">
                    {{ getStatusLabel(doc.status) }}
                  </el-tag>
                  <el-button size="small" circle text @click.stop="editDocument(doc)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                </div>
              </div>
              <el-empty v-if="recordDocs.length === 0" description="暂无记录表单" :image-size="60" />
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- Quick Navigation -->
      <el-card class="quick-nav-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <el-icon><Link /></el-icon>
            <span>快速导航</span>
          </div>
        </template>
        <div class="quick-nav-grid">
          <el-button class="nav-btn" @click="$router.push('/document-management')">
            <el-icon><FolderChecked /></el-icon>
            <span>文件控制管理</span>
            <small>CNAS 7.5 条款</small>
          </el-button>
          <el-button class="nav-btn" @click="$router.push('/record-control')">
            <el-icon><DocumentChecked /></el-icon>
            <span>记录控制管理</span>
            <small>CNAS 7.6 条款</small>
          </el-button>
          <el-button class="nav-btn" @click="$router.push('/document-hierarchy')">
            <el-icon><Files /></el-icon>
            <span>文件体系构建器</span>
            <small>体系架构设计</small>
          </el-button>
          <el-button class="nav-btn" @click="$router.push('/document/editor')">
            <el-icon><EditPen /></el-icon>
            <span>文件编辑器</span>
            <small>在线编辑文档</small>
          </el-button>
          <el-button class="nav-btn" @click="$router.push('/management-approach')">
            <el-icon><ArrowLeft /></el-icon>
            <span>8.1 管理要求方式</span>
            <small>返回上级</small>
          </el-button>
          <el-button class="nav-btn" @click="$router.push('/document-management')">
            <el-icon><ArrowRight /></el-icon>
            <span>8.3 文件控制</span>
            <small>进入下级</small>
          </el-button>
        </div>
      </el-card>
    </div>

    <!-- Add/Edit Document Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? '编辑文件' : '新增文件'"
      width="700px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件编号" prop="code">
              <el-input v-model="formData.code" placeholder="例如：QM-01" />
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
            <el-form-item label="文件层级" prop="type">
              <el-select v-model="formData.type" placeholder="选择层级" style="width: 100%">
                <el-option label="质量手册" value="quality_manual" />
                <el-option label="程序文件" value="procedure" />
                <el-option label="作业指导书" value="instruction" />
                <el-option label="记录表单" value="record" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件状态" prop="status">
              <el-select v-model="formData.status" placeholder="选择状态" style="width: 100%">
                <el-option label="已发布" value="published" />
                <el-option label="草稿" value="draft" />
                <el-option label="修订中" value="revising" />
                <el-option label="已作废" value="obsolete" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="formData.version" placeholder="例如：V1.0" />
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
            <el-form-item label="关联条款" prop="isoClause">
              <el-input v-model="formData.isoClause" placeholder="例如：4.1, 7.2" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任人" prop="owner">
              <el-input v-model="formData.owner" placeholder="输入责任人" />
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
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDocument">保存</el-button>
      </template>
    </el-dialog>

    <!-- Document Detail Dialog -->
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
          <el-tag :type="getLevelType(currentDocument.type)">{{ getLevelLabel(currentDocument.type) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="版本号">{{ currentDocument.version }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentDocument.status)" effect="dark">
            {{ getStatusLabel(currentDocument.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ currentDocument.effectiveDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="关联条款">{{ currentDocument.isoClause || '-' }}</el-descriptions-item>
        <el-descriptions-item label="责任人">{{ currentDocument.owner || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentDocument.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ currentDocument.updateTime }}</el-descriptions-item>
        <el-descriptions-item label="文件摘要" :span="2">{{ currentDocument.summary || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="goToEditor(currentDocument)">
          <el-icon><EditPen /></el-icon> 编辑文件内容
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  DocumentChecked, ArrowLeft, Plus, InfoFilled, Collection,
  Notebook, FolderOpened, Reading, Grid, Document, DocumentCopy,
  List, Link, FolderChecked, Files, EditPen, ArrowRight,
  Edit, View
} from '@element-plus/icons-vue'

const router = useRouter()

// Mock data storage key
const MOCK_DATA_KEY = 'mockManagementSystemDocuments'

// Statistics
const statistics = reactive({
  total: 0,
  published: 0,
  draft: 0,
  revising: 0,
  obsolete: 0
})

// Progress bar colors
const progressColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 }
]

// Document list
const documentList = ref<Document[]>([])

// Computed document lists by level
const qualityManualDocs = computed(() => documentList.value.filter(d => d.type === 'quality_manual'))
const procedureDocs = computed(() => documentList.value.filter(d => d.type === 'procedure'))
const instructionDocs = computed(() => documentList.value.filter(d => d.type === 'instruction'))
const recordDocs = computed(() => documentList.value.filter(d => d.type === 'record'))

// Completion rate
const completionRate = computed(() => {
  if (statistics.total === 0) return 0
  return Math.round((statistics.published / statistics.total) * 100)
})

// Dialog control
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const isEditing = ref(false)
const currentDocument = ref<Document | null>(null)
const formRef = ref()

// Form data
const formData = reactive({
  id: '',
  code: '',
  name: '',
  type: 'quality_manual',
  version: 'V1.0',
  status: 'draft',
  effectiveDate: '',
  isoClause: '',
  owner: '',
  summary: ''
})

// Form rules
const formRules = {
  code: [{ required: true, message: '请输入文件编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择文件层级', trigger: 'change' }],
  status: [{ required: true, message: '请选择文件状态', trigger: 'change' }]
}

// Type definitions
interface Document {
  id: string
  code: string
  name: string
  type: 'quality_manual' | 'procedure' | 'instruction' | 'record'
  version: string
  status: 'published' | 'draft' | 'revising' | 'obsolete'
  effectiveDate: string
  isoClause: string
  owner: string
  summary: string
  createTime: string
  updateTime: string
}

// Status mappings
const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    published: '已发布',
    draft: '草稿',
    revising: '修订中',
    obsolete: '已作废'
  }
  return map[status] || status
}

const getStatusType = (status: string) => {
  const map: Record<string, any> = {
    published: 'success',
    draft: 'warning',
    revising: 'primary',
    obsolete: 'danger'
  }
  return map[status] || 'info'
}

// Level mappings
const getLevelLabel = (type: string) => {
  const map: Record<string, string> = {
    quality_manual: '质量手册',
    procedure: '程序文件',
    instruction: '作业指导书',
    record: '记录表单'
  }
  return map[type] || type
}

const getLevelType = (type: string) => {
  const map: Record<string, any> = {
    quality_manual: 'primary',
    procedure: 'success',
    instruction: 'warning',
    record: 'info'
  }
  return map[type] || 'info'
}

// Initialize mock data
const initMockData = () => {
  const stored = localStorage.getItem(MOCK_DATA_KEY)
  if (stored) {
    documentList.value = JSON.parse(stored)
  } else {
    // Default mock data
    const now = new Date()
    const formatDate = (date: Date) => date.toISOString().split('T')[0]
    const formatDateTime = (date: Date) => date.toISOString().replace('T', ' ').substring(0, 19)
    
    documentList.value = [
      {
        id: 'DOC001',
        code: 'QM-01',
        name: '病理科质量手册',
        type: 'quality_manual',
        version: 'V3.2',
        status: 'published',
        effectiveDate: '2026-01-01',
        isoClause: '4.0',
        owner: '质量负责人',
        summary: '病理科质量管理体系的纲领性文件，描述质量管理体系的整体架构和要求',
        createTime: formatDateTime(new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC002',
        code: 'QP-01',
        name: '文件控制程序',
        type: 'procedure',
        version: 'V2.1',
        status: 'published',
        effectiveDate: '2025-12-01',
        isoClause: '7.5',
        owner: '文件管理员',
        summary: '规范文件的编制、审批、发放、更新和废止流程',
        createTime: formatDateTime(new Date(now.getTime() - 80 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC003',
        code: 'QP-02',
        name: '记录控制程序',
        type: 'procedure',
        version: 'V2.0',
        status: 'published',
        effectiveDate: '2025-12-01',
        isoClause: '7.6',
        owner: '质量管理员',
        summary: '规范记录的标识、存储、保护、检索和处置',
        createTime: formatDateTime(new Date(now.getTime() - 75 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC004',
        code: 'QP-03',
        name: '内部审核程序',
        type: 'procedure',
        version: 'V1.9',
        status: 'revising',
        effectiveDate: '2025-10-15',
        isoClause: '8.8',
        owner: '内审组长',
        summary: '内部质量管理体系审核的组织和实施流程',
        createTime: formatDateTime(new Date(now.getTime() - 70 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC005',
        code: 'QP-04',
        name: '管理评审程序',
        type: 'procedure',
        version: 'V2.0',
        status: 'published',
        effectiveDate: '2025-11-01',
        isoClause: '8.9',
        owner: '质量负责人',
        summary: '管理评审的组织、实施和跟踪流程',
        createTime: formatDateTime(new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC006',
        code: 'WI-01',
        name: '常规组织切片作业指导书',
        type: 'instruction',
        version: 'V1.5',
        status: 'published',
        effectiveDate: '2025-11-01',
        isoClause: '7.2',
        owner: '技术负责人',
        summary: '规范组织切片制作的标准操作流程',
        createTime: formatDateTime(new Date(now.getTime() - 50 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 8 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC007',
        code: 'WI-02',
        name: 'HE染色操作规程',
        type: 'instruction',
        version: 'V2.0',
        status: 'draft',
        effectiveDate: '',
        isoClause: '7.2',
        owner: '染色技师',
        summary: 'HE染色的标准操作步骤和质量控制要求',
        createTime: formatDateTime(new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC008',
        code: 'WI-03',
        name: '免疫组化检测规程',
        type: 'instruction',
        version: 'V1.0',
        status: 'draft',
        effectiveDate: '',
        isoClause: '7.2',
        owner: '免疫组化技师',
        summary: '免疫组化检测的标准操作流程和判读标准',
        createTime: formatDateTime(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC009',
        code: 'QR-01',
        name: '室内质控记录表',
        type: 'record',
        version: 'V1.0',
        status: 'published',
        effectiveDate: '2025-10-01',
        isoClause: '7.3.7',
        owner: '质控员',
        summary: '每日室内质控数据记录表单',
        createTime: formatDateTime(new Date(now.getTime() - 85 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 85 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC010',
        code: 'QR-02',
        name: '设备维护保养记录',
        type: 'record',
        version: 'V1.0',
        status: 'published',
        effectiveDate: '2025-10-01',
        isoClause: '6.4',
        owner: '设备管理员',
        summary: '设备日常维护、保养、校准记录表单',
        createTime: formatDateTime(new Date(now.getTime() - 70 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 70 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC011',
        code: 'QR-03',
        name: '标本接收登记表',
        type: 'record',
        version: 'V2.0',
        status: 'revising',
        effectiveDate: '',
        isoClause: '7.2',
        owner: '标本接收员',
        summary: '标本接收登记记录表单',
        createTime: formatDateTime(new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000))
      },
      {
        id: 'DOC012',
        code: 'QM-00',
        name: '旧版质量手册',
        type: 'quality_manual',
        version: 'V2.0',
        status: 'obsolete',
        effectiveDate: '2025-12-31',
        isoClause: '4.0',
        owner: '质量负责人',
        summary: '已废止的旧版质量手册，仅作参考保留',
        createTime: formatDateTime(new Date(now.getTime() - 300 * 24 * 60 * 60 * 1000)),
        updateTime: formatDateTime(new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000))
      }
    ]
    localStorage.setItem(MOCK_DATA_KEY, JSON.stringify(documentList.value))
  }
  updateStatistics()
}

// Update statistics
const updateStatistics = () => {
  const list = documentList.value
  statistics.total = list.length
  statistics.published = list.filter(d => d.status === 'published').length
  statistics.draft = list.filter(d => d.status === 'draft').length
  statistics.revising = list.filter(d => d.status === 'revising').length
  statistics.obsolete = list.filter(d => d.status === 'obsolete').length
}

// Open add document modal
const openAddDocumentModal = () => {
  isEditing.value = false
  Object.assign(formData, {
    id: '',
    code: '',
    name: '',
    type: 'quality_manual',
    version: 'V1.0',
    status: 'draft',
    effectiveDate: '',
    isoClause: '',
    owner: '',
    summary: ''
  })
  dialogVisible.value = true
}

// Add document with type
const addDocument = (type: string) => {
  isEditing.value = false
  Object.assign(formData, {
    id: '',
    code: '',
    name: '',
    type: type,
    version: 'V1.0',
    status: 'draft',
    effectiveDate: '',
    isoClause: '',
    owner: '',
    summary: ''
  })
  dialogVisible.value = true
}

// Edit document
const editDocument = (doc: Document) => {
  isEditing.value = true
  currentDocument.value = doc
  Object.assign(formData, { ...doc })
  dialogVisible.value = true
}

// View document
const viewDocument = (doc: Document) => {
  currentDocument.value = doc
  detailDialogVisible.value = true
}

// Go to editor
const goToEditor = (doc: Document | null) => {
  if (!doc) return
  detailDialogVisible.value = false
  router.push(`/document/editor?id=${doc.id}`)
}

// Save document
const saveDocument = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  const now = new Date()
  const formatDateTime = (date: Date) => date.toISOString().replace('T', ' ').substring(0, 19)
  
  const stored = JSON.parse(localStorage.getItem(MOCK_DATA_KEY) || '[]')
  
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
    const newId = 'DOC' + String(stored.length + 1).padStart(3, '0')
    stored.unshift({
      ...formData,
      id: newId,
      createTime: formatDateTime(now),
      updateTime: formatDateTime(now)
    })
    ElMessage.success('文件创建成功')
  }
  
  localStorage.setItem(MOCK_DATA_KEY, JSON.stringify(stored))
  documentList.value = stored
  updateStatistics()
  dialogVisible.value = false
}

// Delete document
const deleteDocument = (doc: Document) => {
  ElMessageBox.confirm(
    `确定要删除文件 "${doc.name}" 吗？`,
    '确认删除',
    { type: 'warning' }
  ).then(() => {
    const stored = JSON.parse(localStorage.getItem(MOCK_DATA_KEY) || '[]')
    const filtered = stored.filter((d: Document) => d.id !== doc.id)
    localStorage.setItem(MOCK_DATA_KEY, JSON.stringify(filtered))
    documentList.value = filtered
    updateStatistics()
    ElMessage.success('删除成功')
  }).catch(() => {})
}

onMounted(() => {
  initMockData()
})
</script>

<style scoped lang="scss">
// Purple theme colors
$primary-color: #6b46c1;
$primary-light: #8b5cf6;
$primary-dark: #5a67d8;
$success-color: #22c55e;
$warning-color: #f59e0b;
$info-color: #06b6d4;
$danger-color: #ef4444;
$bg-color: #f8fafc;

.management-system-documents {
  min-height: 100vh;
  background: $bg-color;
}

// Purple gradient header
.page-header {
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  &.purple-gradient {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: white;
      text-shadow: 0 1px 3px rgba(0,0,0,0.2);
    }

    .subtitle {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.95rem;
      color: white;
      text-shadow: 0 1px 2px rgba(0,0,0,0.15);
    }

    .small {
      font-size: 0.875rem;
      opacity: 0.8;
      margin-top: 0.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: rgba(255,255,255,0.9);
    }
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;

    .el-button {
      &:not(.el-button--primary) {
        background: transparent;
        border-color: rgba(255, 255, 255, 0.5);
        color: white;

        &:hover {
          background: white;
          color: $primary-dark;
        }
      }

      &.el-button--primary {
        background: white;
        border-color: white;
        color: $primary-dark;

        &:hover {
          background: rgba(255, 255, 255, 0.9);
        }
      }
    }
  }
}

// Spacing utilities
.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

.p-4 {
  padding: 1.5rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

.me-2 {
  margin-right: 0.5rem;
}

// Alert styling
.alert-clause {
  border-radius: 8px;
}

// Statistics cards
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

  &.border-primary { border-left-color: $primary-dark; }
  &.border-success { border-left-color: $success-color; }
  &.border-warning { border-left-color: $warning-color; }
  &.border-info { border-left-color: $info-color; }
  &.border-danger { border-left-color: $danger-color; }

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

  &.progress-card {
    border-left-color: $primary-dark;
    display: flex;
    flex-direction: column;
    justify-content: center;

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;

      .fw-bold {
        font-weight: 600;
        color: $primary-dark;
        font-size: 1.25rem;
      }
    }
  }
}

// Document level cards
.doc-level-card {
  border-radius: 12px;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;

  &:hover {
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);
  }

  &.level-1 { border-top: 3px solid $primary-dark; }
  &.level-2 { border-top: 3px solid $success-color; }
  &.level-3 { border-top: 3px solid $warning-color; }
  &.level-4 { border-top: 3px solid $info-color; }

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
  }

  .level-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .level-title {
    display: flex;
    align-items: center;
    gap: 0.75rem;

    .level-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;

      &.bg-primary { background: $primary-dark; }
      &.bg-success { background: $success-color; }
      &.bg-warning { background: $warning-color; }
      &.bg-info { background: $info-color; }

      .el-icon {
        font-size: 1.25rem;
      }
    }

    h5 {
      margin: 0;
      font-weight: 600;
      color: #1e293b;
      font-size: 1rem;
    }

    .level-desc {
      font-size: 0.75rem;
      color: #64748b;
    }
  }
}

// Document list
.doc-list {
  min-height: 200px;

  .doc-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1rem;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 0.5rem;
    background: #f8fafc;
    transition: all 0.2s ease;
    cursor: pointer;

    &:hover {
      background: #edf2f7;
      border-color: $primary-dark;
      transform: translateX(4px);
    }

    &:last-child {
      margin-bottom: 0;
    }

    .doc-info {
      flex: 1;

      .doc-title {
        font-weight: 500;
        color: #1e293b;
        margin-bottom: 0.25rem;
        display: flex;
        align-items: center;
        font-size: 0.9rem;
      }

      .doc-meta {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex-wrap: wrap;

        .doc-code {
          font-size: 0.8rem;
          color: $primary-dark;
          font-weight: 500;
        }

        .iso-clause {
          font-size: 0.75rem;
          color: #64748b;
          background: #e0e7ff;
          padding: 0.125rem 0.5rem;
          border-radius: 4px;
        }
      }
    }

    .doc-status {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
  }
}

// Quick navigation card
.quick-nav-card {
  border-radius: 12px;

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    background: linear-gradient(135deg, #f0f9ff 0%, #ede9fe 100%);
    border-bottom: 1px solid #e2e8f0;
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
    color: #334155;
  }

  .quick-nav-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;

    .nav-btn {
      height: auto;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      border-radius: 10px;
      border: 1px solid #e2e8f0;
      background: white;
      transition: all 0.3s ease;

      &:hover {
        border-color: $primary-dark;
        background: #f8fafc;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }

      .el-icon {
        font-size: 1.5rem;
        color: $primary-dark;
      }

      span {
        font-weight: 500;
        color: #1e293b;
      }

      small {
        font-size: 0.75rem;
        color: #64748b;
      }
    }
  }
}

// Utilities
.d-flex {
  display: flex;
}

.align-items-start {
  align-items: flex-start;
}

.mt-1 {
  margin-top: 0.25rem;
}
</style>
