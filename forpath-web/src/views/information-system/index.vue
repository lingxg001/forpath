<template>
  <div class="information-system-page">
    <PageHeader title="信息系统管理" icon="Monitor" clause="CNAS-CL02:2023 Clause 6.7 实验室信息系统">
      <el-button type="primary" @click="openAddModal">
        <el-icon><Plus /></el-icon>新增系统
      </el-button>
    </PageHeader>
    <StatCards :stats="[
      { label: '系统总数', value: statistics.total, icon: 'Monitor', type: 'primary' },
      { label: '运行中', value: statistics.running, icon: 'CircleCheck', type: 'success' },
      { label: '验证即将到期', value: statistics.expiringSoon, icon: 'Warning', type: 'warning' }
    ]" />
    <BaseTable :data="systemList" :columns="columns" :loading="loading" :total="totalElements" :searchFields="searchFields" @search="handleSearch" @edit="editSystem" @delete="deleteSystem" @pageChange="handlePageChange">
      <template #status="{ row }">
        <el-tag :type="getStatusType(row.systemStatus)" size="small">{{ systemStatuses[row.systemStatus] || row.systemStatus }}</el-tag>
      </template>
      <template #nextValidationDate="{ row }">
        <span :class="getValidationClass(row.nextValidationDate)">{{ row.nextValidationDate }}</span>
      </template>
    </BaseTable>
    
    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="modalVisible" :title="isEdit ? '编辑系统' : '新增系统'" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="系统编号" prop="systemCode"><el-input v-model="formData.systemCode" placeholder="如：LIS-001" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="系统名称" prop="name"><el-input v-model="formData.name" placeholder="如：实验室信息系统(LIS)" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="系统类型" prop="systemType"><el-select v-model="formData.systemType" placeholder="请选择" style="width: 100%"><el-option v-for="[v,l] in Object.entries(systemTypes)" :key="v" :label="l" :value="v" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="系统状态" prop="systemStatus"><el-select v-model="formData.systemStatus" placeholder="请选择" style="width: 100%"><el-option v-for="[v,l] in Object.entries(systemStatuses)" :key="v" :label="l" :value="v" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="版本号" prop="version"><el-input v-model="formData.version" placeholder="如：V2.5.1" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="开发商" prop="vendor"><el-input v-model="formData.vendor" placeholder="如：XX科技有限公司" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="上线日期" prop="goLiveDate"><el-date-picker v-model="formData.goLiveDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="下次验证日期" prop="nextValidationDate"><el-date-picker v-model="formData.nextValidationDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="modalVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveSystem">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import PageHeader from '@/components/PageHeader/index.vue'
import StatCards from '@/components/StatCards/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'
import request from '@/utils/request'

const systemTypes: Record<string, string> = { LIS: '实验室信息系统(LIS)', PACS: '影像存储系统(PACS)', HIS: '医院信息系统(HIS)', EMR: '电子病历系统(EMR)', OTHER: '其他系统' }
const systemStatuses: Record<string, string> = { RUNNING: '运行中', MAINTENANCE: '维护中', UPGRADE: '升级中', STOPPED: '已停用' }

const loading = ref(false), saving = ref(false), modalVisible = ref(false), isEdit = ref(false)
const currentPage = ref(1), totalElements = ref(0)
const systemList = ref<any[]>([])
const statistics = reactive({ total: 0, running: 0, expiringSoon: 0 })
const formData = reactive<any>({ validationCycle: 12 })
const formRef = ref<FormInstance>()

const columns = [
  { prop: 'systemCode', label: '系统编号', minWidth: 120 },
  { prop: 'name', label: '系统名称', minWidth: 180 },
  { prop: 'systemType', label: '类型', minWidth: 120, formatter: (v: string) => systemTypes[v] || v },
  { prop: 'version', label: '版本', minWidth: 100 },
  { prop: 'vendor', label: '开发商', minWidth: 140 },
  { prop: 'goLiveDate', label: '上线日期', minWidth: 120 },
  { prop: 'systemStatus', label: '状态', minWidth: 100, slot: 'status' },
  { prop: 'nextValidationDate', label: '下次验证日期', minWidth: 130, slot: 'nextValidationDate' }
]

const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索系统名称/编号/开发商', span: 8 },
  { type: 'select', prop: 'type', placeholder: '所有类型', options: Object.entries(systemTypes).map(([v, l]) => ({ value: v, label: l })), span: 5 },
  { type: 'select', prop: 'status', placeholder: '所有状态', options: Object.entries(systemStatuses).map(([v, l]) => ({ value: v, label: l })), span: 5 }
]

