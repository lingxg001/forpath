<template>
  <div class="document-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Folder /></el-icon>
          文件与记录管理
        </h3>
        <p class="header-subtitle">CNAS-CL02:2023 Clause 4.3 - 文件控制</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()" plain class="btn-back">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal" class="btn-action">
          <el-icon><Plus /></el-icon> 新增文件
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      title="CNAS-CL02:2023 条款 4.3 要求：实验室应建立和保持文件控制程序，确保所有与质量管理体系有关的文件均受控"
      type="info"
      :closable="false"
      show-icon
      class="cnas-alert"
    />

    <!-- 统计卡片 -->
    <div class="stats-row">
      <el-row :gutter="16">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">文件总数</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statActive }}</div>
            <div class="stat-label">现行有效</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statPending }}</div>
            <div class="stat-label">待更新</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-secondary">
            <div class="stat-value">{{ statArchived }}</div>
            <div class="stat-label">已归档</div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- Tab标签页 -->
    <el-tabs v-model="activeTab" type="border-card" class="document-tabs">
      <!-- 文件列表 -->
      <el-tab-pane label="文件列表" name="list">
        <div class="tab-content">
          <!-- 搜索和筛选 -->
          <div class="filter-bar">
            <el-row :gutter="16" align="middle">
              <el-col :xs="24" :sm="8" :md="6">
                <el-input
                  v-model="searchKeyword"
                  placeholder="搜索文件编号/名称"
                  clearable
                  @keyup.enter="handleSearch"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :xs="24" :sm="8" :md="6">
                <el-select v-model="filterCategory" placeholder="文件类别" clearable style="width: 100%">
                  <el-option label="质量手册" value="QUALITY_MANUAL" />
                  <el-option label="程序文件" value="PROCEDURE" />
                  <el-option label="作业指导书" value="WORK_INSTRUCTION" />
                  <el-option label="记录表单" value="RECORD_FORM" />
                  <el-option label="外来文件" value="EXTERNAL_DOCUMENT" />
                </el-select>
              </el-col>
              <el-col :xs="24" :sm="8" :md="6">
                <el-select v-model="filterStatus" placeholder="文件状态" clearable style="width: 100%">
                  <el-option label="草稿" value="DRAFT" />
                  <el-option label="审核中" value="REVIEWING" />
                  <el-option label="已批准" value="APPROVED" />
                  <el-option label="已发布" value="PUBLISHED" />
                  <el-option label="已作废" value="OBSOLETE" />
                </el-select>
              </el-col>
              <el-col :xs="24" :sm="24" :md="6" class="filter-actions">
                <el-button type="primary" @click="handleSearch">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button @click="resetFilter">重置</el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 文件分类树 + 列表 -->
          <el-row :gutter="20">
            <!-- 文件分类树 -->
            <el-col :xs="24" :sm="6" :md="5" :lg="4">
              <div class="category-tree">
                <div class="tree-header">
                  <el-icon><Collection /></el-icon>
                  <span>文件分类</span>
                </div>
                <el-tree
                  :data="categoryTreeData"
                  :props="{ children: 'children', label: 'label' }"
                  node-key="value"
                  highlight-current
                  default-expand-all
                  @node-click="handleCategoryClick"
                >
                  <template #default="{ node, data }">
                    <span class="tree-node">
                      <el-icon v-if="data.icon" class="tree-icon">
                        <component :is="data.icon" />
                      </el-icon>
                      <span>{{ node.label }}</span>
                      <span v-if="data.count" class="tree-count">({{ data.count }})</span>
                    </span>
                  </template>
                </el-tree>
              </div>
            </el-col>

            <!-- 文件列表表格 -->
            <el-col :xs="24" :sm="18" :md="19" :lg="20">
              <div class="table-container">
                <el-table
                  :data="documentList"
                  stripe
                  border
                  v-loading="loading"
                  style="width: 100%"
                  :header-cell-style="{ background: '#f5f7fa', fontWeight: '600' }"
                >
                  <el-table-column type="index" width="50" align="center" />
                  <el-table-column prop="documentNumber" label="文件编号" width="140" show-overflow-tooltip />
                  <el-table-column prop="name" label="文件名称" min-width="180" show-overflow-tooltip>
                    <template #default="{ row }">
                      <strong>{{ row.name || row.title }}</strong>
                    </template>
                  </el-table-column>
                  <el-table-column prop="category" label="文件类别" width="120">
                    <template #default="{ row }">
                      <el-tag type="info" size="small">
                        {{ getCategoryDescription(row.category) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="version" label="版本号" width="80" align="center" />
                  <el-table-column prop="effectiveDate" label="生效日期" width="120" />
                  <el-table-column prop="status" label="状态" width="100">
                    <template #default="{ row }">
                      <el-tag :type="getStatusType(row.status)" size="small">
                        {{ getStatusDescription(row.status) }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="creator" label="编制人" width="100" />
                  <el-table-column prop="reviewer" label="审核人" width="100" />
                  <el-table-column prop="approver" label="批准人" width="100" />
                  <el-table-column prop="location" label="存放位置" width="150" show-overflow-tooltip />
                  <el-table-column label="操作" width="200" fixed="right">
                    <template #default="{ row: docRow }">
                      <el-button type="primary" size="small" @click="viewDocument(docRow)">
                        <el-icon><View /></el-icon>
                      </el-button>
                      <el-button type="warning" size="small" @click="editDocument(docRow)">
                        <el-icon><Edit /></el-icon>
                      </el-button>
                      <el-button type="danger" size="small" @click="deleteDocument(docRow)">
                        <el-icon><Delete /></el-icon>
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>

                <!-- 分页 -->
                <div class="pagination-wrapper">
                  <el-pagination
                    v-model:current-page="currentPage"
                    v-model:page-size="pageSize"
                    :total="totalElements"
                    :page-sizes="[10, 20, 50, 100]"
                    layout="total, sizes, prev, pager, next, jumper"
                    @size-change="handleSizeChange"
                    @current-change="handleCurrentChange"
                  />
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-tab-pane>

      <!-- 版本历史 -->
      <el-tab-pane label="版本历史" name="history">
        <div class="tab-content">
          <el-empty description="选择文件查看版本历史" v-if="versionHistory.length === 0" />
          <el-timeline v-else>
            <el-timeline-item
              v-for="(item, index) in versionHistory"
              :key="index"
              :type="index === 0 ? 'primary' : ''"
              :timestamp="item.updateTime"
              placement="top"
            >
              <el-card>
                <h4>版本 {{ item.version }}</h4>
                <p>更新人：{{ item.updater }}</p>
                <p>更新说明：{{ item.changeLog || '无' }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增文件弹窗 -->
    <el-dialog
      v-model="addModalVisible"
      title="新增文件"
      width="700px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="addFormRef"
        :model="addForm"
        :rules="formRules"
        label-width="100px"
        class="document-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件编号" prop="documentNumber">
              <el-input v-model="addForm.documentNumber" placeholder="例如：QP-01" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件名称" prop="name">
              <el-input v-model="addForm.name" placeholder="输入文件名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件类别" prop="category">
              <el-select v-model="addForm.category" placeholder="选择类别" style="width: 100%">
                <el-option label="质量手册" value="QUALITY_MANUAL" />
                <el-option label="程序文件" value="PROCEDURE" />
                <el-option label="作业指导书" value="WORK_INSTRUCTION" />
                <el-option label="记录表单" value="RECORD_FORM" />
                <el-option label="外来文件" value="EXTERNAL_DOCUMENT" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="addForm.version" placeholder="例如：1.0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生效日期" prop="effectiveDate">
              <el-date-picker
                v-model="addForm.effectiveDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存放位置" prop="location">
              <el-input v-model="addForm.location" placeholder="例如：D:/文件/质量手册" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="编制人" prop="creator">
              <el-select v-model="addForm.creator" placeholder="选择编制人" style="width: 100%">
                <el-option
                  v-for="person in personnelList"
                  :key="person.id"
                  :label="person.name"
                  :value="person.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核人" prop="reviewer">
              <el-select v-model="addForm.reviewer" placeholder="选择审核人" style="width: 100%">
                <el-option
                  v-for="person in personnelList"
                  :key="person.id"
                  :label="person.name"
                  :value="person.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="批准人" prop="approver">
              <el-select v-model="addForm.approver" placeholder="选择批准人" style="width: 100%">
                <el-option
                  v-for="person in personnelList"
                  :key="person.id"
                  :label="person.name"
                  :value="person.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="addForm.status" placeholder="选择状态" style="width: 100%">
                <el-option label="草稿" value="DRAFT" />
                <el-option label="审核中" value="REVIEWING" />
                <el-option label="已批准" value="APPROVED" />
                <el-option label="已发布" value="PUBLISHED" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="文件摘要" prop="summary">
          <el-input
            v-model="addForm.summary"
            type="textarea"
            :rows="3"
            placeholder="输入文件摘要说明"
          />
        </el-form-item>
        <el-form-item label="上传文件">
          <el-upload
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
            drag
            class="upload-area"
          >
            <el-icon class="upload-icon"><Upload /></el-icon>
            <div class="upload-text">将文件拖到此处，或<em>点击上传</em></div>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDocument" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 编辑文件弹窗 -->
    <el-dialog
      v-model="editModalVisible"
      title="编辑文件"
      width="700px"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="formRules"
        label-width="100px"
        class="document-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件编号" prop="documentNumber">
              <el-input v-model="editForm.documentNumber" placeholder="例如：QP-01" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件名称" prop="name">
              <el-input v-model="editForm.name" placeholder="输入文件名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件类别" prop="category">
              <el-select v-model="editForm.category" placeholder="选择类别" style="width: 100%">
                <el-option label="质量手册" value="QUALITY_MANUAL" />
                <el-option label="程序文件" value="PROCEDURE" />
                <el-option label="作业指导书" value="WORK_INSTRUCTION" />
                <el-option label="记录表单" value="RECORD_FORM" />
                <el-option label="外来文件" value="EXTERNAL_DOCUMENT" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="editForm.version" placeholder="例如：1.0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生效日期" prop="effectiveDate">
              <el-date-picker
                v-model="editForm.effectiveDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存放位置" prop="location">
              <el-input v-model="editForm.location" placeholder="例如：D:/文件/质量手册" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="编制人" prop="creator">
              <el-select v-model="editForm.creator" placeholder="选择编制人" style="width: 100%">
                <el-option
                  v-for="person in personnelList"
                  :key="person.id"
                  :label="person.name"
                  :value="person.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核人" prop="reviewer">
              <el-select v-model="editForm.reviewer" placeholder="选择审核人" style="width: 100%">
                <el-option
                  v-for="person in personnelList"
                  :key="person.id"
                  :label="person.name"
                  :value="person.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="批准人" prop="approver">
              <el-select v-model="editForm.approver" placeholder="选择批准人" style="width: 100%">
                <el-option
                  v-for="person in personnelList"
                  :key="person.id"
                  :label="person.name"
                  :value="person.name"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="editForm.status" placeholder="选择状态" style="width: 100%">
                <el-option label="草稿" value="DRAFT" />
                <el-option label="审核中" value="REVIEWING" />
                <el-option label="已批准" value="APPROVED" />
                <el-option label="已发布" value="PUBLISHED" />
                <el-option label="已作废" value="OBSOLETE" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="文件摘要" prop="summary">
          <el-input
            v-model="editForm.summary"
            type="textarea"
            :rows="3"
            placeholder="输入文件摘要说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEditDocument" :loading="saving">保存修改</el-button>
      </template>
    </el-dialog>

    <!-- 查看文件详情弹窗 -->
    <el-dialog
      v-model="viewModalVisible"
      title="文件详情"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-descriptions :column="2" border v-if="currentDocument">
        <el-descriptions-item label="文件编号">{{ currentDocument.documentNumber }}</el-descriptions-item>
        <el-descriptions-item label="文件名称">{{ currentDocument.name || currentDocument.title }}</el-descriptions-item>
        <el-descriptions-item label="文件类别">{{ getCategoryDescription(currentDocument.category) }}</el-descriptions-item>
        <el-descriptions-item label="版本号">{{ currentDocument.version }}</el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ currentDocument.effectiveDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentDocument.status)">
            {{ getStatusDescription(currentDocument.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="编制人">{{ currentDocument.creator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentDocument.reviewer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="批准人">{{ currentDocument.approver || '-' }}</el-descriptions-item>
        <el-descriptions-item label="存放位置">{{ currentDocument.location || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentDocument.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ currentDocument.updateTime }}</el-descriptions-item>
        <el-descriptions-item label="文件摘要" :span="2">{{ currentDocument.summary || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewModalVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules, UploadFile } from 'element-plus'
import { ArrowLeft, Plus, Search, Collection, View, Edit, Delete, Folder, Upload } from '@element-plus/icons-vue'
import request from '@/utils/request'
// ==================== 类型定义 ====================
interface DocumentItem {
  id: number
  code?: string
  documentNumber?: string
  name?: string
  title?: string
  category: string
  categoryDescription?: string
  version: string
  status: string
  statusDescription?: string
  effectiveDate?: string
  createTime?: string
  updateTime?: string
  creator?: string
  reviewer?: string
  approver?: string
  location?: string
  summary?: string
  fileSize?: number
  fileName?: string
}
interface Personnel {
  id: number
  name: string
  position?: string
}

interface CategoryNode {
  label: string
  value?: string
  icon?: string
  count?: number
  children?: CategoryNode[]
}

// ==================== 响应式状态 ====================
const loading = ref(false)
const saving = ref(false)
const activeTab = ref('list')
const searchKeyword = ref('')
const filterCategory = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const totalElements = ref(0)

// 统计
const statTotal = ref(0)
const statActive = ref(0)
const statPending = ref(0)
const statArchived = ref(0)

// 列表数据
const documentList = ref<DocumentItem[]>([])

const versionHistory = ref<any[]>([])
const personnelList = ref<Personnel[]>([])
const fileList = ref<UploadFile[]>([])

// 当前选中的文件
const currentDocument = ref<DocumentItem | null>(null)

// ==================== 弹窗控制 ====================
const addModalVisible = ref(false)
const editModalVisible = ref(false)
const viewModalVisible = ref(false)

// ==================== 表单引用 ====================
const addFormRef = ref<FormInstance>()
const editFormRef = ref<FormInstance>()

// ==================== 表单数据 ====================
const addForm = reactive({
  documentNumber: '',
  name: '',
  category: '',
  version: '1.0',
  effectiveDate: '',
  location: '',
  creator: '',
  reviewer: '',
  approver: '',
  status: 'DRAFT',
  summary: ''
})

const editForm = reactive({
  id: 0,
  documentNumber: '',
  name: '',
  category: '',
  version: '',
  effectiveDate: '',
  location: '',
  creator: '',
  reviewer: '',
  approver: '',
  status: 'DRAFT',
  summary: ''
})

// ==================== 表单校验规则 ====================
const formRules: FormRules = {
  documentNumber: [{ required: true, message: '请输入文件编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择文件类别', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }]
}

// ==================== 文件分类树数据 ====================
const categoryTreeData = computed<CategoryNode[]>(() => [
  {
    label: '全部文件',
    value: '',
    icon: 'CopyDocument',
    count: statTotal.value
  },
  {
    label: '质量手册',
    value: 'QUALITY_MANUAL',
    icon: 'Document',
    count: documentList.value.filter(d => d.category === 'QUALITY_MANUAL' || d.category === 'MANUAL').length
  },
  {
    label: '程序文件',
    value: 'PROCEDURE',
    icon: 'Collection',
    count: documentList.value.filter(d => d.category === 'PROCEDURE').length
  },
  {
    label: '作业指导书',
    value: 'WORK_INSTRUCTION',
    icon: 'Notebook',
    count: documentList.value.filter(d => d.category === 'WORK_INSTRUCTION' || d.category === 'SOP').length
  },
  {
    label: '记录表单',
    value: 'RECORD_FORM',
    icon: 'Memo',
    count: documentList.value.filter(d => d.category === 'RECORD_FORM' || d.category === 'RECORD').length
  },
  {
    label: '外来文件',
    value: 'EXTERNAL_DOCUMENT',
    icon: 'Document',
    count: documentList.value.filter(d => d.category === 'EXTERNAL_DOCUMENT').length
  }
])

// ==================== 辅助函数 ====================
const getCategoryDescription = (category: string): string => {
  const map: Record<string, string> = {
    'QUALITY_MANUAL': '质量手册',
    'MANUAL': '质量手册',
    'PROCEDURE': '程序文件',
    'WORK_INSTRUCTION': '作业指导书',
    'SOP': '作业指导书',
    'RECORD_FORM': '记录表单',
    'RECORD': '记录表单',
    'FORM': '记录表单',
    'EXTERNAL_DOCUMENT': '外来文件',
    'OTHER': '其他'
  }
  return map[category] || category
}

const getStatusDescription = (status: string): string => {
  const map: Record<string, string> = {
    'DRAFT': '草稿',
    'REVIEWING': '审核中',
    'APPROVED': '已批准',
    'PUBLISHED': '已发布',
    'ACTIVE': '生效中',
    'OBSOLETE': '已作废'
  }
  return map[status] || status
}

const getStatusType = (status: string): string => {
  const map: Record<string, string> = {
    'ACTIVE': 'success',
    'PUBLISHED': 'published',
    'APPROVED': 'success',
    'DRAFT': 'draft',
    'REVIEWING': 'reviewing',
    'OBSOLETE': 'danger'
  }
  return map[status] || 'draft'
}

// ==================== 方法 ====================
const handleSearch = () => {
  currentPage.value = 1
  loadDocumentList()
}

const resetFilter = () => {
  searchKeyword.value = ''
  filterCategory.value = ''
  filterStatus.value = ''
  currentPage.value = 1
  loadDocumentList()
}

const handleCategoryClick = (data: CategoryNode) => {
  filterCategory.value = data.value || ''
  handleSearch()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadDocumentList()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadDocumentList()
}

const handleFileChange = (uploadFile: UploadFile) => {
  fileList.value = [uploadFile]
}

// ==================== API 调用 ====================
const loadDocumentList = async () => {
  loading.value = true
  try {
    const params: Record<string, any> = {}
    params.page = (currentPage.value - 1).toString()
    params.size = pageSize.value.toString()
    if (searchKeyword.value) params.keyword = searchKeyword.value
    if (filterCategory.value) params.category = filterCategory.value
    if (filterStatus.value) params.status = filterStatus.value

    const response = await request.get('/documents', { params })
    const result = response.data || response

    if (result && (result.list || result.documents || result.content)) {
      documentList.value = result.list || result.documents || result.content || []
      totalElements.value = result.total || result.totalElements || 0
      updateStats()
    }
  } catch (error) {
    console.error('Failed to load documents:', error)
    ElMessage.error('加载文件列表失败')
  } finally {
    loading.value = false
  }
}

const updateStats = () => {
  statTotal.value = totalElements.value
  statActive.value = documentList.value.filter(d => 
    d.status === 'ACTIVE' || d.status === 'PUBLISHED' || d.status === 'APPROVED'
  ).length
  statPending.value = documentList.value.filter(d => 
    d.status === 'DRAFT' || d.status === 'REVIEWING'
  ).length
  statArchived.value = documentList.value.filter(d => 
    d.status === 'OBSOLETE'
  ).length
}

const loadPersonnel = async () => {
  try {
    const result = await request.get('/personnel/active')
    personnelList.value = result.data || []
  } catch (error) {
    // 使用默认数据
    personnelList.value = [
      { id: 1, name: '张主任', position: '主任医师' },
      { id: 2, name: '李副主任', position: '副主任医师' },
      { id: 3, name: '王医生', position: '主治医师' },
      { id: 4, name: '刘技师', position: '主管技师' },
      { id: 5, name: '陈技师', position: '技师' }
    ]
  }
}

// ==================== 弹窗操作 ====================
const openAddModal = () => {
  addForm.documentNumber = ''
  addForm.name = ''
  addForm.category = ''
  addForm.version = '1.0'
  addForm.effectiveDate = new Date().toISOString().split('T')[0]
  addForm.location = ''
  addForm.creator = ''
  addForm.reviewer = ''
  addForm.approver = ''
  addForm.status = 'DRAFT'
  addForm.summary = ''
  fileList.value = []
  addModalVisible.value = true
}

const saveDocument = async () => {
  if (!addFormRef.value) return
  
  await addFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    saving.value = true
    try {
      await request.post('/documents', {
        code: addForm.documentNumber,
        documentNumber: addForm.documentNumber,
        name: addForm.name,
        title: addForm.name,
        category: addForm.category,
        version: addForm.version,
        status: addForm.status,
        effectiveDate: addForm.effectiveDate,
        location: addForm.location,
        creator: addForm.creator,
        reviewer: addForm.reviewer,
        approver: addForm.approver,
        summary: addForm.summary
      })
      
      ElMessage.success('文件创建成功')
      addModalVisible.value = false
      loadDocumentList()
    } catch (error) {
      ElMessage.error('网络错误')
    } finally {
      saving.value = false
    }
  })
}

const viewDocument = (row: DocumentItem) => {
  currentDocument.value = row
  viewModalVisible.value = true
}

const editDocument = (row: DocumentItem) => {
  editForm.id = row.id
  editForm.documentNumber = row.code || row.documentNumber || ''
  editForm.name = row.name || row.title || ''
  editForm.category = row.category
  editForm.version = row.version
  editForm.effectiveDate = row.effectiveDate || ''
  editForm.location = row.location || ''
  editForm.creator = row.creator || ''
  editForm.reviewer = row.reviewer || ''
  editForm.approver = row.approver || ''
  editForm.status = row.status
  editForm.summary = row.summary || ''
  editModalVisible.value = true
}

const saveEditDocument = async () => {
  if (!editFormRef.value) return
  
  await editFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    saving.value = true
    try {
      await request.put(`/documents/${editForm.id}`, {
        id: editForm.id,
        code: editForm.documentNumber,
        documentNumber: editForm.documentNumber,
        name: editForm.name,
        title: editForm.name,
        category: editForm.category,
        categoryDescription: getCategoryDescription(editForm.category),
        version: editForm.version,
        status: editForm.status,
        statusDescription: getStatusDescription(editForm.status),
        effectiveDate: editForm.effectiveDate,
        location: editForm.location,
        creator: editForm.creator,
        reviewer: editForm.reviewer,
        approver: editForm.approver,
        summary: editForm.summary
      })
      
      ElMessage.success('文件修改成功')
      editModalVisible.value = false
      loadDocumentList()
    } catch (error) {
      ElMessage.error('网络错误')
    } finally {
      saving.value = false
    }
  })
}

const deleteDocument = async (row: DocumentItem) => {
  try {
    await ElMessageBox.confirm('确定要删除此文件吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await request.delete(`/documents/${row.id}`)
    ElMessage.success('删除成功')
    loadDocumentList()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}



// ==================== 生命周期 ====================
onMounted(() => {
  loadDocumentList()
  loadPersonnel()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$cc-primary: #667eea;
$cc-secondary: #6b46c1;
$cc-accent: #667eea;
$cc-light: #ede9fe;
$cc-bg: #f8fafc;

.document-management {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: none;
  transition: all 0.25s ease;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.2);
    transform: translateY(-2px);
  }

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        color: $cc-accent;
      }
    }

    .header-subtitle {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;

    .btn-back {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.8);
      color: white;

      &:hover {
        background: white;
        border-color: white;
        color: $cc-primary;
      }
    }

    .btn-action {
      background: white;
      border-color: white;
      color: $cc-primary;

      &:hover {
        background: #ede9fe;
        border-color: #ede9fe;
        color: $cc-secondary;
      }
    }
  }
}

// CNAS条款提示条
.cnas-alert {
  margin: 1rem 2rem 0;
  border-radius: 8px;
}

// 统计卡片
.stats-row {
  padding: 1.5rem 2rem;

  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    text-align: center;
    border: 1px solid #e8ecf1;
    transition: all 0.25s ease;

    &:hover {
      border-color: $cc-primary;
      box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
      transform: translateY(-2px);
    }

    &.border-primary {
      border-left-color: $cc-accent;
      .stat-value {
        color: $cc-primary;
      }
    }

    &.border-success {
      border-left-color: #10b981;
      .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}
    }

    &.border-warning {
      border-left-color: #f59e0b;
      .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}
    }

    &.border-secondary {
      border-left-color: #6b7280;
      .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}
    }

    .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}

    .stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
  }
}

