<template>
  <div class="sop-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Document /></el-icon>
          SOP管理
        </h3>
        <p class="header-subtitle">CNAS-CL02:2023 Clause 7.1 - 检验程序文件化</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon>
          新增SOP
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
          <span class="cnas-title">CNAS-CL02:2023 条款 7.1 要求</span>
        </template>
        <template #default>
          实验室应将用于实施检验活动的检验程序文件化，包括质量控制和样本处理等SOP文档。
        </template>
      </el-alert>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <div class="stats-row">
        <el-card class="stat-card stat-card-primary" shadow="hover">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">SOP总数</div>
        </el-card>
        <el-card class="stat-card stat-card-success" shadow="hover">
          <div class="stat-value">{{ stats.active }}</div>
          <div class="stat-label">现行有效</div>
        </el-card>
        <el-card class="stat-card stat-card-warning" shadow="hover">
          <div class="stat-value">{{ stats.pendingReview }}</div>
          <div class="stat-label">待审中</div>
        </el-card>
        <el-card class="stat-card stat-card-info" shadow="hover">
          <div class="stat-value">{{ stats.pendingTraining }}</div>
          <div class="stat-label">待培中</div>
        </el-card>
      </div>

      <!-- SOP列表 -->
      <el-card class="sop-list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span>
              <el-icon><List /></el-icon>
              SOP列表
            </span>
          </div>
        </template>

        <el-table
          :data="sopList"
          stripe
          v-loading="loading"
          class="sop-table"
        >
          <el-table-column prop="code" label="SOP编号" min-width="120">
            <template #default="{ row }">
              <strong>{{ row.code }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="名称" min-width="180" show-overflow-tooltip />
          <el-table-column prop="version" label="版本" width="80">
            <template #default="{ row }">
              v{{ row.version }}
            </template>
          </el-table-column>
          <el-table-column prop="effectiveDate" label="生效日期" width="110">
            <template #default="{ row }">
              {{ row.effectiveDate || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="nextReviewDate" label="下次评审" width="110">
            <template #default="{ row }">
              {{ row.nextReviewDate || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button-group>
                <el-button
                  size="small"
                  @click="viewSOP(row)"
                  title="查看"
                >
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button
                  size="small"
                  type="warning"
                  @click="editSOP(row)"
                  title="编辑"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button
                  v-if="row.status === 'PENDING_REVIEW'"
                  size="small"
                  type="success"
                  @click="approveSOP(row)"
                  title="审批"
                >
                  <el-icon><Check /></el-icon>
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  @click="deleteSOP(row)"
                  title="删除"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-button-group>
            </template>
          </el-table-column>
        </el-table>

        <!-- 空数据提示 -->
        <el-empty v-if="!loading && sopList.length === 0" description="暂无SOP记录" />
      </el-card>
    </div>

    <!-- 新增/编辑SOP对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-position="top"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SOP编号 *" prop="code">
              <el-input
                v-model="formData.code"
                placeholder="例如：SOP-001"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="formData.version" placeholder="例如：1.0" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="SOP名称 *" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="输入SOP名称"
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SOP类别 *" prop="category">
              <el-select
                v-model="formData.category"
                placeholder="请选择"
                style="width: 100%"
              >
                <el-option label="标本处理SOP" value="SPECIMEN_PROCESSING" />
                <el-option label="切片制作SOP" value="SLICE_PREPARATION" />
                <el-option label="染色SOP" value="STAINING" />
                <el-option label="设备操作SOP" value="EQUIPMENT_OPERATION" />
                <el-option label="质量控制SOP" value="QUALITY_CONTROL" />
                <el-option label="安全操作SOP" value="SAFETY_OPERATION" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="关联技术项目" prop="relatedTechnicalItem">
              <el-input
                v-model="formData.relatedTechnicalItem"
                placeholder="例如：HE染色"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="SOP内容" prop="content">
          <el-input
            v-model="formData.content"
            type="textarea"
            :rows="6"
            placeholder="输入SOP详细内容..."
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSOP" :loading="saveLoading">
          保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看SOP详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="SOP详情"
      width="600px"
    >
      <el-descriptions :column="2" border v-if="currentSOP">
        <el-descriptions-item label="SOP编号">{{ currentSOP.code }}</el-descriptions-item>
        <el-descriptions-item label="版本">v{{ currentSOP.version }}</el-descriptions-item>
        <el-descriptions-item label="名称" :span="2">{{ currentSOP.name }}</el-descriptions-item>
        <el-descriptions-item label="类别" :span="2">
          {{ getCategoryText(currentSOP.category) }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentSOP.status)">
            {{ getStatusText(currentSOP.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="关联技术项目">
          {{ currentSOP.relatedTechnicalItem || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="负责人">{{ currentSOP.owner || '-' }}</el-descriptions-item>
        <el-descriptions-item label="评审人">{{ currentSOP.reviewer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ currentSOP.effectiveDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="下次评审">{{ currentSOP.nextReviewDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="内容" :span="2">
          <pre class="sop-content">{{ currentSOP.content || '无' }}</pre>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { ArrowLeft, Plus, List, View, Edit, Check, Delete } from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface SOP {
  id: number
  code: string
  name: string
  category: string
  version: string
  status: 'DRAFT' | 'PENDING_REVIEW' | 'ACTIVE' | 'PENDING_TRAINING' | 'OBSOLETE'
  effectiveDate: string | null
  nextReviewDate: string | null
  owner: string | null
  reviewer: string | null
  content: string | null
  relatedTechnicalItem: string | null
  createTime: string
  updateTime: string
}

// ==================== 状态映射 ====================
const statusMap: Record<string, { text: string; type: 'info' | 'warning' | 'success' | 'primary' | 'danger' }> = {
  DRAFT: { text: '草稿', type: 'info' },
  PENDING_REVIEW: { text: '待审中', type: 'warning' },
  ACTIVE: { text: '现行有效', type: 'success' },
  PENDING_TRAINING: { text: '待培中', type: 'primary' },
  OBSOLETE: { text: '已废止', type: 'danger' }
}

const categoryMap: Record<string, string> = {
  SPECIMEN_PROCESSING: '标本处理',
  SLICE_PREPARATION: '切片制作',
  STAINING: '染色',
  EQUIPMENT_OPERATION: '设备操作',
  QUALITY_CONTROL: '质量控制',
  SAFETY_OPERATION: '安全操作'
}

// ==================== MOCK数据 ====================
const MOCK_STORAGE_KEY = 'mockSOPs'

const defaultMockSOPs: SOP[] = [
  {
    id: 1,
    code: 'SOP-001',
    name: '病理标本接收与登记操作规程',
    category: 'SPECIMEN_PROCESSING',
    version: '2.0',
    status: 'ACTIVE',
    effectiveDate: '2024-01-15',
    nextReviewDate: '2025-01-15',
    owner: '张主任',
    reviewer: '李副主任',
    content: '规范病理科标本接收、核对、登记流程，确保标本信息准确完整...',
    relatedTechnicalItem: '标本接收',
    createTime: '2023-12-01T09:00:00',
    updateTime: '2024-01-10T14:30:00'
  },
  {
    id: 2,
    code: 'SOP-002',
    name: '石蜡切片制作标准操作规程',
    category: 'SLICE_PREPARATION',
    version: '3.1',
    status: 'ACTIVE',
    effectiveDate: '2024-02-01',
    nextReviewDate: '2025-02-01',
    owner: '王技师',
    reviewer: '张主任',
    content: '详细规定石蜡切片的制作流程，包括取材、脱水、浸蜡、包埋、切片等步骤...',
    relatedTechnicalItem: '石蜡切片',
    createTime: '2023-11-15T10:00:00',
    updateTime: '2024-01-20T16:00:00'
  },
  {
    id: 3,
    code: 'SOP-003',
    name: 'HE染色操作规程',
    category: 'STAINING',
    version: '1.5',
    status: 'PENDING_REVIEW',
    effectiveDate: null,
    nextReviewDate: null,
    owner: '刘技师',
    reviewer: '李副主任',
    content: '苏木精-伊红染色的标准操作流程，包括染色时间、温度控制、质量评估...',
    relatedTechnicalItem: 'HE染色',
    createTime: '2024-02-10T08:30:00',
    updateTime: '2024-02-15T11:20:00'
  },
  {
    id: 4,
    code: 'SOP-004',
    name: '显微镜操作与维护规程',
    category: 'EQUIPMENT_OPERATION',
    version: '2.2',
    status: 'ACTIVE',
    effectiveDate: '2023-06-01',
    nextReviewDate: '2024-06-01',
    owner: '陈工程师',
    reviewer: '张主任',
    content: '显微镜的正确使用方法、日常维护、故障排查及校准程序...',
    relatedTechnicalItem: '显微镜操作',
    createTime: '2023-05-10T13:00:00',
    updateTime: '2023-12-20T09:15:00'
  },
  {
    id: 5,
    code: 'SOP-005',
    name: '室内质量控制操作规程',
    category: 'QUALITY_CONTROL',
    version: '1.0',
    status: 'PENDING_TRAINING',
    effectiveDate: '2024-03-01',
    nextReviewDate: '2025-03-01',
    owner: '李副主任',
    reviewer: '张主任',
    content: '建立室内质量控制体系，包括质控品选择、质控图绘制、失控处理...',
    relatedTechnicalItem: '质控管理',
    createTime: '2024-01-05T11:00:00',
    updateTime: '2024-02-28T15:30:00'
  },
  {
    id: 6,
    code: 'SOP-006',
    name: '病理科生物安全操作规程',
    category: 'SAFETY_OPERATION',
    version: '2.0',
    status: 'ACTIVE',
    effectiveDate: '2023-09-01',
    nextReviewDate: '2024-09-01',
    owner: '赵安全员',
    reviewer: '张主任',
    content: '生物安全防护要求、个人防护装备使用、废弃物处理、应急措施...',
    relatedTechnicalItem: '生物安全',
    createTime: '2023-08-15T10:30:00',
    updateTime: '2023-11-30T14:00:00'
  },
  {
    id: 7,
    code: 'SOP-007',
    name: '免疫组化染色操作规程',
    category: 'STAINING',
    version: '1.2',
    status: 'DRAFT',
    effectiveDate: null,
    nextReviewDate: null,
    owner: '王技师',
    reviewer: null,
    content: '免疫组织化学染色的操作步骤，包括抗原修复、抗体选择、显色系统...',
    relatedTechnicalItem: '免疫组化',
    createTime: '2024-02-20T09:00:00',
    updateTime: '2024-02-25T16:45:00'
  },
  {
    id: 8,
    code: 'SOP-008',
    name: '冰冻切片制作操作规程',
    category: 'SLICE_PREPARATION',
    version: '1.8',
    status: 'ACTIVE',
    effectiveDate: '2023-11-01',
    nextReviewDate: '2024-11-01',
    owner: '刘技师',
    reviewer: '李副主任',
    content: '术中快速冰冻切片的制作要求，包括切片厚度、染色方法、报告时限...',
    relatedTechnicalItem: '冰冻切片',
    createTime: '2023-10-10T14:00:00',
    updateTime: '2023-12-05T10:20:00'
  }
]

// ==================== 响应式数据 ====================
const loading = ref(false)
const saveLoading = ref(false)
const sopList = ref<SOP[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const dialogTitle = ref('新增SOP')
const isEditing = ref(false)
const currentEditId = ref<number | null>(null)
const currentSOP = ref<SOP | null>(null)
const formRef = ref<FormInstance>()

const formData = reactive({
  code: '',
  name: '',
  category: '',
  version: '1.0',
  relatedTechnicalItem: '',
  content: ''
})

const formRules: FormRules = {
  code: [{ required: true, message: '请输入SOP编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入SOP名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择SOP类别', trigger: 'change' }]
}

const stats = computed(() => {
  return {
    total: sopList.value.length,
    active: sopList.value.filter(s => s.status === 'ACTIVE').length,
    pendingReview: sopList.value.filter(s => s.status === 'PENDING_REVIEW').length,
    pendingTraining: sopList.value.filter(s => s.status === 'PENDING_TRAINING').length
  }
})

// ==================== 工具函数 ====================
const getStatusType = (status: string) => {
  return statusMap[status]?.type || 'info'
}

const getStatusText = (status: string) => {
  return statusMap[status]?.text || status
}

const getCategoryText = (category: string) => {
  return categoryMap[category] || category
}

// ==================== MOCK数据操作 ====================
const initMockData = () => {
  const stored = localStorage.getItem(MOCK_STORAGE_KEY)
  if (stored) {
    try {
      sopList.value = JSON.parse(stored)
    } catch (e) {
      console.error('[MOCK] 解析localStorage数据失败:', e)
      sopList.value = [...defaultMockSOPs]
      saveMockData()
    }
  } else {
    sopList.value = [...defaultMockSOPs]
    saveMockData()
  }
}

const saveMockData = () => {
  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(sopList.value))
}

const getNextId = () => {
  const maxId = sopList.value.reduce((max, sop) => Math.max(max, sop.id), 0)
  return maxId + 1
}

// ==================== API函数 ====================
const loadSOPs = async () => {
  loading.value = true
  try {
    // 模拟API调用
    await new Promise(resolve => setTimeout(resolve, 200))
    initMockData()
  } catch (error) {
    ElMessage.error('加载SOP列表失败')
  } finally {
    loading.value = false
  }
}

const createSOP = async (data: Partial<SOP>) => {
  const now = new Date().toISOString()
  const newSOP: SOP = {
    id: getNextId(),
    code: data.code!,
    name: data.name!,
    category: data.category!,
    version: data.version || '1.0',
    relatedTechnicalItem: data.relatedTechnicalItem || null,
    content: data.content || null,
    status: 'DRAFT',
    effectiveDate: null,
    nextReviewDate: null,
    owner: '当前用户',
    reviewer: null,
    createTime: now,
    updateTime: now
  }
  sopList.value.push(newSOP)
  saveMockData()
  return { success: true, data: newSOP }
}

const updateSOP = async (id: number, data: Partial<SOP>) => {
  const index = sopList.value.findIndex(s => s.id === id)
  if (index === -1) {
    return { success: false, message: 'SOP不存在' }
  }
  sopList.value[index] = {
    ...sopList.value[index],
    ...data,
    id,
    updateTime: new Date().toISOString()
  }
  saveMockData()
  return { success: true, data: sopList.value[index] }
}

const deleteSOPById = async (id: number) => {
  const index = sopList.value.findIndex(s => s.id === id)
  if (index === -1) {
    return { success: false, message: 'SOP不存在' }
  }
  sopList.value.splice(index, 1)
  saveMockData()
  return { success: true }
}

const approveSOPById = async (id: number, approved: boolean) => {
  const index = sopList.value.findIndex(s => s.id === id)
  if (index === -1) {
    return { success: false, message: 'SOP不存在' }
  }
  const today = new Date().toISOString().split('T')[0]
  sopList.value[index] = {
    ...sopList.value[index],
    status: approved ? 'ACTIVE' : 'DRAFT',
    reviewer: '当前用户',
    effectiveDate: approved ? today : null,
    updateTime: new Date().toISOString()
  }
  saveMockData()
  return { success: true, data: sopList.value[index] }
}

// ==================== 事件处理 ====================
const openAddModal = () => {
  isEditing.value = false
  currentEditId.value = null
  dialogTitle.value = '新增SOP'
  Object.assign(formData, {
    code: '',
    name: '',
    category: '',
    version: '1.0',
    relatedTechnicalItem: '',
    content: ''
  })
  dialogVisible.value = true
}

const saveSOP = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    saveLoading.value = true
    try {
      let result
      if (isEditing.value && currentEditId.value) {
        result = await updateSOP(currentEditId.value, { ...formData })
      } else {
        result = await createSOP({ ...formData })
      }
      
      if (result.success) {
        ElMessage.success(isEditing.value ? 'SOP更新成功！' : 'SOP创建成功！')
        dialogVisible.value = false
        await loadSOPs()
      } else {
        ElMessage.error((result as any).message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('网络错误')
    } finally {
      saveLoading.value = false
    }
  })
}

const viewSOP = (row: SOP) => {
  currentSOP.value = row
  detailDialogVisible.value = true
}

const editSOP = (row: SOP) => {
  isEditing.value = true
  currentEditId.value = row.id
  dialogTitle.value = '编辑SOP'
  Object.assign(formData, {
    code: row.code,
    name: row.name,
    category: row.category,
    version: row.version,
    relatedTechnicalItem: row.relatedTechnicalItem || '',
    content: row.content || ''
  })
  dialogVisible.value = true
}

const deleteSOP = async (row: SOP) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条SOP记录吗？此操作不可恢复。',
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const result = await deleteSOPById(row.id)
    if (result.success) {
      ElMessage.success('SOP删除成功！')
      await loadSOPs()
    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (error) {
    // 用户取消操作
  }
}

const approveSOP = async (row: SOP) => {
  try {
    await ElMessageBox.confirm(
      '审批通过此SOP？',
      '确认审批',
      {
        confirmButtonText: '通过',
        cancelButtonText: '拒绝',
        distinguishCancelAndClose: true,
        type: 'info'
      }
    )
    // 用户点击"通过"
    const result = await approveSOPById(row.id, true)
    if (result.success) {
      ElMessage.success('SOP审批通过！')
      await loadSOPs()
    } else {
      ElMessage.error(result.message || '审批失败')
    }
  } catch (action: any) {
    // 用户点击"拒绝"或关闭
    if (action === 'cancel') {
      const result = await approveSOPById(row.id, false)
      if (result.success) {
        ElMessage.info('SOP已退回草稿状态')
        await loadSOPs()
      }
    }
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  loadSOPs()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.sop-management {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 页面头部
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid rgba(0, 51, 102, 0.1);

  h3 {
    margin: 0;
    font-weight: 600;
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .header-subtitle {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
  }

  .header-icon {
    font-size: 1.3rem;
    color: $cc-accent;
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;

    .el-button {
      &:first-child {
        background-color: transparent;
        border-color: rgba(255, 255, 255, 0.5);
        color: white;

        &:hover {
          background-color: white;
          border-color: white;
          color: $cc-primary;
        }
      }
    }
  }
}

// CNAS条款提示条
.cnas-notice {
  padding: 1rem 2rem 0;

  .cnas-title {
    font-weight: 600;
    margin-right: 0.5rem;
  }

  :deep(.el-alert) {
    background-color: #e6f7ff;
    border: 1px solid #91d5ff;

    .el-alert__title {
      color: #096dd9;
    }

    .el-alert__description {
      color: #595959;
      font-size: 0.85rem;
      margin-top: 0.25rem;
    }
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem 2rem;
}

// 统计卡片
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  text-align: center;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  :deep(.el-card__body) {
    padding: 1.25rem;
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

  &-primary {
    .stat-value {
      color: $cc-primary;
    }
    border-top: 3px solid $cc-accent;
  }

  &-success {
    .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}
    border-top: 3px solid #10b981;
  }

  &-warning {
    .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}
    border-top: 3px solid #f59e0b;
  }

  &-info {
    .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}
    border-top: 3px solid #3b82f6;
  }
}

// SOP列表卡片
.sop-list-card {
  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e5e7eb;
    background-color: #f9fafb;

    .card-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      color: #374151;
    }
  }

  :deep(.el-card__body) {
    padding: 0;
  }
}

// SOP表格
.sop-table {
  :deep(th) {
    background-color: #f9fafb;
    color: #374151;
    font-weight: 600;
  }

  :deep(td) {
    padding: 0.75rem 0.5rem;
  }
}

// SOP内容显示
.sop-content {
  margin: 0;
  padding: 0.75rem;
  background-color: #f9fafb;
  border-radius: 4px;
  white-space: pre-wrap;
  font-size: 0.875rem;
  line-height: 1.6;
  max-height: 200px;
  overflow-y: auto;
}

// 响应式
@media (max-width: 1200px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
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

  .stats-row {
    grid-template-columns: 1fr;
  }

  .content-wrapper {
    padding: 1rem;
  }
}
</style>
