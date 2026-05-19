<template>
  <div class="complaint-page">
    <div class="page-header">
      <div>
        <h3><el-icon><Phone /></el-icon> 投诉处理</h3>
        <p>处理客户投诉，跟踪处理进度</p>
      </div>
      <div>
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增投诉
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-primary">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.total }}</div>
                <div class="stat-label">投诉总数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-warning">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.pending }}</div>
                <div class="stat-label">待处理</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-info">
                <el-icon><Loading /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.processing }}</div>
                <div class="stat-label">处理中</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-success">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.resolved }}</div>
                <div class="stat-label">已解决</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 投诉列表 -->
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 投诉记录</span>
          </div>
        </template>
        
        <el-table :data="complaintList" stripe v-loading="loading">
          <el-table-column type="index" label="序号" width="70" align="center" />
          <el-table-column prop="code" label="投诉编号" min-width="140" />
          <el-table-column prop="customer" label="投诉人" width="120" />
          <el-table-column prop="type" label="投诉类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeType(row.type)">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="content" label="投诉内容" min-width="200" show-overflow-tooltip />
          <el-table-column prop="submitDate" label="提交日期" width="120" />
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="handler" label="处理人" width="100" />
          <el-table-column label="操作" width="180" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="viewComplaint(row)">查看</el-button>
              <el-button size="small" type="primary" @click="editComplaint(row)">编辑</el-button>
              <el-button size="small" type="danger" plain @click="deleteComplaint(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="650px">
      <el-form :model="form" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="投诉编号">
              <el-input v-model="form.code" placeholder="如：CP-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投诉人">
              <el-input v-model="form.customer" placeholder="投诉人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="投诉类型">
              <el-select v-model="form.type" placeholder="请选择" style="width: 100%">
                <el-option label="服务质量" value="服务质量" />
                <el-option label="检验结果" value="检验结果" />
                <el-option label="报告延迟" value="报告延迟" />
                <el-option label="态度问题" value="态度问题" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" placeholder="请选择" style="width: 100%">
                <el-option label="待处理" value="待处理" />
                <el-option label="处理中" value="处理中" />
                <el-option label="已解决" value="已解决" />
                <el-option label="已关闭" value="已关闭" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="投诉内容">
          <el-input v-model="form.content" type="textarea" :rows="3" placeholder="详细描述投诉内容" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="处理人">
              <el-input v-model="form.handler" placeholder="处理人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="form.phone" placeholder="投诉人联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="处理结果">
          <el-input v-model="form.result" type="textarea" :rows="2" placeholder="处理结果记录" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveComplaint">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Phone, ArrowLeft, Plus, List, Document, Clock, Loading, CircleCheck } from '@element-plus/icons-vue'
import request from '@/utils/request'

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增投诉')
const isEditing = ref(false)
const currentId = ref<number | null>(null)

const form = reactive({
  code: '',
  customer: '',
  type: '服务质量',
  content: '',
  status: '待处理',
  handler: '',
  phone: '',
  result: '',
  submitDate: ''
})

const defaultComplaints = [
  { id: 1, code: 'CP-2026-001', customer: '张三', type: '服务质量', content: '检验报告等待时间过长，影响病人治疗', status: '待处理', submitDate: '2026-03-15', handler: '', phone: '13800138001', result: '' },
  { id: 2, code: 'CP-2026-002', customer: '李四', type: '检验结果', content: '对检验结果有疑问，要求复检', status: '处理中', submitDate: '2026-03-14', handler: '王医生', phone: '13900139001', result: '已安排复检' },
  { id: 3, code: 'CP-2026-003', customer: '王五', type: '报告延迟', content: '报告超出承诺时间未出', status: '已解决', submitDate: '2026-03-10', handler: '李主任', phone: '13700137001', result: '已加急处理并解释' }
]

const complaintList = ref<any[]>([])

// 从后端加载数据
const loadData = async () => {
  try {
    const res: any = await request.get('/internal/page-data/complaint')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      complaintList.value = res.data
    } else {
      complaintList.value = [...defaultComplaints]
    }
  } catch (e) {
    complaintList.value = [...defaultComplaints]
  }
}

// 保存到后端
const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/complaint', complaintList.value)
  } catch (e) {
    console.error('保存投诉数据失败', e)
  }
}

const stats = computed(() => {
  return {
    total: complaintList.value.length,
    pending: complaintList.value.filter(c => c.status === '待处理').length,
    processing: complaintList.value.filter(c => c.status === '处理中').length,
    resolved: complaintList.value.filter(c => c.status === '已解决').length
  }
})

const getTypeType = (type: string) => {
  const map: Record<string, string> = { '服务质量': 'warning', '检验结果': 'danger', '报告延迟': 'info', '态度问题': 'danger', '其他': '' }
  return map[type] || ''
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = { '待处理': 'danger', '处理中': 'warning', '已解决': 'success', '已关闭': 'info' }
  return map[status] || ''
}

const openAddModal = () => {
  isEditing.value = false
  dialogTitle.value = '新增投诉'
  Object.assign(form, { code: '', customer: '', type: '服务质量', content: '', status: '待处理', handler: '', phone: '', result: '', submitDate: '' })
  dialogVisible.value = true
}

const editComplaint = (row: any) => {
  isEditing.value = true
  dialogTitle.value = '编辑投诉'
  currentId.value = row.id
  Object.assign(form, row)
  dialogVisible.value = true
}

const viewComplaint = (row: any) => {
  ElMessage.info(`投诉编号: ${row.code}\n投诉人: ${row.customer}\n状态: ${row.status}`)
}

const saveComplaint = async () => {
  if (isEditing.value && currentId.value) {
    const index = complaintList.value.findIndex(c => c.id === currentId.value)
    if (index > -1) complaintList.value[index] = { ...complaintList.value[index], ...form }
    ElMessage.success('更新成功')
  } else {
    const newId = complaintList.value.length > 0 ? Math.max(...complaintList.value.map(c => c.id)) + 1 : 1
    complaintList.value.push({ id: newId, ...form, submitDate: new Date().toISOString().split('T')[0] })
    ElMessage.success('新增成功')
  }
  await saveToBackend()
  dialogVisible.value = false
}

const deleteComplaint = (id: number) => {
  ElMessageBox.confirm('确定要删除这条投诉记录吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }).then(async () => {
    complaintList.value = complaintList.value.filter(c => c.id !== id)
    await saveToBackend()
    ElMessage.success('删除成功')
  })
}

let loadingTimer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  loading.value = true
  loadData().then(() => {
    loadingTimer = setTimeout(() => loading.value = false, 300)
  })
})

onUnmounted(() => {
  if (loadingTimer) clearTimeout(loadingTimer)
})
</script>

<style scoped lang="scss">
.complaint-page {
  min-height: 100vh;
  background: #f8fafc;
}
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.page-header h3 { margin: 0; font-weight: 600; }
.page-header p { margin: 0.25rem 0 0 0; opacity: 0.9; font-size: 0.9rem; }
.content-wrapper { padding: 1.5rem; }
.stats-row { margin-bottom: 1.5rem; }
.stat-card :deep(.el-card__body) { padding: 1rem; }
.stat-content { display: flex; align-items: center; gap: 1rem; }
.stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
.stat-icon.bg-primary { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
.stat-icon.bg-warning { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; }
.stat-icon.bg-info { background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); color: white; }
.stat-icon.bg-success { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; }
.stat-value { font-size: 1.75rem; font-weight: 700; color: #1e293b; line-height: 1; }
.stat-label { font-size: 0.875rem; color: #64748b; margin-top: 0.25rem; }
.content-card :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
.card-header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
</style>