// Tab标签页
.document-management-tabs {
  margin: 0 2rem 2rem;
  border-radius: 8px;
  overflow: hidden;

  :deep(.el-tabs__header) {
    margin: 0;
    background: white;
    border-bottom: 1px solid #e4e7ed;
  }

  :deep(.el-tabs__nav) {
    border: none;
  }

  :deep(.el-tabs__item) {
    font-weight: 500;
    padding: 0 24px;
    height: 48px;
    line-height: 48px;

    &.is-active {
      background: $cc-bg;
      border-bottom: 2px solid $cc-accent;
      color: $cc-primary;
    }
  }

  :deep(.el-button--primary) {
    background-color: #667eea;
    border-color: #667eea;
    
    &:hover {
      background-color: #6b46c1;
      border-color: #6b46c1;
    }
  }

  .tab-content {
    padding: 1.5rem;
    background: white;
    min-height: 400px;
  }
}

// 筛选栏
.filter-bar {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 8px;

  .filter-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }
}

// 文件分类树
.category-tree {
  background: #f9fafb;
  border-radius: 8px;
  padding: 1rem;
  min-height: 400px;

  .tree-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
    padding-bottom: 0.75rem;
    margin-bottom: 0.75rem;
    border-bottom: 1px solid #e5e7eb;
    color: #374151;
  }

  .tree-node {
    display: flex;
    align-items: center;
    gap: 0.5rem;

    .tree-icon {
      color: #5a67d8;
    }

    .tree-count {
      color: #9ca3af;
      font-size: 0.85rem;
      margin-left: auto;
    }
  }

  :deep(.el-tree-node__content) {
    padding: 0.5rem 0;
    border-radius: 4px;

    &:hover {
      background: #e5e7eb;
    }
  }

  :deep(.el-tree-node.is-current > .el-tree-node__content) {
    background: #dbeafe;
    color: #5a67d8;
  }
}

