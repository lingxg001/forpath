<template>
  <div class="statistics-report-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><TrendCharts /></el-icon>
          统计报告
        </h3>
        <p class="header-subtitle">质量管理数据分析与报告</p>
      </div>
      <div class="header-right">
        <!-- 日期范围选择器 -->
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          class="date-picker"
          @change="handleDateRangeChange"
        />
        <el-button type="primary" plain class="btn-export" @click="exportReport">
          <el-icon><Download /></el-icon>
          导出报表
        </el-button>
      </div>
    </div>

    <!-- 统计概览卡片 -->
    <div class="content-wrapper">
      <!-- 统计卡片区域 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :span="4">
          <div class="stat-card stat-card-primary">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.specimenCount }}</div>
                <div class="stat-label">本月标本量</div>
              </div>
              <el-icon class="stat-icon"><Collection /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card stat-card-success">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.qcPassRate }}%</div>
                <div class="stat-label">质控合格率</div>
              </div>
              <el-icon class="stat-icon"><CircleCheck /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card stat-card-warning">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.tatAverage }}h</div>
                <div class="stat-label">平均TAT</div>
              </div>
              <el-icon class="stat-icon"><Timer /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card stat-card-danger">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.nonconformityCount }}</div>
                <div class="stat-label">不符合项</div>
              </div>
              <el-icon class="stat-icon"><Warning /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card stat-card-info">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.complaintCount }}</div>
                <div class="stat-label">投诉数量</div>
              </div>
              <el-icon class="stat-icon"><Bell /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card stat-card-purple">
            <div class="stat-card-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.eqaPassRate }}%</div>
                <div class="stat-label">室间质评满意率</div>
              </div>
              <el-icon class="stat-icon"><Trophy /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- Tab导航 -->
      <el-tabs v-model="activeTab" type="border-card" class="report-tabs">
        <!-- 检验工作量统计 -->
        <el-tab-pane name="workload">
          <template #label>
            <span class="tab-label">
              <el-icon><Document /></el-icon>
              检验工作量统计
            </span>
          </template>
          <div class="tab-content">
            <el-row :gutter="16">
              <!-- 医生工作量统计 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><User /></el-icon>
                      <span>医生工作量统计</span>
                    </div>
                  </template>
                  <div ref="workloadChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
              <!-- 技师工作量统计 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><Tools /></el-icon>
                      <span>技师工作量统计</span>
                    </div>
                  </template>
                  <div ref="technicianChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
            </el-row>
            <!-- 工作量明细表格 -->
            <el-row :gutter="16" class="mt-4">
              <el-col :span="24">
                <el-card shadow="hover">
                  <template #header>
                    <div class="card-header card-header-between">
                      <span>
                        <el-icon><List /></el-icon>
                        工作量明细
                      </span>
                      <el-radio-group v-model="workloadType" size="small" @change="switchWorkloadTable">
                        <el-radio-button label="doctor">按医生</el-radio-button>
                        <el-radio-button label="technician">按技师</el-radio-button>
                      </el-radio-group>
                    </div>
                  </template>
                  <el-table :data="workloadTableData" stripe style="width: 100%">
                    <el-table-column type="index" label="序号" width="60" align="center" />
                    <el-table-column prop="name" label="姓名" min-width="120" />
                    <el-table-column prop="specimens" label="标本数量" min-width="120" align="right" />
                    <el-table-column prop="reports" label="报告数量" min-width="120" align="right" />
                    <el-table-column prop="tat" label="平均TAT(小时)" min-width="140" align="right" />
                    <el-table-column prop="accuracy" label="准确率(%)" min-width="120" align="right">
                      <template #default="{ row }">
                        <el-tag :type="row.accuracy >= 96 ? 'success' : 'warning'" size="small">
                          {{ row.accuracy }}%
                        </el-tag>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 质控数据统计 -->
        <el-tab-pane name="qc">
          <template #label>
            <span class="tab-label">
              <el-icon><TrendCharts /></el-icon>
              质控数据统计
            </span>
          </template>
          <div class="tab-content">
            <el-row :gutter="16">
              <!-- 质控合格率趋势 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><TrendCharts /></el-icon>
                      <span>质控合格率趋势</span>
                    </div>
                  </template>
                  <div ref="qcTrendChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
              <!-- 质控分类统计 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><PieChart /></el-icon>
                      <span>质控分类统计</span>
                    </div>
                  </template>
                  <div ref="qcCategoryChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
            </el-row>
            <!-- 质控明细 -->
            <el-row :gutter="16" class="mt-4">
              <el-col :span="24">
                <el-card shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><List /></el-icon>
                      <span>质控项目明细</span>
                    </div>
                  </template>
                  <el-table :data="qcDetailData" stripe style="width: 100%">
                    <el-table-column type="index" label="序号" width="60" align="center" />
                    <el-table-column prop="category" label="质控类别" min-width="150" />
                    <el-table-column prop="total" label="检测总数" min-width="120" align="right" />
                    <el-table-column prop="pass" label="合格数" min-width="120" align="right" />
                    <el-table-column prop="rate" label="合格率" min-width="120" align="right">
                      <template #default="{ row }">
                        <el-progress 
                          :percentage="row.rate" 
                          :status="row.rate >= 95 ? 'success' : row.rate >= 90 ? '' : 'exception'"
                          :stroke-width="8"
                        />
                      </template>
                    </el-table-column>
                    <el-table-column prop="target" label="目标值" min-width="100" align="right" />
                    <el-table-column prop="status" label="状态" min-width="100" align="center">
                      <template #default="{ row }">
                        <el-tag :type="row.status === '达标' ? 'success' : 'danger'" size="small">
                          {{ row.status }}
                        </el-tag>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- TAT分析 -->
        <el-tab-pane name="tat">
          <template #label>
            <span class="tab-label">
              <el-icon><Timer /></el-icon>
              TAT分析
            </span>
          </template>
          <div class="tab-content">
            <el-row :gutter="16">
              <!-- TAT分布直方图 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><Histogram /></el-icon>
                      <span>TAT时间分布</span>
                    </div>
                  </template>
                  <div ref="tatDistributionChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
              <!-- TAT趋势 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><TrendCharts /></el-icon>
                      <span>TAT月度趋势</span>
                    </div>
                  </template>
                  <div ref="tatTrendChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
            </el-row>
            <!-- TAT统计指标 -->
            <el-row :gutter="16" class="mt-4">
              <el-col :span="24">
                <el-card shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><DataAnalysis /></el-icon>
                      <span>TAT统计分析</span>
                    </div>
                  </template>
                  <el-row :gutter="24">
                    <el-col :span="6" v-for="(item, index) in tatStats" :key="index">
                      <div class="tat-stat-item">
                        <div class="tat-stat-value" :style="{ color: item.color }">{{ item.value }}</div>
                        <div class="tat-stat-label">{{ item.label }}</div>
                        <div class="tat-stat-desc">{{ item.desc }}</div>
                      </div>
                    </el-col>
                  </el-row>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 不符合项趋势 -->
        <el-tab-pane name="nonconformity">
          <template #label>
            <span class="tab-label">
              <el-icon><Warning /></el-icon>
              不符合项趋势
            </span>
          </template>
          <div class="tab-content">
            <el-row :gutter="16">
              <!-- 不符合项趋势图 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><TrendCharts /></el-icon>
                      <span>不符合项趋势分析</span>
                    </div>
                  </template>
                  <div ref="ncTrendChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
              <!-- 不符合项分类分布 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><PieChart /></el-icon>
                      <span>不符合项分类分布</span>
                    </div>
                  </template>
                  <div ref="ncCategoryChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
            </el-row>
            <!-- 不符合项列表 -->
            <el-row :gutter="16" class="mt-4">
              <el-col :span="24">
                <el-card shadow="hover">
                  <template #header>
                    <div class="card-header card-header-between">
                      <span>
                        <el-icon><List /></el-icon>
                        本月不符合项列表
                      </span>
                      <el-button type="primary" link size="small" @click="viewAllNonconformity">
                        查看全部
                      </el-button>
                    </div>
                  </template>
                  <el-table :data="nonconformityList" stripe style="width: 100%">
                    <el-table-column prop="ncNo" label="编号" min-width="120" />
                    <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
                    <el-table-column prop="clause" label="涉及条款" min-width="120" />
                    <el-table-column prop="severity" label="严重程度" min-width="100">
                      <template #default="{ row }">
                        <el-tag :type="getSeverityType(row.severity)" size="small" effect="dark">
                          {{ row.severity }}
                        </el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="responsible" label="责任人" min-width="100" />
                    <el-table-column prop="status" label="状态" min-width="100">
                      <template #default="{ row }">
                        <el-tag :type="getNcStatusType(row.status)" size="small">
                          {{ row.status }}
                        </el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="createDate" label="创建日期" min-width="110" />
                  </el-table>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 投诉分析 -->
        <el-tab-pane name="complaint">
          <template #label>
            <span class="tab-label">
              <el-icon><Bell /></el-icon>
              投诉分析
            </span>
          </template>
          <div class="tab-content">
            <el-row :gutter="16">
              <!-- 投诉趋势 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><TrendCharts /></el-icon>
                      <span>投诉趋势分析</span>
                    </div>
                  </template>
                  <div ref="complaintTrendChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
              <!-- 投诉类型分布 -->
              <el-col :span="12">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><PieChart /></el-icon>
                      <span>投诉类型分布</span>
                    </div>
                  </template>
                  <div ref="complaintTypeChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
            </el-row>
            <!-- 投诉满意度 -->
            <el-row :gutter="16" class="mt-4">
              <el-col :span="8">
                <el-card class="chart-card" shadow="hover">
                  <template #header>
                    <div class="card-header">
                      <el-icon><Star /></el-icon>
                      <span>投诉处理满意度</span>
                    </div>
                  </template>
                  <div ref="satisfactionChartRef" class="chart-container"></div>
                </el-card>
              </el-col>
              <!-- 投诉列表 -->
              <el-col :span="16">
                <el-card shadow="hover">
                  <template #header>
                    <div class="card-header card-header-between">
                      <span>
                        <el-icon><List /></el-icon>
                        近期投诉记录
                      </span>
                      <el-button type="primary" link size="small" @click="viewAllComplaints">
                        查看全部
                      </el-button>
                    </div>
                  </template>
                  <el-table :data="complaintList" stripe style="width: 100%">
                    <el-table-column prop="complaintNo" label="投诉编号" min-width="120" />
                    <el-table-column prop="type" label="投诉类型" min-width="120">
                      <template #default="{ row }">
                        <el-tag :type="getComplaintTypeTag(row.type)" size="small">
                          {{ row.type }}
                        </el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="content" label="投诉内容" min-width="200" show-overflow-tooltip />
                    <el-table-column prop="status" label="处理状态" min-width="100">
                      <template #default="{ row }">
                        <el-tag :type="getComplaintStatusType(row.status)" size="small">
                          {{ row.status }}
                        </el-tag>
                      </template>
                    </el-table-column>
                    <el-table-column prop="createDate" label="投诉日期" min-width="110" />
                    <el-table-column prop="resolutionDate" label="解决日期" min-width="110" />
                  </el-table>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 导出弹窗 -->
    <el-dialog v-model="exportDialog.visible" title="导出报表" width="500px">
      <el-form :model="exportDialog.form" label-width="100px">
        <el-form-item label="报表类型">
          <el-radio-group v-model="exportDialog.form.type">
            <el-radio-button label="pdf">PDF</el-radio-button>
            <el-radio-button label="excel">Excel</el-radio-button>
            <el-radio-button label="csv">CSV</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="报表范围">
          <el-select v-model="exportDialog.form.scope" placeholder="选择报表范围" style="width: 100%">
            <el-option label="全部统计模块" value="all" />
            <el-option label="检验工作量统计" value="workload" />
            <el-option label="质控数据统计" value="qc" />
            <el-option label="TAT分析" value="tat" />
            <el-option label="不符合项趋势" value="nonconformity" />
            <el-option label="投诉分析" value="complaint" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="exportDialog.form.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="exportDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmExport" :loading="exportDialog.loading">
          确认导出
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import {
  TrendCharts, Download, Collection, CircleCheck, Timer, Warning, Bell, Trophy,
  Document, User, Tools, List, PieChart, Histogram, DataAnalysis, Star, ArrowLeft
} from '@element-plus/icons-vue'

