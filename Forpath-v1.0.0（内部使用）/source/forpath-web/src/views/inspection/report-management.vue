<template>
  <div class="report-management-page">
    <!-- 渐变头部 - 蓝色主题 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Document /></el-icon>
          结果报告管理
        </h3>
        <p>CNAS-CL02:2023 Clause 7.5 - 检验结果报告的内容、格式、修改和保存</p>
      </div>
      <div class="header-right">
        <el-button type="info" plain @click="refreshData">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示框 -->
    <div class="cnas-notice">
      <el-alert type="info" :closable="false">
        <template #title>
          <div class="cnas-title">
            <el-icon><DocumentChecked /></el-icon>
            <strong>Clause 7.5 结果报告</strong>
            实验室应确保检验结果准确、清晰、明确、及时，并包括所有必要信息。报告修改应可追溯，保存期限符合法规要求。
          </div>
        </template>
        <div class="cnas-files">
          <el-icon><Document /></el-icon>
          关联文件: 结果报告程序、报告修改程序、记录保存程序
        </div>
      </el-alert>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 统计卡片 - 带图标 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-primary">
            <div class="stat-content">
              <div class="stat-text">
                <div class="stat-value">{{ stats.today }}</div>
                <div class="stat-label">今日报告数</div>
              </div>
              <el-icon class="stat-icon"><Document /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-warning">
            <div class="stat-content">
              <div class="stat-text">
                <div class="stat-value">{{ stats.pending }}</div>
                <div class="stat-label">待审核</div>
              </div>
              <el-icon class="stat-icon"><Timer /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-success">
            <div class="stat-content">
              <div class="stat-text">
                <div class="stat-value">{{ stats.approved }}</div>
                <div class="stat-label">已发布</div>
              </div>
              <el-icon class="stat-icon"><CircleCheck /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-danger">
            <div class="stat-content">
              <div class="stat-text">
                <div class="stat-value">{{ stats.modified }}</div>
                <div class="stat-label">待修改</div>
              </div>
              <el-icon class="stat-icon"><EditPen /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card">
        <el-row :gutter="16" align="middle">
          <el-col :span="4" :xs="24" :sm="12" :md="4">
            <el-select v-model="filter.status" placeholder="报告状态" clearable>
              <el-option label="全部状态" value="" />
              <el-option label="待审核" value="待审核" />
              <el-option label="已发布" value="已发布" />
              <el-option label="已修改" value="已修改" />
            </el-select>
          </el-col>
          <el-col :span="5" :xs="24" :sm="12" :md="5">
            <el-date-picker
              v-model="filter.startDate"
              type="date"
              placeholder="开始日期"
              value-format="YYYY/MM/DD"
              style="width: 100%"
            />
          </el-col>
          <el-col :span="5" :xs="24" :sm="12" :md="5">
            <el-date-picker
              v-model="filter.endDate"
              type="date"
              placeholder="结束日期"
              value-format="YYYY/MM/DD"
              style="width: 100%"
            />
          </el-col>
          <el-col :span="6" :xs="24" :sm="12" :md="6">
            <el-input
              v-model="filter.search"
              placeholder="搜索患者姓名或病理号..."
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="4" :xs="24" :sm="12" :md="4">
            <el-button type="primary" @click="searchReports">
              <el-icon><Search /></el-icon> 搜索
            </el-button>
            <el-button @click="resetFilter">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 报告列表 -->
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span class="header-title">
              <el-icon><List /></el-icon> 报告列表
            </span>
            <el-button type="success" @click="exportReports">
              <el-icon><Download /></el-icon> 导出
            </el-button>
          </div>
        </template>

        <el-table :data="reportList" stripe v-loading="loading">
          <el-table-column prop="pathologyNo" label="病理号" min-width="120">
            <template #default="{ row }">
              <span class="pathology-no">{{ row.pathologyNo }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="patientName" label="患者姓名" min-width="100" />
          <el-table-column prop="diagnosis" label="诊断结果" min-width="250">
            <template #default="{ row }">
              <el-tooltip :content="row.diagnosis" placement="top" :show-after="500">
                <span class="diagnosis-text">{{ row.diagnosis }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column prop="reportDoctor" label="报告医生" min-width="100" />
          <el-table-column prop="auditDoctor" label="审核医生" min-width="100">
            <template #default="{ row }">
              <span>{{ row.auditDoctor || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="reportDate" label="报告日期" min-width="150">
            <template #default="{ row }">
              <div>{{ row.reportDate }}</div>
              <small class="text-muted">{{ row.reportTime }}</small>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="light" round>
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="150" fixed="right">
            <template #default="{ row }">
              <el-button circle size="small" type="primary" plain @click="viewReport(row)">
                <el-icon><View /></el-icon>
              </el-button>
              <el-button circle size="small" type="success" plain @click="editReport(row)" v-if="row.status === '已修改' || row.status === '待审核'">
                <el-icon><EditPen /></el-icon>
              </el-button>
              <el-button circle size="small" type="info" plain @click="printReport(row)">
                <el-icon><Printer /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Document, ArrowLeft, Refresh, Search, List, 
  DocumentChecked, Timer, CircleCheck, EditPen, 
  Download, View, Printer 
} from '@element-plus/icons-vue'

// 加载状态
const loading = ref(false)

// 统计数据
const stats = reactive({
  today: 0,
  pending: 2,
  approved: 2,
  modified: 1
})

// 筛选条件
const filter = reactive({
  status: '',
  startDate: '',
  endDate: '',
  search: ''
})

// 报告列表
const reportList = ref([
  {
    pathologyNo: 'P20240305001',
    patientName: '张三',
    diagnosis: '(胃窦)慢性浅表性胃炎伴肠上皮化生',
    reportDoctor: '李医生',
    auditDoctor: '王主任',
    reportDate: '2024/03/05',
    reportTime: '上午10:30',
    status: '已发布'
  },
  {
    pathologyNo: 'P20240305002',
    patientName: '李四',
    diagnosis: '(宫颈)高级别鳞状上皮内病变(CIN III)',
    reportDoctor: '赵医生',
    auditDoctor: '-',
    reportDate: '2024/03/05',
    reportTime: '下午02:20',
    status: '待审核'
  },
  {
    pathologyNo: 'P20240305003',
    patientName: '王五',
    diagnosis: '(乳腺)浸润性导管癌，II级',
    reportDoctor: '赵医生',
    auditDoctor: '刘主任',
    reportDate: '2024/03/05',
    reportTime: '下午04:45',
    status: '已审核'
  },
  {
    pathologyNo: 'P20240304045',
    patientName: '赵六',
    diagnosis: '(结肠)管状腺瘤伴低级别上皮内瘤变',
    reportDoctor: '李医生',
    auditDoctor: '王主任',
    reportDate: '2024/03/04',
    reportTime: '上午09:15',
    status: '已修改'
  }
])

// 获取状态样式
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    '待审核': 'warning',
    '已审核': 'primary',
    '已发布': 'success',
    '已修改': 'danger'
  }
  return map[status] || 'info'
}

// 搜索报告
const searchReports = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 500)
}

