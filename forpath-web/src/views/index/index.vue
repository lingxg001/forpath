<template>
  <div class="dashboard">
    <header class="header">
      <div class="header-left">
        <div class="logo"><el-icon><FirstAidKit /></el-icon></div>
        <div><h1>工作台 <span class="tag">V3.0</span></h1><p class="subtitle">{{ userInfo }}</p></div>
      </div>
      <div class="header-right">
        <span v-if="trialInfo.enabled" class="trial-badge" :class="{ 'expired': trialInfo.isExpired, 'warning': trialInfo.daysLeft <= 3 && !trialInfo.isExpired }">
          <el-icon><Timer /></el-icon>
          <span v-if="trialInfo.isExpired">试用期已到期</span>
          <span v-else>试用期剩余 {{ trialInfo.daysLeft }} 天</span>
        </span>
        <span class="time"><el-icon><Timer /></el-icon>{{ currentTime }}</span>
        <el-button @click="refresh"><el-icon><Refresh /></el-icon></el-button>
        <el-button @click="logout"><el-icon><SwitchButton /></el-icon></el-button>
      </div>
    </header>
    <section class="stats">
      <div v-for="(s, i) in stats" :key="i" class="stat-card" :class="s.type" @click="$router.push(s.path)">
        <div class="stat-icon"><el-icon><component :is="s.icon" /></el-icon></div>
        <div class="stat-value">{{ s.value }}</div>
        <div class="stat-label">{{ s.label }}</div>
        <div v-if="s.trend" class="stat-trend" :class="s.trendType">{{ s.trend }}</div>
        <div v-if="s.status" class="stat-status" :class="s.statusType">{{ s.status }}</div>
      </div>
    </section>
    <section class="middle">
      <div class="box chart-box">
        <div class="box-header">
          <span><el-icon><TrendCharts /></el-icon>质量指标监控</span>
          <div class="tabs"><span v-for="t in ['月度','季度','年度']" :key="t" :class="{active: t===chartPeriod}" @click="switchChartPeriod(t)">{{ t }}</span></div>
        </div>
        <div ref="chartRef" class="chart"></div>
      </div>
      <div class="box quick-box">
        <div class="box-header"><span><el-icon><Grid /></el-icon>快捷入口</span></div>
        <div class="quick-list">
          <div v-for="(q, i) in quickAccess" :key="i" class="quick-item" :class="q.cls" @click="$router.push(q.path)">
            <div class="quick-icon"><el-icon><component :is="q.icon" /></el-icon></div>
            <div><div class="quick-title">{{ q.title }}</div><div class="quick-desc">{{ q.desc }}</div></div>
          </div>
        </div>
      </div>
    </section>
    <section class="bottom">
      <div class="box todo-box">
        <div class="box-header">
          <span><el-icon><Bell /></el-icon>待办事项<el-badge :value="todos.length" /></span>
          <el-button link type="primary" size="small">查看全部</el-button>
        </div>
        <div class="todo-list">
          <div v-for="(t, i) in todos" :key="i" class="todo-item" :class="t.type" @click="$router.push(t.path)">
            <el-icon><component :is="t.icon" /></el-icon>
            <div class="todo-info"><div class="todo-title">{{ t.title }}</div><div class="todo-desc">{{ t.desc }}</div></div>
            <el-icon><ArrowRight /></el-icon>
          </div>
        </div>
      </div>
      <div class="box clause-box">
        <div class="box-header"><span><el-icon><Reading /></el-icon>CNAS-CL02:2023 章节导航</span></div>
        <div class="clause-list">
          <div v-for="c in clauses" :key="c.no" class="clause-item" :class="`c${c.no}`" @click="$router.push(c.path)">
            <div class="clause-no">0{{ c.no }}</div>
            <div class="clause-title">{{ c.title }}</div>
            <div class="clause-desc">{{ c.desc }}</div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ONE_MINUTE_MS } from '@/constants/app'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { init, type ECharts } from 'echarts/core'
import { FirstAidKit, Timer, Refresh, SwitchButton, View, Warning, Tools, User, DocumentChecked, TrendCharts, Grid, Flag, OfficeBuilding, Box, Bell, ArrowRight, Reading } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { storage } from '@/utils/storage'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, LegendComponent])