const router = useRouter()

// ==================== 类型定义 ====================
interface WorkloadItem {
  name: string
  specimens: number
  reports: number
  tat: number
  accuracy: number
}

interface QcDetailItem {
  category: string
  total: number
  pass: number
  rate: number
  target: string
  status: string
}

interface TatStat {
  label: string
  value: string
  desc: string
  color: string
}

interface NonconformityItem {
  ncNo: string
  description: string
  clause: string
  severity: '严重' | '一般' | '轻微'
  responsible: string
  status: string
  createDate: string
}

interface ComplaintItem {
  complaintNo: string
  type: string
  content: string
  status: string
  createDate: string
  resolutionDate: string
}

// ==================== 响应式状态 ====================
const activeTab = ref('workload')
const dateRange = ref<[string, string]>(['2026-01-01', '2026-03-16'])
const workloadType = ref('doctor')

// 统计数据
const statistics = reactive({
  specimenCount: 3245,
  qcPassRate: 94.2,
  tatAverage: 28.5,
  nonconformityCount: 8,
  complaintCount: 3,
  eqaPassRate: 93.8
})

// 表格数据
const workloadTableData = ref<WorkloadItem[]>([])
const qcDetailData = ref<QcDetailItem[]>([])
const nonconformityList = ref<NonconformityItem[]>([])
const complaintList = ref<ComplaintItem[]>([])
const tatStats = ref<TatStat[]>([])