// 重置筛选
const resetFilter = () => {
  filter.status = ''
  filter.startDate = ''
  filter.endDate = ''
  filter.search = ''
  searchReports()
}

// 刷新数据
const refreshData = () => {
  searchReports()
}

// 查看报告
const viewReport = (row: any) => {
  ElMessage.info('查看报告: ' + row.pathologyNo)
}

// 编辑报告
const editReport = (row: any) => {
  ElMessage.info('编辑报告: ' + row.pathologyNo)
}

// 打印报告
const printReport = (row: any) => {
  ElMessage.info('打印报告: ' + row.pathologyNo)
}

// 导出报告
const exportReports = () => {
  ElMessage.success('导出报告列表')
}

// 页面加载
onMounted(() => {
  searchReports()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.report-management-page {
  min-height: 100vh;
  background: #f0f9ff;
}

// 页面头部 - Cleveland Clinic 风格
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }
  }

  .header-icon {
    font-size: 1.3em;
  }

  .header-right {
    display: flex;
    gap: 8px;
  }
}

// CNAS提示
.cnas-notice {
  padding: 1rem 2rem 0;
  background: #f0f9ff;

  :deep(.el-alert) {
    background: #e0f2fe;
    border: 1px solid #7dd3fc;
  }

  :deep(.el-alert__title) {
    color: #0369a1;
    font-size: 14px;
    line-height: 1.6;
  }

  .cnas-title {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 8px;

    .el-icon {
      margin-top: 2px;
      color: #0284c7;
    }
  }

  .cnas-files {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: 24px;
    color: #0369a1;
    font-size: 13px;

    .el-icon {
      color: #0284c7;
    }
  }
}

// 内容区
.content-area {
  padding: 1.5rem 2rem;
}

// 统计行
.stats-row {
  margin-bottom: 1.5rem;
}

// 统计卡片
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

// 筛选卡片
.filter-card {
  margin-bottom: 1rem;

  :deep(.el-card__body) {
    padding: 1rem;
  }
}

// 表格卡片
.table-card {
  :deep(.el-card__header) {
    padding: 1rem;
    border-bottom: 1px solid #e5e7eb;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    font-size: 1rem;
  }
}

// 病理号样式
.pathology-no {
  color: #3b82f6;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}

// 诊断结果文字
.diagnosis-text {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 300px;
}

// 响应式调整
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;

    .header-right {
      display: flex;
      gap: 8px;
    }
  }

  .content-area {
    padding: 1rem;
  }

  .cnas-notice {
    padding: 1rem 1rem 0;
  }

  .stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
}
</style>
