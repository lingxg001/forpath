<template>
  <div class="sop-management">
    <PageHeader title="SOP管理" subtitle="CNAS-CL02:2023 Clause 7.1 - 检验程序文件化">
      <template #icon><el-icon><Document /></el-icon></template>
      <template #actions>
        <el-button @click="$router.back()"><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <el-button type="primary" @click="openAddModal"><el-icon><Plus /></el-icon>新增SOP</el-button>
      </template>
    </PageHeader>

    <ClauseAlert title="CNAS-CL02:2023 条款 7.1 要求" content="实验室应将用于实施检验活动的检验程序文件化，包括质量控制和样本处理等SOP文档。" />

    <div class="content-wrapper">
      <StatCards :stats="stats" class="mb-4" />
      <BaseTable :data="sopList" :loading="loading" :columns="columns" :show-pagination="false" @view="viewSOP" @edit="editSOP" @delete="deleteSOP">
        <template #actions="{ row }">
          <el-button size="small" @click="viewSOP(row)" title="查看"><el-icon><View /></el-icon></el-button>
          <el-button size="small" type="warning" @click="editSOP(row)" title="编辑"><el-icon><Edit /></el-icon></el-button>
          <el-button v-if="row.status === 'PENDING_REVIEW'" size="small" type="success" @click="approveSOP(row)" title="审批"><el-icon><Check /></el-icon></el-button>
          <el-button size="small" type="danger" @click="deleteSOP(row)" title="删除"><el-icon><Delete /></el-icon></el-button>
        </template>
      </BaseTable>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="SOP编号 *" prop="code"><el-input v-model="formData.code" placeholder="例如：SOP-001" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="版本号" prop="version"><el-input v-model="formData.version" placeholder="例如：1.0" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="SOP名称 *" prop="name"><el-input v-model="formData.name" placeholder="输入SOP名称" /></el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="SOP类别 *" prop="category">
              <el-select v-model="formData.category" placeholder="请选择" style="width: 100%"><el-option v-for="opt in categoryOptions" :key="opt.value" :label="opt.label" :value="opt.value" /></el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12"><el-form-item label="关联技术项目" prop="relatedTechnicalItem"><el-input v-model="formData.relatedTechnicalItem" placeholder="例如：HE染色" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="SOP内容" prop="content"><el-input v-model="formData.content" type="textarea" :rows="6" placeholder="输入SOP详细内容..." /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible = false">取消</el-button><el-button type="primary" @click="saveSOP" :loading="saveLoading">保存</el-button></template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="SOP详情" width="600px">
      <el-descriptions :column="2" border v-if="currentSOP">
        <el-descriptions-item label="SOP编号">{{ currentSOP.code }}</el-descriptions-item><el-descriptions-item label="版本">v{{ currentSOP.version }}</el-descriptions-item>
        <el-descriptions-item label="名称" :span="2">{{ currentSOP.name }}</el-descriptions-item><el-descriptions-item label="类别" :span="2">{{ categoryMap[currentSOP.category] }}</el-descriptions-item>
        <el-descriptions-item label="状态"><el-tag :type="statusMap[currentSOP.status]?.type">{{ statusMap[currentSOP.status]?.text }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="关联技术项目">{{ currentSOP.relatedTechnicalItem || '-' }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ currentSOP.owner || '-' }}</el-descriptions-item><el-descriptions-item label="评审人">{{ currentSOP.reviewer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ currentSOP.effectiveDate || '-' }}</el-descriptions-item><el-descriptions-item label="下次评审">{{ currentSOP.nextReviewDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="内容" :span="2"><pre class="sop-content">{{ currentSOP.content || '无' }}</pre></el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { ArrowLeft, Plus, Document, View, Edit, Check, Delete } from '@element-plus/icons-vue'
import PageHeader from '@/components/PageHeader/index.vue'
import ClauseAlert from '@/components/ClauseAlert/index.vue'
import StatCards from '@/components/StatCards/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'
import {
  getManagementDocumentList,
  createManagementDocument,
  updateManagementDocument,
  deleteManagementDocument
} from '@/views/management-system-documents/api/management-document'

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

const columns = [
  { prop: 'code', label: 'SOP编号', minWidth: 120, formatter: (v: string) => `<strong>${v}</strong>` },
  { prop: 'name', label: '名称', minWidth: 180 },
  { prop: 'version', label: '版本', width: 80, formatter: (v: string) => `v${v}` },
  { prop: 'effectiveDate', label: '生效日期', width: 110, emptyText: '-' },
  { prop: 'nextReviewDate', label: '下次评审', width: 110, emptyText: '-' },
  { prop: 'status', label: '状态', width: 100, tag: { type: (v: string) => statusMap[v]?.type, label: (v: string) => statusMap[v]?.text } }
]

const categoryOptions = Object.entries(categoryMap).map(([value, label]) => ({ value, label }))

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

const stats = computed(() => [
  { label: 'SOP总数', value: sopList.value.length, type: 'primary' },
  { label: '现行有效', value: sopList.value.filter(s => s.status === 'ACTIVE').length, type: 'success' },
  { label: '待审中', value: sopList.value.filter(s => s.status === 'PENDING_REVIEW').length, type: 'warning' },
  { label: '待培中', value: sopList.value.filter(s => s.status === 'PENDING_TRAINING').length, type: 'info' }
])

// 后端数据转换为前端格式
const convertBackendToFrontend = (item: any): SOP => ({
  id: item.id,
  code: item.code,
  name: item.name,
  category: item.category,
  version: item.version || '1.0',
  status: mapBackendStatus(item.status),
  effectiveDate: item.effectiveDate?.split('T')[0] || null,
  nextReviewDate: item.expireDate?.split('T')[0] || null,
  owner: item.author?.name || null,
  reviewer: item.approver?.name || null,
  content: item.content || null,
  relatedTechnicalItem: item.remarks || null,
  createTime: item.createdAt,
  updateTime: item.updatedAt
})

// 前端数据转换为后端格式
const convertFrontendToBackend = (data: any) => ({
  code: data.code,
  name: data.name,
  category: data.category,
  version: data.version,
  status: mapFrontendStatus(data.status || 'DRAFT'),
  effectiveDate: data.effectiveDate || undefined,
  expireDate: data.nextReviewDate || undefined,
  content: data.content,
  remarks: data.relatedTechnicalItem
})

// 状态映射：后端 -> 前端
const mapBackendStatus = (status: string): SOP['status'] => {
  const map: Record<string, SOP['status']> = {
    CURRENT: 'ACTIVE',
    OBSOLETE: 'OBSOLETE',
    REVISING: 'DRAFT'
  }
  return map[status] || 'DRAFT'
}

// 状态映射：前端 -> 后端
const mapFrontendStatus = (status: string): string => {
  const map: Record<string, string> = {
    DRAFT: 'REVISING',
    PENDING_REVIEW: 'REVISING',
    ACTIVE: 'CURRENT',
    PENDING_TRAINING: 'CURRENT',
    OBSOLETE: 'OBSOLETE'
  }
  return map[status] || 'REVISING'
}

const loadData = async () => {
  loading.value = true
  try {
    const res: any = await getManagementDocumentList({ size: 999 })
    if (res.code === 200 && res.data?.list) {
      sopList.value = res.data.list.map(convertBackendToFrontend)
    } else {
      sopList.value = []
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败')
    sopList.value = []
  } finally {
    loading.value = false
  }
}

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
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  saveLoading.value = true
  try {
    const backendData = convertFrontendToBackend({
      ...formData,
      status: isEditing.value ? undefined : 'DRAFT',
      effectiveDate: isEditing.value ? undefined : new Date().toISOString().split('T')[0]
    })

    let res: any
    if (isEditing.value && currentEditId.value) {
      res = await updateManagementDocument(currentEditId.value.toString(), backendData)
    } else {
      res = await createManagementDocument(backendData)
    }

    if (res.code === 200) {
      ElMessage.success(isEditing.value ? 'SOP更新成功！' : 'SOP创建成功！')
      dialogVisible.value = false
      await loadData()
    } else {
      ElMessage.error(res.message || '保存失败')
    }
  } catch (error) {
    ElMessage.error('保存失败: ' + (error as Error).message)
  } finally {
    saveLoading.value = false
  }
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
    await ElMessageBox.confirm('确定要删除这条SOP记录吗？此操作不可恢复。', '确认删除', { type: 'warning' })
    const res: any = await deleteManagementDocument(row.id.toString())
    if (res.code === 200) {
      ElMessage.success('SOP删除成功！')
      await loadData()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + (error as Error).message)
    }
  }
}

