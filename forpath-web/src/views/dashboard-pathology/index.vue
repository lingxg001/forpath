<template>
  <div class="pathology-dashboard">
    <div class="bg"><div class="bg-gradient"></div><div class="bg-grid"></div></div>
    <header class="page-header">
      <div class="header-content">
        <div class="header-left">
          <div class="logo-badge"><el-icon><Monitor /></el-icon></div>
          <div><h1>病理质控驾驶舱</h1><p class="subtitle">《病理专业医疗质量控制指标（2024版）》13项核心指标监控</p></div>
        </div>
        <div class="header-actions">
          <div class="time-selector">
            <button v-for="p in periods" :key="p.key" :class="['period-btn', { active: currentPeriod === p.key }]" @click="currentPeriod = p.key">{{ p.label }}</button>
          </div>
          <div class="time-display"><el-icon><Timer /></el-icon><span>{{ currentTime }}</span></div>
          <el-button class="action-btn" @click="loadData"><el-icon><Refresh /></el-icon></el-button>
        </div>
      </div>
    </header>
    <main class="main-content">
      <section class="stats-section">
        <div v-for="s in stats" :key="s.l" class="stat-card" :class="s.t">
          <div class="stat-glow"></div>
          <div class="stat-icon"><el-icon><component :is="iconMap[s.i] || DocumentChecked" /></el-icon></div>
          <div class="stat-info"><div class="stat-value">{{ s.v }}</div><div class="stat-label">{{ s.l }}</div><div :class="s.bc">{{ s.b }}</div></div>
        </div>
      </section>
      <div class="metrics-container">
        <div v-for="g in metricGroups" :key="g.t" class="metric-group" :class="{ 'with-chart': g.chart }">
          <div class="group-content">
            <div class="group-header" :class="g.type"><el-icon><component :is="iconMap[g.i] || User" /></el-icon><span>{{ g.t }}</span></div>
            <div class="metric-cards" :class="g.layout">
              <div v-for="item in g.items" :key="item.c" class="metric-card">
                <div class="card-glow"></div>
                <div class="card-header"><span class="code">{{ item.c }}</span><el-tag :type="item.st" size="small">{{ item.s }}</el-tag></div>
                <div class="card-body">
                  <div class="metric-icon" :class="item.ic"><el-icon><component :is="iconMap[item.i] || DocumentChecked" /></el-icon></div>
                  <div class="metric-value">{{ item.v }}</div>
                  <div class="metric-name">{{ item.n }}</div>
                  <div v-if="item.tr" class="metric-trend" :class="item.tt"><el-icon><component :is="iconMap[item.ti] || ArrowUp" /></el-icon>{{ item.tr }}</div>
                </div>
                <div class="card-footer"><span class="target">目标: {{ item.ta }}</span></div>
              </div>
            </div>
          </div>
          <div v-if="g.chart" class="chart-mini"><div class="chart-title">人员配置结构</div><v-chart class="mini-chart" :option="staffChartOption" autoresize /></div>
        </div>
      </div>
      <div class="middle-section">
        <div class="panel chart-panel">
          <div class="panel-header"><div class="panel-title"><el-icon><TrendCharts /></el-icon><span>关键指标月度趋势</span></div></div>
          <div class="chart-container"><v-chart class="chart" :option="multiLineChartOption" autoresize /></div>
        </div>
        <div class="panel alert-panel">
          <div class="panel-header"><div class="panel-title"><el-icon><WarningFilled /></el-icon><span>质控预警</span></div><el-tag type="danger" size="small">{{ alerts.length }} 项需关注</el-tag></div>
          <div class="alert-list">
            <div v-for="a in alerts" :key="a.id" class="alert-item" :class="a.type">
              <div class="alert-icon"><el-icon><component :is="iconMap[a.i] || WarningFilled" /></el-icon></div>
              <div class="alert-content"><div class="alert-title">{{ a.t }}</div><div class="alert-desc">{{ a.d }}</div></div>
            </div>
          </div>
        </div>
      </div>
      <BaseTable :data="tableData" :columns="tableColumns" :showSearch="false" :showToolbar="false" :showPagination="false" :showActions="false" class="table-section" />
      <div class="bottom-info"><div class="info-content"><el-icon><InfoFilled /></el-icon><span>数据更新时间：{{ currentTime }} | 统计周期：本月 | 数据来源：病理科信息系统</span></div></div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, type Component } from 'vue';
