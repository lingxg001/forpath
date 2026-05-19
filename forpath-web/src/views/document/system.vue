<template>
  <div class="system-documents-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h2><el-icon><Document /></el-icon> 8.2 管理体系文件</h2>
      <p>Management System Documents | ISO 15189:2022 Clause 8.2</p>
    </div>
    <el-alert type="info" :closable="false" class="mb-4">
      <template #title>
        <span class="flex items-center gap-1"><el-icon><InfoFilled /></el-icon> 条款要求</span>
      </template>
      <span class="text-gray-600 text-sm">实验室应建立、编制、实施并保持文件化的管理体系，包括质量手册、程序文件、作业指导书和记录表格等。</span>
    </el-alert>

    <!-- BaseTable -->
    <BaseTable :data="documents" :columns="columns" :loading="loading" :searchFields="searchFields" :showExport="false" @search="loadDocuments" @edit="handleEdit" @delete="handleDelete">
      <template #toolbar-left>
        <el-button type="primary" @click="handleAdd('')"><el-icon><Plus /></el-icon>新增</el-button>
        <el-button type="warning" @click="handleResetData"><el-icon><RefreshLeft /></el-icon>重置</el-button>
      </template>
    </BaseTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑' : '新增'" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="90px">
        <el-form-item label="文件编号" prop="code"><el-input v-model="formData.code" /></el-form-item>
        <el-form-item label="文件名称" prop="name"><el-input v-model="formData.name" /></el-form-item>
        <el-form-item label="文件类型" prop="type">
          <el-select v-model="formData.type" style="width: 100%">
            <el-option v-for="item in typeOpts" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="版本号" prop="version"><el-input v-model="formData.version" /></el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="formData.status" style="width: 100%">
            <el-option v-for="item in statusOpts" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="生效日期" prop="effectiveDate"><el-date-picker v-model="formData.effectiveDate" type="date" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item>
        <el-form-item label="负责人" prop="owner"><el-input v-model="formData.owner" /></el-form-item>
        <el-form-item label="描述" prop="description"><el-input v-model="formData.description" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="saveLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Document, InfoFilled, Plus, RefreshLeft } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import {
  getManagementDocumentList,
  createManagementDocument,
  updateManagementDocument,
  deleteManagementDocument,
  initializeDocumentHierarchy
} from '@/views/management-system-documents/api/management-document'

interface Doc {
  id: string
  code: string
  name: string
  type: string
  version: string
  status: 'effective' | 'review' | 'obsolete' | 'draft'
  effectiveDate: string
  owner: string
  description: string
  createTime: string
  updateTime: string
}

const typeMap: Record<string, string> = {
  quality_manual: '质量手册',
  procedure: '程序文件',
  policy: '政策声明',
  organization: '组织架构',
  instruction: '作业指导书',
  record: '记录表格'
}

const statusMap: Record<string, { label: string; type: 'success' | 'warning' | 'info' | 'danger' }> = {
  effective: { label: '现行有效', type: 'success' },
  review: { label: '待评审', type: 'warning' },
  obsolete: { label: '已废止', type: 'info' },
  draft: { label: '草稿', type: 'info' }
}

const backendStatusMap: Record<string, string> = {
  effective: 'CURRENT',
  review: 'REVISING',
  obsolete: 'OBSOLETE',
  draft: 'REVISING'
}

const frontendStatusMap: Record<string, string> = {
  CURRENT: 'effective',
  REVISING: 'draft',
  OBSOLETE: 'obsolete'
}

const typeOpts = Object.entries(typeMap).map(([v, l]) => ({ value: v, label: l }))
const statusOpts = Object.entries(statusMap).map(([v, i]) => ({ value: v, label: i.label }))

const columns = [
  { prop: 'code', label: '文件编号', width: 110 },
  { prop: 'name', label: '文件名称', minWidth: 160 },
  { prop: 'type', label: '类型', width: 100, formatter: (v: string) => typeMap[v] || v },
  { prop: 'version', label: '版本', width: 80 },
  { prop: 'status', label: '状态', width: 90, tag: { type: (v: string) => statusMap[v]?.type || 'info', label: (v: string) => statusMap[v]?.label || v } },
  { prop: 'effectiveDate', label: '生效日期', width: 110 },
  { prop: 'owner', label: '负责人', width: 100 },
  { prop: 'description', label: '描述', minWidth: 150, showOverflowTooltip: true }
]

const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索编号/名称', span: 6 },
  { type: 'select', prop: 'type', placeholder: '全部类型', span: 4, options: typeOpts },
  { type: 'select', prop: 'status', placeholder: '全部状态', span: 4, options: statusOpts }
]