// 导出弹窗
const exportDialog = reactive({
  visible: false,
  loading: false,
  form: {
    type: 'pdf',
    scope: 'all',
    dateRange: ['2026-01-01', '2026-03-16'] as [string, string]
  }
})

// 图表引用
const workloadChartRef = ref<HTMLElement>()
const technicianChartRef = ref<HTMLElement>()
const qcTrendChartRef = ref<HTMLElement>()
const qcCategoryChartRef = ref<HTMLElement>()
const tatDistributionChartRef = ref<HTMLElement>()
const tatTrendChartRef = ref<HTMLElement>()
const ncTrendChartRef = ref<HTMLElement>()
const ncCategoryChartRef = ref<HTMLElement>()
const complaintTrendChartRef = ref<HTMLElement>()
const complaintTypeChartRef = ref<HTMLElement>()
const satisfactionChartRef = ref<HTMLElement>()

// 图表实例
const charts: Record<string, echarts.ECharts | null> = {
  workload: null,
  technician: null,
  qcTrend: null,
  qcCategory: null,
  tatDistribution: null,
  tatTrend: null,
  ncTrend: null,
  ncCategory: null,
  complaintTrend: null,
  complaintType: null,
  satisfaction: null
}

// ==================== Mock 数据 ====================
const mockWorkloadDoctor: WorkloadItem[] = [
  { name: '张主任', specimens: 856, reports: 842, tat: 26.5, accuracy: 97.8 },
  { name: '李医生', specimens: 745, reports: 732, tat: 28.2, accuracy: 96.5 },
  { name: '王医生', specimens: 698, reports: 685, tat: 25.8, accuracy: 97.2 },
  { name: '赵医生', specimens: 598, reports: 585, tat: 30.1, accuracy: 95.8 },
  { name: '陈医生', specimens: 634, reports: 625, tat: 27.3, accuracy: 96.9 },
  { name: '刘医生', specimens: 589, reports: 576, tat: 29.5, accuracy: 95.5 }
]

