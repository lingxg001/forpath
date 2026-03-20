<template>
  <div class="dashboard-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><House /></el-icon>工作台</h3>
        <p id="userInfoText">{{ userInfoText }}</p>
        <p class="small mt-1 opacity-75"><el-icon><InfoFilled /></el-icon> CNAS-CL02:2023《医学实验室质量和能力认可准则》</p>
      </div>
      <div>
        <el-button type="default" @click="refreshDashboard">
          <el-icon><Refresh /></el-icon> 刷新数据
        </el-button>
        <el-button type="default" class="ms-2" @click="logout">
          <el-icon><SwitchButton /></el-icon> 退出登录
        </el-button>
      </div>
    </div>
    
    <!-- 内容区 -->
    <div class="p-4">
      <!-- 欢迎横幅 -->
      <div class="welcome-banner">
        <el-row align="middle">
          <el-col :md="16">
            <h5 class="mb-2"><el-icon class="me-2"><FirstAidKit /></el-icon>病理科质量管理系统</h5>
            <p class="mb-0 text-muted">本系统依据CNAS-CL02:2023《医学实验室质量和能力认可准则》构建，覆盖第4-8章全部要求。</p>
          </el-col>
          <el-col :md="8" class="mt-3 mt-md-0">
            <div class="clause-nav">
              <div class="clause-item clause-4" @click="goToClause('4')">第4章<span>通用要求</span></div>
              <div class="clause-item clause-5" @click="goToClause('5')">第5章<span>结构和管理</span></div>
              <div class="clause-item clause-6" @click="goToClause('6')">第6章<span>资源要求</span></div>
              <div class="clause-item clause-7" @click="goToClause('7')">第7章<span>过程要求</span></div>
              <div class="clause-item clause-8" @click="goToClause('8')">第8章<span>管理体系</span></div>
            </div>
          </el-col>
        </el-row>
      </div>
      
      <!-- 核心模块快捷入口 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :md="6" :lg="6">
          <div class="module-card" @click="$router.push('/iso15189-wizard')">
            <div class="module-icon bg-primary">
              <el-icon><Promotion /></el-icon>
            </div>
            <div class="module-title">体系建立向导</div>
            <div class="module-desc">快速建立CNAS-CL02:2023质量体系</div>
            <el-tag type="primary" effect="light">推荐</el-tag>
          </div>
        </el-col>
        <el-col :md="6" :lg="6">
          <div class="module-card" @click="$router.push('/personnel')">
            <div class="module-icon bg-success">
              <el-icon><User /></el-icon>
            </div>
            <div class="module-title">人员管理</div>
            <div class="module-desc">Clause 6.2 人员档案与授权管理</div>
            <el-tag type="success" effect="light">6.2</el-tag>
          </div>
        </el-col>
        <el-col :md="6" :lg="6">
          <div class="module-card" @click="$router.push('/equipment')">
            <div class="module-icon bg-info">
              <el-icon><Tools /></el-icon>
            </div>
            <div class="module-title">设备管理</div>
            <div class="module-desc">Clause 6.4 设备校准与维护</div>
            <el-tag type="info" effect="light">6.4</el-tag>
          </div>
        </el-col>
        <el-col :md="6" :lg="6">
          <div class="module-card" @click="$router.push('/specimen')">
            <div class="module-icon bg-warning">
              <el-icon><View /></el-icon>
            </div>
            <div class="module-title">检验过程</div>
            <div class="module-desc">Clause 7.2-7.4 检验全流程管理</div>
            <el-tag type="warning" effect="light">7</el-tag>
          </div>
        </el-col>
      </el-row>
      
      <!-- 今日统计 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :md="4" :lg="4">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statSpecimens }}</div>
            <div class="stat-label">今日标本</div>
          </div>
        </el-col>
        <el-col :md="4" :lg="4">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statPending }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </el-col>
        <el-col :md="4" :lg="4">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statCritical }}</div>
            <div class="stat-label">危急值</div>
          </div>
        </el-col>
        <el-col :md="4" :lg="4">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statEquipment }}</div>
            <div class="stat-label">设备数量</div>
          </div>
        </el-col>
        <el-col :md="4" :lg="4">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statPersonnel }}</div>
            <div class="stat-label">人员数量</div>
          </div>
        </el-col>
        <el-col :md="4" :lg="4">
          <div class="stat-card border-secondary">
            <div class="stat-value">{{ statDocuments }}</div>
            <div class="stat-label">体系文件</div>
          </div>
        </el-col>
      </el-row>
      
      <!-- 快捷操作 -->
      <div class="content-card mb-4">
        <div class="card-header">
          <el-icon><Lightning /></el-icon> 快捷操作
        </div>
        <div class="card-body text-center">
          <button class="quick-action-btn btn-clause5" @click="$router.push('/department')">
            <el-icon><OfficeBuilding /></el-icon> 组织管理
          </button>
          <button class="quick-action-btn btn-clause6" @click="$router.push('/resource')">
            <el-icon><Folder /></el-icon> 资源管理
          </button>
          <button class="quick-action-btn btn-clause7" @click="$router.push('/inspection')">
            <el-icon><View /></el-icon> 检验过程
          </button>
          <button class="quick-action-btn btn-clause8" @click="$router.push('/document')">
            <el-icon><FirstAidKit /></el-icon> 管理体系
          </button>
          <button class="quick-action-btn btn-system" @click="$router.push('/nonconformity')">
            <el-icon><Warning /></el-icon> 不符合项
          </button>
          <button class="quick-action-btn btn-system" @click="$router.push('/complaint')">
            <el-icon><Bell /></el-icon> 投诉处理
          </button>
          <button class="quick-action-btn btn-clause6" @click="$router.push('/reagent')">
            <el-icon><EditPen /></el-icon> 试剂耗材
          </button>
          <button class="quick-action-btn btn-clause5" @click="$router.push('/quick-start-guide')">
            <el-icon><Reading /></el-icon> 入门指南
          </button>
        </div>
      </div>
      
      <!-- 图表和待办事项 -->
      <el-row :gutter="16">
        <!-- 质量指标趋势 -->
        <el-col :lg="16">
          <div class="content-card h-100">
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon> 质量指标趋势（近6个月）
            </div>
            <div class="card-body">
              <div ref="chartRef" class="chart-container"></div>
            </div>
          </div>
        </el-col>
        
        <!-- 待办事项 -->
        <el-col :lg="8">
          <div class="content-card h-100">
            <div class="card-header">
              <el-icon><List /></el-icon> 待办事项
            </div>
            <div class="card-body p-0">
              <div class="todo-list">
                <div v-for="(item, index) in todoList" :key="index" class="todo-item" @click="goToTodo(item)">
                  <div class="todo-icon" :class="item.type">
                    <el-icon><component :is="item.icon" /></el-icon>
                  </div>
                  <div class="todo-content">
                    <div class="todo-title">{{ item.title }}</div>
                    <div class="todo-desc">{{ item.desc }}</div>
                  </div>
                  <el-icon class="text-muted"><ArrowRight /></el-icon>
                </div>
                <div v-if="todoList.length === 0" class="text-center text-muted py-4">
                  暂无待办事项
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  House, InfoFilled, Refresh, SwitchButton, FirstAidKit,
  Promotion, User, Tools, View, OfficeBuilding, Folder,
  Warning, Bell, EditPen, Reading, TrendCharts,
  List, Lightning, ArrowRight, Timer, Document, CircleCheck
} from '@element-plus/icons-vue'

