<template>
  <div class="training-page">
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Reading /></el-icon>培训与能力评估</h3>
        <p>CNAS-CL02:2023 Clause 5.1.4 - 培训和能力评估</p>
      </div>
      <div class="header-right">
        <el-button @click="$router.back()"><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <el-button type="primary" @click="openAddModal"><el-icon><Plus /></el-icon>新增培训</el-button>
      </div>
    </div>

    <el-alert type="info" :closable="false" class="mx-4 mt-3">
      <template #title><strong>培训与能力评估</strong> - 实验室应确保所有人员具有所需能力，并定期进行能力评估</template>
    </el-alert>

    <div class="content-wrapper">
      <el-row :gutter="16" class="mb-4">
        <el-col :span="4" v-for="stat in statCards" :key="stat.key">
          <div :class="['stat-card', `bg-${stat.color}`]">
            <div class="stat-value">{{ statistics[stat.key] }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </el-col>
      </el-row>

      <BaseTable :data="trainingList" :columns="columns" :loading="loading" :searchFields="searchFields" :total="pagination.total" :currentPage="pagination.page" :pageSize="pagination.size" @search="handleSearch" @pageChange="handlePageChange" @sizeChange="handleSizeChange">
        <template #status="{ row }"><el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag></template>
        <template #actions="{ row }">
          <el-button link type="primary" size="small" @click="viewDetail(row)"><el-icon><View /></el-icon>详情</el-button>
          <el-button link type="primary" size="small" @click="openEditModal(row)">编辑</el-button>
          <el-button link type="danger" size="small" @click="deleteTraining(row)">删除</el-button>
        </template>
      </BaseTable>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="培训编号"><el-input v-model="form.code" placeholder="如：TR-2024-001" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="培训名称"><el-input v-model="form.name" placeholder="请输入培训名称" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="培训类型"><el-select v-model="form.type" placeholder="请选择" style="width: 100%"><el-option label="入职培训" value="入职培训" /><el-option label="岗位培训" value="岗位培训" /><el-option label="继续教育培训" value="继续教育培训" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="培训日期"><el-date-picker v-model="form.date" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="学时"><el-input-number v-model="form.hours" :min="1" :max="100" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="状态"><el-select v-model="form.status" placeholder="请选择" style="width: 100%"><el-option label="计划中" value="计划中" /><el-option label="进行中" value="进行中" /><el-option label="已完成" value="已完成" /></el-select></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="培训内容"><el-input v-model="form.content" type="textarea" :rows="3" placeholder="请输入培训内容" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="dialogVisible = false">取消</el-button><el-button type="primary" @click="saveTraining">保存</el-button></template>
    </el-dialog>

    <el-dialog v-model="detailDialogVisible" title="培训详情" width="700px">
      <div v-if="currentTraining">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="培训编号">{{ currentTraining.code }}</el-descriptions-item>
          <el-descriptions-item label="培训名称">{{ currentTraining.name }}</el-descriptions-item>
          <el-descriptions-item label="培训类型">{{ currentTraining.type }}</el-descriptions-item>
          <el-descriptions-item label="培训日期">{{ currentTraining.date }}</el-descriptions-item>
          <el-descriptions-item label="学时">{{ currentTraining.hours }}</el-descriptions-item>
          <el-descriptions-item label="状态"><el-tag :type="getStatusType(currentTraining.status)">{{ currentTraining.status }}</el-tag></el-descriptions-item>
        </el-descriptions>
        <div class="mt-4"><strong>培训内容：</strong><p>{{ currentTraining.content || '无' }}</p></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'
import { Reading, ArrowLeft, Plus, View } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'

const statCards = [
  { key: 'total', label: '培训总数', color: 'primary' },
  { key: 'completed', label: '已完成', color: 'success' },
  { key: 'inProgress', label: '进行中', color: 'warning' },
  { key: 'planned', label: '计划中', color: 'info' },
  { key: 'totalHours', label: '总学时', color: 'primary' },
  { key: 'avgScore', label: '平均评分', color: 'success' }
]

const columns = [
  { prop: 'code', label: '培训编号', minWidth: 140 },
  { prop: 'name', label: '培训名称', minWidth: 200 },
  { prop: 'type', label: '培训类型', width: 120 },
  { prop: 'date', label: '培训日期', width: 120 },
  { prop: 'hours', label: '学时', width: 80 },
  { prop: 'status', label: '状态', width: 100, slot: 'status' }
]

const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索培训编号/名称...', span: 6 },
  { type: 'select', prop: 'type', placeholder: '培训类型', span: 4, options: [{ label: '入职培训', value: '入职培训' }, { label: '岗位培训', value: '岗位培训' }, { label: '继续教育培训', value: '继续教育培训' }] },
  { type: 'daterange', prop: 'dateRange', placeholder: '日期范围', span: 8 }
]