const mockWorkloadTechnician: WorkloadItem[] = [
  { name: '技师1号', specimens: 1200, reports: 0, tat: 15.2, accuracy: 98.2 },
  { name: '技师2号', specimens: 1150, reports: 0, tat: 16.5, accuracy: 97.5 },
  { name: '技师3号', specimens: 1085, reports: 0, tat: 15.8, accuracy: 98.0 },
  { name: '技师4号', specimens: 985, reports: 0, tat: 17.2, accuracy: 96.8 },
  { name: '技师5号', specimens: 912, reports: 0, tat: 16.8, accuracy: 97.2 }
]

const mockQcDetail: QcDetailItem[] = [
  { category: '制片质量', total: 320, pass: 315, rate: 98.4, target: '≥95%', status: '达标' },
  { category: '染色质量', total: 320, pass: 312, rate: 97.5, target: '≥95%', status: '达标' },
  { category: '诊断准确性', total: 320, pass: 305, rate: 95.3, target: '≥95%', status: '达标' },
  { category: '报告及时性', total: 320, pass: 298, rate: 93.1, target: '≥90%', status: '达标' },
  { category: '标本合格率', total: 320, pass: 318, rate: 99.4, target: '≥98%', status: '达标' }
]

const mockNonconformityList: NonconformityItem[] = [
  { ncNo: 'NC-2026-001', description: '部分设备校准记录未及时更新', clause: '6.4 设备', severity: '一般', responsible: '设备管理员', status: '整改中', createDate: '2026-03-01' },
  { ncNo: 'NC-2026-002', description: '新员工培训记录不完整', clause: '6.2 人员', severity: '轻微', responsible: '培训主管', status: '已关闭', createDate: '2026-02-15' },
  { ncNo: 'NC-2026-003', description: '质控品存储温度记录缺失', clause: '7.3.7 检验过程', severity: '严重', responsible: '质控专员', status: '待整改', createDate: '2026-03-05' },
  { ncNo: 'NC-2026-004', description: '室间质评结果分析不及时', clause: '7.3.7.2 室内质控', severity: '一般', responsible: '质控主管', status: '待验证', createDate: '2026-02-28' }
]

