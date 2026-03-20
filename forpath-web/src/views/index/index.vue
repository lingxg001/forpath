<template>
  <div class="dashboard-page">
    <!-- 动态背景 -->
    <div class="bg-animation">
      <div class="bg-gradient"></div>
      <div class="bg-grid"></div>
    </div>
    
    <!-- 页面头部 - Glassmorphism 效果 -->
    <header class="page-header">
      <div class="header-content">
        <div class="header-left">
          <div class="logo-badge">
            <el-icon><FirstAidKit /></el-icon>
          </div>
          <div class="header-text">
            <h1>工作台 <span class="version-tag">V3.0</span></h1>
            <p class="subtitle">{{ userInfoText }}</p>
          </div>
        </div>
        <div class="header-actions">
          <div class="time-display">
            <el-icon><Timer /></el-icon>
            <span>{{ currentTime }}</span>
          </div>
          <el-button class="action-btn" @click="refreshDashboard">
            <el-icon><Refresh /></el-icon>
          </el-button>
          <el-button class="action-btn logout" @click="logout">
            <el-icon><SwitchButton /></el-icon>
          </el-button>
        </div>
      </div>
    </header>
    
    <!-- 主要内容区 -->
    <main class="main-content">
      <!-- 顶部数据看板 - 大型统计卡片 -->
      <section class="stats-section">
        <div class="stat-card primary" @click="$router.push('/specimen')">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><View /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statSpecimens }}</div>
            <div class="stat-label">今日标本</div>
            <div class="stat-trend up">
              <el-icon><ArrowUp /></el-icon> +12%
            </div>
          </div>
        </div>
        
        <div class="stat-card warning" @click="$router.push('/processing-tracking')">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><Timer /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statPending }}</div>
            <div class="stat-label">待处理</div>
            <div class="stat-trend" title="数据每分钟自动刷新">
              <span class="live-dot"></span>每分钟刷新
            </div>
          </div>
        </div>
        
        <div class="stat-card danger" @click="$router.push('/critical-value-management')">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statCritical }}</div>
            <div class="stat-label">危急值</div>
            <div class="stat-alert">需立即处理</div>
          </div>
        </div>
        
        <div class="stat-card success" @click="$router.push('/equipment-management')">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><Tools /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statEquipment }}</div>
            <div class="stat-label">设备运行</div>
            <div class="stat-status">正常</div>
          </div>
        </div>
        
        <div class="stat-card info" @click="$router.push('/personnel-management')">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statPersonnel }}</div>
            <div class="stat-label">在岗人员</div>
            <div class="stat-status">全员在岗</div>
          </div>
        </div>
        
        <div class="stat-card purple" @click="$router.push('/document-management')">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><DocumentChecked /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statDocuments }}</div>
            <div class="stat-label">体系文件</div>
            <div class="stat-trend up">
              <el-icon><ArrowUp /></el-icon> +3
            </div>
          </div>
        </div>
      </section>
      
      <!-- 中间区域 - 左侧图表 + 右侧快捷入口 -->
      <section class="middle-section">
        <!-- 左侧 - 质量指标大屏 -->
        <div class="chart-panel">
          <div class="panel-header">
            <div class="panel-title">
              <el-icon><TrendCharts /></el-icon>
              <span>质量指标监控</span>
            </div>
            <div class="panel-tabs">
              <span class="tab active">月度</span>
              <span class="tab">季度</span>
              <span class="tab">年度</span>
            </div>
          </div>
          <div class="chart-container">
            <div ref="chartRef" class="chart"></div>
          </div>
        </div>
        
        <!-- 右侧 - 快捷入口矩阵 -->
        <div class="quick-access-panel">
          <div class="panel-header">
            <div class="panel-title">
              <el-icon><Grid /></el-icon>
              <span>快捷入口</span>
            </div>
          </div>
          <div class="access-grid">
            <div class="access-item iso" @click="$router.push('/iso15189-wizard')">
              <div class="access-icon">
                <el-icon><Flag /></el-icon>
              </div>
              <div class="access-text">
                <div class="access-title">体系建立</div>
                <div class="access-desc">CNAS向导</div>
              </div>
            </div>
            
            <div class="access-item clause-5" @click="$router.push('/department-management')">
              <div class="access-icon">
                <el-icon><OfficeBuilding /></el-icon>
              </div>
              <div class="access-text">
                <div class="access-title">组织管理</div>
                <div class="access-desc">Clause 5</div>
              </div>
            </div>
            
            <div class="access-item clause-6" @click="$router.push('/resource-management')">
              <div class="access-icon">
                <el-icon><Box /></el-icon>
              </div>
              <div class="access-text">
                <div class="access-title">资源管理</div>
                <div class="access-desc">Clause 6</div>
              </div>
            </div>
            
            <div class="access-item clause-7" @click="$router.push('/inspection-management')">
              <div class="access-icon">
                <el-icon><FirstAidKit /></el-icon>
              </div>
              <div class="access-text">
                <div class="access-title">检验过程</div>
                <div class="access-desc">Clause 7</div>
              </div>
            </div>
            
            <div class="access-item clause-8" @click="$router.push('/document-management')">
              <div class="access-icon">
                <el-icon><DocumentChecked /></el-icon>
              </div>
              <div class="access-text">
                <div class="access-title">管理体系</div>
                <div class="access-desc">Clause 8</div>
              </div>
            </div>
            
            <div class="access-item system" @click="$router.push('/qc-management')">
              <div class="access-icon">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="access-text">
                <div class="access-title">质控管理</div>
                <div class="access-desc">IQC/EQA</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <!-- 底部区域 - 待办事项 + 系统公告 -->
      <section class="bottom-section">
        <!-- 待办事项 -->
        <div class="todo-panel">
          <div class="panel-header">
            <div class="panel-title">
              <el-icon><Bell /></el-icon>
              <span>待办事项</span>
              <el-badge :value="todoList.length" class="todo-badge" />
            </div>
            <el-button link type="primary" size="small">查看全部</el-button>
          </div>
          <div class="todo-list">
            <div 
              v-for="(item, index) in todoList" 
              :key="index" 
              class="todo-card"
              :class="item.type"
              @click="goToTodo(item)"
            >
              <div class="todo-icon">
                <el-icon><component :is="item.icon" /></el-icon>
              </div>
              <div class="todo-content">
                <div class="todo-title">{{ item.title }}</div>
                <div class="todo-desc">{{ item.desc }}</div>
              </div>
              <div class="todo-arrow">
                <el-icon><ArrowRight /></el-icon>
              </div>
            </div>
          </div>
        </div>
        
        <!-- CNAS章节导航 -->
        <div class="clause-panel">
          <div class="panel-header">
            <div class="panel-title">
              <el-icon><Reading /></el-icon>
              <span>CNAS-CL02:2023 章节导航</span>
            </div>
          </div>
          <div class="clause-cards">
            <div class="clause-card clause-4" @click="goToClause('4')">
              <div class="clause-number">04</div>
              <div class="clause-title">通用要求</div>
              <div class="clause-desc">公正性、保密性</div>
            </div>
            <div class="clause-card clause-5" @click="goToClause('5')">
              <div class="clause-number">05</div>
              <div class="clause-title">结构和管理</div>
              <div class="clause-desc">法律实体、组织架构</div>
            </div>
            <div class="clause-card clause-6" @click="goToClause('6')">
              <div class="clause-number">06</div>
              <div class="clause-title">资源要求</div>
              <div class="clause-desc">人员、设备、设施</div>
            </div>
            <div class="clause-card clause-7" @click="goToClause('7')">
              <div class="clause-number">07</div>
              <div class="clause-title">过程要求</div>
              <div class="clause-desc">检验前中后全流程</div>
            </div>
            <div class="clause-card clause-8" @click="goToClause('8')">
              <div class="clause-number">08</div>
              <div class="clause-title">管理体系</div>
              <div class="clause-desc">文件、审核、改进</div>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  House, InfoFilled, Refresh, SwitchButton, FirstAidKit,
  Promotion, User, Tools, View, OfficeBuilding,
  Warning, Bell, EditPen, Reading, TrendCharts,
  List, Lightning, ArrowRight, Timer, Document, 
  CircleCheck, ArrowUp, Grid, Flag, DocumentChecked
} from '@element-plus/icons-vue'

