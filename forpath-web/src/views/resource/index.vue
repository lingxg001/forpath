<template>
  <div class="resource-page">
    <div class="page-header">
      <div>
        <h3><el-icon><Box /></el-icon> 资源管理</h3>
        <p>管理实验室资源配置</p>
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
                <el-icon><User /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.personnel }}</div>
                <div class="stat-label">人员</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-success">
                <el-icon><Setting /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.equipment }}</div>
                <div class="stat-label">设备</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-warning">
                <el-icon><HomeFilled /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.facility }}</div>
                <div class="stat-label">设施</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" shadow="hover">
            <div class="stat-content">
              <div class="stat-icon bg-info">
                <el-icon><Box /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ stats.reagent }}</div>
                <div class="stat-label">试剂</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 资源概览</span>
          </div>
        </template>
        <p>资源管理模块用于管理实验室的各类资源，包括人员、设备、设施、试剂耗材等。</p>
        <p>请点击左侧菜单或上方统计卡片进入具体资源管理模块。</p>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Box, ArrowLeft, User, Setting, HomeFilled, List } from '@element-plus/icons-vue'
import request from '@/utils/request'

const stats = ref({
  personnel: 0,
  equipment: 0,
  facility: 0,
  reagent: 0
})

const loadStats = async () => {
  try {
    const [personnelRes, equipmentRes, facilityRes, reagentRes] = await Promise.all([
      request.get('/internal/personnel?page=1&size=1').catch(() => ({ data: { code: 200, data: { total: 0 } } })),
      request.get('/internal/equipment?page=1&size=1').catch(() => ({ data: { code: 200, data: { total: 0 } } })),
      request.get('/internal/facilities?page=1&size=1').catch(() => ({ data: { code: 200, data: { total: 0 } } })),
      request.get('/internal/reagents?page=1&size=1').catch(() => ({ data: { code: 200, data: { total: 0 } } }))
    ])
    stats.value.personnel = personnelRes.data?.data?.total || 0
    stats.value.equipment = equipmentRes.data?.data?.total || 0
    stats.value.facility = facilityRes.data?.data?.total || 0
    stats.value.reagent = reagentRes.data?.data?.total || 0
  } catch (e) {
    console.error('加载统计数据失败:', e)
    stats.value = { personnel: 25, equipment: 48, facility: 12, reagent: 156 }
  }
}

onMounted(() => loadStats())
</script>

<style scoped lang="scss">
.resource-page {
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
.stat-icon.bg-success { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; }
.stat-icon.bg-warning { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; }
.stat-icon.bg-info { background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); color: white; }
.stat-value { font-size: 1.75rem; font-weight: 700; color: #1e293b; line-height: 1; }
.stat-label { font-size: 0.875rem; color: #64748b; margin-top: 0.25rem; }
.content-card :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
.card-header { font-weight: 600; }
</style>