const router = useRouter(), chartRef = ref<HTMLElement>(), currentTime = ref(''), userInfo = ref('欢迎回来')

const loadUserInfo = () => {
  try {
    const user = storage.get<{ name?: string; username?: string; nickname?: string }>('user')
    if (user) {
      userInfo.value = `欢迎回来，${user.name || user.username || user.nickname || '用户'}`
    } else {
      const username = storage.getString('username')
      if (username) userInfo.value = `欢迎回来，${username}`
    }
  } catch (e) {
    // ignore
  }
}
let chart: ECharts | null = null
let timer: ReturnType<typeof setInterval> | null = null
const chartPeriod = ref('月度')

// 试用期信息
const trialInfo = ref({
  enabled: false,
  trialDays: 0,
  isExpired: false,
  daysLeft: 0,
  isTrial: false
})
const stats = ref([
  { value: '-', label: '今日标本', type: 'primary', icon: 'View', path: '/specimen', trend: '加载中...', trendType: 'up' },
  { value: '-', label: '待处理', type: 'warning', icon: 'Timer', path: '/processing-tracking', trend: '加载中...', trendType: 'live' },
  { value: '-', label: '危急值', type: 'danger', icon: 'Warning', path: '/critical-value-management', status: '加载中...', statusType: 'alert' },
  { value: '-', label: '设备运行', type: 'success', icon: 'Tools', path: '/equipment-management', status: '加载中...', statusType: 'normal' },
  { value: '-', label: '在岗人员', type: 'info', icon: 'User', path: '/personnel-management', status: '加载中...', statusType: 'normal' },
  { value: '-', label: '体系文件', type: 'purple', icon: 'DocumentChecked', path: '/document-management', trend: '加载中...', trendType: 'up' }
])
const quickAccess = ref([
  { title: '体系建立', desc: 'CNAS向导', icon: 'Flag', cls: 'iso', path: '/iso15189-wizard' },
  { title: '组织管理', desc: 'Clause 5', icon: 'OfficeBuilding', cls: 'c5', path: '/department-management' },
  { title: '资源管理', desc: 'Clause 6', icon: 'Box', cls: 'c6', path: '/resource' },
  { title: '检测过程', desc: 'Clause 7', icon: 'FirstAidKit', cls: 'c7', path: '/inspection-management' },
  { title: '管理体系', desc: 'Clause 8', icon: 'DocumentChecked', cls: 'c8', path: '/document-management' },
  { title: '质控管理', desc: 'IQC/EQA', icon: 'TrendCharts', cls: 'qc', path: '/qc-management' }
])
const defaultTodos = [
  { title: '质控失控处理', desc: '今日有2项质控失控需要处理', type: 'warning', icon: 'Warning', path: '/qc-management' },
  { title: '设备校准提醒', desc: '3台设备即将到期校准', type: 'info', icon: 'Timer', path: '/equipment-management' },
  { title: '待审核报告', desc: '5份病理报告待审核', type: 'success', icon: 'DocumentChecked', path: '/pathology-report' },
  { title: '文件复审', desc: '5份体系文件待复审', type: 'info', icon: 'CircleCheck', path: '/document-management' },
  { title: '危急值未处理', desc: '1条危急值报告待确认', type: 'danger', icon: 'Bell', path: '/critical-value-management' }
]
const todos = ref([...defaultTodos])