const router = useRouter()
const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

// 当前时间
const currentTime = ref('')
const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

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
  { title: '质控失控处理', desc: '今日有2项质控失控需要处理', type: 'warning', icon: 'Warning', action: '/qc-management' },
  { title: '设备校准提醒', desc: '3台设备即将到期校准', type: 'info', icon: 'Timer', action: '/equipment-management' },
  { title: '待审核报告', desc: '5份病理报告待审核', type: 'success', icon: 'Document', action: '/pathology-report' },
  { title: '文件复审', desc: '5份体系文件待复审', type: 'info', icon: 'CircleCheck', action: '/document-management' },
  { title: '危急值未处理', desc: '1条危急值报告待确认', type: 'danger', icon: 'Bell', action: '/critical-value-management' }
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
    '4': '/document-management',
    '5': '/department-management',
    '6': '/resource-management',
    '7': '/inspection-management',
    '8': '/document-management'
  }
  if (routes[clause]) {
    router.push(routes[clause])
  }
}

// 初始化图表 - 科技感风格
const initChart = () => {
  if (!chartRef.value) return
  
  chart = echarts.init(chartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: '#3b82f6',
      textStyle: { color: '#fff' }
    },
    legend: {
      data: ['室内质控合格率(%)', '室间质评合格率(%)'],
      bottom: 0,
      textStyle: { color: '#64748b' }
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
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisLabel: { color: '#64748b' }
    },
    yAxis: {
      type: 'value',
      min: 90,
      max: 100,
      interval: 2,
      axisLine: { show: false },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)', type: 'dashed' } },
      axisLabel: { color: 'rgba(255,255,255,0.6)' }
    },
    series: [
      {
        name: '室内质控合格率(%)',
        type: 'line',
        data: [98.5, 99.2, 98.8, 99.5, 99.1, 99.3],
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 3,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ])
        },
        itemStyle: { 
          color: '#667eea',
          borderWidth: 2,
          borderColor: '#fff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(102, 126, 234, 0.3)' },
            { offset: 1, color: 'rgba(102, 126, 234, 0.05)' }
          ])
        }
      },
      {
        name: '室间质评合格率(%)',
        type: 'line',
        data: [95, 96, 97, 98, 97, 98],
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        lineStyle: {
          width: 3,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#22c55e' },
            { offset: 1, color: '#10b981' }
          ])
        },
        itemStyle: { 
          color: '#22c55e',
          borderWidth: 2,
          borderColor: '#fff'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(34, 197, 94, 0.3)' },
            { offset: 1, color: 'rgba(34, 197, 94, 0.05)' }
          ])
        }
      }
    ]
  }
  
  chart.setOption(option)
}

