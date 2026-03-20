<template>
  <div class="processing-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><Monitor /></el-icon>7.3 检验过程</h3>
        <p>CNAS-CL02:2023 Clause 7.3 - 检验过程管理与控制</p>
      </div>
      <div class="header-right">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="info" plain @click="refreshData">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        title="CNAS-CL02:2023 条款7.3 - 实验室应建立和实施检验过程控制程序"
        description="确保检验方法经过验证，检验过程受控，结果可追溯。包括样本处理、检验操作、质量控制、结果审核等全过程管理。"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <!-- 统计卡片 -->
    <div class="content-area">
      <el-row :gutter="16" class="stat-row">
        <el-col :span="4" :xs="12" :sm="8" :md="4">
          <div class="stat-card border-primary" @click="filterByStatus('')">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">总样本数</div>
          </div>
        </el-col>
        <el-col :span="4" :xs="12" :sm="8" :md="4">
          <div class="stat-card border-warning" @click="filterByStatus('PENDING')">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </el-col>
        <el-col :span="4" :xs="12" :sm="8" :md="4">
          <div class="stat-card border-info" @click="filterByStatus('PROCESSING')">
            <div class="stat-value">{{ stats.processing }}</div>
            <div class="stat-label">处理中</div>
          </div>
        </el-col>
        <el-col :span="4" :xs="12" :sm="8" :md="4">
          <div class="stat-card border-success" @click="filterByStatus('DIAGNOSING')">
            <div class="stat-value">{{ stats.diagnosing }}</div>
            <div class="stat-label">诊断中</div>
          </div>
        </el-col>
        <el-col :span="4" :xs="12" :sm="8" :md="4">
          <div class="stat-card border-primary" @click="filterByStatus('COMPLETED')">
            <div class="stat-value">{{ stats.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
        <el-col :span="4" :xs="12" :sm="8" :md="4">
          <div class="stat-card border-danger" @click="filterByStatus('CRITICAL')">
            <div class="stat-value">{{ stats.critical }}</div>
            <div class="stat-label">危急值</div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card">
        <el-row :gutter="16">
          <el-col :span="6" :xs="24" :sm="12" :md="6">
            <el-input
              v-model="filter.search"
              placeholder="搜索病理号/患者姓名..."
              clearable
              @keyup.enter="loadData"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="4" :xs="24" :sm="12" :md="4">
            <el-select v-model="filter.status" placeholder="全部状态" clearable @change="loadData">
              <el-option value="" label="全部状态" />
              <el-option value="PENDING" label="待处理" />
              <el-option value="PROCESSING" label="处理中" />
              <el-option value="DIAGNOSING" label="诊断中" />
              <el-option value="COMPLETED" label="已完成" />
              <el-option value="CRITICAL" label="危急值" />
            </el-select>
          </el-col>
          <el-col :span="4" :xs="24" :sm="12" :md="4">
            <el-select v-model="filter.specimenType" placeholder="样本类型" clearable @change="loadData">
              <el-option value="" label="全部类型" />
              <el-option value="BIOPSY" label="活检" />
              <el-option value="RESECTION" label="切除标本" />
              <el-option value="CYTOLOGY" label="细胞学" />
              <el-option value="FROZEN" label="冰冻" />
            </el-select>
          </el-col>
          <el-col :span="5" :xs="24" :sm="12" :md="5">
            <el-date-picker
              v-model="filter.date"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              style="width: 100%"
              @change="loadData"
            />
          </el-col>
          <el-col :span="5" :xs="24" :sm="24" :md="5">
            <el-button type="primary" @click="loadData">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilter">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 样本列表 -->
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 样本处理列表</span>
            <div>
              <el-button type="primary" plain @click="showBatchProcess">
                <el-icon><SetUp /></el-icon> 批量处理
              </el-button>
            </div>
          </div>
        </template>

        <el-table
          :data="specimenList"
          v-loading="loading"
          stripe
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="pathologyNo" label="病理号" min-width="120">
            <template #default="{ row }">
              <strong class="pathology-no">{{ row.pathologyNo }}</strong>
            </template>
          </el-table-column>
          <el-table-column label="患者信息" min-width="120">
            <template #default="{ row }">
              <div>{{ row.patientName }}</div>
              <small class="text-muted">{{ row.patientId }}</small>
            </template>
          </el-table-column>
          <el-table-column label="样本类型" min-width="100">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" :type="getTypeType(row.specimenType)">
                {{ getSpecimenTypeLabel(row.specimenType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="当前步骤" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="进度" min-width="150">
            <template #default="{ row }">
              <el-progress 
                :percentage="row.progress" 
                :status="row.progress === 100 ? 'success' : ''"
                :stroke-width="8"
              />
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="当前操作人" min-width="100" />
          <el-table-column prop="startTime" label="开始时间" min-width="150" />
          <el-table-column prop="tat" label="TAT" min-width="80">
            <template #default="{ row }">
              <span :class="getTATClass(row.tat)">{{ row.tat }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="280" fixed="right">
            <template #default="{ row }">
              <el-button 
                v-if="row.status === 'PENDING'" 
                size="small" 
                type="success" 
                plain
                @click="startProcessing(row)"
              >
                <el-icon><VideoPlay /></el-icon> 开始处理
              </el-button>
              <el-button 
                v-if="row.status === 'PROCESSING'" 
                size="small" 
                type="primary" 
                plain
                @click="continueProcessing(row)"
              >
                <el-icon><SetUp /></el-icon> 继续处理
              </el-button>
              <el-button 
                v-if="row.status === 'DIAGNOSING'" 
                size="small" 
                type="warning" 
                plain
                @click="startDiagnosis(row)"
              >
                <el-icon><EditPen /></el-icon> 诊断
              </el-button>
              <el-button 
                size="small" 
                type="info" 
                plain
                @click="viewDetail(row)"
              >
                <el-icon><View /></el-icon> 详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="loadData"
            @current-change="loadData"
          />
        </div>
      </el-card>
    </div>

    <!-- 开始处理弹窗 -->
    <el-dialog
      v-model="processDialogVisible"
      title="开始样本处理"
      width="600px"
      destroy-on-close
    >
      <el-form :model="processForm" label-width="100px">
        <el-form-item label="病理号">
          <el-input v-model="processForm.pathologyNo" disabled />
        </el-form-item>
        <el-form-item label="患者姓名">
          <el-input v-model="processForm.patientName" disabled />
        </el-form-item>
        <el-form-item label="处理类型">
          <el-select v-model="processForm.processType" placeholder="请选择处理类型" style="width: 100%">
            <el-option label="常规制片" value="ROUTINE" />
            <el-option label="冰冻切片" value="FROZEN" />
            <el-option label="免疫组化" value="IHC" />
            <el-option label="特殊染色" value="SPECIAL" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理人员">
          <el-select v-model="processForm.operator" placeholder="请选择处理人员" style="width: 100%">
            <el-option label="张技师" value="张技师" />
            <el-option label="李技师" value="李技师" />
            <el-option label="王技师" value="王技师" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="processForm.remark" type="textarea" rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="processDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmProcess">确认开始</el-button>
      </template>
    </el-dialog>

    <!-- 诊断弹窗 -->
    <el-dialog
      v-model="diagnosisDialogVisible"
      title="病理诊断"
      width="800px"
      destroy-on-close
    >
      <el-form :model="diagnosisForm" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="病理号">
              <el-input v-model="diagnosisForm.pathologyNo" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="患者姓名">
              <el-input v-model="diagnosisForm.patientName" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="肉眼所见">
          <el-input v-model="diagnosisForm.grossDescription" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="镜下所见">
          <el-input v-model="diagnosisForm.microscopicDescription" type="textarea" rows="4" />
        </el-form-item>
        <el-form-item label="病理诊断">
          <el-input v-model="diagnosisForm.pathologicalDiagnosis" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="诊断医生">
          <el-select v-model="diagnosisForm.doctor" placeholder="请选择诊断医生" style="width: 100%">
            <el-option label="张主任" value="张主任" />
            <el-option label="李副主任" value="李副主任" />
            <el-option label="王医生" value="王医生" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="diagnosisDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDiagnosis">保存诊断</el-button>
        <el-button type="success" @click="submitReport">提交报告</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="样本处理详情"
      width="700px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="病理号">{{ currentSpecimen?.pathologyNo }}</el-descriptions-item>
        <el-descriptions-item label="患者姓名">{{ currentSpecimen?.patientName }}</el-descriptions-item>
        <el-descriptions-item label="样本类型">{{ getSpecimenTypeLabel(currentSpecimen?.specimenType) }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusType(currentSpecimen?.status)">
            {{ getStatusLabel(currentSpecimen?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="接收时间" :span="2">{{ currentSpecimen?.receiveTime }}</el-descriptions-item>
        <el-descriptions-item label="处理时间" :span="2">{{ currentSpecimen?.processTime }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ currentSpecimen?.operator }}</el-descriptions-item>
        <el-descriptions-item label="TAT">{{ currentSpecimen?.tat }}</el-descriptions-item>
      </el-descriptions>
      
      <div class="timeline-title">处理流程</div>
      <el-timeline>
        <el-timeline-item
          v-for="(step, index) in processSteps"
          :key="index"
          :type="step.completed ? 'success' : 'info'"
          :icon="step.completed ? CircleCheck : ''"
        >
          <div class="timeline-content">
            <div class="timeline-title-small">{{ step.title }}</div>
            <div class="timeline-time">{{ step.time }}</div>
            <div class="timeline-desc">{{ step.operator }}</div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Monitor, ArrowLeft, Refresh, Search, List, 
  SetUp, VideoPlay, EditPen, View, CircleCheck 
} from '@element-plus/icons-vue'

// 加载状态
const loading = ref(false)

// 统计数据
const stats = reactive({
  total: 156,
  pending: 23,
  processing: 15,
  diagnosing: 8,
  completed: 108,
  critical: 2
})

// 筛选条件
const filter = reactive({
  search: '',
  status: '',
  specimenType: '',
  date: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 156
})

// 样本列表
const specimenList = ref([
  {
    id: 1,
    pathologyNo: 'P20260312001',
    patientName: '张三',
    patientId: 'PT001',
    specimenType: 'BIOPSY',
    status: 'PENDING',
    progress: 0,
    operator: '-',
    startTime: '2026-03-12 08:30',
    tat: '0h',
    receiveTime: '2026-03-12 08:30',
    processTime: '-'
  },
  {
    id: 2,
    pathologyNo: 'P20260312002',
    patientName: '李四',
    patientId: 'PT002',
    specimenType: 'RESECTION',
    status: 'PROCESSING',
    progress: 45,
    operator: '张技师',
    startTime: '2026-03-12 09:15',
    tat: '2h15m',
    receiveTime: '2026-03-12 08:45',
    processTime: '2026-03-12 09:15'
  },
  {
    id: 3,
    pathologyNo: 'P20260312003',
    patientName: '王五',
    patientId: 'PT003',
    specimenType: 'FROZEN',
    status: 'DIAGNOSING',
    progress: 75,
    operator: '李医生',
    startTime: '2026-03-12 10:00',
    tat: '1h30m',
    receiveTime: '2026-03-12 09:30',
    processTime: '2026-03-12 10:00'
  },
  {
    id: 4,
    pathologyNo: 'P20260312004',
    patientName: '赵六',
    patientId: 'PT004',
    specimenType: 'CYTOLOGY',
    status: 'COMPLETED',
    progress: 100,
    operator: '张主任',
    startTime: '2026-03-12 11:30',
    tat: '4h',
    receiveTime: '2026-03-12 08:00',
    processTime: '2026-03-12 08:30'
  },
  {
    id: 5,
    pathologyNo: 'P20260312005',
    patientName: '孙七',
    patientId: 'PT005',
    specimenType: 'BIOPSY',
    status: 'CRITICAL',
    progress: 90,
    operator: '王医生',
    startTime: '2026-03-12 13:00',
    tat: '1h',
    receiveTime: '2026-03-12 12:00',
    processTime: '2026-03-12 13:00'
  }
])

// 选中的样本
const selectedSpecimens = ref<any[]>([])

// 处理弹窗
const processDialogVisible = ref(false)
const processForm = reactive({
  pathologyNo: '',
  patientName: '',
  processType: '',
  operator: '',
  remark: ''
})

// 诊断弹窗
const diagnosisDialogVisible = ref(false)
const diagnosisForm = reactive({
  pathologyNo: '',
  patientName: '',
  grossDescription: '',
  microscopicDescription: '',
  pathologicalDiagnosis: '',
  doctor: ''
})

// 详情弹窗
const detailDialogVisible = ref(false)
const currentSpecimen = ref<any>(null)

// 处理流程步骤
const processSteps = ref([
  { title: '样本接收', time: '2026-03-12 08:30', operator: '张技师', completed: true },
  { title: '样本处理', time: '2026-03-12 09:15', operator: '张技师', completed: true },
  { title: '制片染色', time: '2026-03-12 10:30', operator: '李技师', completed: true },
  { title: '病理诊断', time: '-', operator: '李医生', completed: false },
  { title: '报告审核', time: '-', operator: '-', completed: false }
])

// 样本类型标签
const specimenTypeLabels: Record<string, string> = {
  'BIOPSY': '活检',
  'RESECTION': '切除标本',
  'CYTOLOGY': '细胞学',
  'FROZEN': '冰冻',
  'BONE_MARROW': '骨髓'
}

// 状态标签
const statusLabels: Record<string, string> = {
  'PENDING': '待处理',
  'PROCESSING': '处理中',
  'DIAGNOSING': '诊断中',
  'COMPLETED': '已完成',
  'CRITICAL': '危急值'
}

// 获取样本类型标签
const getSpecimenTypeLabel = (type?: string) => {
  return type ? specimenTypeLabels[type] || type : '-'
}

// 获取状态标签
const getStatusLabel = (status?: string) => {
  return status ? statusLabels[status] || status : '-'
}

// 获取类型样式
const getTypeType = (type: string) => {
  const map: Record<string, string> = {
    'BIOPSY': 'primary',
    'RESECTION': 'success',
    'CYTOLOGY': 'warning',
    'FROZEN': 'danger'
  }
  return map[type] || 'info'
}

// 获取状态样式
const getStatusType = (status?: string) => {
  const map: Record<string, string> = {
    'PENDING': 'info',
    'PROCESSING': 'primary',
    'DIAGNOSING': 'warning',
    'COMPLETED': 'success',
    'CRITICAL': 'danger'
  }
  return status ? map[status] || 'info' : 'info'
}

// 获取TAT样式
const getTATClass = (tat: string) => {
  if (tat.includes('h') && parseInt(tat) > 24) return 'tat-warning'
  return 'tat-normal'
}

// 加载数据
const loadData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

// 刷新数据
const refreshData = () => {
  loadData()
}

// 重置筛选
const resetFilter = () => {
  filter.search = ''
  filter.status = ''
  filter.specimenType = ''
  filter.date = ''
  loadData()
}

// 按状态筛选
const filterByStatus = (status: string) => {
  filter.status = status
  loadData()
}

// 多选改变
const handleSelectionChange = (selection: any[]) => {
  selectedSpecimens.value = selection
}

// 开始处理
const startProcessing = (row: any) => {
  processForm.pathologyNo = row.pathologyNo
  processForm.patientName = row.patientName
  processForm.processType = ''
  processForm.operator = ''
  processForm.remark = ''
  processDialogVisible.value = true
}

// 确认处理
const confirmProcess = () => {
  if (!processForm.processType || !processForm.operator) {
    ElMessage.warning('请填写完整信息')
    return
  }
  ElMessage.success('已开始处理')
  processDialogVisible.value = false
  loadData()
}

// 继续处理
const continueProcessing = (row: any) => {
  ElMessage.info('继续处理: ' + row.pathologyNo)
}

// 开始诊断
const startDiagnosis = (row: any) => {
  diagnosisForm.pathologyNo = row.pathologyNo
  diagnosisForm.patientName = row.patientName
  diagnosisForm.grossDescription = ''
  diagnosisForm.microscopicDescription = ''
  diagnosisForm.pathologicalDiagnosis = ''
  diagnosisForm.doctor = ''
  diagnosisDialogVisible.value = true
}

// 保存诊断
const saveDiagnosis = () => {
  ElMessage.success('诊断已保存')
  diagnosisDialogVisible.value = false
}

// 提交报告
const submitReport = () => {
  ElMessageBox.confirm('确定提交报告吗？', '确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('报告已提交')
    diagnosisDialogVisible.value = false
    loadData()
  })
}

// 查看详情
const viewDetail = (row: any) => {
  currentSpecimen.value = row
  detailDialogVisible.value = true
}

// 批量处理
const showBatchProcess = () => {
  if (selectedSpecimens.value.length === 0) {
    ElMessage.warning('请选择要处理的样本')
    return
  }
  ElMessage.info('批量处理 ' + selectedSpecimens.value.length + ' 个样本')
}

// 页面加载
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.processing-management {
  min-height: 100vh;
  background: #f5f7fa;
}

// 页面头部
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
}

// CNAS提示
.cnas-notice {
  padding: 1rem 2rem 0;
  background: #f5f7fa;
}

// 内容区
.content-area {
  padding: 1.5rem 2rem;
}

// 统计行
.stat-row {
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
  font-weight: 600;
}

// 病理号样式
.pathology-no {
  color: #3b82f6;
  font-weight: 600;
}

// 分页
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
}

// TAT样式
.tat-normal {
  color: #10b981;
}

.tat-warning {
  color: #ef4444;
  font-weight: 600;
}

// 时间线
.timeline-title {
  margin: 1.5rem 0 1rem;
  font-weight: 600;
  font-size: 1rem;
  color: #374151;
}

.timeline-content {
  .timeline-title-small {
    font-weight: 600;
    color: #374151;
  }

  .timeline-time {
    font-size: 0.85rem;
    color: #6b7280;
    margin-top: 4px;
  }

  .timeline-desc {
    font-size: 0.85rem;
    color: #6b7280;
    margin-top: 2px;
  }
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
}
</style>