const router = useRouter()
const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

// 用户信息
const userInfoText = ref('欢迎回来，张主任（科主任）')

// 统计数据
const statSpecimens = ref('45')
const statPending = ref('20')
const statCritical = ref('3')
const statEquipment = ref('28')
const statPersonnel = ref('15')
const statDocuments = ref('128')

// 待办事项
const todoList = ref([
  { title: '质控失控处理', desc: '今日有2项质控失控需要处理', type: 'warning', icon: 'Warning', action: '/qc' },
  { title: '设备校准提醒', desc: '3台设备即将到期校准', type: 'info', icon: 'Timer', action: '/equipment' },
  { title: '待审核报告', desc: '5份病理报告待审核', type: 'success', icon: 'Document', action: '/inspection' },
  { title: '文件复审', desc: '5份体系文件待复审', type: 'info', icon: 'CircleCheck', action: '/document' },
  { title: '危急值未处理', desc: '1条危急值报告待确认', type: 'danger', icon: 'Bell', action: '/critical-value' }
])

// 跳转到待办
const goToTodo = (item: any) => {
  router.push(item.action)
}

// 刷新仪表盘
const refreshDashboard = () => {
  ElMessage.success('数据已刷新')
}

// 退出登录
const logout = () => {
  router.push('/login')
}

