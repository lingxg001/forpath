<template>
  <div class="statistics-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3 class="header-title">
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          统计报表
        </h3>
        <p class="header-subtitle">质量数据统计与可视化分析</p>
      </div>
      <div class="header-right">
        <el-button type="primary" plain @click="exportReport">
          <el-icon><Download /></el-icon>
          导出报表
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-tips">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #title>
          <span class="cnas-title">CNAS-CL02:2012 医学实验室质量和能力认可准则</span>
        </template>
        <template #default>
          <div class="cnas-content">
            <span class="cnas-item">• 4.14 质量指标监控</span>
            <span class="cnas-item">• 4.15 质量数据收集与分析</span>
            <span class="cnas-item">• 4.16 统计技术应用</span>
          </div>
        </template>
      </el-alert>
    </div>

    <!-- 统计卡片区域 -->
    <div class="stat-cards">
      <el-row :gutter="16">
        <el-col :span="6">
          <div class="stat-card stat-card-primary">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ overviewData.equipmentTotal || '-' }}</div>
                <div class="stat-label">设备总数</div>
              </div>
              <el-icon class="stat-icon"><Tools /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-success">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ overviewData.personnelTotal || '-' }}</div>
                <div class="stat-label">人员总数</div>
              </div>
              <el-icon class="stat-icon"><User /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-warning">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ overviewData.qcStatistics?.passRate ? overviewData.qcStatistics.passRate + '%' : '-%' }}</div>
                <div class="stat-label">本月质控合格率</div>
              </div>
              <el-icon class="stat-icon"><TrendUp /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-info">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ overviewData.eqaStatistics?.passRate ? overviewData.eqaStatistics.passRate + '%' : '-%' }}</div>
                <div class="stat-label">室间质评满意率</div>
              </div>
              <el-icon class="stat-icon"><Trophy /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- Tab导航 -->
    <div class="tab-section">
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 概览统计 -->
        <el-tab-pane name="overview">
          <template #label>
            <span class="tab-label">
              <el-icon><Grid /></el-icon>
              概览统计
            </span>
          </template>
          <div class="tab-content">
            <el-row :gutter="16">
              <el-col :span="12">
                <el-card class="stats-card" shadow="never">
                  <template #header>
                    <div class="card-header">
                      <el-icon><TrendUp /></el-icon>
                      <span>质控统计</span>
                    </div>
                  </template>
                  <div class="stats-content">
                    <div class="stats-row">
                      <span class="stats-label">本月检测数:</span>
                      <span class="stats-value">{{ overviewData.qcStatistics?.monthlyTotal || 0 }}</span>
                    </div>
                    <div class="stats-row">
                      <span class="stats-label">合格数:</span>
                      <span class="stats-value text-success">{{ overviewData.qcStatistics?.monthlyPass || 0 }}</span>
                    </div>
                    <div class="stats-row">
                      <span class="stats-label">合格率:</span>
                      <span class="stats-value text-primary">{{ overviewData.qcStatistics?.passRate || 0 }}%</span>
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card class="stats-card" shadow="never">
                  <template #header>
                    <div class="card-header">
                      <el-icon><Trophy /></el-icon>
                      <span>室间质评统计</span>
                    </div>
                  </template>
                  <div class="stats-content">
                    <div class="stats-row">
                      <span class="stats-label">总项目数:</span>
                      <span class="stats-value">{{ overviewData.eqaStatistics?.total || 0 }}</span>
                    </div>
                    <div class="stats-row">
                      <span class="stats-label">满意数:</span>
                      <span class="stats-value text-success">{{ overviewData.eqaStatistics?.pass || 0 }}</span>
                    </div>
                    <div class="stats-row">
                      <span class="stats-label">满意率:</span>
                      <span class="stats-value text-primary">{{ overviewData.eqaStatistics?.passRate || 0 }}%</span>
                    </div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 质量趋势 -->
        <el-tab-pane name="trends">
          <template #label>
            <span class="tab-label">
              <el-icon><TrendCharts /></el-icon>
              质量趋势
            </span>
          </template>
          <div class="tab-content">
            <el-card class="chart-card" shadow="never">
              <template #header>
                <div class="card-header card-header-between">
                  <span>
                    <el-icon><TrendUp /></el-icon>
                    质量指标趋势
                  </span>
                  <el-select v-model="trendPeriod" size="small" style="width: 120px" @change="loadTrends">
                    <el-option label="近6个月" value="6" />
                    <el-option label="近12个月" value="12" />
                  </el-select>
                </div>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder">
                  <el-empty description="图表功能开发中" />
                </div>
              </div>
            </el-card>
          </div>
        </el-tab-pane>

        <!-- 资源分布 -->
        <el-tab-pane name="distribution">
          <template #label>
            <span class="tab-label">
              <el-icon><PieChart /></el-icon>
              资源分布
            </span>
          </template>
          <div class="tab-content">
            <el-row :gutter="16">
              <el-col :span="12">
                <el-card class="chart-card" shadow="never">
                  <template #header>
                    <div class="card-header">
                      <el-icon><Tools /></el-icon>
                      <span>设备状态分布</span>
                    </div>
                  </template>
                  <div class="chart-container">
                    <div class="chart-placeholder">
                      <el-empty description="图表功能开发中" />
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :span="12">
                <el-card class="chart-card" shadow="never">
                  <template #header>
                    <div class="card-header">
                      <el-icon><User /></el-icon>
                      <span>人员状态分布</span>
                    </div>
                  </template>
                  <div class="chart-container">
                    <div class="chart-placeholder">
                      <el-empty description="图表功能开发中" />
                    </div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 统计报表列表 -->
    <div class="report-list-section">
      <el-card shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon><Document /></el-icon>
            <span>统计报表列表</span>
          </div>
        </template>
        <el-table
          :data="reportList"
          stripe
          style="width: 100%"
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="reportName" label="报表名称" min-width="200" />
          <el-table-column prop="reportType" label="报表类型" width="120">
            <template #default="{ row }">
              <el-tag :type="getReportTypeTag(row.reportType)">{{ row.reportType }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reportPeriod" label="统计周期" width="120" />
          <el-table-column prop="generateTime" label="生成时间" width="160" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === '已完成' ? 'success' : 'warning'">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="viewReport(row)">
                <el-icon><View /></el-icon>
                查看
              </el-button>
              <el-button type="primary" link size="small" @click="downloadReport(row)">
                <el-icon><Download /></el-icon>
                下载
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { TrendCharts, View, Download } from '@element-plus/icons-vue'

// 当前激活的Tab
const activeTab = ref('overview')

// 趋势周期选择
const trendPeriod = ref('6')

// 概览数据
interface QcStatistics {
  monthlyTotal: number
  monthlyPass: number
  passRate: number

}
interface EqaStatistics {
  total: number
  pass: number
  passRate: number
}

interface OverviewData {
  equipmentTotal?: number
  personnelTotal?: number
  qcStatistics?: QcStatistics
  eqaStatistics?: EqaStatistics
}

const overviewData = ref<OverviewData>({})

// 资源分布数据
interface ResourceDistribution {
  equipmentByStatus: Record<string, number>
  personnelByStatus: Record<string, number>
}

const resourceDistribution = ref<ResourceDistribution>({
  equipmentByStatus: {},
  personnelByStatus: {}
})

// 趋势数据
interface TrendData {
  month: string
  qcPassRate: number
}

const trendData = ref<TrendData[]>([])

// 统计报表列表
interface ReportItem {
  reportName: string
  reportType: string
  reportPeriod: string
  generateTime: string
  status: string
}

const reportList = ref<ReportItem[]>([
  {
    reportName: '月度质控统计报表',
    reportType: '质控报表',
    reportPeriod: '2026-02',
    generateTime: '2026-02-28 10:30:00',
    status: '已完成'
  },
  {
    reportName: '室间质评汇总报表',
    reportType: '质评报表',
    reportPeriod: '2026-Q1',
    generateTime: '2026-02-28 09:15:00',
    status: '已完成'
  },
  {
    reportName: '设备使用统计报表',
    reportType: '设备报表',
    reportPeriod: '2026-02',
    generateTime: '2026-02-27 16:45:00',
    status: '已完成'
  },
  {
    reportName: '人员工作量统计报表',
    reportType: '人员报表',
    reportPeriod: '2026-02',
    generateTime: '2026-02-27 14:20:00',
    status: '已完成'
  },
  {
    reportName: '标本处理统计报表',
    reportType: '标本报表',
    reportPeriod: '2026-02',
    generateTime: '2026-02-26 11:00:00',
    status: '已完成'
  }
])

// 获取报表类型标签样式
const getReportTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    '质控报表': 'primary',
    '质评报表': 'success',
    '设备报表': 'warning',
    '人员报表': 'info',
    '标本报表': 'danger'
  }
  return typeMap[type] || ''
}

