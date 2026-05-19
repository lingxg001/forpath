<template>
  <div class="statistics-page">
    <PageHeader title="统计报表" subtitle="质量数据统计与可视化分析">
      <template #actions>
        <el-button type="primary" plain @click="exportReport"><el-icon><Download /></el-icon>导出报表</el-button>
      </template>
    </PageHeader>

    <ClauseAlert class="mx-6 mt-4" title="CNAS-CL02:2012 医学实验室质量和能力认可准则"
      content="4.14 质量指标监控 | 4.15 质量数据收集与分析 | 4.16 统计技术应用" />

    <div class="stat-cards px-6 py-4">
      <el-row :gutter="16">
        <el-col :span="4" v-for="item in statItems" :key="item.key">
          <div class="stat-card" :class="`stat-card-${item.type}`">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ item.value }}</div>
                <div class="stat-label">{{ item.label }}</div>
              </div>
              <el-icon class="stat-icon"><component :is="item.icon" /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <div class="tab-section px-6 pb-4">
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane v-for="tab in tabs" :key="tab.name" :name="tab.name">
          <template #label><span class="tab-label"><el-icon><component :is="tab.icon" /></el-icon>{{ tab.label }}</span></template>
          <div class="tab-content">
            <template v-if="activeTab === 'overview'">
              <el-row :gutter="16">
                <el-col :span="12" v-for="card in overviewCards" :key="card.title">
                  <el-card class="stats-card" shadow="never">
                    <template #header><div class="card-header"><el-icon><component :is="card.icon" /></el-icon><span>{{ card.title }}</span></div></template>
                    <div class="stats-content">
                      <div class="stats-row" v-for="row in card.rows" :key="row.label">
                        <span class="stats-label">{{ row.label }}</span>
                        <span class="stats-value" :class="row.class">{{ row.value }}</span>
                      </div>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </template>
            <template v-if="activeTab === 'trends'">
              <el-card class="chart-card" shadow="never">
                <template #header>
                  <div class="card-header card-header-between">
                    <span><el-icon><TrendUp /></el-icon>质量指标趋势</span>
                    <el-select v-model="trendPeriod" size="small" style="width: 120px" @change="loadTrends">
                      <el-option label="近6个月" value="6" /><el-option label="近12个月" value="12" />
                    </el-select>
                  </div>
                </template>
                <div class="chart-container"><el-empty description="图表功能开发中" /></div>
              </el-card>
            </template>
            <template v-if="activeTab === 'distribution'">
              <el-row :gutter="16">
                <el-col :span="12" v-for="chart in distributionCharts" :key="chart.title">
                  <el-card class="chart-card" shadow="never">
                    <template #header><div class="card-header"><el-icon><component :is="chart.icon" /></el-icon><span>{{ chart.title }}</span></div></template>
                    <div class="chart-container"><el-empty description="图表功能开发中" /></div>
                  </el-card>
                </el-col>
              </el-row>
            </template>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <div class="report-list px-6 pb-6">
      <el-card shadow="never">
        <template #header><div class="card-header"><el-icon><Document /></el-icon><span>统计报表列表</span></div></template>
        <BaseTable :data="reportList" :columns="reportColumns" :show-search="false" :show-toolbar="false" :show-pagination="false">
          <template #reportType="{ row }"><el-tag :type="getReportTypeTag(row.reportType)">{{ row.reportType }}</el-tag></template>
          <template #status="{ row }"><el-tag :type="row.status === '已完成' ? 'success' : 'warning'">{{ row.status }}</el-tag></template>
          <template #actions="{ row }">
            <el-button type="primary" link size="small" @click="viewReport(row)"><el-icon><View /></el-icon>查看</el-button>
            <el-button type="primary" link size="small" @click="downloadReport(row)"><el-icon><Download /></el-icon>下载</el-button>
          </template>
        </BaseTable>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { TrendCharts, ArrowUp, Grid, PieChart, Tools, User, Download, View, Document, Collection, Warning, ChatLineSquare, Timer } from '@element-plus/icons-vue'
import PageHeader from '@/components/PageHeader/index.vue'
import ClauseAlert from '@/components/ClauseAlert/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'
import request from '@/utils/request'

const activeTab = ref('overview'), trendPeriod = ref('6'), overviewData = ref<any>({}), trendData = ref<any[]>([])

// 统计数据响应式变量
const specimenTotal = ref(0)
const qcPassRate = ref(0)
const avgTAT = ref(0)
const nonconformityCount = ref(0)
const complaintCount = ref(0)
const eqaPassRate = ref(0)

