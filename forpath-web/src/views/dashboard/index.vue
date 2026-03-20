<template>
  <div class="qc-dashboard-page">
    <!-- 动态背景 -->
    <div class="bg-animation">
      <div class="bg-gradient"></div>
      <div class="bg-grid"></div>
    </div>
    
    <!-- 页面内容 -->
    <div class="page-wrapper">
      <!-- 页面头部 - 玻璃拟态 -->
      <header class="page-header-glass">
        <div class="header-left">
          <div class="logo-badge purple">
            <el-icon><DataAnalysis /></el-icon>
          </div>
          <div class="header-text">
            <h1>病理质控驾驶舱 <span class="version-tag">2024版</span></h1>
            <p class="subtitle">《病理专业医疗质量控制指标（2024版）》13项核心指标监控</p>
          </div>
        </div>
        <div class="header-actions">
          <el-radio-group v-model="timePeriod" class="tech-radio-group">
            <el-radio-button label="month">本月</el-radio-button>
            <el-radio-button label="quarter">本季</el-radio-button>
            <el-radio-button label="year">本年</el-radio-button>
          </el-radio-group>
        </div>
      </header>

      <!-- 概览统计 - 霓虹卡片 -->
      <section class="stats-section">
        <div class="stat-card primary">
          <div class="stat-glow"></div>
          <div class="stat-value">13</div>
          <div class="stat-label">质控指标总数</div>
        </div>
        <div class="stat-card success">
          <div class="stat-glow"></div>
          <div class="stat-value">10</div>
          <div class="stat-label">达标指标</div>
        </div>
        <div class="stat-card warning">
          <div class="stat-glow"></div>
          <div class="stat-value">2</div>
          <div class="stat-label">需关注指标</div>
        </div>
        <div class="stat-card danger">
          <div class="stat-glow"></div>
          <div class="stat-value">1</div>
          <div class="stat-label">未达标指标</div>
        </div>
      </section>

      <!-- 第一组：资源配置指标 -->
      <div class="section-header">
        <el-icon><User /></el-icon>
        <span>资源配置指标（PATH-01~02）</span>
      </div>
      <el-row :gutter="16" class="kpi-row">
        <el-col :xs="24" :sm="12" :lg="8">
          <div class="kpi-card neon purple">
            <div class="kpi-code">PATH-01</div>
            <div class="kpi-icon"><el-icon><UserFilled /></el-icon></div>
            <div class="kpi-value">2.5人</div>
            <div class="kpi-label">每百张床位病理医师数</div>
            <div class="kpi-status success">
              <el-icon><CircleCheck /></el-icon> 达标 ≥2人
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :lg="8">
          <div class="kpi-card neon purple">
            <div class="kpi-code">PATH-02</div>
            <div class="kpi-icon"><el-icon><User /></el-icon></div>
            <div class="kpi-value">3.2人</div>
            <div class="kpi-label">每百张床位病理技术人员数</div>
            <div class="kpi-status success">
              <el-icon><CircleCheck /></el-icon> 达标 ≥3人
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :lg="8">
          <div class="chart-panel">
            <div class="panel-header">人员配置结构</div>
            <div class="mini-chart">
              <v-chart class="chart" :option="staffChartOption" autoresize />
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 第二组：标本处理与制片质量 -->
      <div class="section-header">
        <el-icon><Watermelon /></el-icon>
        <span>标本处理与制片质量（PATH-03~05）</span>
      </div>
      <el-row :gutter="16" class="kpi-row">
        <el-col :xs="24" :sm="12" :lg="8" v-for="(item, idx) in specimenKpis" :key="idx">
          <div class="kpi-card neon" :class="item.class">
            <div class="kpi-code">{{ item.code }}</div>
            <div class="kpi-icon"><el-icon><component :is="item.icon" /></el-icon></div>
            <div class="kpi-value">{{ item.value }}</div>
            <div class="kpi-label">{{ item.label }}</div>
            <div class="kpi-status success">
              <el-icon><ArrowUp /></el-icon> {{ item.trend }}
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 第三组：诊断及时性 -->
      <div class="section-header">
        <el-icon><Timer /></el-icon>
        <span>诊断及时性指标（PATH-06~08）</span>
      </div>
      <el-row :gutter="16" class="kpi-row">
        <el-col :xs="24" :sm="12" :lg="8" v-for="(item, idx) in timelyKpis" :key="idx">
          <div class="kpi-card neon" :class="item.class">
            <div class="kpi-code">{{ item.code }}</div>
            <div class="kpi-icon"><el-icon><component :is="item.icon" /></el-icon></div>
            <div class="kpi-value">{{ item.value }}</div>
            <div class="kpi-label">{{ item.label }}</div>
            <div class="kpi-status" :class="item.statusClass">
              <el-icon><component :is="item.statusIcon" /></el-icon> {{ item.trend }}
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 第四组：分子病理与质评 -->
      <div class="section-header">
        <el-icon><Filter /></el-icon>
        <span>分子病理与室间质评（PATH-09~11）</span>
      </div>
      <el-row :gutter="16" class="kpi-row">
        <el-col :xs="24" :sm="12" :lg="8" v-for="(item, idx) in molecularKpis" :key="idx">
          <div class="kpi-card neon" :class="item.class">
            <div class="kpi-code">{{ item.code }}</div>
            <div class="kpi-icon"><el-icon><component :is="item.icon" /></el-icon></div>
            <div class="kpi-value">{{ item.value }}</div>
            <div class="kpi-label">{{ item.label }}</div>
            <div class="kpi-status success">
              <el-icon><CircleCheck /></el-icon> {{ item.trend }}
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 第五组：诊断准确性 -->
      <div class="section-header">
        <el-icon><Aim /></el-icon>
        <span>诊断准确性指标（PATH-12~13）</span>
      </div>
      <el-row :gutter="16" class="kpi-row">
        <el-col :xs="24" :sm="12" v-for="(item, idx) in accuracyKpis" :key="idx">
          <div class="kpi-card neon" :class="item.class">
            <div class="kpi-code">{{ item.code }}</div>
            <div class="kpi-icon"><el-icon><component :is="item.icon" /></el-icon></div>
            <div class="kpi-value">{{ item.value }}</div>
            <div class="kpi-label">{{ item.label }}</div>
            <div class="kpi-status success">
              <el-icon><ArrowUp /></el-icon> {{ item.trend }}
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 图表区域 -->
      <el-row :gutter="16" class="bottom-row">
        <el-col :lg="16">
          <div class="chart-panel">
            <div class="panel-header">
              <el-icon><TrendCharts /></el-icon>
              <span>关键指标月度趋势</span>
              <el-dropdown @command="handleChartSwitch" class="header-action">
                <el-button class="tech-btn-sm">
                  更多指标<el-icon><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="fixation">标本固定率</el-dropdown-item>
                    <el-dropdown-item command="he">HE染色优良率</el-dropdown-item>
                    <el-dropdown-item command="ihc">免疫组化优良率</el-dropdown-item>
                    <el-dropdown-item command="timely">诊断及时率</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <div class="chart-container">
              <v-chart class="chart" :option="trendChartOption" autoresize />
            </div>
          </div>
        </el-col>
        <el-col :lg="8">
          <div class="alert-panel">
            <div class="panel-header">
              <el-icon><Warning /></el-icon>
              <span>质控预警</span>
              <el-tag type="danger" size="small" effect="dark">2 项需关注</el-tag>
            </div>
            <div class="alert-list">
              <div class="alert-item danger">
                <div class="alert-icon"><el-icon><Timer /></el-icon></div>
                <div class="alert-content">
                  <div class="alert-title">诊断及时率偏低</div>
                  <div class="alert-desc">PATH-06、PATH-07 未达标，建议优化 workflow</div>
                </div>
              </div>
              <div class="alert-item warning">
                <div class="alert-icon"><el-icon><User /></el-icon></div>
                <div class="alert-content">
                  <div class="alert-title">人员配置紧张</div>
                  <div class="alert-desc">PATH-02 接近临界值，建议增加技术人员</div>
                </div>
              </div>
              <div class="alert-item info">
                <div class="alert-icon"><el-icon><Calendar /></el-icon></div>
                <div class="alert-content">
                  <div class="alert-title">室间质评即将开始</div>
                  <div class="alert-desc">2024年第二次室间质评报名截止：6月15日</div>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 详细指标表格 -->
      <div class="table-panel">
        <div class="panel-header">
          <el-icon><List /></el-icon>
          <span>详细指标列表</span>
        </div>
        <el-table :data="metricList" class="tech-table">
          <el-table-column prop="code" label="指标编号" width="100">
            <template #default="{ row }">
              <span class="code-badge">{{ row.code }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="指标名称" min-width="250">
            <template #default="{ row }">
              <div class="metric-name">
                <el-icon :size="16"><component :is="row.icon" /></el-icon>
                {{ row.name }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="category" label="分类" width="120">
            <template #default="{ row }">
              <span class="category-tag" :class="row.categoryType">{{ row.category }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="current" label="当前值" width="100">
            <template #default="{ row }">
              <strong class="current-value">{{ row.current }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="target" label="目标值" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <span class="status-badge" :class="row.statusType">
                <el-icon v-if="row.status === '达标'"><CircleCheck /></el-icon>
                <el-icon v-else-if="row.status === '未达标'"><CircleClose /></el-icon>
                <el-icon v-else><Warning /></el-icon>
                {{ row.status }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="trend" label="趋势" width="120">
            <template #default="{ row }">
              <span :class="row.trendClass">
                <el-icon v-if="row.trendIcon === 'up'"><ArrowUp /></el-icon>
                <el-icon v-else-if="row.trendIcon === 'down'"><ArrowDown /></el-icon>
                <el-icon v-else><Minus /></el-icon>
                {{ row.trend }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import VChart from 'vue-echarts';

use([CanvasRenderer, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent]);

const timePeriod = ref('month');
const currentMetric = ref('fixation');

// KPI 数据
const specimenKpis = [
  { code: 'PATH-03', icon: 'Collection', value: '98.5%', label: '标本规范化固定率', trend: '较上期 +0.3%', class: 'success' },
  { code: 'PATH-04', icon: 'Picture', value: '97.2%', label: 'HE染色切片优良率', trend: '较上期 +0.5%', class: 'success' },
  { code: 'PATH-05', icon: 'Watermelon', value: '96.8%', label: '免疫组化染色切片优良率', trend: '较上期 +0.8%', class: 'success' }
];

const timelyKpis = [
  { code: 'PATH-06', icon: 'ColdDrink', value: '94.5%', label: '术中快速诊断及时率', trend: '较上期 -2.1%', class: 'warning', statusClass: 'danger', statusIcon: 'ArrowDown' },
  { code: 'PATH-07', icon: 'Document', value: '91.2%', label: '组织病理诊断及时率', trend: '较上期 -1.5%', class: 'warning', statusClass: 'danger', statusIcon: 'ArrowDown' },
  { code: 'PATH-08', icon: 'View', value: '95.8%', label: '细胞病理诊断及时率', trend: '较上期 +0.6%', class: 'info', statusClass: 'success', statusIcon: 'ArrowUp' }
];

const molecularKpis = [
  { code: 'PATH-09', icon: 'Check', value: '98.2%', label: '分子病理检测室内质控合格率', trend: '较上期 +0.4%', class: 'info' },
  { code: 'PATH-10', icon: 'Trophy', value: '100%', label: '免疫组化染色室间质评合格率', trend: '连续4次合格', class: 'purple' },
  { code: 'PATH-11', icon: 'Medal', value: '100%', label: '分子病理室间质评合格率', trend: '连续3次合格', class: 'purple' }
];

const accuracyKpis = [
  { code: 'PATH-12', icon: 'Search', value: '96.5%', label: '细胞学病理诊断质控符合率', trend: '较上期 +1.2%', class: 'pink' },
  { code: 'PATH-13', icon: 'CircleCheck', value: '98.9%', label: '术中快速诊断与石蜡诊断符合率', trend: '较上期 +0.4%', class: 'success' }
];

// 人员配置饼图
const staffChartOption = computed(() => ({
  tooltip: { trigger: 'item', backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#667eea', textStyle: { color: '#fff' } },
  legend: {
    orient: 'vertical',
    right: '5%',
    top: 'center',
    textStyle: { color: 'rgba(255,255,255,0.8)' }
  },
  series: [{
    type: 'pie',
    radius: ['40%', '60%'],
    center: ['40%', '50%'],
    avoidLabelOverlap: false,
    label: { show: false },
    data: [
      { value: 8, name: '病理医师', itemStyle: { color: '#667eea' } },
      { value: 12, name: '技术人员', itemStyle: { color: '#22c55e' } },
      { value: 3, name: '其他', itemStyle: { color: '#64748b' } }
    ]
  }]
}));

// 趋势图数据集
const datasets = {
  fixation: { name: '标本规范化固定率', data: [97.5, 97.8, 98.0, 98.2, 98.4, 98.5], color: '#22c55e' },
  he: { name: 'HE染色切片优良率', data: [96.0, 96.3, 96.5, 96.8, 97.0, 97.2], color: '#667eea' },
  ihc: { name: '免疫组化染色切片优良率', data: [95.5, 95.8, 96.2, 96.5, 96.6, 96.8], color: '#8b5cf6' },
  timely: { name: '组织病理诊断及时率', data: [94.0, 93.5, 93.0, 92.5, 92.0, 91.5], color: '#f59e0b' }
};

const trendChartOption = computed(() => {
  return {
    tooltip: { trigger: 'axis', backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#667eea', textStyle: { color: '#fff' } },
    legend: {
      data: ['标本规范化固定率', 'HE染色优良率', '免疫组化优良率', '诊断及时率'],
      top: '2%',
      textStyle: { color: 'rgba(255,255,255,0.8)', fontSize: 11 },
      itemWidth: 16,
      itemHeight: 10
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '18%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } },
      axisLabel: { color: 'rgba(255,255,255,0.6)' }
    },
    yAxis: {
      type: 'value',
      min: 85,
      max: 100,
      interval: 5,
      axisLine: { show: false },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.05)' } },
      axisLabel: { color: 'rgba(255,255,255,0.6)' }
    },
    series: [
      {
        name: '标本规范化固定率',
        type: 'line',
        data: datasets.fixation.data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#22c55e' },
        lineStyle: { width: 1.5 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [{ offset: 0, color: '#22c55e33' }, { offset: 1, color: '#22c55e0D' }]
          }
        }
      },
      {
        name: 'HE染色优良率',
        type: 'line',
        data: datasets.he.data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#667eea' },
        lineStyle: { width: 1.5 }
      },
      {
        name: '免疫组化优良率',
        type: 'line',
        data: datasets.ihc.data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#8b5cf6' },
        lineStyle: { width: 1.5 }
      },
      {
        name: '诊断及时率',
        type: 'line',
        data: datasets.timely.data,
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#f59e0b' },
        lineStyle: { width: 1.5 }
      }
    ]
  };
});

const handleChartSwitch = (command) => {
  currentMetric.value = command;
};

// 指标列表数据
const metricList = [
  { code: 'PATH-01', name: '每百张床位病理医师数', icon: 'UserFilled', category: '资源配置', categoryType: 'purple', current: '2.5人', target: '≥2人', status: '达标', statusType: 'success', trend: '持平', trendIcon: 'minus', trendClass: 'text-muted' },
  { code: 'PATH-02', name: '每百张床位病理技术人员数', icon: 'User', category: '资源配置', categoryType: 'purple', current: '3.2人', target: '≥3人', status: '达标', statusType: 'success', trend: '+0.1人', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-03', name: '标本规范化固定率', icon: 'Collection', category: '标本质量', categoryType: 'success', current: '98.5%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.3%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-04', name: 'HE染色切片优良率', icon: 'Picture', category: '制片质量', categoryType: 'success', current: '97.2%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.5%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-05', name: '免疫组化染色切片优良率', icon: 'Watermelon', category: '制片质量', categoryType: 'success', current: '96.8%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.8%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-06', name: '术中快速诊断及时率', icon: 'ColdDrink', category: '诊断及时性', categoryType: 'warning', current: '94.5%', target: '≥95%', status: '未达标', statusType: 'danger', trend: '-2.1%', trendIcon: 'down', trendClass: 'text-danger' },
  { code: 'PATH-07', name: '组织病理诊断及时率', icon: 'Document', category: '诊断及时性', categoryType: 'warning', current: '91.2%', target: '≥95%', status: '未达标', statusType: 'danger', trend: '-1.5%', trendIcon: 'down', trendClass: 'text-danger' },
  { code: 'PATH-08', name: '细胞病理诊断及时率', icon: 'View', category: '诊断及时性', categoryType: 'info', current: '95.8%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.6%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-09', name: '分子病理检测室内质控合格率', icon: 'Check', category: '分子病理', categoryType: 'info', current: '98.2%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.4%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-10', name: '免疫组化染色室间质评合格率', icon: 'Trophy', category: '室间质评', categoryType: 'purple', current: '100%', target: '100%', status: '优秀', statusType: 'success', trend: '连续4次', trendIcon: 'minus', trendClass: 'text-success' },
  { code: 'PATH-11', name: '分子病理室间质评合格率', icon: 'Medal', category: '室间质评', categoryType: 'purple', current: '100%', target: '100%', status: '优秀', statusType: 'success', trend: '连续3次', trendIcon: 'minus', trendClass: 'text-success' },
  { code: 'PATH-12', name: '细胞学病理诊断质控符合率', icon: 'Search', category: '诊断准确性', categoryType: 'pink', current: '96.5%', target: '≥95%', status: '达标', statusType: 'success', trend: '+1.2%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-13', name: '术中快速诊断与石蜡诊断符合率', icon: 'CircleCheck', category: '诊断准确性', categoryType: 'success', current: '98.9%', target: '≥97%', status: '达标', statusType: 'success', trend: '+0.4%', trendIcon: 'up', trendClass: 'text-success' }
];
</script>

<style scoped>
/* 页面基础 */
.qc-dashboard-page {
  min-height: 100vh;
  background: #0f172a;
  position: relative;
  color: #ffffff;
}

/* 动态背景 */
.bg-animation {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.bg-gradient {
  position: absolute;
  inset: 0;
  background: 
    radial-gradient(ellipse at 20% 20%, rgba(102, 126, 234, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 80%, rgba(6, 182, 212, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, rgba(102, 126, 234, 0.05) 0%, transparent 70%);
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(6, 182, 212, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(6, 182, 212, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: gridMove 20s linear infinite;
}

@keyframes gridMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(50px, 50px); }
}

/* 页面内容层 */
.page-wrapper {
  position: relative;
  z-index: 10;
  padding: 1.5rem 2rem;
  max-width: 1920px;
  margin: 0 auto;
}

/* 玻璃拟态头部 */
.page-header-glass {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo-badge {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea, #06b6d4);
  box-shadow: 0 0 20px rgba(102, 126, 234, 0.4);
}

.logo-badge .el-icon {
  font-size: 24px;
  color: white;
}

.header-text h1 {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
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

.header-text .subtitle {
  margin: 0.25rem 0 0 0;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
}

/* 科技风格单选按钮组 */
.tech-radio-group :deep(.el-radio-button__inner) {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

.tech-radio-group :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: linear-gradient(135deg, #667eea, #3b82f6);
  border-color: transparent;
  box-shadow: 0 0 15px rgba(102, 126, 234, 0.4);
}

/* 统计卡片区域 */
.stats-section {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.25rem;
  text-align: center;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.2);
}

.stat-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, currentColor, transparent);
  opacity: 0.5;
}

.stat-card.primary { border-color: rgba(102, 126, 234, 0.3); color: #667eea; }
.stat-card.primary .stat-value { color: #667eea; text-shadow: 0 0 20px rgba(102, 126, 234, 0.5); }

.stat-card.success { border-color: rgba(16, 185, 129, 0.3); color: #10b981; }
.stat-card.success .stat-value { color: #10b981; text-shadow: 0 0 20px rgba(16, 185, 129, 0.5); }

.stat-card.warning { border-color: rgba(245, 158, 11, 0.3); color: #f59e0b; }
.stat-card.warning .stat-value { color: #f59e0b; text-shadow: 0 0 20px rgba(245, 158, 11, 0.5); }

.stat-card.danger { border-color: rgba(239, 68, 68, 0.3); color: #ef4444; }
.stat-card.danger .stat-value { color: #ef4444; text-shadow: 0 0 20px rgba(239, 68, 68, 0.5); }

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.5);
}

/* 分组标题 */
.section-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  margin: 1.5rem 0 1rem 0;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.section-header .el-icon {
  color: #06b6d4;
}

/* KPI 行 */
.kpi-row {
  margin-bottom: 1rem;
}

/* KPI 霓虹卡片 - 固定高度 */
.kpi-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.25rem;
  text-align: center;
  transition: all 0.3s ease;
  margin-bottom: 1rem;
  height: 280px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.kpi-card:hover {
  transform: translateY(-2px);
}

.kpi-card.neon.purple {
  border-color: rgba(139, 92, 246, 0.3);
  box-shadow: 0 0 20px rgba(139, 92, 246, 0.1);
}

.kpi-card.neon.success {
  border-color: rgba(16, 185, 129, 0.3);
  box-shadow: 0 0 20px rgba(16, 185, 129, 0.1);
}

.kpi-card.neon.warning {
  border-color: rgba(245, 158, 11, 0.3);
  box-shadow: 0 0 20px rgba(245, 158, 11, 0.1);
}

.kpi-card.neon.info {
  border-color: rgba(6, 182, 212, 0.3);
  box-shadow: 0 0 20px rgba(6, 182, 212, 0.1);
}

.kpi-card.neon.pink {
  border-color: rgba(236, 72, 153, 0.3);
  box-shadow: 0 0 20px rgba(236, 72, 153, 0.1);
}

.kpi-code {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.4);
  margin-bottom: 0.5rem;
}

.kpi-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.75rem;
  background: rgba(255, 255, 255, 0.05);
}

.kpi-icon .el-icon {
  font-size: 20px;
  color: rgba(255, 255, 255, 0.7);
}

.kpi-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 0.25rem;
}

.kpi-label {
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 0.75rem;
}

.kpi-status {
  font-size: 0.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.05);
}

.kpi-status.success { color: #10b981; }
.kpi-status.danger { color: #ef4444; }

/* 面板 */
.chart-panel, .alert-panel, .table-panel {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.chart-panel {
  height: 280px;
}

.alert-panel {
  height: 280px;
}

.panel-header {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
}

.panel-header .el-icon {
  color: #06b6d4;
}

.panel-header .header-action {
  margin-left: auto;
}

.tech-btn-sm {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.8rem;
}

.mini-chart, .chart-container {
  padding: 1rem;
  height: 250px;
}

.chart {
  width: 100%;
  height: 100%;
}

/* 预警列表 */
.alert-list {
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.alert-item {
  display: flex;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  border-left: 3px solid;
  align-items: center;
}

.alert-item.danger { border-left-color: #ef4444; }
.alert-item.warning { border-left-color: #f59e0b; }
.alert-item.info { border-left-color: #06b6d4; }

.alert-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.05);
  flex-shrink: 0;
}

.alert-item.danger .alert-icon { color: #ef4444; }
.alert-item.warning .alert-icon { color: #f59e0b; }
.alert-item.info .alert-icon { color: #06b6d4; }

.alert-content {
  flex: 1;
}

.alert-title {
  font-weight: 500;
  margin-bottom: 0.125rem;
  font-size: 0.875rem;
}

.alert-desc {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.5);
}

/* 底部行 */
.bottom-row {
  margin: 1.5rem 0;
}

/* 科技表格 - 直接改CSS变量为深色 */
.table-panel {
  background: rgba(255, 255, 255, 0.03);
  padding: 0;
}

/* 表格容器使用深色背景变量 */
:deep(.tech-table),
:deep(.tech-table.el-table) {
  --el-table-bg-color: #1e293b;
  --el-table-tr-bg-color: #1e293b;
  --el-fill-color-lighter: #334155;
  --el-table-header-bg-color: #0f172a;
  --el-table-row-hover-bg-color: #334155;
  background-color: #1e293b;
}

/* 表头深色 */
:deep(.tech-table .el-table__header th.el-table__cell) {
  background-color: #0f172a;
  color: #ffffff;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

/* 单元格文字颜色 */
:deep(.tech-table .el-table__cell) {
  color: rgba(255, 255, 255, 0.9);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

/* 空数据 */
:deep(.tech-table .el-table__empty-text) {
  color: rgba(255, 255, 255, 0.5);
}

/* 标签样式 */
.code-badge {
  font-family: 'Courier New', monospace;
  font-size: 0.8rem;
  color: #06b6d4;
  background: rgba(6, 182, 212, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}

.category-tag {
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.1);
}

.category-tag.purple { background: rgba(139, 92, 246, 0.15); color: #a78bfa; }
.category-tag.success { background: rgba(16, 185, 129, 0.15); color: #34d399; }
.category-tag.warning { background: rgba(245, 158, 11, 0.15); color: #fbbf24; }
.category-tag.info { background: rgba(6, 182, 212, 0.15); color: #22d3ee; }
.category-tag.pink { background: rgba(236, 72, 153, 0.15); color: #f472b6; }

.current-value {
  color: #ffffff;
}

.status-badge {
  font-size: 0.75rem;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-badge.success { background: rgba(16, 185, 129, 0.15); color: #34d399; }
.status-badge.danger { background: rgba(239, 68, 68, 0.15); color: #f87171; }

.text-success { color: #10b981; }
.text-danger { color: #ef4444; }
.text-muted { color: rgba(255, 255, 255, 0.5); }

/* 响应式 */
@media (max-width: 1200px) {
  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .page-wrapper {
    padding: 1rem;
  }
  
  .page-header-glass {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .stats-section {
    grid-template-columns: 1fr;
  }
  
  .tech-radio-group {
    width: 100%;
  }
}
</style>