const mockComplaintList: ComplaintItem[] = [
  { complaintNo: 'CP-2026-001', type: '报告延迟', content: '患者反映病理报告出具时间过长', status: '已解决', createDate: '2026-03-01', resolutionDate: '2026-03-03' },
  { complaintNo: 'CP-2026-002', type: '服务态度', content: '前台接待态度不够友好', status: '已解决', createDate: '2026-02-20', resolutionDate: '2026-02-22' },
  { complaintNo: 'CP-2026-003', type: '报告错误', content: '患者姓名录入错误', status: '处理中', createDate: '2026-03-10', resolutionDate: '-' }
]

const mockTatStats: TatStat[] = [
  { label: '最短TAT', value: '12h', desc: '最快完成时间', color: '#22c55e' },
  { label: '最长TAT', value: '72h', desc: '最慢完成时间', color: '#ef4444' },
  { label: '平均TAT', value: '28.5h', desc: '月度平均水平', color: '#667eea' },
  { label: '达标率', value: '92.5%', desc: '24小时内完成', color: '#06b6d4' }
]

// ==================== 方法 ====================
const initData = () => {
  workloadTableData.value = mockWorkloadDoctor
  qcDetailData.value = mockQcDetail
  nonconformityList.value = mockNonconformityList
  complaintList.value = mockComplaintList
  tatStats.value = mockTatStats
}

const switchWorkloadTable = (type: string) => {
  workloadTableData.value = type === 'doctor' ? mockWorkloadDoctor : mockWorkloadTechnician
}

const handleDateRangeChange = () => {
  ElMessage.success('日期范围已更新，数据已刷新')
  // 实际项目中这里会重新加载数据
}

const getSeverityType = (severity: string) => {
  const types: Record<string, string> = { '严重': 'danger', '一般': 'warning', '轻微': 'info' }
  return types[severity] || 'info'
}

const getNcStatusType = (status: string) => {
  const types: Record<string, string> = { '待整改': 'danger', '整改中': 'warning', '待验证': 'primary', '已关闭': 'success' }
  return types[status] || 'info'
}

const getComplaintTypeTag = (type: string) => {
  const types: Record<string, string> = { '报告延迟': 'warning', '服务态度': 'info', '报告错误': 'danger', '其他': '' }
  return types[type] || ''
}

const getComplaintStatusType = (status: string) => {
  const types: Record<string, string> = { '已解决': 'success', '处理中': 'warning', '待处理': 'danger' }
  return types[status] || 'info'
}

const viewAllNonconformity = () => {
  router.push('/nonconformity')
}

const viewAllComplaints = () => {
  router.push('/complaint')
}

// ==================== 图表初始化 ====================
const initWorkloadChart = () => {
  if (!workloadChartRef.value) return
  charts.workload = echarts.init(workloadChartRef.value)
  
  const option = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: ['标本数量', '报告数量'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: mockWorkloadDoctor.map(d => d.name) },
    yAxis: { type: 'value' },
    series: [
      { name: '标本数量', type: 'bar', data: mockWorkloadDoctor.map(d => d.specimens), itemStyle: { color: '#667eea' } },
      { name: '报告数量', type: 'bar', data: mockWorkloadDoctor.map(d => d.reports), itemStyle: { color: '#06b6d4' } }
    ]
  }
  charts.workload.setOption(option)
}

const initTechnicianChart = () => {
  if (!technicianChartRef.value) return
  charts.technician = echarts.init(technicianChartRef.value)
  
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['标本数量', '准确率'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: mockWorkloadTechnician.map(d => d.name) },
    yAxis: [
      { type: 'value', name: '数量', position: 'left' },
      { type: 'value', name: '准确率(%)', position: 'right', min: 90, max: 100 }
    ],
    series: [
      { name: '标本数量', type: 'bar', data: mockWorkloadTechnician.map(d => d.specimens), itemStyle: { color: '#8b5cf6' } },
      { name: '准确率', type: 'line', yAxisIndex: 1, data: mockWorkloadTechnician.map(d => d.accuracy), itemStyle: { color: '#f59e0b' } }
    ]
  }
  charts.technician.setOption(option)
}