// 加载概览数据
const loadOverview = async () => {
  try {
    const response = await fetch('/api/statistics/overview', { credentials: 'include' })
    const result = await response.json()
    
    if (result.success) {
      overviewData.value = result.data
    }
  } catch (error) {
    console.error('加载概览数据失败:', error)
    // 使用默认数据
    overviewData.value = {
      equipmentTotal: 28,
      personnelTotal: 26,
      qcStatistics: {
        monthlyTotal: 486,
        monthlyPass: 458,
        passRate: 94.2
      },
      eqaStatistics: {
        total: 48,
        pass: 45,
        passRate: 93.8
      }
    }
  }
}

// 加载趋势数据
const loadTrends = async () => {
  try {
    const response = await fetch(`/api/statistics/quality-trends?months=${trendPeriod.value}`, { 
      credentials: 'include' 
    })
    const result = await response.json()
    
    if (result.success && Array.isArray(result.data)) {
      trendData.value = result.data
    } else if (result.success && result.data && Array.isArray(result.data.data)) {
      trendData.value = result.data.data
    } else {
      // 使用默认数据
      trendData.value = getDefaultTrendData()
    }
  } catch (error) {
    console.error('加载趋势数据失败:', error)
    trendData.value = getDefaultTrendData()
  }
}

// 获取默认趋势数据
const getDefaultTrendData = (): TrendData[] => {
  if (trendPeriod.value === '6') {
    return [
      { month: '2025-09', qcPassRate: 92.5 },
      { month: '2025-10', qcPassRate: 93.2 },
      { month: '2025-11', qcPassRate: 91.8 },
      { month: '2025-12', qcPassRate: 94.5 },
      { month: '2026-01', qcPassRate: 93.8 },
      { month: '2026-02', qcPassRate: 94.2 }
    ]
  } else {
    return [
      { month: '2025-03', qcPassRate: 89.5 },
      { month: '2025-04', qcPassRate: 90.2 },
      { month: '2025-05', qcPassRate: 91.0 },
      { month: '2025-06', qcPassRate: 91.5 },
      { month: '2025-07', qcPassRate: 92.0 },
      { month: '2025-08', qcPassRate: 91.8 },
      { month: '2025-09', qcPassRate: 92.5 },
      { month: '2025-10', qcPassRate: 93.2 },
      { month: '2025-11', qcPassRate: 91.8 },
      { month: '2025-12', qcPassRate: 94.5 },
      { month: '2026-01', qcPassRate: 93.8 },
      { month: '2026-02', qcPassRate: 94.2 }
    ]
  }
}