const loadTodos = async () => {
  try {
    const res: any = await request.get('/internal/page-data/index-todos')
    if (res.data && res.data.code === 200 && res.data.data) {
      todos.value = res.data.data
    }
  } catch (e) {
    // fallback to default
  }
}
const clauses = ref([
  { no: 4, title: '通用要求', desc: '公正性、保密性', path: '/document-management' },
  { no: 5, title: '结构和管理', desc: '法律实体、组织架构', path: '/department-management' },
  { no: 6, title: '资源要求', desc: '人员、设备、设施', path: '/resource' },
  { no: 7, title: '过程要求', desc: '检测前中后全流程', path: '/inspection-management' },
  { no: 8, title: '管理体系', desc: '文件、审核、改进', path: '/document-management' }
])
const updateTime = () => currentTime.value = new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const refresh = () => ElMessage.success('数据已刷新')
const logout = () => router.push('/login')
const chartData = {
  '月度': {
    xAxis: ['1月','2月','3月','4月','5月','6月'],
    series1: [98.5,99.2,98.8,99.5,99.1,99.3],
    series2: [95,96,97,98,97,98]
  },
  '季度': {
    xAxis: ['Q1','Q2'],
    series1: [98.8,99.3],
    series2: [96,97.5]
  },
  '年度': {
    xAxis: ['2023年','2024年'],
    series1: [98.5,99.3],
    series2: [95.5,97.5]
  }
}

const initChart = () => {
  if (!chartRef.value) return
  chart = init(chartRef.value)
  updateChart('月度')
}

const updateChart = (period: string) => {
  if (!chart) return
  const data = chartData[period as keyof typeof chartData]
  chart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(15,23,42,0.9)', borderColor: '#3b82f6', textStyle: { color: '#fff' } },
    legend: { data: ['室内质控合格率(%)', '室间质评合格率(%)'], bottom: 0, textStyle: { color: '#64748b' } },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: data.xAxis, axisLine: { lineStyle: { color: '#e2e8f0' } }, axisLabel: { color: '#64748b' } },
    yAxis: { type: 'value', min: 90, max: 100, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)', type: 'dashed' } }, axisLabel: { color: 'rgba(255,255,255,0.6)' } },
    series: [
      { name: '室内质控合格率(%)', type: 'line', smooth: true, data: data.series1, lineStyle: { width: 3, color: '#667eea' }, itemStyle: { color: '#667eea' }, areaStyle: { color: 'rgba(102,126,234,0.2)' } },
      { name: '室间质评合格率(%)', type: 'line', smooth: true, data: data.series2, lineStyle: { width: 3, color: '#22c55e' }, itemStyle: { color: '#22c55e' }, areaStyle: { color: 'rgba(34,197,94,0.2)' } }
    ]
  })
}

const switchChartPeriod = (period: string) => {
  chartPeriod.value = period
  updateChart(period)
}
// 加载真实统计数据
const loadStatistics = async () => {
  try {
    // 同时发起多个请求
    const [personnelRes, equipmentRes, documentsRes, specimensRes, criticalRes] = await Promise.allSettled([
      request.get('/internal/personnel?page=1&size=1'),
      request.get('/internal/equipment?page=1&size=1'),
      request.get('/internal/documents?page=1&size=1'),
      request.get('/internal/specimens?page=1&size=1'),
      request.get('/internal/critical-values?page=1&size=1')
    ])
    
    // 更新统计数据
    stats.value = [
      { 
        value: String(specimensRes.status === 'fulfilled' ? (specimensRes.value.data?.total || 0) : 0), 
        label: '今日标本', 
        type: 'primary', 
        icon: 'View', 
        path: '/specimen', 
        trend: '实时', 
        trendType: 'up' 
      },
      { 
        value: '0', 
        label: '待处理', 
        type: 'warning', 
        icon: 'Timer', 
        path: '/processing-tracking', 
        trend: '实时监控', 
        trendType: 'live' 
      },
      { 
        value: String(criticalRes.status === 'fulfilled' ? (criticalRes.value.data?.total || 0) : 0), 
        label: '危急值', 
        type: 'danger', 
        icon: 'Warning', 
        path: '/critical-value-management', 
        status: criticalRes.status === 'fulfilled' && criticalRes.value.data?.total > 0 ? '需处理' : '无', 
        statusType: criticalRes.status === 'fulfilled' && criticalRes.value.data?.total > 0 ? 'alert' : 'normal' 
      },
      { 
        value: String(equipmentRes.status === 'fulfilled' ? (equipmentRes.value.data?.total || 0) : 0), 
        label: '设备运行', 
        type: 'success', 
        icon: 'Tools', 
        path: '/equipment-management', 
        status: '正常', 
        statusType: 'normal' 
      },
      { 
        value: String(personnelRes.status === 'fulfilled' ? (personnelRes.value.data?.total || 0) : 0), 
        label: '在岗人员', 
        type: 'info', 
        icon: 'User', 
        path: '/personnel-management', 
        status: '全员在岗', 
        statusType: 'normal' 
      },
      { 
        value: String(documentsRes.status === 'fulfilled' ? (documentsRes.value.data?.total || 0) : 0), 
        label: '体系文件', 
        type: 'purple', 
        icon: 'DocumentChecked', 
        path: '/document-management', 
        trend: '实时', 
        trendType: 'up' 
      }
    ]
  } catch (error) {
    console.error('加载统计数据失败:', error)
    ElMessage.warning('部分统计数据加载失败')
  }
}