const loading = ref(false)
const saveLoading = ref(false)
const documents = ref<Doc[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentId = ref('')
const formRef = ref<FormInstance>()

const formData = reactive({
  code: '',
  name: '',
  type: '',
  version: 'V1.0',
  status: 'draft' as const,
  effectiveDate: '',
  owner: '当前用户',
  description: ''
})

const formRules: FormRules = {
  code: [{ required: true, message: '请输入编号' }],
  name: [{ required: true, message: '请输入名称' }],
  type: [{ required: true, message: '请选择类型' }],
  version: [{ required: true, message: '请输入版本' }],
  status: [{ required: true, message: '请选择状态' }],
  effectiveDate: [{ required: true, message: '请选择日期' }],
  owner: [{ required: true, message: '请输入负责人' }]
}

// 后端数据转换为前端格式
const convertBackendToFrontend = (item: any): Doc => ({
  id: item.id,
  code: item.code,
  name: item.name,
  type: item.category,
  version: item.version || 'V1.0',
  status: (frontendStatusMap[item.status] || 'draft') as Doc['status'],
  effectiveDate: item.effectiveDate?.split('T')[0] || '',
  owner: item.author?.name || '当前用户',
  description: item.remarks || '',
  createTime: item.createdAt,
  updateTime: item.updatedAt
})

// 前端数据转换为后端格式
const convertFrontendToBackend = (data: typeof formData) => ({
  code: data.code,
  name: data.name,
  category: data.type,
  version: data.version,
  status: backendStatusMap[data.status],
  effectiveDate: data.effectiveDate,
  remarks: data.description
})

const loadDocuments = async (form?: any) => {
  loading.value = true
  try {
    const params: any = { size: 999 }
    if (form?.keyword) params.keyword = form.keyword
    if (form?.type) params.category = form.type
    if (form?.status) params.status = backendStatusMap[form.status]

    const res: any = await getManagementDocumentList(params)
    if (res.code === 200 && res.data?.list) {
      documents.value = res.data.list.map(convertBackendToFrontend)
    } else {
      documents.value = []
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败')
    documents.value = []
  } finally {
    loading.value = false
  }
}

const handleResetData = async () => {
  try {
    await ElMessageBox.confirm('确定重置数据？这将初始化标准文档体系。', '提示', { type: 'warning' })
    const res: any = await initializeDocumentHierarchy()
    if (res.code === 200) {
      ElMessage.success('已重置')
      await loadDocuments()
    } else {
      ElMessage.error(res.message || '重置失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('重置失败: ' + (error as Error).message)
    }
  }
}

const handleAdd = (t: string) => {
  isEdit.value = false
  currentId.value = ''
  Object.assign(formData, {
    code: '',
    name: '',
    type: t,
    version: 'V1.0',
    status: 'draft',
    effectiveDate: new Date().toISOString().split('T')[0],
    owner: '当前用户',
    description: ''
  })
  dialogVisible.value = true
}

const handleEdit = (row: Doc) => {
  isEdit.value = true
  currentId.value = row.id
  Object.assign(formData, {
    code: row.code,
    name: row.name,
    type: row.type,
    version: row.version,
    status: row.status,
    effectiveDate: row.effectiveDate,
    owner: row.owner,
    description: row.description
  })
  dialogVisible.value = true
}

const handleDelete = async (row: Doc) => {
  try {
    await ElMessageBox.confirm(`删除"${row.name}"？`, '提示', { type: 'warning' })
    const res: any = await deleteManagementDocument(row.id)
    if (res.code === 200) {
      ElMessage.success('删除成功')
      await loadDocuments()
    } else {
      ElMessage.error(res.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败: ' + (error as Error).message)
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saveLoading.value = true
  try {
    const backendData = convertFrontendToBackend(formData)
    let res: any

    if (isEdit.value) {
      res = await updateManagementDocument(currentId.value, backendData)
    } else {
      res = await createManagementDocument(backendData)
    }

    if (res.code === 200) {
      ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
      dialogVisible.value = false
      await loadDocuments()
    } else {
      ElMessage.error(res.message || '保存失败')
    }
  } catch (error) {
    ElMessage.error('保存失败: ' + (error as Error).message)
  } finally {
    saveLoading.value = false
  }
}

onMounted(() => { loadDocuments() })
</script>

<style scoped lang="scss">
.system-documents-page { padding: 20px; background: #f5f8fa; min-height: 100vh; }
.page-header { background: #003366; border-bottom: 4px solid #00a651; color: white; padding: 24px; border-radius: 12px; margin-bottom: 20px; }
.page-header h2 { margin: 0 0 8px 0; font-size: 22px; display: flex; align-items: center; gap: 8px; }
.page-header h2 .el-icon { color: #00a651; }
.page-header p { margin: 0; opacity: 0.9; font-size: 14px; }
.mb-4 { margin-bottom: 16px; }
.flex { display: flex; }
.items-center { align-items: center; }
.gap-1 { gap: 4px; }
.text-gray-600 { color: #606266; }
.text-sm { font-size: 14px; }
:deep(.el-alert__title) { font-weight: 600; }
</style>