// 跳转到章节
const goToClause = (clause: string) => {
  const routes: Record<string, string> = {
    '4': '/document',
    '5': '/department',
    '6': '/resource',
    '7': '/inspection',
    '8': '/document/system'
  }
  if (routes[clause]) {
    router.push(routes[clause])
  }
}

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  chart = echarts.init(chartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['室内质控合格率(%)', '室间质评合格率(%)'],
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value',
      min: 80,
      max: 100
    },
    series: [
      {
        name: '室内质控合格率(%)',
        type: 'line',
        data: [98.5, 99.2, 98.8, 99.5, 99.1, 99.3],
        borderColor: '#667eea',
        backgroundColor: 'rgba(14, 165, 233, 0.1)',
        tension: 0.4,
        fill: true,
        itemStyle: { color: '#667eea' },
        areaStyle: { color: 'rgba(14, 165, 233, 0.1)' }
      },
      {
        name: '室间质评合格率(%)',
        type: 'line',
        data: [95, 96, 97, 98, 97, 98],
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        tension: 0.4,
        fill: true,
        itemStyle: { color: '#22c55e' },
        areaStyle: { color: 'rgba(34, 197, 94, 0.1)' }
      }
    ]
  }
  
  chart.setOption(option)
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', () => chart?.resize())
})

onUnmounted(() => {
  window.removeEventListener('resize', () => chart?.resize())
  chart?.dispose()
})
</script>

<style scoped lang="scss">
// 参考 Tomcat 项目样式
.dashboard-page {
  min-height: 100vh;
  background: #f8fafc;
}

// 页面头部 - 天蓝色渐变
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  
  h3 {
    margin: 0;
    font-weight: 600;
    font-size: 1.5rem;
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  
  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }
  
  .small {
    font-size: 0.875rem;
    opacity: 0.8;
    margin-top: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .el-button {
    background: white;
    border: none;
    color: #667eea;
    font-weight: 500;
    
    &:hover {
      background: #f0f9ff;
      color: #6b46c1;
    }
  }
}

.p-4 {
  padding: 1.5rem;
}

// 欢迎横幅
.welcome-banner {
  background: linear-gradient(135deg, #f0f9ff 0%, #ede9fe 100%);
  border: 1px solid #ddd6fe;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  
  h5 {
    margin: 0 0 0.5rem 0;
    font-weight: 600;
    color: #1e293b;
    font-size: 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    .el-icon {
      color: #667eea;
    }
  }
  
  .text-muted {
    color: #64748b;
    font-size: 0.9rem;
    margin: 0;
  }
}

// 章节导航
.clause-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.clause-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 12px;
  background: linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%);
  border-radius: 10px;
  border: 2px solid #ede9fe;
  font-size: 0.8rem;
  font-weight: 600;
  color: #0369a1;
  min-width: 70px;
  text-align: center;
  transition: all 0.3s ease;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(14, 165, 233, 0.2);
    border-color: #667eea;
  }
  
  span {
    font-size: 0.7rem;
    font-weight: 400;
    color: #64748b;
    margin-top: 2px;
  }
}