const formRules = {
  systemCode: [{ required: true, message: '请输入系统编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
  systemType: [{ required: true, message: '请选择系统类型', trigger: 'change' }],
  systemStatus: [{ required: true, message: '请选择系统状态', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
  vendor: [{ required: true, message: '请输入开发商', trigger: 'blur' }],
  goLiveDate: [{ required: true, message: '请选择上线日期', trigger: 'change' }],
  nextValidationDate: [{ required: true, message: '请选择下次验证日期', trigger: 'change' }]
}

const getStatusType = (s?: string) => ({ RUNNING: 'success', MAINTENANCE: 'warning', UPGRADE: 'info', STOPPED: 'danger' }[s || ''] || 'info')
const getValidationClass = (d?: string) => {
  if (!d) return ''
  const diff = Math.ceil((new Date(d).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  return diff < 0 ? 'text-danger' : diff <= 30 ? 'text-warning' : ''
}

const defaultSystems = [
  { id: 1, systemCode: 'LIS-001', name: '实验室信息系统(LIS)', systemType: 'LIS', systemStatus: 'RUNNING', version: 'V3.2.1', vendor: 'XX科技有限公司', goLiveDate: '2020-03-15', nextValidationDate: '2025-06-15' },
  { id: 2, systemCode: 'PACS-001', name: '影像存储系统(PACS)', systemType: 'PACS', systemStatus: 'RUNNING', version: 'V2.5.0', vendor: 'YY医疗科技', goLiveDate: '2019-08-20', nextValidationDate: '2025-09-20' },
  { id: 3, systemCode: 'HIS-001', name: 'HIS接口系统', systemType: 'HIS', systemStatus: 'RUNNING', version: 'V5.1.2', vendor: 'ZZ信息系统公司', goLiveDate: '2021-01-10', nextValidationDate: '2025-07-10' },
  { id: 4, systemCode: 'EMR-001', name: '电子病历接口', systemType: 'EMR', systemStatus: 'MAINTENANCE', version: 'V1.8.3', vendor: 'WW医疗软件', goLiveDate: '2022-05-20', nextValidationDate: '2025-05-20' },
  { id: 5, systemCode: 'QC-001', name: '质控管理系统', systemType: 'OTHER', systemStatus: 'RUNNING', version: 'V2.0.0', vendor: '病理质控科技', goLiveDate: '2023-02-15', nextValidationDate: '2025-08-15' }
]

const loadSystems = async () => {
  loading.value = true
  try {
    const res: any = await request.get('/internal/page-data/information-system')
    if (res.data && res.data.code === 200 && res.data.data) {
      systemList.value = res.data.data
    } else {
      systemList.value = [...defaultSystems]
    }
  } catch (e) {
    systemList.value = [...defaultSystems]
  } finally {
    totalElements.value = systemList.value.length
    statistics.total = systemList.value.length
    statistics.running = systemList.value.filter((s: any) => s.systemStatus === 'RUNNING').length
    statistics.expiringSoon = systemList.value.filter((s: any) => {
      if (!s.nextValidationDate) return false
      const diff = Math.ceil((new Date(s.nextValidationDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      return diff <= 30
    }).length
    loading.value = false
  }
}

const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/information-system', systemList.value)
  } catch (e) {
    console.error('保存失败:', e)
  }
}

const handleSearch = () => { currentPage.value = 1; loadSystems() }
const handlePageChange = (page: number) => { currentPage.value = page; loadSystems() }
const openAddModal = () => { isEdit.value = false; resetForm(); modalVisible.value = true }
const editSystem = (row: any) => { isEdit.value = true; Object.assign(formData, row); modalVisible.value = true }
const resetForm = () => { Object.keys(formData).forEach(k => (formData as any)[k] = k === 'validationCycle' ? 12 : undefined) }

const saveSystem = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  saving.value = true
  try {
    if (isEdit.value && formData.id) {
      const idx = systemList.value.findIndex((s: any) => s.id === formData.id)
      if (idx > -1) systemList.value[idx] = { ...formData }
    } else {
      const newId = systemList.value.length > 0 ? Math.max(...systemList.value.map((s: any) => s.id)) + 1 : 1
      systemList.value.push({ ...formData, id: newId })
    }
    await saveToBackend()
    await loadSystems()
    ElMessage.success(isEdit.value ? '更新成功' : '保存成功')
    modalVisible.value = false
  } catch (e) {
    console.error('保存失败:', e)
  } finally {
    saving.value = false
  }
}

const deleteSystem = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除系统「${row.name}」吗？`, '提示', { type: 'warning' })
    const idx = systemList.value.findIndex((s: any) => s.id === row.id)
    if (idx > -1) {
      systemList.value.splice(idx, 1)
      await saveToBackend()
      await loadSystems()
      ElMessage.success('删除成功')
    }
  } catch (e) { if (e !== 'cancel') console.error('删除失败:', e) }
}

onMounted(() => { loadSystems() })
</script>

<style scoped lang="scss">
.information-system-page { padding: 20px; min-height: 100vh; background: #f8fafc; }
.text-danger { color: #dc2626; font-weight: 600; }
.text-warning { color: #f59e0b; font-weight: 600; }
</style>