// 表格容器
.table-container {
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

// 分页
.pagination-wrapper {
  padding: 1rem;
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid #e5e7eb;
}

// 表单样式
.document-management-form {
  .upload-area {
    width: 100%;

    :deep(.el-upload-dragger) {
      width: 100%;
    }

    .upload-icon {
      font-size: 3rem;
      color: #9ca3af;
      margin-bottom: 1rem;
    }

    .upload-text {
      color: #6b7280;

      em {
        color: $cc-accent;
        font-style: normal;
      }
    }
  }
}

// 自定义状态标签样式
:deep(.el-tag--published) {
  background-color: #dcfce7;
  border-color: #86efac;
  color: #15803d;
}

:deep(.el-tag--reviewing) {
  background-color: #fef9c3;
  border-color: #fde047;
  color: #a16207;
}

:deep(.el-tag--draft) {
  background-color: #f3f4f6;
  border-color: #d1d5db;
  color: #6b7280;
}

// 响应式适配
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;

    .header-actions {
      width: 100%;
      justify-content: flex-end;
    }
  }

  .stats-row {
    padding: 1rem;
  }

  .document-management-tabs {
    margin: 0 1rem 1rem;
  }

  .cnas-alert {
    margin: 1rem 1rem 0;
  }

  .filter-actions {
    margin-top: 1rem;
    justify-content: flex-start !important;
  }
}
</style>