.clause-4 { border-left: 3px solid #3b82f6; }
.clause-5 { border-left: 3px solid #8b5cf6; }
.clause-6 { border-left: 3px solid #10b981; }
.clause-7 { border-left: 3px solid #f59e0b; }
.clause-8 { border-left: 3px solid #ef4444; }

// 模块卡片
.module-card {
  background: white;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  padding: 1.5rem;
  text-align: center;
  transition: all 0.3s ease;
  cursor: pointer;
  height: 100%;
  
  &:hover {
    border-color: #667eea;
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(14, 165, 233, 0.15);
  }
  
  .el-tag {
    margin-top: 0.5rem;
  }
}

.module-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  font-size: 28px;
  color: white;
  
  &.bg-primary { background: #667eea; }
  &.bg-success { background: #22c55e; }
  &.bg-info { background: #06b6d4; }
  &.bg-warning { background: #f59e0b; }
}

.module-title {
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.module-desc {
  font-size: 0.875rem;
  color: #64748b;
  margin-bottom: 1rem;
}

// 统计卡片 - 单左边框（参考Tomcat样式）
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border-left: 4px solid;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(0,0,0,0.12);
  }
  
  &.border-primary { border-left-color: #667eea; }
  &.border-success { border-left-color: #22c55e; }
  &.border-warning { border-left-color: #f59e0b; }
  &.border-danger { border-left-color: #ef4444; }
  &.border-info { border-left-color: #06b6d4; }
  &.border-secondary { border-left-color: #64748b; }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #64748b;
  font-size: 0.875rem;
}

// 内容卡片
.content-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  overflow: hidden;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.12);
  }
}

.card-header {
  background: #f8fafc;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  font-weight: 600;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-body {
  padding: 1.25rem;
}

.card-body.p-0 {
  padding: 0;
}

// 快捷操作按钮
.quick-action-btn {
  padding: 0.75rem 1.25rem;
  border-radius: 10px;
  border: none;
  color: white;
  font-weight: 500;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin: 0.375rem;
  height: 44px;
  min-width: 110px;
  font-size: 0.85rem;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    opacity: 0.9;
  }
  
  &.btn-clause5 { background: #8b5cf6; }
  &.btn-clause6 { background: #667eea; }
  &.btn-clause7 { background: #22c55e; }
  &.btn-clause8 { background: #f59e0b; }
  &.btn-system { background: #64748b; }
}

.text-center {
  text-align: center;
}

.chart-container {
  height: 300px;
}

// 待办事项
.todo-list {
  .todo-item {
    display: flex;
    align-items: center;
    padding: 0.875rem 1rem;
    border-bottom: 1px solid #e2e8f0;
    transition: background 0.2s;
    cursor: pointer;
    
    &:hover {
      background: #f8fafc;
    }
    
    &:last-child {
      border-bottom: none;
    }
  }
  
  .todo-icon {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.25rem;
    margin-right: 1rem;
    
    &.warning { background: #fef3c7; color: #b45309; }
    &.danger { background: #fee2e2; color: #991b1b; }
    &.info { background: #dbeafe; color: #1e40af; }
    &.success { background: #d1fae5; color: #065f46; }
  }
  
  .todo-content {
    flex: 1;
  }
  
  .todo-title {
    font-weight: 500;
    color: #1e293b;
    margin-bottom: 0.25rem;
    font-size: 0.9rem;
  }
  
  .todo-desc {
    font-size: 0.8rem;
    color: #64748b;
  }
}

.text-muted {
  color: #64748b;
}

.py-4 {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}

.h-100 {
  height: 100%;
}

.me-2 {
  margin-right: 0.5rem;
}

.ms-2 {
  margin-left: 0.5rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

.mt-1 {
  margin-top: 0.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

.mb-0 {
  margin-bottom: 0;
}

.mb-2 {
  margin-bottom: 0.5rem;
}
</style>