onMounted(() => {
  updateTime()
  setInterval(updateTime, 60000)
  initChart()
  window.addEventListener('resize', () => chart?.resize())
})

onUnmounted(() => {
  window.removeEventListener('resize', () => chart?.resize())
  chart?.dispose()
})
</script>

<style scoped lang="scss">
// 原有紫色渐变配色方案
$primary: #5a67d8;
$primary-dark: #6b46c1;
$accent: #0ea5e9;
$success: #22c55e;
$warning: #f59e0b;
$danger: #ef4444;
$purple: #8b5cf6;

// 页面背景 - 浅灰色
.dashboard-page {
  min-height: 100vh;
  background: #f8fafc;
  position: relative;
  overflow-x: hidden;
}

// 背景动画
.bg-animation {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
}

.bg-gradient {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(ellipse at 20% 20%, rgba(102, 126, 234, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 80%, rgba(6, 182, 212, 0.1) 0%, transparent 50%),
    linear-gradient(180deg, #0f172a 0%, #1e293b 100%);
}

.bg-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

// 页面头部 - Glassmorphism 毛玻璃效果
.page-header {
  position: relative;
  z-index: 10;
  background: rgba(15, 23, 42, 0.8);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255,255,255,0.1);
  padding: 1rem 2rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1920px;
  margin: 0 auto;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo-badge {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea 0%, #06b6d4 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 20px rgba(102, 126, 234, 0.4);
  
  .el-icon {
    font-size: 24px;
    color: white;
  }
}

.header-text {
  h1 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: white;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  
  .version-tag {
    font-size: 0.7rem;
    padding: 2px 8px;
    background: rgba(6, 182, 212, 0.2);
    color: #06b6d4;
    border-radius: 4px;
    border: 1px solid rgba(6, 182, 212, 0.3);
  }
  
  .subtitle {
    margin: 0.25rem 0 0 0;
    color: rgba(255,255,255,0.6);
    font-size: 0.9rem;
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.time-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(255,255,255,0.05);
  border-radius: 8px;
  color: rgba(255,255,255,0.7);
  font-size: 0.9rem;
  border: 1px solid rgba(255,255,255,0.1);
  
  .el-icon {
    color: #06b6d4;
  }
}

.action-btn {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.8);
  
  &:hover {
    background: rgba(255,255,255,0.1);
    border-color: rgba(255,255,255,0.2);
    color: white;
  }
  
  &.logout:hover {
    background: rgba(239, 68, 68, 0.2);
    border-color: rgba(239, 68, 68, 0.3);
    color: #ef4444;
  }
}

// 主要内容区
.main-content {
  position: relative;
  z-index: 10;
  padding: 1.5rem 2rem;
  max-width: 1920px;
  margin: 0 auto;
}

// 统计卡片区域 - 玻璃拟态风格
.stats-section {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  position: relative;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  padding: 1.25rem;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
  
  &:hover {
    transform: translateY(-4px);
    border-color: rgba(255,255,255,0.2);
    
    .stat-glow {
      opacity: 0.6;
    }
  }
  
  .stat-glow {
    position: absolute;
    top: -50%;
    left: -50%;
    width: 200%;
    height: 200%;
    opacity: 0.3;
    transition: opacity 0.3s;
    pointer-events: none;
  }
  
  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 1rem;
    
    .el-icon {
      font-size: 24px;
      color: white;
    }
  }
  
  .stat-info {
    position: relative;
    z-index: 1;
  }
  
  .stat-value {
    font-size: 2rem;
    font-weight: 700;
    color: white;
    line-height: 1;
    margin-bottom: 0.25rem;
  }
  
  .stat-label {
    font-size: 0.875rem;
    color: rgba(255,255,255,0.6);
    margin-bottom: 0.5rem;
  }
  
  .stat-trend {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.75rem;
    color: rgba(255,255,255,0.6);
    cursor: help;
    
    &.up {
      color: $success;
    }
    
    .live-dot {
      width: 6px;
      height: 6px;
      background: #22c55e;
      border-radius: 50%;
      animation: pulse-dot 2s ease-in-out infinite;
      box-shadow: 0 0 8px rgba(34, 197, 94, 0.6);
    }
  }
  
  @keyframes pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(0.8); }
  }
  
  .stat-alert {
    font-size: 0.75rem;
    color: #ff6b6b;
    font-weight: 600;
    background: rgba(239, 68, 68, 0.15);
    border: 1px solid rgba(239, 68, 68, 0.3);
    padding: 2px 8px;
    border-radius: 4px;
    display: inline-block;
    text-shadow: 0 0 10px rgba(239, 68, 68, 0.5);
  }
  
  .stat-status {
    font-size: 0.75rem;
    color: $success;
    background: rgba(34, 197, 94, 0.1);
    padding: 2px 8px;
    border-radius: 4px;
    display: inline-block;
  }
  
  // 不同颜色的卡片
  &.primary {
    .stat-glow { background: radial-gradient(circle, rgba(102, 126, 234, 0.4) 0%, transparent 70%); }
    .stat-icon { background: linear-gradient(135deg, $primary 0%, $primary-dark 100%); }
    border-color: rgba(102, 126, 234, 0.3);
  }
  
  &.warning {
    .stat-glow { background: radial-gradient(circle, rgba(245, 158, 11, 0.4) 0%, transparent 70%); }
    .stat-icon { background: linear-gradient(135deg, $warning 0%, #d97706 100%); }
    border-color: rgba(245, 158, 11, 0.3);
  }
  
  &.danger {
    .stat-glow { background: radial-gradient(circle, rgba(239, 68, 68, 0.4) 0%, transparent 70%); }
    .stat-icon { background: linear-gradient(135deg, $danger 0%, #dc2626 100%); }
    border-color: rgba(239, 68, 68, 0.3);
    animation: pulse-danger 2s infinite;
  }
  
  &.success {
    .stat-glow { background: radial-gradient(circle, rgba(34, 197, 94, 0.4) 0%, transparent 70%); }
    .stat-icon { background: linear-gradient(135deg, $success 0%, #16a34a 100%); }
    border-color: rgba(34, 197, 94, 0.3);
  }
  
  &.info {
    .stat-glow { background: radial-gradient(circle, rgba(6, 182, 212, 0.4) 0%, transparent 70%); }
    .stat-icon { background: linear-gradient(135deg, $accent 0%, #0891b2 100%); }
    border-color: rgba(6, 182, 212, 0.3);
  }
  
  &.purple {
    .stat-glow { background: radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%); }
    .stat-icon { background: linear-gradient(135deg, $purple 0%, #7c3aed 100%); }
    border-color: rgba(139, 92, 246, 0.3);
  }
}

@keyframes pulse-danger {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.2); }
  50% { box-shadow: 0 0 20px 5px rgba(239, 68, 68, 0.3); }
}

// 中间区域
.middle-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

// 面板通用样式
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  color: white;
  
  .el-icon {
    color: $accent;
  }
}

.panel-tabs {
  display: flex;
  gap: 0.5rem;
  
  .tab {
    padding: 4px 12px;
    font-size: 0.8rem;
    color: rgba(255,255,255,0.5);
    cursor: pointer;
    border-radius: 6px;
    transition: all 0.2s;
    
    &:hover, &.active {
      color: white;
      background: rgba(102, 126, 234, 0.2);
    }
  }
}

// 图表面板
.chart-panel {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  overflow: hidden;
}

.chart-container {
  padding: 1rem;
  height: 320px;
}

.chart {
  width: 100%;
  height: 100%;
}

// 快捷入口面板
.quick-access-panel {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  overflow: hidden;
}

.access-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  padding: 1rem;
}

.access-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.05);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    border-color: rgba(255,255,255,0.2);
    
    .access-icon {
      transform: scale(1.1);
    }
  }
  
  .access-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.3s;
    
    .el-icon {
      font-size: 20px;
    }
  }
  
  .access-text {
    flex: 1;
  }
  
  .access-title {
    font-size: 0.9rem;
    font-weight: 600;
    color: white;
    margin-bottom: 2px;
  }
  
  .access-desc {
    font-size: 0.75rem;
    color: rgba(255,255,255,0.5);
  }
  
  // 不同类型颜色 - 统一发光边框风格
  &.iso .access-icon { 
    background: rgba(245, 158, 11, 0.15); 
    border: 1px solid rgba(245, 158, 11, 0.4);
    box-shadow: 0 0 15px rgba(245, 158, 11, 0.2);
    .el-icon { color: #fbbf24; }
  }
  &.clause-5 .access-icon { 
    background: rgba(139, 92, 246, 0.15); 
    border: 1px solid rgba(139, 92, 246, 0.4);
    box-shadow: 0 0 15px rgba(139, 92, 246, 0.2);
    .el-icon { color: #a78bfa; }
  }
  &.clause-6 .access-icon { 
    background: rgba(16, 185, 129, 0.15); 
    border: 1px solid rgba(16, 185, 129, 0.4);
    box-shadow: 0 0 15px rgba(16, 185, 129, 0.2);
    .el-icon { color: #34d399; }
  }
  &.clause-7 .access-icon { 
    background: rgba(59, 130, 246, 0.15); 
    border: 1px solid rgba(59, 130, 246, 0.4);
    box-shadow: 0 0 15px rgba(59, 130, 246, 0.2);
    .el-icon { color: #60a5fa; }
  }
  &.clause-8 .access-icon { 
    background: rgba(239, 68, 68, 0.15); 
    border: 1px solid rgba(239, 68, 68, 0.4);
    box-shadow: 0 0 15px rgba(239, 68, 68, 0.2);
    .el-icon { color: #f87171; }
  }
  &.system .access-icon { 
    background: rgba(6, 182, 212, 0.15); 
    border: 1px solid rgba(6, 182, 212, 0.4);
    box-shadow: 0 0 15px rgba(6, 182, 212, 0.2);
    .el-icon { color: #22d3ee; }
  }
}

// 底部区域
.bottom-section {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 1.5rem;
}

// 待办面板
.todo-panel {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  overflow: hidden;
  
  .panel-title {
    .el-icon {
      color: $warning;
    }
  }
}

.todo-badge {
  :deep(.el-badge__content) {
    background: $danger;
  }
}

.todo-list {
  padding: 0.75rem;
}

.todo-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem;
  margin-bottom: 0.5rem;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.05);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255,255,255,0.06);
    transform: translateX(4px);
  }
  
  &.warning { border-left: 3px solid $warning; }
  &.danger { border-left: 3px solid $danger; }
  &.info { border-left: 3px solid $accent; }
  &.success { border-left: 3px solid $success; }
  
  .todo-icon {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255,255,255,0.05);
    
    .el-icon {
      font-size: 18px;
      color: rgba(255,255,255,0.7);
    }
  }
  
  .todo-content {
    flex: 1;
  }
  
  .todo-title {
    font-size: 0.875rem;
    font-weight: 500;
    color: white;
    margin-bottom: 2px;
  }
  
  .todo-desc {
    font-size: 0.75rem;
    color: rgba(255,255,255,0.5);
  }
  
  .todo-arrow {
    color: rgba(255,255,255,0.3);
  }
}

// CNAS章节面板
.clause-panel {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  overflow: hidden;
}

.clause-cards {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.75rem;
  padding: 1rem;
}

.clause-card {
  position: relative;
  padding: 1rem;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  overflow: hidden;
  
  &:hover {
    transform: translateY(-4px);
    
    .clause-number {
      transform: scale(1.1);
    }
  }
  
  .clause-number {
    font-size: 1.75rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    transition: transform 0.3s;
  }
  
  .clause-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: white;
    margin-bottom: 0.25rem;
  }
  
  .clause-desc {
    font-size: 0.7rem;
    color: rgba(255,255,255,0.5);
  }
  
  &.clause-4 {
    border-color: rgba(59, 130, 246, 0.3);
    .clause-number { color: #3b82f6; }
    &:hover { box-shadow: 0 8px 20px rgba(59, 130, 246, 0.2); }
  }
  
  &.clause-5 {
    border-color: rgba(139, 92, 246, 0.3);
    .clause-number { color: #8b5cf6; }
    &:hover { box-shadow: 0 8px 20px rgba(139, 92, 246, 0.2); }
  }
  
  &.clause-6 {
    border-color: rgba(16, 185, 129, 0.3);
    .clause-number { color: #10b981; }
    &:hover { box-shadow: 0 8px 20px rgba(16, 185, 129, 0.2); }
  }
  
  &.clause-7 {
    border-color: rgba(245, 158, 11, 0.3);
    .clause-number { color: #f59e0b; }
    &:hover { box-shadow: 0 8px 20px rgba(245, 158, 11, 0.2); }
  }
  
  &.clause-8 {
    border-color: rgba(239, 68, 68, 0.3);
    .clause-number { color: #ef4444; }
    &:hover { box-shadow: 0 8px 20px rgba(239, 68, 68, 0.2); }
  }
}

// 响应式
@media (max-width: 1400px) {
  .stats-section {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1200px) {
  .middle-section {
    grid-template-columns: 1fr;
  }
  
  .bottom-section {
    grid-template-columns: 1fr;
  }
  
  .clause-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .access-grid {
    grid-template-columns: 1fr;
  }
  
  .clause-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }
  
  .main-content {
    padding: 1rem;
  }
}

@media (max-width: 480px) {
  .stats-section {
    grid-template-columns: 1fr;
  }
  
  .stat-card {
    padding: 1rem;
  }
  
  .clause-cards {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    height: 250px;
  }
  
  .header-text h1 {
    font-size: 1.25rem;
  }
}
</style>