const initQcTrendChart = () => {
  if (!qcTrendChartRef.value) return
  charts.qcTrend = echarts.init(qcTrendChartRef.value)
  
  const months = ['2025-09', '2025-10', '2025-11', '2025-12', '2026-01', '2026-02']
  const passRates = [92.5, 93.2, 91.8, 94.5, 93.8, 94.2]
  
  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '10%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: months },
    yAxis: { type: 'value', min: 80, max: 100 },
    series: [{
      name: '合格率(%)',
      type: 'line',
      data: passRates,
      smooth: true,
      itemStyle: { color: '#22c55e' },
      areaStyle: { color: 'rgba(34, 197, 94, 0.2)' }
    }]
  }
  charts.qcTrend.setOption(option)
}

const initQcCategoryChart = () => {
  if (!qcCategoryChartRef.value) return
  charts.qcCategory = echarts.init(qcCategoryChartRef.value)
  
  const option = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left', top: 'center' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['60%', '50%'],
      data: mockQcDetail.map(d => ({ name: d.category, value: d.total })),
      itemStyle: { borderRadius: 8 }
    }]
  }
  charts.qcCategory.setOption(option)
}

const initTatDistributionChart = () => {
  if (!tatDistributionChartRef.value) return
  charts.tatDistribution = echarts.init(tatDistributionChartRef.value)
  
  const option = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '10%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: ['<12h', '12-24h', '24-36h', '36-48h', '48-60h', '>60h'] },
    yAxis: { type: 'value', name: '数量' },
    series: [{
      type: 'bar',
      data: [45, 285, 420, 180, 95, 35],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#667eea' },
          { offset: 1, color: '#764ba2' }
        ])
      }
    }]
  }
  charts.tatDistribution.setOption(option)
}

const initTatTrendChart = () => {
  if (!tatTrendChartRef.value) return
  charts.tatTrend = echarts.init(tatTrendChartRef.value)
  
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['平均TAT', '目标TAT'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
    yAxis: { type: 'value', name: '小时' },
    series: [
      { name: '平均TAT', type: 'line', data: [32.5, 30.8, 29.2, 28.5, 27.8, 28.5], itemStyle: { color: '#667eea' }, smooth: true },
      { name: '目标TAT', type: 'line', data: [24, 24, 24, 24, 24, 24], itemStyle: { color: '#ef4444' }, lineStyle: { type: 'dashed' } }
    ]
  }
  charts.tatTrend.setOption(option)
}

const initNcTrendChart = () => {
  if (!ncTrendChartRef.value) return
  charts.ncTrend = echarts.init(ncTrendChartRef.value)
  
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['新增不符合项', '已关闭'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
    yAxis: { type: 'value' },
    series: [
      { name: '新增不符合项', type: 'bar', data: [12, 8, 15, 10, 7, 8], itemStyle: { color: '#ef4444' } },
      { name: '已关闭', type: 'bar', data: [10, 9, 12, 11, 8, 6], itemStyle: { color: '#22c55e' } }
    ]
  }
  charts.ncTrend.setOption(option)
}

const initNcCategoryChart = () => {
  if (!ncCategoryChartRef.value) return
  charts.ncCategory = echarts.init(ncCategoryChartRef.value)
  
  const option = {
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: '60%',
      data: [
        { name: '人员管理', value: 15, itemStyle: { color: '#667eea' } },
        { name: '设备管理', value: 12, itemStyle: { color: '#f59e0b' } },
        { name: '检验过程', value: 18, itemStyle: { color: '#ef4444' } },
        { name: '质量体系', value: 8, itemStyle: { color: '#22c55e' } },
        { name: '文档记录', value: 10, itemStyle: { color: '#06b6d4' } }
      ],
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
    }]
  }
  charts.ncCategory.setOption(option)
}

const initComplaintTrendChart = () => {
  if (!complaintTrendChartRef.value) return
  charts.complaintTrend = echarts.init(complaintTrendChartRef.value)
  
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['投诉数量', '解决数量'], bottom: 0 },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '10%', containLabel: true },
    xAxis: { type: 'category', data: ['1月', '2月', '3月', '4月', '5月', '6月'] },
    yAxis: { type: 'value' },
    series: [
      { name: '投诉数量', type: 'line', data: [5, 3, 8, 4, 2, 3], itemStyle: { color: '#ef4444' }, smooth: true },
      { name: '解决数量', type: 'line', data: [4, 3, 7, 4, 2, 2], itemStyle: { color: '#22c55e' }, smooth: true }
    ]
  }
  charts.complaintTrend.setOption(option)
}