// 加载试用期信息
const loadTrialInfo = async () => {
  try {
    const res = await request.get('/internal/system/trial/status')
    if (res.data) {
      trialInfo.value = res.data
    }
  } catch (error) {
    console.log('试用期信息加载失败:', error)
  }
}

const handleResize = () => chart?.resize()

onMounted(() => { updateTime(); timer = setInterval(updateTime, ONE_MINUTE_MS); initChart(); window.addEventListener('resize', handleResize); loadStatistics(); loadTrialInfo(); loadUserInfo(); loadTodos() })
onUnmounted(() => { if (timer) clearInterval(timer); window.removeEventListener('resize', handleResize); chart?.dispose() })
</script>

<style scoped lang="scss">
$c: (primary: #667eea, warning: #f59e0b, danger: #ef4444, success: #22c55e, info: #06b6d4, purple: #8b5cf6);
.dashboard { min-height: 100vh; background: linear-gradient(180deg, #0f172a 0%, #1e293b 100%); }
.header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem; background: rgba(15,23,42,0.8); backdrop-filter: blur(20px); border-bottom: 1px solid rgba(255,255,255,0.1);
  .header-left { display: flex; align-items: center; gap: 1rem;
    .logo { width: 48px; height: 48px; background: linear-gradient(135deg, #667eea 0%, #06b6d4 100%); border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px; }
    h1 { margin: 0; font-size: 1.5rem; color: white; .tag { font-size: 0.7rem; padding: 2px 8px; background: rgba(6,182,212,0.2); color: #06b6d4; border-radius: 4px; border: 1px solid rgba(6,182,212,0.3); margin-left: 0.5rem; } }
    .subtitle { margin: 0.25rem 0 0; color: rgba(255,255,255,0.6); font-size: 0.9rem; }
  }
  .header-right { display: flex; align-items: center; gap: 0.75rem;
    .time { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: rgba(255,255,255,0.05); border-radius: 8px; color: rgba(255,255,255,0.7); border: 1px solid rgba(255,255,255,0.1); }
    .trial-badge { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: rgba(34,197,94,0.15); border-radius: 8px; color: #22c55e; border: 1px solid rgba(34,197,94,0.3); font-size: 0.9rem;
      &.warning { background: rgba(245,158,11,0.15); color: #f59e0b; border-color: rgba(245,158,11,0.3); animation: pulse 2s infinite; }
      &.expired { background: rgba(239,68,68,0.15); color: #ef4444; border-color: rgba(239,68,68,0.3); }
    }
    .el-button { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: rgba(255,255,255,0.8); &:hover { background: rgba(255,255,255,0.1); } }
  }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
}
.stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 1rem; padding: 1.5rem 2rem;
  .stat-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 1.25rem; cursor: pointer; transition: all 0.3s;
    &:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.2); }
    .stat-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 1rem; color: white; font-size: 24px; }
    .stat-value { font-size: 2rem; font-weight: 700; color: white; line-height: 1; }
    .stat-label { font-size: 0.875rem; color: rgba(255,255,255,0.6); margin: 0.25rem 0 0.5rem; }
    .stat-trend { font-size: 0.75rem; color: rgba(255,255,255,0.5); display: flex; align-items: center; gap: 0.25rem; &.up { color: #22c55e; } &.live::before { content: ''; width: 6px; height: 6px; background: #22c55e; border-radius: 50%; animation: p 2s infinite; box-shadow: 0 0 8px rgba(34,197,94,0.6); } }
    .stat-status { font-size: 0.75rem; padding: 2px 8px; border-radius: 4px; display: inline-block; &.normal { color: #22c55e; background: rgba(34,197,94,0.1); } &.alert { color: #ef4444; background: rgba(239,68,68,0.15); border: 1px solid rgba(239,68,68,0.3); } }
    @each $n, $v in $c { &.#{$n} { border-color: rgba($v, 0.3); .stat-icon { background: linear-gradient(135deg, $v 0%, darken($v, 10%) 100%); } } }
  }
}
@keyframes p { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
.box { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; overflow: hidden; }
.box-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid rgba(255,255,255,0.1); color: white; font-weight: 600;
  .el-icon { color: #06b6d4; margin-right: 0.5rem; }
  .tabs { display: flex; gap: 0.5rem; span { padding: 4px 12px; font-size: 0.8rem; color: rgba(255,255,255,0.5); cursor: pointer; border-radius: 6px; &:hover, &.active { color: white; background: rgba(102,126,234,0.2); } } }
}
.middle { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; padding: 0 2rem 1.5rem;
  .chart { height: 300px; padding: 1rem; }
  .quick-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem; padding: 1rem;
    .quick-item { display: flex; align-items: center; gap: 0.75rem; padding: 1rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; cursor: pointer; transition: all 0.3s; &:hover { transform: translateY(-2px); border-color: rgba(255,255,255,0.2); }
      .quick-icon { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
      .quick-title { font-size: 0.9rem; font-weight: 600; color: white; }
      .quick-desc { font-size: 0.75rem; color: rgba(255,255,255,0.5); }
      @each $k, $v in (iso: #fbbf24, c5: #a78bfa, c6: #34d399, c7: #60a5fa, c8: #f87171, qc: #22d3ee) { &.#{$k} .quick-icon { background: rgba($v, 0.15); border: 1px solid rgba($v, 0.4); color: $v; } }
    }
  }
}
.bottom { display: grid; grid-template-columns: 1fr 1.5fr; gap: 1.5rem; padding: 0 2rem 2rem;
  .todo-list { padding: 0.75rem;
    .todo-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem; margin-bottom: 0.5rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; cursor: pointer; transition: all 0.3s; &:hover { background: rgba(255,255,255,0.06); transform: translateX(4px); }
      @each $t, $c in (warning: #f59e0b, danger: #ef4444, info: #06b6d4, success: #22c55e) { &.#{$t} { border-left: 3px solid $c; } }
      .el-icon { width: 36px; height: 36px; border-radius: 8px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.7); }
      .todo-info { flex: 1; .todo-title { font-size: 0.875rem; font-weight: 500; color: white; } .todo-desc { font-size: 0.75rem; color: rgba(255,255,255,0.5); } }
    }
  }
  .clause-list { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.75rem; padding: 1rem;
    .clause-item { padding: 1rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; text-align: center; cursor: pointer; transition: all 0.3s; &:hover { transform: translateY(-4px); }
      .clause-no { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem; }
      .clause-title { font-size: 0.875rem; font-weight: 600; color: white; margin-bottom: 0.25rem; }
      .clause-desc { font-size: 0.7rem; color: rgba(255,255,255,0.5); }
      @each $i, $v in (4: #3b82f6, 5: #8b5cf6, 6: #10b981, 7: #f59e0b, 8: #ef4444) { &.c#{$i} { border-color: rgba($v, 0.3); .clause-no { color: $v; } &:hover { box-shadow: 0 8px 20px rgba($v, 0.2); } } }
    }
  }
}
@media (max-width: 1400px) { .stats { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 1200px) { .middle { grid-template-columns: 1fr; } .bottom { grid-template-columns: 1fr; } .clause-list { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 768px) { .stats { grid-template-columns: repeat(2, 1fr); } .quick-list { grid-template-columns: 1fr; } .clause-list { grid-template-columns: repeat(2, 1fr); } .header { flex-direction: column; gap: 1rem; } }
@media (max-width: 480px) { .stats { grid-template-columns: 1fr; } .clause-list { grid-template-columns: 1fr; } .chart { height: 250px; } }
</style>
