<template>
  <div class="qc-dashboard-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h2 class="page-title">
          <el-icon><DataAnalysis /></el-icon>
          病理质控驾驶舱
        </h2>
        <p class="page-subtitle">《病理专业医疗质量控制指标（2024版）》13项核心指标监控</p>
      </div>
      <div class="time-selector">
        <el-radio-group v-model="timePeriod" size="small">
          <el-radio-button label="month">本月</el-radio-button>
          <el-radio-button label="quarter">本季</el-radio-button>
          <el-radio-button label="year">本年</el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 概览统计 -->
    <el-card class="overview-card">
      <el-row>
        <el-col :span="6">
          <div class="overview-stat">
            <div class="overview-value">13</div>
            <div class="overview-label">质控指标总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="overview-stat">
            <div class="overview-value text-success">10</div>
            <div class="overview-label">达标指标</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="overview-stat">
            <div class="overview-value text-warning">2</div>
            <div class="overview-label">需关注指标</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="overview-stat">
            <div class="overview-value text-danger">1</div>
            <div class="overview-label">未达标指标</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <!-- 第一组：资源配置指标（PATH-01~02）-->
    <div class="section-title purple">
      <el-icon><User /></el-icon>
      资源配置指标（PATH-01~02）
    </div>
    <el-row :gutter="16" class="kpi-row">
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card purple">
          <div class="kpi-code">PATH-01</div>
          <div class="kpi-icon"><el-icon><UserFilled /></el-icon></div>
          <div class="kpi-value small">2.5人</div>
          <div class="kpi-label">每百张床位病理医师数</div>
          <div class="kpi-trend success">
            <el-icon><CircleCheck /></el-icon> 达标 ≥2人
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card purple">
          <div class="kpi-code">PATH-02</div>
          <div class="kpi-icon"><el-icon><User /></el-icon></div>
          <div class="kpi-value small">3.2人</div>
          <div class="kpi-label">每百张床位病理技术人员数</div>
          <div class="kpi-trend success">
            <el-icon><CircleCheck /></el-icon> 达标 ≥3人
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="8">
        <el-card class="chart-card" :body-style="{ padding: '20px' }">
          <template #header>
            <div class="chart-header">人员配置结构</div>
          </template>
          <div class="mini-chart">
            <v-chart class="chart" :option="staffChartOption" autoresize />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 第二组：标本处理与制片质量指标（PATH-03~05）-->
    <div class="section-title success">
      <el-icon><Watermelon /></el-icon>
      标本处理与制片质量指标（PATH-03~05）
    </div>
    <el-row :gutter="16" class="kpi-row">
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card success">
          <div class="kpi-code">PATH-03</div>
          <div class="kpi-icon"><el-icon><Collection /></el-icon></div>
          <div class="kpi-value">98.5%</div>
          <div class="kpi-label">标本规范化固定率</div>
          <div class="kpi-trend success">
            <el-icon><ArrowUp /></el-icon> 较上期 +0.3%
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card success">
          <div class="kpi-code">PATH-04</div>
          <div class="kpi-icon"><el-icon><Picture /></el-icon></div>
          <div class="kpi-value">97.2%</div>
          <div class="kpi-label">HE染色切片优良率</div>
          <div class="kpi-trend success">
            <el-icon><ArrowUp /></el-icon> 较上期 +0.5%
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card success">
          <div class="kpi-code">PATH-05</div>
          <div class="kpi-icon"><el-icon><Watermelon /></el-icon></div>
          <div class="kpi-value">96.8%</div>
          <div class="kpi-label">免疫组化染色切片优良率</div>
          <div class="kpi-trend success">
            <el-icon><ArrowUp /></el-icon> 较上期 +0.8%
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 第三组：诊断及时性指标（PATH-06~08）-->
    <div class="section-title warning">
      <el-icon><Timer /></el-icon>
      诊断及时性指标（PATH-06~08）
    </div>
    <el-row :gutter="16" class="kpi-row">
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card warning">
          <div class="kpi-code">PATH-06</div>
          <div class="kpi-icon"><el-icon><ColdDrink /></el-icon></div>
          <div class="kpi-value">94.5%</div>
          <div class="kpi-label">术中快速诊断及时率</div>
          <div class="kpi-trend danger">
            <el-icon><ArrowDown /></el-icon> 较上期 -2.1%
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card warning">
          <div class="kpi-code">PATH-07</div>
          <div class="kpi-icon"><el-icon><Document /></el-icon></div>
          <div class="kpi-value">91.2%</div>
          <div class="kpi-label">组织病理诊断及时率</div>
          <div class="kpi-trend danger">
            <el-icon><ArrowDown /></el-icon> 较上期 -1.5%
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card info">
          <div class="kpi-code">PATH-08</div>
          <div class="kpi-icon"><el-icon><View /></el-icon></div>
          <div class="kpi-value">95.8%</div>
          <div class="kpi-label">细胞病理诊断及时率</div>
          <div class="kpi-trend success">
            <el-icon><ArrowUp /></el-icon> 较上期 +0.6%
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 第四组：分子病理与质控指标（PATH-09~11）-->
    <div class="section-title info">
      <el-icon><Filter /></el-icon>
      分子病理与质控指标（PATH-09~11）
    </div>
    <el-row :gutter="16" class="kpi-row">
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card info">
          <div class="kpi-code">PATH-09</div>
          <div class="kpi-icon"><el-icon><Check /></el-icon></div>
          <div class="kpi-value">98.2%</div>
          <div class="kpi-label">分子病理检测室内质控合格率</div>
          <div class="kpi-trend success">
            <el-icon><ArrowUp /></el-icon> 较上期 +0.4%
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card purple">
          <div class="kpi-code">PATH-10</div>
          <div class="kpi-icon"><el-icon><Trophy /></el-icon></div>
          <div class="kpi-value">100%</div>
          <div class="kpi-label">免疫组化染色室间质评合格率</div>
          <div class="kpi-trend success">
            <el-icon><CircleCheck /></el-icon> 连续4次合格
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="8">
        <div class="kpi-card purple">
          <div class="kpi-code">PATH-11</div>
          <div class="kpi-icon"><el-icon><Medal /></el-icon></div>
          <div class="kpi-value">100%</div>
          <div class="kpi-label">分子病理室间质评合格率</div>
          <div class="kpi-trend success">
            <el-icon><CircleCheck /></el-icon> 连续3次合格
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 第五组：诊断准确性指标（PATH-12~13）-->
    <div class="section-title pink">
      <el-icon><Aim /></el-icon>
      诊断准确性指标（PATH-12~13）
    </div>
    <el-row :gutter="16" class="kpi-row">
      <el-col :xs="24" :sm="12">
        <div class="kpi-card pink">
          <div class="kpi-code">PATH-12</div>
          <div class="kpi-icon"><el-icon><Search /></el-icon></div>
          <div class="kpi-value">96.5%</div>
          <div class="kpi-label">细胞学病理诊断质控符合率</div>
          <div class="kpi-trend success">
            <el-icon><ArrowUp /></el-icon> 较上期 +1.2%
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12">
        <div class="kpi-card success">
          <div class="kpi-code">PATH-13</div>
          <div class="kpi-icon"><el-icon><CircleCheck /></el-icon></div>
          <div class="kpi-value">98.9%</div>
          <div class="kpi-label">术中快速诊断与石蜡诊断符合率</div>
          <div class="kpi-trend success">
            <el-icon><ArrowUp /></el-icon> 较上期 +0.4%
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="16" class="bottom-row">
      <el-col :lg="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><TrendCharts /></el-icon>
              <span>关键指标月度趋势</span>
              <el-dropdown @command="handleChartSwitch">
                <el-button link>
                  更多指标<el-icon class="el-icon--right"><ArrowDown /></el-icon>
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
          </template>
          <div class="chart-container">
            <v-chart class="chart" :option="trendChartOption" autoresize />
          </div>
        </el-card>
      </el-col>
      <el-col :lg="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><Warning /></el-icon>
              <span>质控预警</span>
              <el-tag type="danger" size="small">2 项需关注</el-tag>
            </div>
          </template>
          <div class="alert-list">
            <div class="alert-card danger">
              <div class="alert-icon"><el-icon><Timer /></el-icon></div>
              <div class="alert-content">
                <div class="alert-title">诊断及时率偏低</div>
                <div class="alert-desc">PATH-06、PATH-07 未达标，建议优化 workflow</div>
              </div>
            </div>
            <div class="alert-card warning">
              <div class="alert-icon"><el-icon><User /></el-icon></div>
              <div class="alert-content">
                <div class="alert-title">人员配置紧张</div>
                <div class="alert-desc">PATH-02 接近临界值，建议增加技术人员</div>
              </div>
            </div>
            <div class="alert-card info">
              <div class="alert-icon"><el-icon><Calendar /></el-icon></div>
              <div class="alert-content">
                <div class="alert-title">室间质评即将开始</div>
                <div class="alert-desc">2024年第二次室间质评报名截止：6月15日</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细指标表格 -->
    <el-card class="metric-table-card">
      <template #header>
        <div class="card-header">
          <el-icon><List /></el-icon>
          <span>详细指标列表</span>
        </div>
      </template>
      <el-table :data="metricList" stripe>
        <el-table-column prop="code" label="指标编号" width="100">
          <template #default="{ row }">
            <code>{{ row.code }}</code>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="指标名称" min-width="250">
          <template #default="{ row }">
            <div class="metric-name">
              <el-icon :size="16" :class="row.iconClass"><component :is="row.icon" /></el-icon>
              {{ row.name }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="分类" width="120">
          <template #default="{ row }">
            <el-tag :type="row.categoryType" size="small">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="current" label="当前值" width="100">
          <template #default="{ row }">
            <strong>{{ row.current }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="target" label="目标值" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.statusType" size="small">
              <el-icon v-if="row.status === '达标'"><CircleCheck /></el-icon>
              <el-icon v-else-if="row.status === '未达标'"><CircleClose /></el-icon>
              <el-icon v-else><Warning /></el-icon>
              {{ row.status }}
            </el-tag>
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
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { TrendCharts, Check, Warning, Search } from '@element-plus/icons-vue';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import VChart from 'vue-echarts';
use([CanvasRenderer, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent]);

const timePeriod = ref('month');
const currentMetric = ref('fixation');

// 人员配置饼图
const staffChartOption = computed(() => ({
  tooltip: { trigger: 'item' },
  series: [{
    type: 'pie',
    radius: ['40%', '70%'],
    avoidLabelOverlap: false,
    label: { show: false },
    data: [
      { value: 8, name: '病理医师', itemStyle: { color: '#0ea5e9' } },
      { value: 12, name: '技术人员', itemStyle: { color: '#22c55e' } },
      { value: 3, name: '其他', itemStyle: { color: '#94a3b8' } }
    ]
  }]
}));

// 趋势图配置
const datasets: Record<string, any> = {
  fixation: {
    name: '标本规范化固定率',
    data: [97.5, 97.8, 98.0, 98.2, 98.4, 98.5],
    color: '#22c55e'
  },
  he: {
    name: 'HE染色切片优良率',
    data: [96.0, 96.3, 96.5, 96.8, 97.0, 97.2],
    color: '#0ea5e9'
  },
  ihc: {
    name: '免疫组化染色切片优良率',
    data: [95.5, 95.8, 96.2, 96.5, 96.6, 96.8],
    color: '#8b5cf6'
  },
  timely: {
    name: '组织病理诊断及时率',
    data: [94.0, 93.5, 93.0, 92.5, 92.0, 91.5],
    color: '#f59e0b'
  }
};

const trendChartOption = computed(() => {
  const ds = datasets[currentMetric.value];
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['1月', '2月', '3月', '4月', '5月', '6月']
    },
    yAxis: {
      type: 'value',
      min: 85,
      max: 100
    },
    series: [{
      name: ds.name,
      type: 'line',
      data: ds.data,
      smooth: true,
      itemStyle: { color: ds.color },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: ds.color + '4D' },
            { offset: 1, color: ds.color + '0D' }
          ]
        }
      }
    }]
  };
});