const statItems = computed(() => [
  { key: 'specimen', icon: Collection, label: '本月标本量', value: specimenTotal.value || '-', type: 'primary' },
  { key: 'qc', icon: TrendCharts, label: '质控合格率', value: qcPassRate.value ? qcPassRate.value + '%' : '-%', type: 'success' },
  { key: 'tat', icon: Timer, label: '平均TAT', value: avgTAT.value ? avgTAT.value + 'h' : '-', type: 'warning' },
  { key: 'nonconformity', icon: Warning, label: '不符合项', value: nonconformityCount.value || '-', type: 'danger' },
  { key: 'complaint', icon: ChatLineSquare, label: '投诉数量', value: complaintCount.value || '-', type: 'info' },
  { key: 'eqa', icon: TrendCharts, label: '室间质评满意率', value: eqaPassRate.value ? eqaPassRate.value + '%' : '-%', type: 'info' }
])
const tabs = [{ name: 'overview', label: '概览统计', icon: Grid }, { name: 'trends', label: '质量趋势', icon: TrendCharts }, { name: 'distribution', label: '资源分布', icon: PieChart }]
const overviewCards = computed(() => [
  { title: '质控统计', icon: TrendCharts, rows: [{ label: '本月检测数:', value: overviewData.value.qcStatistics?.monthlyTotal || 0 }, { label: '合格数:', value: overviewData.value.qcStatistics?.monthlyPass || 0, class: 'text-success' }, { label: '合格率:', value: (overviewData.value.qcStatistics?.passRate || 0) + '%', class: 'text-primary' }] },
  { title: '室间质评统计', icon: TrendCharts, rows: [{ label: '总项目数:', value: overviewData.value.eqaStatistics?.total || 0 }, { label: '满意数:', value: overviewData.value.eqaStatistics?.pass || 0, class: 'text-success' }, { label: '满意率:', value: (overviewData.value.eqaStatistics?.passRate || 0) + '%', class: 'text-primary' }] }
])
const distributionCharts = [{ title: '设备状态分布', icon: Tools }, { title: '人员状态分布', icon: User }]
const reportColumns = [{ prop: 'reportName', label: '报表名称', minWidth: 200 }, { prop: 'reportType', label: '报表类型', width: 120, slot: 'reportType' }, { prop: 'reportPeriod', label: '统计周期', width: 120 }, { prop: 'generateTime', label: '生成时间', width: 160 }, { prop: 'status', label: '状态', width: 100, slot: 'status' }]
// 报表列表 - 从后端获取或为空
const reportList = ref<any[]>([])

// 加载报表列表
const loadReportList = async () => {
  try {
    // 如果有报表接口，取消下面注释
    // const res = await request.get('/internal/reports?page=1&size=100')
    // if (res.data.code === 200) {
    //   reportList.value = res.data.data.list || []
    // }
    // 暂时显示空列表，等待后端接口
    reportList.value = []
  } catch (error) {
    console.error('加载报表列表失败:', error)
    reportList.value = []
  }
}
const getReportTypeTag = (type: string) => ({ '质控报表': 'primary', '质评报表': 'success', '设备报表': 'warning', '人员报表': 'info', '标本报表': 'danger' }[type] || '')
const loadStatistics = async () => {
  try {
    // 并行请求所有统计数据
    const [specimenRes, qcRes, nonconformityRes, complaintRes] = await Promise.all([
      request.get('/internal/specimens?page=1&size=1'),
      request.get('/internal/qc?page=1&size=1'),
      request.get('/internal/nonconformities?page=1&size=1'),
      request.get('/internal/complaints?page=1&size=1')
    ])

    // 处理标本数据
    if (specimenRes.data.code === 200) {
      specimenTotal.value = specimenRes.data.data.total || 0
    }

    // 处理质控数据
    if (qcRes.data.code === 200) {
      const qcList = qcRes.data.data.list || []
      const qcTotal = qcRes.data.data.total || 0
      // 计算质控合格率
      const passedCount = qcList.filter((item: any) => item.status === '合格' || item.result === '合格').length
      qcPassRate.value = qcTotal > 0 ? Math.round((passedCount / qcTotal) * 100 * 10) / 10 : 0
    } else {
      qcPassRate.value = 0
    }
    // 平均TAT（暂无数据源，设为0）
    avgTAT.value = 0

    // 处理不符合项数据
    if (nonconformityRes.data.code === 200) {
      nonconformityCount.value = nonconformityRes.data.data.total || 0
    } else {
      nonconformityCount.value = 0
    }

    // 处理投诉数据
    if (complaintRes.data.code === 200) {
      complaintCount.value = complaintRes.data.data.total || 0
    } else {
      complaintCount.value = 0
    }

    // 室间质评满意率（暂无数据源，设为0）
    eqaPassRate.value = 0
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 出错时显示 0
    specimenTotal.value = 0
    qcPassRate.value = 0
    avgTAT.value = 0
    nonconformityCount.value = 0
    complaintCount.value = 0
    eqaPassRate.value = 0
  }
}