const initComplaintTypeChart = () => {
  if (!complaintTypeChartRef.value) return
  charts.complaintType = echarts.init(complaintTypeChartRef.value)
  
  const option = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left', top: 'center' },
    series: [{
      type: 'pie',
      radius: ['30%', '60%'],
      center: ['60%', '50%'],
      roseType: 'area',
      data: [
        { name: '报告延迟', value: 25, itemStyle: { color: '#f59e0b' } },
        { name: '服务态度', value: 15, itemStyle: { color: '#06b6d4' } },
        { name: '报告错误', value: 20, itemStyle: { color: '#ef4444' } },
        { name: '沟通不畅', value: 12, itemStyle: { color: '#8b5cf6' } },
        { name: '其他', value: 8, itemStyle: { color: '#64748b' } }
      ]
    }]
  }
  charts.complaintType.setOption(option)
}

const initSatisfactionChart = () => {
  if (!satisfactionChartRef.value) return
  charts.satisfaction = echarts.init(satisfactionChartRef.value)
  
  const option = {
    tooltip: { trigger: 'item' },
    series: [{
      type: 'gauge',
      startAngle: 180,
      endAngle: 0,
      min: 0,
      max: 100,
      splitNumber: 5,
      itemStyle: { color: '#22c55e' },
      progress: { show: true, width: 18 },
      pointer: { show: false },
      axisLine: { lineStyle: { width: 18 } },
      axisTick: { show: false },
      splitLine: { length: 15, lineStyle: { width: 2, color: '#999' } },
      axisLabel: { distance: 25, color: '#999', fontSize: 12 },
      title: { show: true, offsetCenter: [0, '30%'], fontSize: 16 },
      detail: { valueAnimation: true, fontSize: 40, offsetCenter: [0, '-10%'], formatter: '{value}%' },
      data: [{ value: 94.5, name: '满意度' }]
    }]
  }
  charts.satisfaction.setOption(option)
}

const initAllCharts = () => {
  nextTick(() => {
    initWorkloadChart()
    initTechnicianChart()
    initQcTrendChart()
    initQcCategoryChart()
    initTatDistributionChart()
    initTatTrendChart()
    initNcTrendChart()
    initNcCategoryChart()
    initComplaintTrendChart()
    initComplaintTypeChart()
    initSatisfactionChart()
  })
}

const resizeAllCharts = () => {
  Object.values(charts).forEach(chart => chart?.resize())
}

// ==================== 导出功能 ====================
const exportReport = () => {
  exportDialog.visible = true
  exportDialog.form.dateRange = [...dateRange.value] as [string, string]
}

const confirmExport = () => {
  exportDialog.loading = true
  
  setTimeout(() => {
    // 根据导出类型生成不同格式的文件
    if (exportDialog.form.type === 'csv') {
      exportToCSV()
    } else {
      // PDF和Excel使用模拟下载
      ElMessage.success(`${exportDialog.form.type.toUpperCase()}报表导出成功`)
    }
    exportDialog.loading = false
    exportDialog.visible = false
  }, 1000)
}