const handleChartSwitch = (command: string) => {
  currentMetric.value = command;
};

// 指标列表数据
const metricList = [
  { code: 'PATH-01', name: '每百张床位病理医师数', icon: 'UserFilled', iconClass: 'text-purple', category: '资源配置', categoryType: 'primary', current: '2.5人', target: '≥2人', status: '达标', statusType: 'success', trend: '持平', trendIcon: 'minus', trendClass: 'text-secondary' },
  { code: 'PATH-02', name: '每百张床位病理技术人员数', icon: 'User', iconClass: 'text-purple', category: '资源配置', categoryType: 'primary', current: '3.2人', target: '≥3人', status: '达标', statusType: 'success', trend: '+0.1人', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-03', name: '标本规范化固定率', icon: 'Collection', iconClass: 'text-success', category: '标本质量', categoryType: 'success', current: '98.5%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.3%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-04', name: 'HE染色切片优良率', icon: 'Picture', iconClass: 'text-success', category: '制片质量', categoryType: 'success', current: '97.2%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.5%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-05', name: '免疫组化染色切片优良率', icon: 'Watermelon', iconClass: 'text-success', category: '制片质量', categoryType: 'success', current: '96.8%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.8%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-06', name: '术中快速诊断及时率', icon: 'ColdDrink', iconClass: 'text-warning', category: '诊断及时性', categoryType: 'warning', current: '94.5%', target: '≥95%', status: '未达标', statusType: 'danger', trend: '-2.1%', trendIcon: 'down', trendClass: 'text-danger' },
  { code: 'PATH-07', name: '组织病理诊断及时率', icon: 'Document', iconClass: 'text-warning', category: '诊断及时性', categoryType: 'warning', current: '91.2%', target: '≥95%', status: '未达标', statusType: 'danger', trend: '-1.5%', trendIcon: 'down', trendClass: 'text-danger' },
  { code: 'PATH-08', name: '细胞病理诊断及时率', icon: 'View', iconClass: 'text-info', category: '诊断及时性', categoryType: 'info', current: '95.8%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.6%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-09', name: '分子病理检测室内质控合格率', icon: 'Check', iconClass: 'text-info', category: '分子病理', categoryType: 'info', current: '98.2%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.4%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-10', name: '免疫组化染色室间质评合格率', icon: 'Trophy', iconClass: 'text-purple', category: '室间质评', categoryType: 'primary', current: '100%', target: '100%', status: '优秀', statusType: 'success', trend: '连续4次', trendIcon: 'minus', trendClass: 'text-success' },
  { code: 'PATH-11', name: '分子病理室间质评合格率', icon: 'Medal', iconClass: 'text-purple', category: '室间质评', categoryType: 'primary', current: '100%', target: '100%', status: '优秀', statusType: 'success', trend: '连续3次', trendIcon: 'minus', trendClass: 'text-success' },
  { code: 'PATH-12', name: '细胞学病理诊断质控符合率', icon: 'Search', iconClass: 'text-pink', category: '诊断准确性', categoryType: 'danger', current: '96.5%', target: '≥95%', status: '达标', statusType: 'success', trend: '+1.2%', trendIcon: 'up', trendClass: 'text-success' },
  { code: 'PATH-13', name: '术中快速诊断与石蜡诊断符合率', icon: 'CircleCheck', iconClass: 'text-success', category: '诊断准确性', categoryType: 'danger', current: '98.9%', target: '≥97%', status: '达标', statusType: 'success', trend: '+0.4%', trendIcon: 'up', trendClass: 'text-success' }
];
</script>

<style scoped lang="scss">
/* 统一医疗蓝配色 */
$primary: #0ea5e9;
$primary-dark: #0284c7;
$primary-light: #38bdf8;
$bg-light: #f8fafc;

.qc-dashboard-page {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 20px 24px;
  background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
  border-bottom: 4px solid #38bdf8;
  color: white;

  .page-title {
    font-size: 24px;
    font-weight: 600;
    margin: 0 0 8px;
    display: flex;
    align-items: center;
    gap: 12px;

    .el-icon {
      font-size: 28px;
    }
  }

  .page-subtitle {
    font-size: 14px;
    opacity: 0.9;
    margin: 0;
  }
}

.time-selector {
  .el-radio-button__inner {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.3);
    color: white;

    &.is-active {
      background: white;
      color: #0284c7;
    }
  }
}

