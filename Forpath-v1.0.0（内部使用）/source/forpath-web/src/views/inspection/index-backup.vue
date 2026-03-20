<template>
  <div class="inspection-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><FirstAidKit /></el-icon>检验过程管理</h3>
        <p>CNAS-CL02:2023 Clause 7 - 检验过程全过程管理</p>
      </div>
      <el-button @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon> 返回
      </el-button>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6" v-for="(stat, index) in statistics" :key="index">
          <el-card class="stat-card" :body-style="{ padding: '20px' }">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-label">{{ stat.label }}</div>
              </div>
              <el-icon class="stat-icon" :size="40" :color="stat.color">
                <component :is="stat.icon" />
              </el-icon>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 过程导航 -->
      <el-card class="process-card">
        <template #header>
          <div class="card-header">
            <span>检验过程流程（Clause 7）</span>
          </div>
        </template>
        <el-steps :active="activeStep" finish-status="success" simple>
          <el-step title="7.1 合同评审" @click="goToStep(0)" />
          <el-step title="7.2 检验前" @click="goToStep(1)" />
          <el-step title="7.3 检验中" @click="goToStep(2)" />
          <el-step title="7.4 检验后" @click="goToStep(3)" />
          <el-step title="7.5 结果报告" @click="goToStep(4)" />
        </el-steps>
      </el-card>

      <!-- 功能模块 -->
      <el-row :gutter="16" class="modules-row">
        <el-col :span="8" v-for="(module, index) in modules" :key="index">
          <el-card class="module-card" :body-style="{ padding: '0' }" @click="goToModule(module.path)">
            <div class="module-content">
              <div class="module-icon" :style="{ background: module.bgColor }">
                <el-icon :size="32" color="white">
                  <component :is="module.icon" />
                </el-icon>
              </div>
              <div class="module-info">
                <div class="module-title">{{ module.title }}</div>
                <div class="module-desc">{{ module.description }}</div>
                <el-tag size="small" :type="module.status">{{ module.statusText }}</el-tag>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 今日待处理 -->
      <el-card class="todo-card">
        <template #header>
          <div class="card-header">
            <span>今日待处理</span>
            <el-button type="primary" size="small">查看全部</el-button>
          </div>
        </template>
        <el-table :data="todoList" stripe>
          <el-table-column prop="type" label="类型" width="120">
            <template #default="{ row }">
              <el-tag :type="row.typeTag">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="content" label="内容" />
          <el-table-column prop="priority" label="优先级" width="100">
            <template #default="{ row }">
              <el-tag :type="row.priority === '高' ? 'danger' : 'warning'">{{ row.priority }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="deadline" label="截止时间" width="150" />
          <el-table-column label="操作" width="120">
            <template #default>
              <el-button type="primary" size="small">处理</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, FirstAidKit } from '@element-plus/icons-vue'
const router = useRouter()
const activeStep = ref(2)

const statistics = [
  { label: '今日标本', value: '128', icon: 'FolderOpened', color: '#409EFF' },
  { label: '待报告', value: '15', icon: 'Files', color: '#E6A23C' },
  { label: '危急值', value: '3', icon: 'Warning', color: '#F56C6C' },
  { label: '已完成', value: '110', icon: 'Check', color: '#67C23A' }
]

const modules = [
  {
    title: '7.1 合同评审',
    description: '检验申请、合同评审、客户沟通',
    icon: 'Document',
    bgColor: '#3b82f6',
    path: '/inspection/customer-requirement',
    status: 'success',
    statusText: '正常'
  },
  {
    title: '7.2 检验前过程',
    description: '标本采集、运送、接收、前处理',
    icon: 'Box',
    bgColor: '#8b5cf6',
    path: '/specimen',
    status: 'success',
    statusText: '正常'
  },
  {
    title: '7.3 检验过程',
    description: '检验执行、质控、结果审核',
    icon: 'Search',
    bgColor: '#10b981',
    path: '/inspection/processing-tracking',
    status: 'warning',
    statusText: '进行中'
  },
  {
    title: '7.4 检验后过程',
    description: '结果审核、报告发布、标本保存',
    icon: 'Files',
    bgColor: '#f59e0b',
    path: '/inspection/pathology-report',
    status: 'info',
    statusText: '待处理'
  },
  {
    title: '7.5 结果报告',
    description: '报告审核、签发、修改',
    icon: 'Document',
    bgColor: '#ec4899',
    path: '/inspection/report-management',
    status: 'success',
    statusText: '正常'
  },
  {
    title: '不符合结果',
    description: '不符合结果管理、样本处置',
    icon: 'Warning',
    bgColor: '#ef4444',
    path: '/inspection/nonconforming-results',
    status: 'danger',
    statusText: '需关注'
  }
]

const todoList = [
  { type: '危急值', typeTag: 'danger', content: '血钾 > 6.5 mmol/L 报告待处理', priority: '高', deadline: '10分钟内' },
  { type: '报告审核', typeTag: 'primary', content: '病理报告待审核', priority: '中', deadline: '今日 17:00' },
  { type: '质控失控', typeTag: 'warning', content: 'WBC 质控2SD警告', priority: '高', deadline: '立即处理' }
]

const goToStep = (step: number) => {
  activeStep.value = step
}

const goToModule = (path: string) => {
  router.push(path)
}
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.inspection-management-page {
  min-height: 100vh;
  background: #f8fafc;
}

// 页面头部 - Cleveland Clinic 风格
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-weight: 600;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.9;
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
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }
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

.process-card {
  margin-bottom: 1.5rem;

  .card-header {
    font-weight: 600;
  }
}

.modules-row {
  margin-bottom: 1.5rem;
}

.module-card {
  cursor: pointer;
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  margin-bottom: 1rem;

  &:hover {
    transform: translateY(-2px);
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
  }

  .module-content {
    display: flex;
    padding: 1.5rem;
  }

  .module-icon {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 1rem;
  }

  .module-info {
    flex: 1;

    .module-title {
      font-weight: 600;
      font-size: 1.1rem;
      margin-bottom: 0.5rem;
    }

    .module-desc {
      color: #6b7280;
      font-size: 0.875rem;
      margin-bottom: 0.75rem;
    }
  }
}

.todo-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
  }
}
</style>
