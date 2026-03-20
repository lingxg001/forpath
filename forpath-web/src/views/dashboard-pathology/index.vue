<template>
  <div class="pathology-dashboard">
    <!-- 动态背景 -->
    <div class="bg-animation">
      <div class="bg-gradient"></div>
      <div class="bg-grid"></div>
    </div>

    <!-- 页面头部 -->
    <header class="page-header">
      <div class="header-content">
        <div class="header-left">
          <div class="logo-badge">
            <el-icon><Monitor /></el-icon>
          </div>
          <div class="header-text">
            <h1>病理质控驾驶舱</h1>
            <p class="subtitle">《病理专业医疗质量控制指标（2024版）》13项核心指标监控</p>
          </div>
        </div>
        <div class="header-actions">
          <div class="time-selector">
            <button 
              v-for="period in periods" 
              :key="period.key"
              class="period-btn"
              :class="{ active: currentPeriod === period.key }"
              @click="changePeriod(period.key)"
            >{{ period.label }}</button>
          </div>
          <div class="time-display">
            <el-icon><Timer /></el-icon>
            <span>{{ currentTime }}</span>
          </div>
          <el-button class="action-btn" @click="refreshData">
            <el-icon><Refresh /></el-icon>
          </el-button>
        </div>
      </div>
    </header>

    <!-- 主要内容 -->
    <main class="main-content">
      <!-- 概览统计 -->
      <section class="stats-section">
        <div class="stat-card primary">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><DocumentChecked /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">13</div>
            <div class="stat-label">质控指标总数</div>
            <div class="stat-status">全面监控</div>
          </div>
        </div>

        <div class="stat-card success">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><CircleCheck /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">10</div>
            <div class="stat-label">达标指标</div>
            <div class="stat-trend up">
              <el-icon><ArrowUp /></el-icon> 76.9%
            </div>
          </div>
        </div>

        <div class="stat-card warning">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">2</div>
            <div class="stat-label">需关注指标</div>
            <div class="stat-alert">需改进</div>
          </div>
        </div>

        <div class="stat-card danger">
          <div class="stat-glow"></div>
          <div class="stat-icon">
            <el-icon><CircleClose /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">1</div>
            <div class="stat-label">未达标指标</div>
            <div class="stat-alert">紧急</div>
          </div>
        </div>
      </section>

      <!-- 指标分组展示 -->
      <div class="metrics-container">
        <!-- 资源配置指标 -->
        <div class="metric-group">
          <div class="group-header">
            <el-icon><User /></el-icon>
            <span>资源配置指标（PATH-01~02）</span>
          </div>
          <div class="resource-layout">
            <div class="metric-cards compact">
              <div class="metric-card" v-for="item in resourceMetrics" :key="item.code">
                <div class="card-glow"></div>
                <div class="card-header">
                  <span class="code">{{ item.code }}</span>
                  <el-tag :type="item.statusType" size="small">{{ item.status }}</el-tag>
                </div>
                <div class="card-body">
                  <div class="metric-icon">
                    <el-icon><component :is="item.icon" /></el-icon>
                  </div>
                  <div class="metric-value">{{ item.value }}</div>
                  <div class="metric-name">{{ item.name }}</div>
                </div>
                <div class="card-footer">
                  <span class="target">目标: {{ item.target }}</span>
                </div>
              </div>
            </div>
            <!-- 人员配置结构饼图 -->
            <div class="chart-mini">
              <div class="chart-title">人员配置结构</div>
              <v-chart class="mini-chart" :option="staffChartOption" autoresize />
            </div>
          </div>
        </div>

        <!-- 标本处理与制片质量指标 -->
        <div class="metric-group">
          <div class="group-header success">
            <el-icon><Collection /></el-icon>
            <span>标本处理与制片质量指标（PATH-03~05）</span>
          </div>
          <div class="metric-cards three-cols">
            <div class="metric-card compact" v-for="item in qualityMetrics" :key="item.code">
              <div class="card-glow"></div>
              <div class="card-header">
                <span class="code">{{ item.code }}</span>
                <el-tag :type="item.statusType" size="small">{{ item.status }}</el-tag>
              </div>
              <div class="card-body">
                <div class="metric-icon" :class="item.iconClass">
                  <el-icon><component :is="item.icon" /></el-icon>
                </div>
                <div class="metric-value">{{ item.value }}</div>
                <div class="metric-name">{{ item.name }}</div>
              </div>
              <div class="card-footer">
                <span class="target">目标: {{ item.target }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 诊断及时性指标 -->
        <div class="metric-group">
          <div class="group-header warning">
            <el-icon><Timer /></el-icon>
            <span>诊断及时性指标（PATH-06~08）</span>
          </div>
          <div class="metric-cards three-cols">
            <div class="metric-card compact" v-for="item in timelinessMetrics" :key="item.code">
              <div class="card-glow"></div>
              <div class="card-header">
                <span class="code">{{ item.code }}</span>
                <el-tag :type="item.statusType" size="small">{{ item.status }}</el-tag>
              </div>
              <div class="card-body">
                <div class="metric-icon warning">
                  <el-icon><component :is="item.icon" /></el-icon>
                </div>
                <div class="metric-value">{{ item.value }}</div>
                <div class="metric-name">{{ item.name }}</div>
              </div>
              <div class="card-footer">
                <span class="target">目标: {{ item.target }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 分子病理指标 -->
        <div class="metric-group">
          <div class="group-header info">
            <el-icon><DataAnalysis /></el-icon>
            <span>分子病理与室间质评指标（PATH-09~11）</span>
          </div>
          <div class="metric-cards three-cols">
            <div class="metric-card compact" v-for="item in molecularMetrics" :key="item.code">
              <div class="card-glow"></div>
              <div class="card-header">
                <span class="code">{{ item.code }}</span>
                <el-tag :type="item.statusType" size="small">{{ item.status }}</el-tag>
              </div>
              <div class="card-body">
                <div class="metric-icon info">
                  <el-icon><component :is="item.icon" /></el-icon>
                </div>
                <div class="metric-value">{{ item.value }}</div>
                <div class="metric-name">{{ item.name }}</div>
              </div>
              <div class="card-footer">
                <span class="target">目标: {{ item.target }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 诊断准确性指标 -->
        <div class="metric-group">
          <div class="group-header pink">
            <el-icon><Aim /></el-icon>
            <span>诊断准确性指标（PATH-12~13）</span>
          </div>
          <div class="metric-cards two-cols">
            <div class="metric-card" v-for="item in accuracyMetrics" :key="item.code">
              <div class="card-glow"></div>
              <div class="card-header">
                <span class="code">{{ item.code }}</span>
                <el-tag :type="item.statusType" size="small">{{ item.status }}</el-tag>
              </div>
              <div class="card-body">
                <div class="metric-icon pink">
                  <el-icon><component :is="item.icon" /></el-icon>
                </div>
                <div class="metric-value">{{ item.value }}</div>
                <div class="metric-name">{{ item.name }}</div>
                <div class="metric-trend" :class="item.trendType">
                  <el-icon><component :is="item.trendIcon" /></el-icon>
                  {{ item.trend }}
                </div>
              </div>
              <div class="card-footer">
                <span class="target">目标: {{ item.target }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间区域：趋势图 + 预警信息 -->
      <div class="middle-section">
        <div class="chart-panel">
          <div class="panel-header">
            <div class="panel-title">
              <el-icon><TrendCharts /></el-icon>
              <span>关键指标月度趋势</span>
            </div>
            <el-dropdown>
              <el-button class="action-btn" size="small">
                更多指标<el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>标本固定率</el-dropdown-item>
                  <el-dropdown-item>HE染色优良率</el-dropdown-item>
                  <el-dropdown-item>免疫组化优良率</el-dropdown-item>
                  <el-dropdown-item>诊断及时率</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          <div class="chart-container">
            <v-chart class="chart" :option="multiLineChartOption" autoresize />
          </div>
        </div>

        <!-- 质控预警 -->
        <div class="alert-panel">
          <div class="panel-header">
            <div class="panel-title">
              <el-icon><WarningFilled /></el-icon>
              <span>质控预警</span>
            </div>
            <el-tag type="danger" size="small">2 项需关注</el-tag>
          </div>
          <div class="alert-list">
            <div class="alert-item danger" v-for="alert in alerts" :key="alert.id">
              <div class="alert-icon">
                <el-icon><component :is="alert.icon" /></el-icon>
              </div>
              <div class="alert-content">
                <div class="alert-title">{{ alert.title }}</div>
                <div class="alert-desc">{{ alert.desc }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 详细指标表格 -->
      <div class="table-section">
        <div class="table-panel">
          <div class="panel-header">
            <div class="panel-title">
              <el-icon><List /></el-icon>
              <span>详细指标列表</span>
            </div>
          </div>
          <el-table :data="metricTableData" style="width: 100%" :header-cell-style="headerStyle">
            <el-table-column prop="code" label="指标编号" width="100">
              <template #default="{ row }">
                <code class="metric-code">{{ row.code }}</code>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="指标名称" min-width="200">
              <template #default="{ row }">
                <div class="metric-name-cell">
                  <el-icon :class="row.iconClass"><component :is="row.icon" /></el-icon>
                  <span>{{ row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="category" label="分类" width="120">
              <template #default="{ row }">
                <el-tag :type="row.categoryType" size="small" effect="plain">{{ row.category }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="value" label="当前值" width="100">
              <template #default="{ row }">
                <span class="value-cell" :class="row.valueClass">{{ row.value }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="target" label="目标值" width="100" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.statusType" size="small">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="trend" label="趋势" width="120">
              <template #default="{ row }">
                <span class="trend-cell" :class="row.trendClass">
                  <el-icon><component :is="row.trendIcon" /></el-icon>
                  {{ row.trend }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 底部统计 -->
      <div class="bottom-info">
        <div class="info-panel">
          <div class="info-content">
            <el-icon><InfoFilled /></el-icon>
            <span>数据更新时间：{{ currentTime }} | 统计周期：本月 | 数据来源：病理科信息系统</span>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import {
  Monitor, Timer, Refresh, DocumentChecked, CircleCheck,
  Warning, CircleClose, User, Collection, TrendCharts,
  DataAnalysis, ArrowUp, Aim, WarningFilled, List, ArrowDown, Minus, InfoFilled
} from '@element-plus/icons-vue';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import VChart from 'vue-echarts';

use([CanvasRenderer, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent]);

// 当前时间
const currentTime = ref('');
let timeTimer: number;

const updateTime = () => {
  const now = new Date();
  currentTime.value = now.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 资源配置指标
const resourceMetrics = ref([
  { code: 'PATH-01', name: '每百张床位病理医师数', value: '2.5人', target: '≥2人', status: '达标', statusType: 'success', icon: User },
  { code: 'PATH-02', name: '每百张床位病理技术人员数', value: '3.2人', target: '≥3人', status: '达标', statusType: 'success', icon: User }
]);

// 标本处理与制片质量指标
const qualityMetrics = ref([
  { code: 'PATH-03', name: '标本规范化固定率', value: '98.5%', target: '≥95%', status: '达标', statusType: 'success', icon: Collection, iconClass: 'success' },
  { code: 'PATH-04', name: 'HE染色切片优良率', value: '97.2%', target: '≥95%', status: '达标', statusType: 'success', icon: DocumentChecked, iconClass: 'success' },
  { code: 'PATH-05', name: '免疫组化染色切片优良率', value: '96.8%', target: '≥95%', status: '达标', statusType: 'success', icon: CircleCheck, iconClass: 'success' }
]);

// 诊断及时性指标
const timelinessMetrics = ref([
  { code: 'PATH-06', name: '术中快速诊断及时率', value: '94.5%', target: '≥95%', status: '未达标', statusType: 'danger', icon: Timer },
  { code: 'PATH-07', name: '组织病理诊断及时率', value: '91.2%', target: '≥95%', status: '未达标', statusType: 'danger', icon: Timer },
  { code: 'PATH-08', name: '细胞病理诊断及时率', value: '95.8%', target: '≥95%', status: '达标', statusType: 'success', icon: Timer }
]);

// 分子病理指标
const molecularMetrics = ref([
  { code: 'PATH-09', name: '分子病理检测室内质控合格率', value: '98.2%', target: '≥95%', status: '达标', statusType: 'success', icon: DataAnalysis },
  { code: 'PATH-10', name: '免疫组化染色室间质评合格率', value: '100%', target: '100%', status: '优秀', statusType: 'success', icon: CircleCheck },
  { code: 'PATH-11', name: '分子病理室间质评合格率', value: '100%', target: '100%', status: '优秀', statusType: 'success', icon: CircleCheck }
]);

// 诊断准确性指标
const accuracyMetrics = ref([
  { code: 'PATH-12', name: '细胞学病理诊断质控符合率', value: '96.5%', target: '≥95%', status: '达标', statusType: 'success', icon: CircleCheck, trend: '较上期 +1.2%', trendType: 'up', trendIcon: ArrowUp },
  { code: 'PATH-13', name: '术中快速诊断与石蜡诊断符合率', value: '98.9%', target: '≥97%', status: '达标', statusType: 'success', icon: DocumentChecked, trend: '较上期 +0.4%', trendType: 'up', trendIcon: ArrowUp }
]);

// 质控预警
const alerts = ref([
  { id: 1, title: '诊断及时率偏低', desc: 'PATH-06、PATH-07 未达标，建议优化 workflow', icon: Timer },
  { id: 2, title: '人员配置紧张', desc: 'PATH-02 接近临界值，建议增加技术人员', icon: User },
  { id: 3, title: '室间质评即将开始', desc: '2024年第二次室间质评报名截止：6月15日', icon: DocumentChecked }
]);

// 详细指标表格数据
const metricTableData = ref([
  { code: 'PATH-01', name: '每百张床位病理医师数', category: '资源配置', categoryType: 'primary', value: '2.5人', target: '≥2人', status: '达标', statusType: 'success', trend: '持平', trendClass: 'flat', trendIcon: Minus, icon: User, iconClass: 'text-purple' },
  { code: 'PATH-02', name: '每百张床位病理技术人员数', category: '资源配置', categoryType: 'primary', value: '3.2人', target: '≥3人', status: '达标', statusType: 'success', trend: '+0.1人', trendClass: 'up', trendIcon: ArrowUp, icon: User, iconClass: 'text-purple' },
  { code: 'PATH-03', name: '标本规范化固定率', category: '标本质量', categoryType: 'success', value: '98.5%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.3%', trendClass: 'up', trendIcon: ArrowUp, icon: Collection, iconClass: 'text-success' },
  { code: 'PATH-04', name: 'HE染色切片优良率', category: '制片质量', categoryType: 'success', value: '97.2%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.5%', trendClass: 'up', trendIcon: ArrowUp, icon: DocumentChecked, iconClass: 'text-success' },
  { code: 'PATH-05', name: '免疫组化染色切片优良率', category: '制片质量', categoryType: 'success', value: '96.8%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.8%', trendClass: 'up', trendIcon: ArrowUp, icon: CircleCheck, iconClass: 'text-success' },
  { code: 'PATH-06', name: '术中快速诊断及时率', category: '诊断及时性', categoryType: 'warning', value: '94.5%', target: '≥95%', status: '未达标', statusType: 'danger', trend: '-2.1%', trendClass: 'down', trendIcon: ArrowDown, icon: Timer, iconClass: 'text-warning' },
  { code: 'PATH-07', name: '组织病理诊断及时率', category: '诊断及时性', categoryType: 'warning', value: '91.2%', target: '≥95%', status: '未达标', statusType: 'danger', trend: '-1.5%', trendClass: 'down', trendIcon: ArrowDown, icon: Timer, iconClass: 'text-warning' },
  { code: 'PATH-08', name: '细胞病理诊断及时率', category: '诊断及时性', categoryType: 'warning', value: '95.8%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.6%', trendClass: 'up', trendIcon: ArrowUp, icon: Timer, iconClass: 'text-info' },
  { code: 'PATH-09', name: '分子病理检测室内质控合格率', category: '分子病理', categoryType: 'info', value: '98.2%', target: '≥95%', status: '达标', statusType: 'success', trend: '+0.4%', trendClass: 'up', trendIcon: ArrowUp, icon: DataAnalysis, iconClass: 'text-info' },
  { code: 'PATH-10', name: '免疫组化染色室间质评合格率', category: '室间质评', categoryType: 'primary', value: '100%', target: '100%', status: '优秀', statusType: 'success', trend: '连续4次合格', trendClass: 'up', trendIcon: CircleCheck, icon: CircleCheck, iconClass: 'text-purple' },
  { code: 'PATH-11', name: '分子病理室间质评合格率', category: '室间质评', categoryType: 'primary', value: '100%', target: '100%', status: '优秀', statusType: 'success', trend: '连续3次合格', trendClass: 'up', trendIcon: CircleCheck, icon: CircleCheck, iconClass: 'text-purple' },
  { code: 'PATH-12', name: '细胞学病理诊断质控符合率', category: '诊断准确性', categoryType: 'danger', value: '96.5%', target: '≥95%', status: '达标', statusType: 'success', trend: '+1.2%', trendClass: 'up', trendIcon: ArrowUp, icon: CircleCheck, iconClass: 'text-pink' },
  { code: 'PATH-13', name: '术中快速诊断与石蜡诊断符合率', category: '诊断准确性', categoryType: 'danger', value: '98.9%', target: '≥97%', status: '达标', statusType: 'success', trend: '+0.4%', trendClass: 'up', trendIcon: ArrowUp, icon: DocumentChecked, iconClass: 'text-success' }
]);

// 表格头部样式
const headerStyle = () => ({
  background: 'rgba(255,255,255,0.05)',
  color: 'rgba(255,255,255,0.7)',
  fontWeight: 600,
  borderBottom: '1px solid rgba(255,255,255,0.1)'
});

// 趋势图标签
const trendTabs = [
  { key: 'he', label: 'HE染色' },
  { key: 'ihc', label: '免疫组化' },
  { key: 'timely', label: '及时率' }
];
const currentTab = ref('he');

// 时间周期选择
const periods = [
  { key: 'month', label: '本月' },
  { key: 'quarter', label: '本季' },
  { key: 'year', label: '本年' }
];
const currentPeriod = ref('month');

const changePeriod = (period: string) => {
  currentPeriod.value = period;
};

// 多线图表数据（三条线同时显示）
const multiLineData: Record<string, { labels: string[]; series: { name: string; data: number[]; color: string }[] }> = {
  month: {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
    series: [
      { name: '标本规范化固定率', data: [97.5, 97.8, 98.0, 98.2, 98.4, 98.5], color: '#22c55e' },
      { name: 'HE染色优良率', data: [96.0, 96.3, 96.5, 96.8, 97.0, 97.2], color: '#0ea5e9' },
      { name: '诊断及时率', data: [94.0, 93.5, 93.0, 92.5, 92.0, 91.5], color: '#f59e0b' }
    ]
  },
  quarter: {
    labels: ['第一季度', '第二季度', '第三季度'],
    series: [
      { name: '标本规范化固定率', data: [97.8, 98.3, 98.5], color: '#22c55e' },
      { name: 'HE染色优良率', data: [95.8, 96.5, 97.2], color: '#0ea5e9' },
      { name: '诊断及时率', data: [94.5, 93.0, 91.5], color: '#f59e0b' }
    ]
  },
  year: {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    series: [
      { name: '标本规范化固定率', data: [96.0, 96.5, 97.0, 97.5, 97.8, 98.0, 98.2, 98.3, 98.4, 98.5, 98.5, 98.5], color: '#22c55e' },
      { name: 'HE染色优良率', data: [94.5, 95.0, 95.5, 96.0, 96.3, 96.5, 96.6, 96.8, 96.9, 97.0, 97.1, 97.2], color: '#0ea5e9' },
      { name: '诊断及时率', data: [96.0, 95.5, 95.0, 94.5, 94.0, 93.5, 93.0, 92.5, 92.0, 91.8, 91.5, 91.2], color: '#f59e0b' }
    ]
  }
};

// 多线图表配置
const multiLineChartOption = computed(() => {
  const data = multiLineData[currentPeriod.value];
  return {
    backgroundColor: 'transparent',
    tooltip: { 
      trigger: 'axis', 
      backgroundColor: 'rgba(0,0,0,0.8)', 
      borderColor: '#333', 
      textStyle: { color: '#fff' }
    },
    legend: { 
      data: ['标本规范化固定率', 'HE染色优良率', '诊断及时率'],
      textStyle: { color: 'rgba(255,255,255,0.7)' },
      top: 10
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: { 
      type: 'category', 
      boundaryGap: false, 
      data: data.labels, 
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } }, 
      axisLabel: { color: 'rgba(255,255,255,0.6)' } 
    },
    yAxis: { 
      type: 'value', 
      min: 85, 
      max: 100, 
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.2)' } }, 
      axisLabel: { color: 'rgba(255,255,255,0.6)', formatter: '{value}%' }, 
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.1)' } } 
    },
    series: data.series.map(s => ({
      name: s.name,
      type: 'line',
      data: s.data,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { width: 2, color: s.color },
      itemStyle: { color: s.color },
      areaStyle: { 
        color: { 
          type: 'linear', 
          x: 0, y: 0, x2: 0, y2: 1, 
          colorStops: [{ offset: 0, color: s.color + '33' }, { offset: 1, color: s.color + '05' }] 
        } 
      }
    }))
  };
});

// 人员配置结构饼图配置
const staffChartOption = computed(() => ({
  backgroundColor: 'transparent',
  tooltip: { trigger: 'item', backgroundColor: 'rgba(0,0,0,0.8)', borderColor: '#333', textStyle: { color: '#fff' }, formatter: '{b}: {c}人 ({d}%)' },
  legend: { orient: 'vertical', right: '5%', top: 'center', textStyle: { color: 'rgba(255,255,255,0.7)' }, itemWidth: 12, itemHeight: 12 },
  series: [{
    type: 'pie',
    radius: ['45%', '70%'],
    center: ['35%', '50%'],
    avoidLabelOverlap: false,
    label: { show: false },
    labelLine: { show: false },
    data: [
      { value: 5, name: '病理医师', itemStyle: { color: '#0ea5e9' } },
      { value: 8, name: '技术人员', itemStyle: { color: '#22c55e' } },
      { value: 2, name: '其他', itemStyle: { color: '#94a3b8' } }
    ]
  }]
}));

const refreshData = () => {
  updateTime();
};

onMounted(() => {
  updateTime();
  timeTimer = window.setInterval(updateTime, 60000);
});

onUnmounted(() => {
  clearInterval(timeTimer);
});
</script>

<style scoped lang="scss">
$primary: #667eea;
$primary-dark: #6b46c1;
$success: #22c55e;
$warning: #f59e0b;
$danger: #ef4444;
$info: #06b6d4;

.pathology-dashboard {
  min-height: 100vh;
  position: relative;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  overflow-x: hidden;
}

// 动态背景
.bg-animation {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.bg-gradient {
  position: absolute;
  top: -50%;
  left: -50%;
  right: -50%;
  bottom: -50%;
  background: radial-gradient(ellipse at 30% 20%, rgba(102, 126, 234, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse at 70% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 50%);
  animation: bgRotate 30s linear infinite;
}

.bg-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

@keyframes bgRotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

// 页面头部
.page-header {
  position: relative;
  z-index: 1;
  padding: 1.5rem 2rem;
  background: rgba(255,255,255,0.05);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1600px;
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
  background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4);
}

.header-text h1 {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  margin: 0 0 0.25rem;
}

.subtitle {
  font-size: 0.875rem;
  color: rgba(255,255,255,0.5);
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.time-selector {
  display: flex;
  gap: 0.25rem;
  background: rgba(255,255,255,0.1);
  padding: 0.25rem;
  border-radius: 8px;
  
  .period-btn {
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    color: rgba(255,255,255,0.7);
    background: transparent;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s;
    
    &:hover {
      color: white;
      background: rgba(255,255,255,0.1);
    }
    
    &.active {
      color: #0ea5e9;
      background: white;
      font-weight: 500;
    }
  }
}

.time-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255,255,255,0.6);
  font-size: 0.875rem;
  padding: 0.5rem 1rem;
  background: rgba(255,255,255,0.05);
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.1);
}

.action-btn {
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.8);
  
  &:hover {
    background: rgba(255,255,255,0.1);
    color: white;
  }
}

// 主要内容
.main-content {
  position: relative;
  z-index: 1;
  padding: 1.5rem 2rem;
  max-width: 1600px;
  margin: 0 auto;
}

// 统计卡片区域
.stats-section {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  position: relative;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-4px);
    border-color: rgba(255,255,255,0.2);
  }
  
  .stat-glow {
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200px;
    height: 200px;
    border-radius: 50%;
    opacity: 0.5;
    pointer-events: none;
  }
  
  .stat-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    color: white;
    flex-shrink: 0;
  }
  
  .stat-info {
    flex: 1;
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
    color: rgba(255,255,255,0.5);
    margin-bottom: 0.5rem;
  }
  
  .stat-trend {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.75rem;
    color: $success;
    
    &.up {
      color: $success;
    }
  }
  
  .stat-status {
    font-size: 0.75rem;
    color: $success;
    background: rgba(34, 197, 94, 0.15);
    padding: 2px 10px;
    border-radius: 4px;
    display: inline-block;
  }
  
  .stat-alert {
    font-size: 0.75rem;
    color: $danger;
    background: rgba(239, 68, 68, 0.15);
    padding: 2px 10px;
    border-radius: 4px;
    display: inline-block;
  }
  
  &.primary {
    .stat-glow { background: radial-gradient(circle, rgba(102, 126, 234, 0.4) 0%, transparent 70%); }
    .stat-icon { background: linear-gradient(135deg, $primary 0%, $primary-dark 100%); }
    border-color: rgba(102, 126, 234, 0.3);
  }
  
  &.success {
    .stat-glow { background: radial-gradient(circle, rgba(34, 197, 94, 0.4) 0%, transparent 70%); }
    .stat-icon { background: linear-gradient(135deg, $success 0%, #16a34a 100%); }
    border-color: rgba(34, 197, 94, 0.3);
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
}

@keyframes pulse-danger {
  0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.2); }
  50% { box-shadow: 0 0 20px 5px rgba(239, 68, 68, 0.3); }
}

// 指标分组
.metrics-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

// 资源配置布局（卡片+饼图）
.resource-layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  align-items: stretch;
}

.metric-cards.compact {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

// 迷你饼图
.chart-mini {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  
  .chart-title {
    font-size: 0.9rem;
    font-weight: 600;
    color: white;
    margin-bottom: 0.5rem;
    text-align: center;
  }
  
  .mini-chart {
    flex: 1;
    min-height: 150px;
  }
}

// 三列布局
.metric-cards.three-cols {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

// 紧凑卡片样式
.metric-card.compact {
  padding: 1.5rem;
  
  .card-header {
    margin-bottom: 1rem;
  }
  
  .card-body {
    margin-bottom: 1rem;
    
    .metric-icon {
      width: 56px;
      height: 56px;
      margin-bottom: 1rem;
      
      &.success {
        background: rgba(34, 197, 94, 0.15);
        color: #22c55e;
      }
      
      &.warning {
        background: rgba(245, 158, 11, 0.15);
        color: #f59e0b;
      }
      
      &.info {
        background: rgba(6, 182, 212, 0.15);
        color: #06b6d4;
      }
    }
    
    .metric-value {
      font-size: 2rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    
    .metric-name {
      font-size: 0.875rem;
      color: rgba(255,255,255,0.6);
      margin-bottom: 0.5rem;
    }
  }
}

// 两列布局
.metric-cards.two-cols {
  grid-template-columns: repeat(2, 1fr);
}

// 粉色主题
.group-header.pink {
  border-color: #ec4899;
  .el-icon { color: #ec4899; }
}

.metric-card {
  .metric-icon.pink {
    background: rgba(236, 72, 153, 0.1);
    color: #ec4899;
  }
  
  .metric-trend {
    font-size: 0.75rem;
    margin-top: 0.5rem;
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    padding: 2px 8px;
    border-radius: 4px;
    
    &.up {
      color: #22c55e;
      background: rgba(34, 197, 94, 0.1);
    }
    
    &.down {
      color: #ef4444;
      background: rgba(239, 68, 68, 0.1);
    }
  }
}

.metric-group {
  background: rgba(255,255,255,0.02);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  padding: 1.5rem;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  color: white;
  margin-bottom: 1rem;
  padding-left: 0.75rem;
  border-left: 3px solid $primary;
  
  .el-icon {
    font-size: 1.25rem;
    color: $primary;
  }
  
  &.success { border-color: $success; .el-icon { color: $success; } }
  &.warning { border-color: $warning; .el-icon { color: $warning; } }
  &.info { border-color: $info; .el-icon { color: $info; } }
}

.metric-cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
}

.metric-card {
  position: relative;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 1.25rem;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    border-color: rgba(255,255,255,0.2);
  }
  
  .card-glow {
    position: absolute;
    top: -50%;
    right: -50%;
    width: 150px;
    height: 150px;
    background: radial-gradient(circle, rgba(102, 126, 234, 0.2) 0%, transparent 70%);
    pointer-events: none;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    
    .code {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.4);
      font-weight: 500;
    }
  }
  
  .card-body {
    text-align: center;
    margin-bottom: 1rem;
    
    .metric-icon {
      width: 48px;
      height: 48px;
      background: rgba(102, 126, 234, 0.1);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 0.75rem;
      color: $primary;
      font-size: 1.5rem;
    }
    
    .metric-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: white;
      margin-bottom: 0.25rem;
    }
    
    .metric-name {
      font-size: 0.875rem;
      color: rgba(255,255,255,0.5);
    }
  }
  
  .card-footer {
    text-align: center;
    
    .target {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.4);
    }
  }
}

// 中间区域（趋势图+预警）
.middle-section {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

// 预警面板
.alert-panel {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  overflow: hidden;
}

.alert-list {
  padding: 1rem;
}

.alert-item {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  background: rgba(239, 68, 68, 0.05);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 12px;
  margin-bottom: 0.75rem;
  
  &:last-child {
    margin-bottom: 0;
  }
  
  &.danger {
    background: rgba(239, 68, 68, 0.05);
    border-color: rgba(239, 68, 68, 0.2);
    .alert-icon { background: rgba(239, 68, 68, 0.15); color: #ef4444; }
  }
  
  &.warning {
    background: rgba(245, 158, 11, 0.05);
    border-color: rgba(245, 158, 11, 0.2);
    .alert-icon { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
  }
  
  &.info {
    background: rgba(6, 182, 212, 0.05);
    border-color: rgba(6, 182, 212, 0.2);
    .alert-icon { background: rgba(6, 182, 212, 0.15); color: #06b6d4; }
  }
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.alert-content {
  flex: 1;
}

.alert-title {
  font-weight: 600;
  color: white;
  margin-bottom: 0.25rem;
}

.alert-desc {
  font-size: 0.8rem;
  color: rgba(255,255,255,0.5);
}

// 表格区域
.table-section {
  margin-bottom: 2rem;
}

.table-panel {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  overflow: hidden;
  
  :deep(.el-table) {
    background: #1e293b;
    
    &::before {
      display: none;
    }
    
    .el-table__header-wrapper {
      th {
        background: #334155 !important;
        color: #ffffff !important;
        font-weight: 600;
        font-size: 0.875rem;
        border-bottom: 1px solid #475569;
        padding: 12px 0;
      }
    }
    
    .el-table__body-wrapper {
      tr {
        background: #1e293b;
        
        td {
          background: #1e293b;
          color: #ffffff !important;
          font-size: 0.875rem;
          border-bottom: 1px solid #334155;
          padding: 12px 0;
        }
        
        &:hover td {
          background: #334155 !important;
        }
      }
    }
  }
}

.metric-code {
  background: rgba(102, 126, 234, 0.2);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.8rem;
  color: #a5b4fc;
  font-weight: 500;
}

.metric-name-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #ffffff !important;
  font-weight: 500;
  
  .el-icon {
    font-size: 1.1rem;
  }
  
  .text-purple { color: #a78bfa; }
  .text-success { color: #4ade80; }
  .text-warning { color: #fbbf24; }
  .text-info { color: #22d3ee; }
  .text-pink { color: #f472b6; }
}

.value-cell {
  font-weight: 700;
  color: #ffffff !important;
  font-size: 0.95rem;
  
  &.danger { color: #f87171 !important; }
  &.warning { color: #fbbf24 !important; }
}

.trend-cell {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
  font-weight: 500;
  
  &.up { color: #4ade80; }
  &.down { color: #f87171; }
  &.flat { color: #9ca3af; }
}

// 底部信息
.bottom-info {
  margin-top: 1.5rem;
}

.info-panel {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 1rem 1.5rem;
}

.info-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  color: rgba(255,255,255,0.5);
  font-size: 0.875rem;
  
  .el-icon {
    color: #06b6d4;
  }
}

.chart-panel {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 16px;
  overflow: hidden;
}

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
    color: $primary;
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

.chart-container {
  padding: 1rem;
  height: 300px;
}

.chart {
  width: 100%;
  height: 100%;
}

// 响应式
@media (max-width: 1200px) {
  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-section {
    grid-template-columns: 1fr;
  }
  
  .metric-cards {
    grid-template-columns: 1fr;
  }
}
</style>