.overview-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  box-shadow: none;
}

.overview-stat {
  text-align: center;
  padding: 20px;

  .overview-value {
    font-size: 32px;
    font-weight: 700;
    color: #1a1a2e;
    margin-bottom: 6px;

    &.text-success { color: #28a745; }
    &.text-warning { color: #f59e0b; }
    &.text-danger { color: #dc3545; }
  }

  .overview-label {
    font-size: 13px;
    color: #6c757d;
    color: #64748b;
  }
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #334155;
  margin: 24px 0 16px;
  padding-left: 12px;
  border-left: 4px solid;
  display: flex;
  align-items: center;
  gap: 8px;

  &.purple { border-color: #8b5cf6; color: #7c3aed; }
  &.success { border-color: #22c55e; color: #16a34a; }
  &.warning { border-color: #f59e0b; color: #d97706; }
  &.info { border-color: #06b6d4; color: #0891b2; }
  &.pink { border-color: #ec4899; color: #db2777; }
}

.kpi-row {
  margin-bottom: 8px;
}

.kpi-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  height: 100%;
  
  &:hover {
    border-color: #0ea5e9;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }

  .kpi-code {
    font-size: 12px;
    color: #94a3b8;
    font-weight: 500;
    margin-bottom: 12px;
  }

  .kpi-icon {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    margin-bottom: 12px;
    background: #f0f9ff;
    color: #0ea5e9;
    transition: all 0.25s ease;
  }
  
  &:hover .kpi-icon {
    background: #0ea5e9;
    color: white;
    transform: scale(1.05);
  }

  .kpi-value {
    font-size: 28px;
    font-weight: 700;
    color: #1a1a2e;
    margin-bottom: 4px;

    &.small {
      font-size: 22px;
    }
  }

  .kpi-label {
    font-size: 13px;
    color: #6c757d;
    margin-bottom: 12px;
  }

  .kpi-trend {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    padding: 4px 10px;
    border-radius: 4px;
    font-weight: 500;

    &.success {
      background: #d4edda;
      color: #155724;
    }

    &.danger {
      background: #f8d7da;
      color: #721c24;
    }
  }
}

.chart-card {
  height: 100%;

  .chart-header {
    font-size: 14px;
    font-weight: 600;
    color: #334155;
  }

  .mini-chart {
    height: 150px;

    .chart {
      width: 100%;
      height: 100%;
    }
  }
}

.bottom-row {
  margin-top: 16px;

  .chart-container {
    height: 280px;

    .chart {
      width: 100%;
      height: 100%;
    }
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #334155;

  .el-dropdown {
    margin-left: auto;
  }
}

.alert-list {
  .alert-card {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 10px;
    margin-bottom: 12px;

    &.danger {
      background: #fef2f2;
      border: 1px solid #fecaca;
    }

    &.warning {
      background: #fffbeb;
      border: 1px solid #fcd34d;
    }

    &.info {
      background: #eff6ff;
      border: 1px solid #93c5fd;
    }

    .alert-icon {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      flex-shrink: 0;

      .danger & { background: #fee2e2; color: #dc2626; }
      .warning & { background: #fef3c7; color: #d97706; }
      .info & { background: #dbeafe; color: #2563eb; }
    }

    .alert-content {
      flex: 1;
    }

    .alert-title {
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 2px;
    }

    .alert-desc {
      font-size: 12px;
      color: #64748b;
    }
  }
}

.metric-table-card {
  margin-top: 20px;

  code {
    background: #f1f5f9;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 12px;
    color: #334155;
  }

  .metric-name {
    display: flex;
    align-items: center;
    gap: 8px;

    .el-icon {
      font-size: 16px;
    }
  }
}

.text-purple { color: #8b5cf6; }
.text-success { color: #22c55e; }
.text-warning { color: #f59e0b; }
.text-info { color: #06b6d4; }
.text-pink { color: #ec4899; }
.text-secondary { color: #64748b; }
</style>
