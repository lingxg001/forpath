<template>
  <div class="communication-page">
    <div class="page-header">
      <div>
        <h3><el-icon><ChatDotRound /></el-icon> 沟通管理</h3>
        <p>管理内部沟通协调事项</p>
      </div>
      <div>
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增沟通记录
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-primary">
                <el-icon><Document /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.total }}</div>
                <div class="stat-label">沟通记录</div>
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
                <div class="stat-label">待跟进</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 沟通记录</span>
          </div>
        </template>
        
        <el-table :data="communicationList" stripe v-loading="loading">
          <el-table-column type="index" label="序号" width="70" align="center" />
          <el-table-column prop="topic" label="沟通主题" min-width="200" />
          <el-table-column prop="participants" label="参与人员" min-width="180" />
          <el-table-column prop="date" label="日期" width="120" />
          <el-table-column prop="type" label="类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getTypeType(row.type)">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-dialog v-model="dialogVisible" title="新增沟通记录" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="沟通主题">
          <el-input v-model="form.topic" placeholder="沟通主题" />
        </el-form-item>
        <el-form-item label="参与人员">
          <el-input v-model="form.participants" placeholder="参与人员，用逗号分隔" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="form.type" placeholder="请选择" style="width: 100%">
            <el-option label="会议" value="会议" />
            <el-option label="邮件" value="邮件" />
            <el-option label="电话" value="电话" />
            <el-option label="面谈" value="面谈" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCommunication">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ChatDotRound, ArrowLeft, Plus, List, Document, Clock } from '@element-plus/icons-vue'

const loading = ref(false)
const dialogVisible = ref(false)

const form = reactive({
  topic: '',
  participants: '',
  type: '会议',
  status: '待跟进'
})

const communicationList = ref([
  { id: 1, topic: '质量管理体系内部沟通', participants: '质量经理、技术负责人', date: '2026-03-15', type: '会议', status: '已完成' },
  { id: 2, topic: '新项目方法验证讨论', participants: '检验组长、质量专员', date: '2026-03-14', type: '面谈', status: '待跟进' }
])

const stats = computed(() => ({
  total: communicationList.value.length,
  pending: communicationList.value.filter(c => c.status === '待跟进').length
}))

const getTypeType = (type: string) => {
  const map: Record<string, string> = { '会议': 'primary', '邮件': 'info', '电话': 'warning', '面谈': 'success' }
  return map[type] || ''
}

const getStatusType = (status: string) => {
  return status === '已完成' ? 'success' : 'warning'
}

const openAddModal = () => {
  Object.assign(form, { topic: '', participants: '', type: '会议', status: '待跟进' })
  dialogVisible.value = true
}

const saveCommunication = () => {
  const newId = Math.max(...communicationList.value.map(c => c.id)) + 1
  communicationList.value.push({
    id: newId,
    ...form,
    date: new Date().toISOString().split('T')[0]
  })
  ElMessage.success('新增成功')
  dialogVisible.value = false
}

onMounted(() => {
  loading.value = true
  setTimeout(() => loading.value = false, 300)
})
</script>

<style scoped lang="scss">
.communication-page {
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
.stat-value { font-size: 1.75rem; font-weight: 700; color: #1e293b; line-height: 1; }
.stat-label { font-size: 0.875rem; color: #64748b; margin-top: 0.25rem; }
.content-card :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
.card-header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
</style>
