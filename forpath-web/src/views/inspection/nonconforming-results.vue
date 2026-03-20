<template>
  <div class="nonconforming-results-page">
    <!-- 渐变头部 - 蓝色主题 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Warning /></el-icon>
          不符合结果管理
        </h3>
        <p>CNAS-CL02:2023 Clause 7.8 - 不符合检验结果的识别、评估、处置和追溯</p>
      </div>
      <div class="header-right">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon> 登记不符合项
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-red">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">本月不符合项</div>
          </div>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-yellow">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-green">
            <div class="stat-value">{{ stats.closed }}</div>
            <div class="stat-label">已关闭</div>
          </div>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-blue">
            <div class="stat-value">{{ stats.audit }}</div>
            <div class="stat-label">待审核</div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card">
        <el-row :gutter="16" align="middle">
          <el-col :span="8" :xs="24" :sm="12" :md="8">
            <el-input
              v-model="filter.search"
              placeholder="搜索病理号/患者姓名"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="5" :xs="24" :sm="12" :md="5">
            <el-select v-model="filter.type" placeholder="不符合类型" clearable style="width: 100%">
              <el-option label="全部类型" value="" />
              <el-option label="技术原因" value="technical" />
              <el-option label="管理原因" value="management" />
              <el-option label="质量原因" value="quality" />
              <el-option label="其他" value="other" />
            </el-select>
          </el-col>
          <el-col :span="5" :xs="24" :sm="12" :md="5">
            <el-select v-model="filter.status" placeholder="状态" clearable style="width: 100%">
              <el-option label="全部状态" value="" />
              <el-option label="待处理" value="待处理" />
              <el-option label="处理中" value="处理中" />
              <el-option label="待审核" value="待审核" />
              <el-option label="已关闭" value="已关闭" />
            </el-select>
          </el-col>
          <el-col :span="6" :xs="24" :sm="12" :md="6">
            <el-button type="primary" @click="searchRecords">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilter">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 不符合项列表 -->
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <span class="header-title">
              <el-icon><List /></el-icon> 不符合项列表
            </span>
          </div>
        </template>

        <el-table :data="recordList" stripe v-loading="loading">
          <el-table-column prop="recordNo" label="编号" min-width="80" />
          <el-table-column prop="pathologyNo" label="病理号" min-width="100">
            <template #default="{ row }">
              <span class="pathology-no">{{ row.pathologyNo }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="patientName" label="患者姓名" min-width="100" />
          <el-table-column prop="type" label="不符合类型" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeType(row.type)" effect="light" size="small">
                {{ row.type }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="问题描述" min-width="250">
            <template #default="{ row }">
              <el-tooltip :content="row.description" placement="top" :show-after="500">
                <span class="description-text">{{ row.description }}</span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column prop="foundDate" label="发现日期" min-width="100" />
          <el-table-column prop="responsible" label="责任人" min-width="80">
            <template #default="{ row }">
              <span>{{ row.responsible || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="80">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="light" size="small" round>
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="120" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="editRecord(row)">编辑</el-button>
              <el-button size="small" type="primary" @click="handleProcess(row)">处理</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 登记不符合项弹窗 -->
    <el-dialog v-model="dialogVisible" title="登记不符合项" width="700px">
      <el-form :model="form" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="病理号">
              <el-input v-model="form.pathologyNo" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="患者姓名">
              <el-input v-model="form.patientName" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="不符合类型">
          <el-select v-model="form.type" style="width: 100%">
            <el-option label="技术原因" value="技术原因" />
            <el-option label="管理原因" value="管理原因" />
            <el-option label="质量原因" value="质量原因" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="问题描述">
          <el-input type="textarea" v-model="form.description" rows="3" />
        </el-form-item>
        <el-form-item label="责任人">
          <el-input v-model="form.responsible" />
        </el-form-item>
        <el-form-item label="处理措施">
          <el-checkbox-group v-model="form.measures">
            <el-checkbox label="recheck">重新检测</el-checkbox>
            <el-checkbox label="review">复查复核</el-checkbox>
            <el-checkbox label="correct">纠正措施</el-checkbox>
            <el-checkbox label="prevent">预防措施</el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input type="textarea" v-model="form.remarks" rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecord">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  ArrowLeft, Plus, Search, Refresh, List, Warning 
} from '@element-plus/icons-vue'

// 加载状态
const loading = ref(false)

// 统计数据
const stats = reactive({
  total: 8,
  pending: 2,
  closed: 3,
  audit: 1
})

// 筛选条件
const filter = reactive({
  search: '',
  type: '',
  status: ''
})

// 不符合项列表
const recordList = ref([
  {
    recordNo: 'NC0008',
    pathologyNo: 'P2024008',
    patientName: '吴敏',
    type: '技术原因',
    description: '组织固定不充分，细胞自溶现象明显',
    foundDate: '2024-01-22',
    responsible: '孙医生',
    status: '已关闭'
  },
  {
    recordNo: 'NC0007',
    pathologyNo: 'P2024007',
    patientName: '周杰',
    type: '管理原因',
    description: '患者信息录入错误，姓名与申请单不符',
    foundDate: '2024-01-21',
    responsible: '-',
    status: '待处理'
  },
  {
    recordNo: 'NC0006',
    pathologyNo: 'P2024006',
    patientName: '杨梅',
    type: '质量原因',
    description: '免疫组化染色背景过深，影响结果判读',
    foundDate: '2024-01-20',
    responsible: '赵技师',
    status: '处理中'
  },
  {
    recordNo: 'NC0005',
    pathologyNo: 'P2024005',
    patientName: '陈强',
    type: '其他',
    description: '样本标签模糊不清，需要重新标记',
    foundDate: '2024-01-19',
    responsible: '刘护士',
    status: '已关闭'
  },
  {
    recordNo: 'NC0004',
    pathologyNo: 'P2024004',
    patientName: '赵丽',
    type: '技术原因',
    description: '切片厚度不均匀，部分区域切片过厚影响观察',
    foundDate: '2024-01-18',
    responsible: '王技师',
    status: '待审核'
  },
  {
    recordNo: 'NC0003',
    pathologyNo: 'P2024003',
    patientName: '李明',
    type: '管理原因',
    description: '报告延迟发放，系统故障导致报告未能及时审核',
    foundDate: '2024-01-17',
    responsible: '-',
    status: '待处理'
  },
  {
    recordNo: 'NC0002',
    pathologyNo: 'P2024002',
    patientName: '王芳',
    type: '质量原因',
    description: '质控样本结果偏差，HE染色对照样本细胞形态不清晰',
    foundDate: '2024-01-16',
    responsible: '张技师',
    status: '处理中'
  },
  {
    recordNo: 'NC0001',
    pathologyNo: 'P2024001',
    patientName: '张伟',
    type: '技术原因',
    description: '染色效果不佳，细胞核染色过浅，需重新制片',
    foundDate: '2024-01-15',
    responsible: '李医生',
    status: '已关闭'
  }
])

// 弹窗
const dialogVisible = ref(false)
const form = reactive({
  pathologyNo: '',
  patientName: '',
  type: '',
  description: '',
  responsible: '',
  measures: [],
  remarks: ''
})

// 获取类型样式
const getTypeType = (type: string) => {
  const map: Record<string, string> = {
    '技术原因': 'warning',
    '管理原因': 'primary',
    '质量原因': 'danger',
    '其他': 'info'
  }
  return map[type] || 'info'
}

// 获取状态样式
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    '待处理': 'danger',
    '处理中': 'warning',
    '待审核': 'primary',
    '已关闭': 'success'
  }
  return map[status] || 'info'
}

// 搜索
const searchRecords = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('搜索完成')
  }, 500)
}

// 重置筛选
const resetFilter = () => {
  filter.search = ''
  filter.type = ''
  filter.status = ''
  searchRecords()
}

// 打开弹窗
const openAddDialog = () => {
  form.pathologyNo = ''
  form.patientName = ''
  form.type = ''
  form.description = ''
  form.responsible = ''
  form.measures = []
  form.remarks = ''
  dialogVisible.value = true
}

// 编辑
const editRecord = (row: any) => {
  Object.assign(form, row)
  dialogVisible.value = true
}

// 保存
const saveRecord = () => {
  ElMessage.success('保存成功')
  dialogVisible.value = false
}

// 处理
const handleProcess = (row: any) => {
  ElMessage.info('处理: ' + row.recordNo)
}

// 页面加载
onMounted(() => {
  searchRecords()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.nonconforming-results-page {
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

// 问题描述文字
.description-text {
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
