<template>
  <div class="processing-tracking-page">
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><View /></el-icon>7.3 检测过程跟踪</h3>
        <p>CNAS-CL02:2023 Clause 7.3 - 检测过程实时监控</p>
      </div>
      <el-button @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon> 返回
      </el-button>
    </div>

    <div class="content-wrapper">
      <!-- 实时统计 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="4" v-for="(stat, index) in realTimeStats" :key="index">
          <el-card class="stat-card" :class="stat.type">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 过程跟踪 -->
      <el-card>
        <template #header>
          <div class="card-header">
            <span>检测过程实时跟踪</span>
            <div>
              <el-input
                v-model="searchKey"
                placeholder="搜索标本号/患者"
                style="width: 200px"
                clearable
              />
              <el-button type="primary" class="ms-2" @click="refresh">
                <el-icon><Refresh /></el-icon> 刷新
              </el-button>
            </div>
          </div>
        </template>

        <el-table :data="trackingList" stripe>
          <el-table-column prop="specimenNo" label="标本号" width="140" />
          <el-table-column prop="patient" label="患者" width="100" />
          <el-table-column prop="testItem" label="检测项目" min-width="150" />
          <el-table-column prop="currentStep" label="当前步骤" width="120">
            <template #default="{ row }">
              <el-tag :type="getStepType(row.currentStep)">{{ row.currentStep }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="操作人" width="100" />
          <el-table-column prop="startTime" label="开始时间" width="160" />
          <el-table-column prop="duration" label="耗时" width="100" />
          <el-table-column label="进度" width="200">
            <template #default="{ row }">
              <el-progress :percentage="row.progress" :status="row.progress === 100 ? 'success' : ''" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft, View } from '@element-plus/icons-vue'
const searchKey = ref('')

const realTimeStats = reactive([
  { value: 23, label: '等待处理', type: 'warning' },
  { value: 15, label: '前处理中', type: 'primary' },
  { value: 8, label: '检验中', type: 'success' },
  { value: 12, label: '审核中', type: 'info' },
  { value: 45, label: '已完成', type: 'success' },
  { value: 2, label: '危急值', type: 'danger' }
])

const trackingList = ref([
  { specimenNo: 'S202603001', patient: '张三', testItem: '血常规', currentStep: '检验中', operator: '李技师', startTime: '2026-03-12 09:30', duration: '15分钟', progress: 65 },
  { specimenNo: 'S202603002', patient: '李四', testItem: '生化全套', currentStep: '前处理', operator: '王技师', startTime: '2026-03-12 09:35', duration: '10分钟', progress: 30 },
  { specimenNo: 'S202603003', patient: '赵五', testItem: '尿常规', currentStep: '已完成', operator: '李技师', startTime: '2026-03-12 09:20', duration: '25分钟', progress: 100 }
])

const getStepType = (step: string) => {
  const map: Record<string, string> = {
    '等待处理': 'info',
    '前处理': 'warning',
    '检验中': 'primary',
    '审核中': 'warning',
    '已完成': 'success'
  }
  return map[step] || 'info'
}

const refresh = () => {
  ElMessage.success('已刷新')
}

const viewDetail = (row: any) => {
  ElMessage.info('查看: ' + row.specimenNo)
}
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.processing-tracking-page {
  min-height: 100vh;
  background: #f8fafc;
}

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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.ms-2 {
  margin-left: 0.5rem;
}
</style>