const approveSOP = async (row: SOP) => {
  try {
    const action = await ElMessageBox.confirm('审批通过此SOP？', '确认审批', {
      confirmButtonText: '通过',
      cancelButtonText: '拒绝',
      distinguishCancelAndClose: true,
      type: 'warning'
    })

    // 通过审批
    const today = new Date().toISOString().split('T')[0]
    const res: any = await updateManagementDocument(row.id.toString(), {
      code: row.code,
      name: row.name,
      category: row.category,
      status: 'CURRENT',
      effectiveDate: today
    } as any)

    if (res.code === 200) {
      ElMessage.success('SOP审批通过！')
      await loadData()
    } else {
      ElMessage.error(res.message || '审批失败')
    }
  } catch (action) {
    if (action === 'cancel') {
      // 拒绝审批 - 退回草稿状态
      try {
        const res: any = await updateManagementDocument(row.id.toString(), {
          code: row.code,
          name: row.name,
          category: row.category,
          status: 'REVISING'
        } as any)

        if (res.code === 200) {
          ElMessage.info('SOP已退回草稿状态')
          await loadData()
        }
      } catch (error) {
        ElMessage.error('操作失败: ' + (error as Error).message)
      }
    }
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.sop-management { min-height: 100vh; background: #f5f8fa; }
.content-wrapper { padding: 1.5rem 2rem; }
.mb-4 { margin-bottom: 1rem; }
.sop-content { margin: 0; padding: 0.75rem; background: #f9fafb; border-radius: 4px; white-space: pre-wrap; font-size: 0.875rem; line-height: 1.6; max-height: 200px; overflow-y: auto; }
@media (max-width: 768px) { .content-wrapper { padding: 1rem; } }
</style>