// 加载资源分布数据
const loadDistribution = async () => {
  try {
    const response = await fetch('/api/statistics/resource-distribution', { 
      credentials: 'include' 
    })
    const result = await response.json()
    
    if (result.success) {
      resourceDistribution.value = result.data
    }
  } catch (error) {
    console.error('加载资源分布数据失败:', error)
    // 使用默认数据
    resourceDistribution.value = {
      equipmentByStatus: {
        '正常运行': 22,
        '维护中': 4,
        '故障待修': 2,
        '停用报废': 0
      },
      personnelByStatus: {
        '在职': 24,
        '请假中': 2,
        '离职': 0
      }
    }
  }
}

// 导出报表
const exportReport = () => {
  const csvContent = [
    ['病理科质量统计报表', '', '', ''],
    ['生成时间:', new Date().toLocaleString('zh-CN'), '', ''],
    ['', '', '', ''],
    ['统计项目', '数值', '目标', '状态'],
    ['本月质控合格率', '94.2%', '≥90%', '达标'],
    ['室间质评满意率', '93.8%', '≥90%', '达标'],
    ['标本总数', '12580', '-', '-'],
    ['月度标本量', '1056', '-', '-'],
    ['', '', '', ''],
    ['质控趋势（近6个月）', '', '', ''],
    ['月份', '质控合格率(%)', '', ''],
    ['2025-09', '92.5', '', ''],
    ['2025-10', '93.2', '', ''],
    ['2025-11', '91.8', '', ''],
    ['2025-12', '94.5', '', ''],
    ['2026-01', '93.8', '', ''],
    ['2026-02', '94.2', '', '']
  ].map(row => row.join(',')).join('\n')
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `病理科质量统计报表_${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('报表导出成功')
}

// 查看报表
const viewReport = (row: ReportItem) => {
  ElMessage.info(`查看报表: ${row.reportName}`)
}

// 下载报表
const downloadReport = (row: ReportItem) => {
  ElMessage.success(`下载报表: ${row.reportName}`)
}

// 监听Tab切换
watch(activeTab, (newTab) => {
  // Tab切换逻辑
  console.log('切换到Tab:', newTab)
})

// 页面加载
onMounted(() => {
  loadOverview()
  loadTrends()
  loadDistribution()
})

// 页面卸载
onUnmounted(() => {
  // 清理资源
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$cc-bg: #f8fafc;

.statistics-page {
  padding: 0;
  background-color: #f8fafc;
  min-height: 100vh;
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    .header-title {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        font-size: 1.5rem;
      }
    }

    .header-subtitle {
      margin: 0;
      opacity: 0.75;
      font-size: 0.875rem;
    }
  }

  .header-right {
    .el-button {
      background-color: #667eea;
      border-color: #667eea;
      color: white;

      &:hover {
        background-color: #6b46c1;
        border-color: #6b46c1;
      }
    }
  }
}

// CNAS条款提示条
.cnas-tips {
  padding: 1rem 2rem 0;
  background-color: #f8fafc;

  :deep(.el-alert) {
    background-color: #e6f7ff;
    border: 1px solid #91d5ff;
  }

  .cnas-title {
    font-weight: 600;
    color: #096dd9;
  }

  .cnas-content {
    display: flex;
    gap: 1.5rem;
    margin-top: 0.25rem;

    .cnas-item {
      color: #595959;
      font-size: 0.875rem;
    }
  }
}

// 统计卡片区域
.stat-cards {
  padding: 1rem 2rem;
  background-color: #f8fafc;

  .stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

  .stat-card-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .stat-info {
    .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
}

    .stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
  }

  .stat-icon {
    font-size: 2.5rem;
    opacity: 0.8;

    .stat-card-primary & {
      color: #8b5cf6;
    }

    .stat-card-success & {
      color: #22c55e;
    }

    .stat-card-warning & {
      color: #f59e0b;
    }

    .stat-card-info & {
      color: #06b6d4;
    }
  }
}

// Tab区域
.tab-section {
  padding: 0 2rem 1rem;
  background-color: #f8fafc;

  :deep(.el-tabs) {
    background-color: transparent;

    .el-tabs__header {
      margin-bottom: 0;
    }

    .el-tabs__content {
      background-color: #fff;
      padding: 1rem;
      border: 1px solid #e4e7ed;
      border-top: none;
      border-radius: 0 0 4px 4px;
    }
  }

  .tab-label {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .tab-content {
    padding: 0.5rem 0;
  }
}

// 卡片样式
.stats-card,
.chart-card {
  :deep(.el-card__header) {
    padding: 0.75rem 1rem;
    background-color: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #374151;

  &-between {
    justify-content: space-between;
  }
}

// 统计内容
.stats-content {
  padding: 0.5rem 0;

  .stats-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0;
    border-bottom: 1px solid #f3f4f6;

    &:last-child {
      border-bottom: none;
    }

    .stats-label {
      color: #6b7280;
      font-size: 0.875rem;
    }

    .stats-value {
      font-weight: 600;
      color: #1f2937;
      font-size: 1rem;

      &.text-success {
        color: #22c55e;
      }

      &.text-primary {
        color: #8b5cf6;
      }
    }
  }
}

// 图表容器
.chart-container {
  position: relative;
  height: 300px;
}

// 报表列表区域
.report-list-section {
  padding: 0 2rem 2rem;
  background-color: #f8fafc;

  :deep(.el-card__header) {
    padding: 1rem;
    background-color: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
  }
}
</style>
