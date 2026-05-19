<template>
  <div class="inspection-page">
    <div class="page-header">
      <div>
        <h3><el-icon><FirstAidKit /></el-icon> 检测过程</h3>
        <p>管理检验全过程</p>
      </div>
      <div>
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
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
                <div class="stat-value">{{ stats.today }}</div>
                <div class="stat-label">今日检验</div>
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
              <div class="stat-icon bg-success">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.completed }}</div>
                <div class="stat-label">已完成</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-danger">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.urgent }}</div>
                <div class="stat-label">紧急</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 检验记录</span>
          </div>
        </template>
        <el-table :data="inspectionList" stripe>
          <el-table-column type="index" label="序号" width="70" align="center" />
          <el-table-column prop="code" label="样本编号" min-width="140" />
          <el-table-column prop="patient" label="患者" width="100" />
          <el-table-column prop="item" label="检测项目" min-width="150" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="日期" width="120" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import request from '@/utils/request'
import { FirstAidKit, ArrowLeft, Document, Clock, CircleCheck, Warning, List } from '@element-plus/icons-vue'

const stats = ref({
  today: 45,
  pending: 12,
  completed: 33,
  urgent: 3
})

const defaultInspectionList = [
  { id: 1, code: 'SP-2026-001', patient: '张三', item: 'HE染色', status: '已完成', date: '2026-03-16' },
  { id: 2, code: 'SP-2026-002', patient: '李四', item: '免疫组化', status: '检验中', date: '2026-03-16' },
  { id: 3, code: 'SP-2026-003', patient: '王五', item: '特殊染色', status: '待处理', date: '2026-03-16' }
]

const inspectionList = ref<any[]>([])

const loadData = async () => {
  try {
    const res: any = await request.get('/internal/page-data/inspection')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      inspectionList.value = res.data
    } else {
      inspectionList.value = [...defaultInspectionList]
    }
  } catch (e) {
    inspectionList.value = [...defaultInspectionList]
  }
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = { '已完成': 'success', '检验中': 'warning', '待处理': 'info' }
  return map[status] || ''
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.inspection-page {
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
.stat-icon.bg-success { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; }
.stat-icon.bg-danger { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; }
.stat-value { font-size: 1.75rem; font-weight: 700; color: #1e293b; line-height: 1; }
.stat-label { font-size: 0.875rem; color: #64748b; margin-top: 0.25rem; }
.content-card :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
.card-header { font-weight: 600; }
</style>