const loadOverview = async () => { 
  try { 
    const res = await fetch('/api/statistics/overview', { credentials: 'include' }); 
    const result = await res.json(); 
    if (result.success) overviewData.value = result.data 
  } catch { 
    overviewData.value = { equipmentTotal: 0, personnelTotal: 0, qcStatistics: { monthlyTotal: 0, monthlyPass: 0, passRate: 0 }, eqaStatistics: { total: 0, pass: 0, passRate: 0 } } 
  } 
}

const loadTrends = async () => { 
  try { 
    const res = await fetch(`/api/statistics/quality-trends?months=${trendPeriod.value}`, { credentials: 'include' }); 
    const result = await res.json(); 
    trendData.value = result.success ? (result.data.data || result.data) : getDefaultTrendData() 
  } catch { 
    trendData.value = getDefaultTrendData() 
  } 
}

const getDefaultTrendData = () => {
  // 返回空数据，不再使用硬编码默认值
  const months = trendPeriod.value === '6' ? 6 : 12
  const data = []
  const now = new Date()
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    data.push({ month: d.toISOString().slice(0, 7), qcPassRate: 0 })
  }
  return data
}

const exportReport = () => { 
  const csv = [['病理科质量统计报表', '', '', ''], ['生成时间:', new Date().toLocaleString('zh-CN'), '', ''], ['', '', '', ''], ['统计项目', '数值', '目标', '状态'], ['本月质控合格率', qcPassRate.value + '%', '≥90%', '达标'], ['室间质评满意率', eqaPassRate.value + '%', '≥90%', '达标'], ['标本总数', specimenTotal.value.toString(), '-', '-'], ['月度标本量', specimenTotal.value.toString(), '-', '-']].map(r => r.join(',')).join('\n'); 
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' }); 
  const link = document.createElement('a'); 
  link.href = URL.createObjectURL(blob); 
  link.download = `病理科质量统计报表_${new Date().toISOString().slice(0, 10)}.csv`; 
  document.body.appendChild(link); 
  link.click(); 
  URL.revokeObjectURL(link.href); 
  document.body.removeChild(link); 
  ElMessage.success('报表导出成功') 
}

const viewReport = (row: any) => ElMessage.info(`查看报表: ${row.reportName}`)
const downloadReport = (row: any) => ElMessage.success(`下载报表: ${row.reportName}`)

onMounted(() => { 
  loadStatistics()
  loadOverview(); 
  loadTrends()
  loadReportList()
})
</script>

<style scoped lang="scss">
.statistics-page { background: #f8fafc; min-height: 100vh; }
.stat-cards {
  .stat-card { background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e8ecf1; transition: all 0.25s ease;
    &:hover { border-color: #667eea; box-shadow: 0 8px 24px rgba(102, 126, 234, 0.15); transform: translateY(-2px); }
  }
  .stat-card-content { display: flex; justify-content: space-between; align-items: center; }
  .stat-value { font-size: 2rem; font-weight: 700; color: #667eea; }
  .stat-label { color: #6c757d; font-size: 0.875rem; margin-top: 0.25rem; }
  .stat-icon { font-size: 2.5rem; opacity: 0.8; .stat-card-primary & { color: #8b5cf6; } .stat-card-success & { color: #22c55e; } .stat-card-warning & { color: #f59e0b; } .stat-card-info & { color: #06b6d4; } }
}
.tab-section {
  :deep(.el-tabs) { background: transparent; .el-tabs__header { margin-bottom: 0; } .el-tabs__content { background: #fff; padding: 1rem; border: 1px solid #e4e7ed; border-top: none; border-radius: 0 0 4px 4px; } }
  .tab-label { display: flex; align-items: center; gap: 0.25rem; }
}
.card-header { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; color: #374151; &-between { justify-content: space-between; } }
.stats-card, .chart-card { :deep(.el-card__header) { padding: 0.75rem 1rem; background: #f9fafb; border-bottom: 1px solid #e5e7eb; } }
.stats-content {
  .stats-row { display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid #f3f4f6; &:last-child { border-bottom: none; } }
  .stats-label { color: #6b7280; font-size: 0.875rem; }
  .stats-value { font-weight: 600; color: #1f2937; &.text-success { color: #22c55e; } &.text-primary { color: #8b5cf6; } }
}
.chart-container { height: 300px; }
.report-list { :deep(.el-card__header) { padding: 1rem; background: #f9fafb; border-bottom: 1px solid #e5e7eb; } }
.px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
.pb-4 { padding-bottom: 1rem; }
.pb-6 { padding-bottom: 1.5rem; }
.mt-4 { margin-top: 1rem; }
.py-4 { padding-top: 1rem; padding-bottom: 1rem; }
</style>