const statistics = reactive({ total: 24, completed: 18, inProgress: 4, planned: 2, totalHours: 156, avgScore: 8.7 })
const loading = ref(false)
const trainingList = ref([])
const pagination = reactive({ page: 1, size: 10, total: 0 })
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const dialogTitle = ref('新增培训')
const currentTraining = ref(null)
const form = reactive({ id: null, code: '', name: '', type: '', date: '', hours: 4, status: '计划中', content: '' })

onMounted(() => loadData())

const defaultTrainingList = [
  { id: 1, code: 'TR-2024-001', name: '新员工入职培训', type: '入职培训', date: '2024-01-10', hours: 8, status: '已完成', content: '实验室介绍、安全培训、质量管理体系' },
  { id: 2, code: 'TR-2024-002', name: '免疫组化技术培训', type: '岗位培训', date: '2024-02-15', hours: 16, status: '已完成', content: '免疫组化原理、操作规范、质量控制' },
  { id: 3, code: 'TR-2024-003', name: '分子病理技术进阶', type: '继续教育培训', date: '2024-06-20', hours: 12, status: '进行中', content: 'NGS技术、FISH技术、PCR技术' }
]

const loadData = async () => {
  loading.value = true
  try {
    const res = await request.get('/internal/page-data/training')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      trainingList.value = res.data
    } else {
      trainingList.value = [...defaultTrainingList]
    }
  } catch (e) {
    trainingList.value = [...defaultTrainingList]
  }
  pagination.total = trainingList.value.length
  loading.value = false
}

const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/training', trainingList.value)
  } catch (e) {
    console.error('保存数据失败', e)
  }
}

const handleSearch = () => { pagination.page = 1; loadData() }
const handlePageChange = (page) => { pagination.page = page; loadData() }
const handleSizeChange = (size) => { pagination.size = size; pagination.page = 1; loadData() }
const openAddModal = () => { dialogTitle.value = '新增培训'; Object.assign(form, { id: null, code: '', name: '', type: '', date: '', hours: 4, status: '计划中', content: '' }); dialogVisible.value = true }
const openEditModal = (row) => { dialogTitle.value = '编辑培训'; Object.assign(form, { ...row }); dialogVisible.value = true }
const viewDetail = (row) => { currentTraining.value = row; detailDialogVisible.value = true }
const deleteTraining = (row) => {
  ElMessageBox.confirm(`确认删除培训"${row.name}"?`, '提示', { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
    .then(async () => { trainingList.value = trainingList.value.filter(t => t.id !== row.id); pagination.total--; ElMessage.success('删除成功'); await saveToBackend() })
}
const saveTraining = async () => {
  if (form.id) { const i = trainingList.value.findIndex(t => t.id === form.id); if (i !== -1) trainingList.value[i] = { ...form }; ElMessage.success('更新成功') }
  else { trainingList.value.push({ ...form, id: Date.now() }); pagination.total++; ElMessage.success('新增成功') }
  dialogVisible.value = false
  await saveToBackend()
}
const getStatusType = (status) => ({ '已完成': 'success', '进行中': 'warning', '计划中': 'info' }[status] || '')
</script>

<style scoped lang="scss">
.training-page {
  .page-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white;
    h3 { margin: 0; font-size: 1.25rem; display: flex; align-items: center; gap: 0.5rem; }
    p { margin: 0.25rem 0 0; font-size: 0.875rem; opacity: 0.9; }
  }
  .content-wrapper { padding: 1rem; }
  .stat-card { padding: 1rem; border-radius: 8px; text-align: center; color: white;
    &.bg-primary { background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); }
    &.bg-success { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
    &.bg-warning { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }
    &.bg-info { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
    .stat-value { font-size: 1.5rem; font-weight: 600; }
    .stat-label { font-size: 0.875rem; margin-top: 0.25rem; opacity: 0.9; }
  }
}
</style>