const exportToCSV = () => {
  const csvContent = [
    ['病理科质量管理统计报告', '', '', '', ''],
    ['生成时间:', new Date().toLocaleString('zh-CN'), '', '', ''],
    ['日期范围:', dateRange.value[0], '至', dateRange.value[1], ''],
    ['', '', '', '', ''],
    ['统计项目', '数值', '目标', '状态', '备注'],
    ['本月标本量', statistics.specimenCount, '-', '-', ''],
    ['质控合格率', statistics.qcPassRate + '%', '≥90%', statistics.qcPassRate >= 90 ? '达标' : '未达标', ''],
    ['平均TAT', statistics.tatAverage + 'h', '≤24h', statistics.tatAverage <= 24 ? '达标' : '未达标', ''],
    ['不符合项数', statistics.nonconformityCount, '-', '-', ''],
    ['投诉数量', statistics.complaintCount, '-', '-', ''],
    ['室间质评满意率', statistics.eqaPassRate + '%', '≥90%', statistics.eqaPassRate >= 90 ? '达标' : '未达标', ''],
    ['', '', '', '', ''],
    ['质控项目明细', '', '', '', ''],
    ['类别', '总数', '合格数', '合格率', '目标'],
    ...mockQcDetail.map(d => [d.category, d.total, d.pass, d.rate + '%', d.target])
  ].map(row => row.join(',')).join('\n')
  
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `统计报告_${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  ElMessage.success('CSV报表导出成功')
}

// ==================== 生命周期 ====================
onMounted(() => {
  initData()
  initAllCharts()
  window.addEventListener('resize', resizeAllCharts)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeAllCharts)
  Object.values(charts).forEach(chart => chart?.dispose())
})

// 监听Tab切换，重新初始化当前Tab的图表
watch(activeTab, () => {
  nextTick(() => {
    resizeAllCharts()
    // 根据当前Tab初始化对应的图表
    switch (activeTab.value) {
      case 'workload':
        initWorkloadChart()
        initTechnicianChart()
        break
      case 'qc':
        initQcTrendChart()
        initQcCategoryChart()
        break
      case 'tat':
        initTatDistributionChart()
        initTatTrendChart()
        break
      case 'nonconformity':
        initNcTrendChart()
        initNcCategoryChart()
        break
      case 'complaint':
        initComplaintTrendChart()
        initComplaintTypeChart()
        initSatisfactionChart()
        break
    }
  })
})
</script>

<style scoped lang="scss">
.statistics-report-page {
  min-height: 100vh;
  background: #f8fafc;
}

// 页面头部 - 紫色渐变
.page-header {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        font-size: 1.5rem;
      }
    }

    .header-subtitle {
      margin: 0.25rem 0 0 0;
      opacity: 0.85;
      font-size: 0.875rem;
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 1rem;

    .date-picker {
      width: 280px;

      :deep(.el-input__wrapper) {
        background: rgba(255, 255, 255, 0.95);
      }
    }

    .btn-export {
      background: white;
      border-color: white;
      color: #7c3aed;

      &:hover {
        background: #f3f4f6;
        border-color: #f3f4f6;
      }
    }
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem;
}

// 统计卡片
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }

  .stat-card-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .stat-info {
    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }

    .stat-label {
      color: #6c757d;
      font-size: 0.875rem;
    }
  }

  .stat-icon {
    font-size: 2.25rem;
    opacity: 0.8;
  }
}

.stat-card-primary {
  border-left: 4px solid #667eea;
  .stat-value { color: #667eea; }
  .stat-icon { color: #667eea; }
}

.stat-card-success {
  border-left: 4px solid #22c55e;
  .stat-value { color: #22c55e; }
  .stat-icon { color: #22c55e; }
}

.stat-card-warning {
  border-left: 4px solid #f59e0b;
  .stat-value { color: #f59e0b; }
  .stat-icon { color: #f59e0b; }
}

.stat-card-danger {
  border-left: 4px solid #ef4444;
  .stat-value { color: #ef4444; }
  .stat-icon { color: #ef4444; }
}

.stat-card-info {
  border-left: 4px solid #06b6d4;
  .stat-value { color: #06b6d4; }
  .stat-icon { color: #06b6d4; }
}

.stat-card-purple {
  border-left: 4px solid #8b5cf6;
  .stat-value { color: #8b5cf6; }
  .stat-icon { color: #8b5cf6; }
}

// Tab样式
.report-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__item) {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 0 20px;
    height: 44px;
    font-weight: 500;

    .el-icon {
      font-size: 16px;
    }
  }

  :deep(.el-tabs__content) {
    background: white;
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
  padding: 1rem;
}

// 卡片样式
.chart-card,
.content-card {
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

// 图表容器
.chart-container {
  height: 300px;
}

// TAT统计
.tat-stat-item {
  text-align: center;
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 12px;
  transition: all 0.3s ease;

  &:hover {
    background: #f3f4f6;
  }

  .tat-stat-value {
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
  }

  .tat-stat-label {
    font-weight: 600;
    color: #374151;
    margin-bottom: 0.25rem;
  }

  .tat-stat-desc {
    font-size: 0.75rem;
    color: #6b7280;
  }
}

// 工具类
.mb-4 {
  margin-bottom: 1.5rem;
}

.mt-4 {
  margin-top: 1.5rem;
}

// 表格样式优化
:deep(.el-table) {
  th {
    background-color: #f9fafb !important;
    font-weight: 600;
  }
}
</style>