import { Monitor, Timer, Refresh, DocumentChecked, CircleCheck, Warning, CircleClose, User, Collection, TrendCharts, DataAnalysis, ArrowUp, ArrowDown, Aim, WarningFilled, InfoFilled } from '@element-plus/icons-vue';
import { ONE_MINUTE_MS } from '@/constants/app';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import VChart from 'vue-echarts';
import BaseTable from '@/components/BaseTable/index.vue';
import request from '@/utils/request';
use([CanvasRenderer, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent]);

// 图标映射表（后端返回字符串，前端映射到组件）
const iconMap: Record<string, Component> = {
  DocumentChecked, CircleCheck, Warning, CircleClose, User, Collection,
  TrendCharts, DataAnalysis, ArrowUp, ArrowDown, Aim, WarningFilled, InfoFilled, Timer, Monitor, Refresh
};

const currentTime = ref(''), currentPeriod = ref('month'), timeTimer = ref(0);
const updateTime = () => currentTime.value = new Date().toLocaleString('zh-CN', { y: 'numeric', m: '2-digit', d: '2-digit', h: '2-digit', mi: '2-digit' });
const periods = [{ key: 'month', label: '本月' }, { key: 'quarter', label: '本季' }, { key: 'year', label: '本年' }];

// 响应式数据 - 从API加载
const stats = ref<any[]>([]);
const metricGroups = ref<any[]>([]);
const alerts = ref<any[]>([]);
const tableData = ref<any[]>([]);
const chartData = ref<Record<string, unknown>>({});
const staffChartData = ref<any[]>([]);

const tableColumns = [{ prop: 'c', label: '指标编号', width: 100 }, { prop: 'n', label: '指标名称', minWidth: 200 }, { prop: 'ca', label: '分类', width: 120, tag: { type: 'primary' } }, { prop: 'v', label: '当前值', width: 100 }, { prop: 'ta', label: '目标值', width: 100 }, { prop: 's', label: '状态', width: 100, tag: { type: (v: string) => v === '达标' || v === '优秀' ? 'success' : v === '-' ? 'info' : 'danger' } }, { prop: 'tr', label: '趋势', width: 120 }];

const multiLineChartOption = computed(() => {
  const d = chartData.value[currentPeriod.value] || { labels: [], series: [] };
  return {
    backgroundColor: 'transparent',
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(0,0,0,0.8)', textStyle: { color: '#fff' } },
    legend: { data: d.series.map((s: any) => s.name), textStyle: { color: 'rgba(255,255,255,0.7)' }, top: 10 },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: d.labels, axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } }, axisLabel: { color: 'rgba(255,255,255,0.6)' } },
    yAxis: { type: 'value', min: 0, max: 100, axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } }, axisLabel: { color: 'rgba(255,255,255,0.6)', formatter: '{value}%' }, splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } } },
    series: d.series.map((s: any) => ({ name: s.name, type: 'line', data: s.data, smooth: true, symbol: 'circle', symbolSize: 6, lineStyle: { width: 2, color: s.color }, itemStyle: { color: s.color }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: s.color + '33' }, { offset: 1, color: s.color + '05' }] } } }))
  };
});

const staffChartOption = computed(() => ({
  backgroundColor: 'transparent',
  tooltip: { trigger: 'item', backgroundColor: 'rgba(0,0,0,0.8)', textStyle: { color: '#fff' }, formatter: '{b}: {c}人 ({d}%)' },
  legend: { orient: 'vertical', right: '5%', top: 'center', textStyle: { color: 'rgba(255,255,255,0.7)' }, itemWidth: 12, itemHeight: 12 },
  series: [{ type: 'pie', radius: ['45%', '70%'], center: ['35%', '50%'], avoidLabelOverlap: false, label: { show: false }, data: staffChartData.value }]
}));

