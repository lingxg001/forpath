<template>
  <div class="resource-management-page">
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><Box /></el-icon>资源管理概览</h3>
        <p>CNAS-CL02:2023 Clause 6 - 资源要求汇总</p>
      </div>
      <el-button class="btn-white" @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon> 返回
      </el-button>
    </div>

    <div class="content-wrapper">
      <!-- 资源统计 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <el-card class="stat-card" @click="$router.push('/personnel-management')">
            <el-icon class="stat-icon" :size="40" color="#3b82f6"><User /></el-icon>
            <div class="stat-value">{{ stats.personnel }}</div>
            <div class="stat-label">人员总数</div>
            <el-button type="primary" link>管理人员 →</el-button>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" @click="$router.push('/equipment-management')">
            <el-icon class="stat-icon" :size="40" color="#10b981"><Tools /></el-icon>
            <div class="stat-value">{{ stats.equipment }}</div>
            <div class="stat-label">设备总数</div>
            <el-button type="success" link>管理设备 →</el-button>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" @click="$router.push('/facility-management')">
            <el-icon class="stat-icon" :size="40" color="#f59e0b"><HomeFilled /></el-icon>
            <div class="stat-value">{{ stats.facility }}</div>
            <div class="stat-label">设施区域</div>
            <el-button type="warning" link>管理设施 →</el-button>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="stat-card" @click="$router.push('/reagent-management')">
            <el-icon class="stat-icon" :size="40" color="#8b5cf6"><Box /></el-icon>
            <div class="stat-value">{{ stats.reagent }}</div>
            <div class="stat-label">试剂耗材</div>
            <el-button type="info" link>管理试剂 →</el-button>
          </el-card>
        </el-col>
      </el-row>

      <!-- Clause 6 资源要求 -->
      <el-card class="clause-card content-card">
        <template #header>
          <div class="card-header">
            <span>CNAS-CL02:2023 资源要求（Clause 6）</span>
          </div>
        </template>
        <el-row :gutter="16">
          <el-col :span="12" v-for="(item, index) in clause6Items" :key="index">
            <div class="clause-item" @click="goToModule(item.path)">
              <div class="clause-number">{{ item.number }}</div>
              <div class="clause-content">
                <div class="clause-title">{{ item.title }}</div>
                <div class="clause-desc">{{ item.description }}</div>
              </div>
              <el-icon class="arrow-icon"><ArrowRight /></el-icon>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 资源收集状态 -->
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span>资源信息收集状态</span>
            <el-button class="btn-primary-custom" @click="$router.push('/assessment-resource-collection')">
              前往资源收集
            </el-button>
          </div>
        </template>
        <el-table :data="collectionStatus" stripe>
          <el-table-column prop="category" label="资源类别" />
          <el-table-column prop="total" label="总数" />
          <el-table-column prop="completed" label="已完善" />
          <el-table-column label="完成度">
            <template #default="{ row }">
              <el-progress :percentage="Math.round(row.completed / row.total * 100)" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="primary" @click="goToCollection(row.category)">完善</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { Box, ArrowLeft } from '@element-plus/icons-vue'
const router = useRouter()

const stats = reactive({
  personnel: 28,
  equipment: 45,
  facility: 12,
  reagent: 156
})

const clause6Items = [
  { number: '6.2', title: '人员', description: '人员资质、培训、能力评估', path: '/personnel-management' },
  { number: '6.3', title: '设施和环境条件', description: '实验室设施、环境监控', path: '/facility-management' },
  { number: '6.4', title: '设备', description: '设备管理、校准、维护', path: '/equipment-management' },
  { number: '6.5', title: '计量溯源性', description: '标准物质、参考方法', path: '/reference-material-management' },
  { number: '6.6', title: '外部提供的产品和服务', description: '试剂、耗材、外部服务', path: '/external-service-management' },
  { number: '6.7', title: '信息系统', description: 'LIS系统、数据管理', path: '/information-system-management' }
]

const collectionStatus = [
  { category: '人员信息', total: 28, completed: 25 },
  { category: '设备信息', total: 45, completed: 42 },
  { category: '设施信息', total: 12, completed: 10 },
  { category: '试剂耗材', total: 156, completed: 148 }
]

const goToModule = (path: string) => {
  router.push(path)
}

const goToCollection = (_category: string) => {
  router.push('/assessment-resource-collection')
}
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-blue: #667eea;
$primary-dark: #6b46c1;
$bg-color: #f8fafc;

.resource-management-page {
  min-height: 100vh;
  background: $bg-color;
}

.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-weight: 600;
    color: white;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    color: white;
  }
}

// 白色按钮样式（用于头部返回按钮）
.btn-white {
  background: white !important;
  border-color: white !important;
  color: #6b46c1 !important;
  
  &:hover {
    background: #f0f9ff !important;
    border-color: #f0f9ff !important;
    color: #6b46c1 !important;
  }
}

// 自定义主按钮样式
.btn-primary-custom {
  background: #667eea !important;
  border-color: #667eea !important;
  color: white !important;
  
  &:hover {
    background: #6b46c1 !important;
    border-color: #6b46c1 !important;
    color: white !important;
  }
}

// 内容卡片统一样式
.content-card {
  background: white;
  border-radius: 12px;
  
  :deep(.el-card__body) {
    background: white;
  }
}

.content-wrapper {
  padding: 1.5rem;
}

.stats-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #6b46c1;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.clause-card {
  margin-bottom: 1.5rem;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.clause-item {
  display: flex;
  align-items: center;
  padding: 1.25rem;
  margin-bottom: 1rem;
  background: #f9fafb;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: #f3f4f6;
  }

  .clause-number {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    margin-right: 1rem;
  }

  .clause-content {
    flex: 1;

    .clause-title {
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    .clause-desc {
      color: #6b7280;
      font-size: 0.875rem;
    }
  }

  .arrow-icon {
    color: #9ca3af;
  }
}
</style>