const loadData = async () => {
  try {
    const res: any = await request.get('/dashboard/pathology');
    if (res.code === 200 && res.data) {
      const d = res.data;
      stats.value = d.stats || [];
      metricGroups.value = d.metricGroups || [];
      alerts.value = d.alerts || [];
      tableData.value = d.tableData || [];
      chartData.value = d.chartData || {};
      staffChartData.value = d.staffChart || [];
    }
  } catch (e) {
    console.error('加载质控驾驶舱数据失败', e);
  }
  updateTime();
};

onMounted(() => { loadData(); timeTimer.value = window.setInterval(updateTime, ONE_MINUTE_MS); });
onUnmounted(() => clearInterval(timeTimer.value));
</script>

<style scoped lang="scss">
$primary: #667eea; $success: #22c55e; $warning: #f59e0b; $danger: #ef4444; $info: #06b6d4;
@mixin flex($a: center, $j: flex-start) { display: flex; align-items: $a; justify-content: $j; }
@mixin glass($bg: rgba(255,255,255,0.03), $b: rgba(255,255,255,0.1)) { background: $bg; border: 1px solid $b; border-radius: 16px; }
@mixin glow($c) { background: radial-gradient(circle, rgba($c, 0.4) 0%, transparent 70%); }
.pathology-dashboard { min-height: 100vh; position: relative; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); overflow-x: hidden; }
.bg { position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; }
.bg-gradient { position: absolute; inset: -50%; background: radial-gradient(ellipse at 30% 20%, rgba(102, 126, 234, 0.15) 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 50%); animation: bgRotate 30s linear infinite; }
.bg-grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); background-size: 50px 50px; }
@keyframes bgRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.page-header { position: relative; z-index: 1; padding: 1.5rem 2rem; background: rgba(255,255,255,0.05); backdrop-filter: blur(20px); border-bottom: 1px solid rgba(255,255,255,0.1); }
.header-content { @include flex(center, space-between); max-width: 1600px; margin: 0 auto; }
.header-left { @include flex; gap: 1rem; }
.logo-badge { width: 48px; height: 48px; background: linear-gradient(135deg, $primary 0%, #6b46c1 100%); border-radius: 12px; @include flex(center, center); color: white; font-size: 24px; }
h1 { font-size: 1.5rem; font-weight: 700; color: white; margin: 0 0 0.25rem; }
.subtitle { font-size: 0.875rem; color: rgba(255,255,255,0.5); margin: 0; }
.header-actions { @include flex; gap: 1rem; }
.time-selector { @include flex; gap: 0.25rem; background: rgba(255,255,255,0.1); padding: 0.25rem; border-radius: 8px; }
.period-btn { padding: 0.5rem 1rem; font-size: 0.875rem; color: rgba(255,255,255,0.7); background: transparent; border: none; border-radius: 6px; cursor: pointer; transition: all 0.2s; &:hover { color: white; background: rgba(255,255,255,0.1); } &.active { color: #0ea5e9; background: white; font-weight: 500; } }
.time-display { @include flex; gap: 0.5rem; color: rgba(255,255,255,0.6); font-size: 0.875rem; padding: 0.5rem 1rem; background: rgba(255,255,255,0.05); border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); }
.action-btn { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: rgba(255,255,255,0.8); &:hover { background: rgba(255,255,255,0.1); color: white; } }
.main-content { position: relative; z-index: 1; padding: 1.5rem 2rem; max-width: 1600px; margin: 0 auto; }
.stats-section { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin-bottom: 2rem; }
.stat-card { position: relative; @include glass; padding: 1.5rem; @include flex; gap: 1rem; overflow: hidden; transition: all 0.3s; &:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.2); } }
.stat-glow { position: absolute; top: -50%; right: -50%; width: 200px; height: 200px; border-radius: 50%; opacity: 0.5; pointer-events: none; }
.stat-icon { width: 56px; height: 56px; border-radius: 14px; @include flex(center, center); font-size: 24px; color: white; flex-shrink: 0; }
.stat-value { font-size: 2rem; font-weight: 700; color: white; line-height: 1; margin-bottom: 0.25rem; }
.stat-label { font-size: 0.875rem; color: rgba(255,255,255,0.5); margin-bottom: 0.5rem; }
.stat-badge { font-size: 0.75rem; padding: 2px 10px; border-radius: 4px; display: inline-flex; align-items: center; gap: 0.25rem; &.success { color: $success; background: rgba(34, 197, 94, 0.15); } &.warning { color: $warning; background: rgba(245, 158, 11, 0.15); } &.danger { color: $danger; background: rgba(239, 68, 68, 0.15); } &.up { color: $success; } }
.stat-card.primary { border-color: rgba(102, 126, 234, 0.3); .stat-icon { background: linear-gradient(135deg, $primary 0%, #6b46c1 100%); } .stat-glow { @include glow(#667eea); } }
.stat-card.success { border-color: rgba(34, 197, 94, 0.3); .stat-icon { background: linear-gradient(135deg, $success 0%, #16a34a 100%); } .stat-glow { @include glow(#22c55e); } }
.stat-card.warning { border-color: rgba(245, 158, 11, 0.3); .stat-icon { background: linear-gradient(135deg, $warning 0%, #d97706 100%); } .stat-glow { @include glow(#f59e0b); } }
.stat-card.danger { border-color: rgba(239, 68, 68, 0.3); .stat-icon { background: linear-gradient(135deg, $danger 0%, #dc2626 100%); } .stat-glow { @include glow(#ef4444); } animation: pulse-danger 2s infinite; }
@keyframes pulse-danger { 0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.2); } 50% { box-shadow: 0 0 20px 5px rgba(239, 68, 68, 0.3); } }
.metrics-container { display: flex; flex-direction: column; gap: 1.5rem; margin-bottom: 2rem; }
.metric-group { @include glass(rgba(255,255,255,0.02), rgba(255,255,255,0.08)); padding: 1.5rem; &.with-chart { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; .metric-cards { grid-template-columns: repeat(2, 1fr); } } }
.group-header { @include flex; gap: 0.75rem; font-size: 1rem; font-weight: 600; color: white; margin-bottom: 1rem; padding-left: 0.75rem; border-left: 3px solid $primary; .el-icon { font-size: 1.25rem; color: $primary; } &.success { border-color: $success; .el-icon { color: $success; } } &.warning { border-color: $warning; .el-icon { color: $warning; } } &.info { border-color: $info; .el-icon { color: $info; } } &.pink { border-color: #ec4899; .el-icon { color: #ec4899; } } }
.metric-cards { display: grid; gap: 1rem; &.two-cols { grid-template-columns: repeat(2, 1fr); } &.three-cols { grid-template-columns: repeat(3, 1fr); } }
.metric-card { position: relative; @include glass(rgba(255,255,255,0.03), rgba(255,255,255,0.1)); border-radius: 12px; padding: 1.25rem; overflow: hidden; transition: all 0.3s; &:hover { transform: translateY(-2px); border-color: rgba(255,255,255,0.2); } }
.card-glow { position: absolute; top: -50%; right: -50%; width: 150px; height: 150px; background: radial-gradient(circle, rgba(102, 126, 234, 0.2) 0%, transparent 70%); pointer-events: none; }
.card-header { @include flex(center, space-between); margin-bottom: 1rem; .code { font-size: 0.75rem; color: rgba(255,255,255,0.4); font-weight: 500; } }
.card-body { text-align: center; margin-bottom: 1rem; }
.metric-icon { width: 48px; height: 48px; background: rgba(102, 126, 234, 0.1); border-radius: 12px; @include flex(center, center); margin: 0 auto 0.75rem; color: $primary; font-size: 1.5rem; &.success { background: rgba(34, 197, 94, 0.15); color: $success; } &.warning { background: rgba(245, 158, 11, 0.15); color: $warning; } &.info { background: rgba(6, 182, 212, 0.15); color: $info; } &.pink { background: rgba(236, 72, 153, 0.1); color: #ec4899; } }
.metric-value { font-size: 1.75rem; font-weight: 700; color: white; margin-bottom: 0.25rem; }
.metric-name { font-size: 0.875rem; color: rgba(255,255,255,0.5); }
.metric-trend { font-size: 0.75rem; margin-top: 0.5rem; display: inline-flex; align-items: center; gap: 0.25rem; padding: 2px 8px; border-radius: 4px; &.up { color: $success; background: rgba(34, 197, 94, 0.1); } &.down { color: $danger; background: rgba(239, 68, 68, 0.1); } }
.card-footer { text-align: center; .target { font-size: 0.75rem; color: rgba(255,255,255,0.4); } }
.chart-mini { @include glass; border-radius: 12px; padding: 1rem; display: flex; flex-direction: column; .chart-title { font-size: 0.9rem; font-weight: 600; color: white; margin-bottom: 0.5rem; text-align: center; } .mini-chart { flex: 1; min-height: 150px; } }
.middle-section { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; margin-bottom: 2rem; }
.panel { @include glass; overflow: hidden; }
.panel-header { @include flex(center, space-between); padding: 1rem 1.25rem; border-bottom: 1px solid rgba(255,255,255,0.1); }
.panel-title { @include flex; gap: 0.5rem; font-size: 1rem; font-weight: 600; color: white; .el-icon { color: $primary; } }
.chart-container { padding: 1rem; height: 300px; }
.chart { width: 100%; height: 100%; }
.alert-list { padding: 1rem; }
.alert-item { @include flex(flex-start); gap: 1rem; padding: 1rem; border-radius: 12px; margin-bottom: 0.75rem; &:last-child { margin-bottom: 0; } &.danger { background: rgba(239, 68, 68, 0.05); border: 1px solid rgba(239, 68, 68, 0.2); .alert-icon { background: rgba(239, 68, 68, 0.15); color: $danger; } } &.warning { background: rgba(245, 158, 11, 0.05); border: 1px solid rgba(245, 158, 11, 0.2); .alert-icon { background: rgba(245, 158, 11, 0.15); color: $warning; } } &.info { background: rgba(6, 182, 212, 0.05); border: 1px solid rgba(6, 182, 212, 0.2); .alert-icon { background: rgba(6, 182, 212, 0.15); color: $info; } } }
.alert-icon { width: 40px; height: 40px; border-radius: 50%; @include flex(center, center); font-size: 1.25rem; flex-shrink: 0; }
.alert-content { flex: 1; }
.alert-title { font-weight: 600; color: white; margin-bottom: 0.25rem; }
.alert-desc { font-size: 0.8rem; color: rgba(255,255,255,0.5); }
.table-section { margin-bottom: 2rem; :deep(.el-table) { background: transparent; &::before { display: none; } th { background: rgba(255,255,255,0.05) !important; color: rgba(255,255,255,0.7) !important; } tr { background: transparent !important; td { background: transparent !important; color: white !important; border-bottom: 1px solid rgba(255,255,255,0.1); } } } }
.bottom-info { margin-top: 1.5rem; }
.info-content { @include flex(center, center); gap: 0.5rem; color: rgba(255,255,255,0.5); font-size: 0.875rem; .el-icon { color: $info; } }
@media (max-width: 1200px) { .stats-section { grid-template-columns: repeat(2, 1fr); } .metric-group.with-chart { grid-template-columns: 1fr; } }
@media (max-width: 768px) { .stats-section, .metric-cards, .metric-cards.two-cols, .metric-cards.three-cols { grid-template-columns: 1fr !important; } .middle-section { grid-template-columns: 1fr; } }
</style>
