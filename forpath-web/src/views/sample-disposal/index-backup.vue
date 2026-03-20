<template>
  <div class="sample-disposal">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Delete /></el-icon> 样本处置管理</h3>
        <p>CNAS-CL02:2023 Clause 7.9 样本处置</p>
      </div>
      <div class="header-actions">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="info" plain @click="refreshData">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddDialog">
          <el-icon><Plus /></el-icon> 登记处置
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><InfoFilled /></el-icon>
            <div>
              <strong>7.9 样本处置</strong> 实验室应建立样本保存和处置的程序，确保样本在规定期限内保存，并在超出保存期限后按照规定方法安全处置。样本处置应记录并确保可追溯。
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 样本保存程序、样本处置程序、生物安全管理制度、医疗废物管理程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-icon">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.pendingDisposal }}</div>
              <div class="stat-label">待处置</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-icon success">
              <el-icon><FolderChecked /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.saved }}</div>
              <div class="stat-label">已保存</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-icon danger">
              <el-icon><Delete /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.destroyed }}</div>
              <div class="stat-label">已销毁</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-icon info">
              <el-icon><Van /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.transferred }}</div>
              <div class="stat-label">已送检</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 到期警告卡片 -->
      <el-card class="alert-card mb-4" v-if="expiringSamples.length > 0">
        <template #header>
          <div class="card-header-custom">
            <el-icon><Warning /></el-icon> 保存期限预警
            <el-tag type="danger" class="ms-2">{{ expiringSamples.length }} 个样本即将到期</el-tag>
          </div>
        </template>
        <el-row :gutter="12">
          <el-col :span="8" v-for="sample in expiringSamples.slice(0, 3)" :key="sample.id">
            <div class="alert-item" :class="{ 'urgent': sample.daysRemaining <= 7 }">
              <div class="alert-info">
                <div class="sample-barcode">{{ sample.barcode }}</div>
                <div class="sample-expiry">保存期限: {{ sample.expiryDate }} (剩余 {{ sample.daysRemaining }} 天)</div>
              </div>
              <el-button type="primary" size="small" @click="handleDispose(sample)">处置</el-button>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 搜索筛选 -->
      <el-card class="filter-card mb-4">
        <el-row :gutter="12">
          <el-col :span="5">
            <el-input
              v-model="searchForm.barcode"
              placeholder="样本号/条码..."
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.sampleType" placeholder="样本类型" clearable @change="handleSearch">
              <el-option label="全部类型" value="" />
              <el-option label="组织块" value="TISSUE" />
              <el-option label="蜡块" value="WAX_BLOCK" />
              <el-option label="切片" value="SLIDE" />
              <el-option label="细胞学涂片" value="CYTOLOGY" />
              <el-option label="体液样本" value="FLUID" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.disposalMethod" placeholder="处置方式" clearable @change="handleSearch">
              <el-option label="全部方式" value="" />
              <el-option label="继续保存" value="KEEP" />
              <el-option label="销毁" value="DESTROY" />
              <el-option label="送检" value="TRANSFER" />
              <el-option label="返还" value="RETURN" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.storageLocation" placeholder="保存位置" clearable @change="handleSearch">
              <el-option label="全部位置" value="" />
              <el-option label="常温库A" value="ROOM_A" />
              <el-option label="常温库B" value="ROOM_B" />
              <el-option label="冷藏库" value="REFRIGERATED" />
              <el-option label="冷冻库" value="FROZEN" />
              <el-option label="特殊样本柜" value="SPECIAL" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="处置开始"
              end-placeholder="处置结束"
              value-format="YYYY-MM-DD"
              style="width: 100%"
              @change="handleSearch"
            />
          </el-col>
          <el-col :span="3" class="text-end">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetSearch">
              <el-icon><Refresh /></el-icon>
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card">
        <template #header>
          <div class="card-header-custom">
            <span><el-icon><List /></el-icon> 处置记录列表</span>
            <span class="text-muted small">共 {{ pagination.total }} 条记录</span>
          </div>
        </template>
        <el-table 
          :data="disposalList" 
          class="table-modern" 
          v-loading="loading"
          stripe
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="barcode" label="样本号" min-width="130">
            <template #default="{ row }">
              <div class="barcode-cell">
                <el-icon><CollectionTag /></el-icon>
                <strong>{{ row.barcode }}</strong>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="样本类型" min-width="110">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" class="sample-type-tag">
                {{ sampleTypeLabels[row.sampleType] || row.sampleType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="保存位置" min-width="130">
            <template #default="{ row }">
              <div class="location-cell">
                <el-icon><Location /></el-icon>
                <span>{{ storageLocationLabels[row.storageLocation] || row.storageLocation }}</span>
                <span v-if="row.storagePosition" class="storage-position">{{ row.storagePosition }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="保存期限" min-width="130">
            <template #default="{ row }">
              <div :class="['expiry-cell', getExpiryClass(row)]">
                <el-icon><Calendar /></el-icon>
                <span>{{ row.expiryDate }}</span>
                <el-tag v-if="getDaysRemaining(row) <= 7 && getDaysRemaining(row) > 0" type="danger" size="small" effect="dark" class="ms-1">
                  {{ getDaysRemaining(row) }}天
                </el-tag>
                <el-tag v-else-if="getDaysRemaining(row) <= 0" type="info" size="small" effect="dark" class="ms-1">
                  已到期
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="处置方式" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag 
                :type="getDisposalMethodType(row.disposalMethod)" 
                size="small"
                effect="dark"
                class="disposal-method-tag"
              >
                {{ disposalMethodLabels[row.disposalMethod] || row.disposalMethod }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="disposalDate" label="处置日期" min-width="120" />
          <el-table-column label="操作人" min-width="120">
            <template #default="{ row }">
              <div class="operator-cell">
                <el-icon><User /></el-icon>
                <span>{{ row.operator }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="处置原因" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="reason-text">{{ row.reason || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" min-width="90" align="center">
            <template #default="{ row }">
              <el-tag 
                :type="row.status === 'COMPLETED' ? 'success' : 'warning'" 
                size="small"
                effect="plain"
              >
                {{ statusLabels[row.status] || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="200">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="handleView(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button size="small" type="success" plain @click="handleEdit(row)" :disabled="row.status === 'COMPLETED'">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
              <el-button size="small" type="danger" plain @click="handleDelete(row)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="card-footer">
          <span class="text-muted small">
            显示 {{ pagination.start }} - {{ pagination.end }} 条
          </span>
          <el-pagination
            v-model:current-page="pagination.current"
            v-model:page-size="pagination.size"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next"
            @current-change="handlePageChange"
            @size-change="handleSizeChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑处置记录对话框 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="750px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="样本条码" prop="barcode">
              <el-input v-model="form.barcode" placeholder="扫描或输入样本条码">
                <template #suffix>
                  <el-icon><FullScreen /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样本类型" prop="sampleType">
              <el-select v-model="form.sampleType" placeholder="请选择" style="width: 100%">
                <el-option label="组织块" value="TISSUE" />
                <el-option label="蜡块" value="WAX_BLOCK" />
                <el-option label="切片" value="SLIDE" />
                <el-option label="细胞学涂片" value="CYTOLOGY" />
                <el-option label="体液样本" value="FLUID" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="保存位置" prop="storageLocation">
              <el-select v-model="form.storageLocation" placeholder="请选择" style="width: 100%">
                <el-option label="常温库A" value="ROOM_A" />
                <el-option label="常温库B" value="ROOM_B" />
                <el-option label="冷藏库" value="REFRIGERATED" />
                <el-option label="冷冻库" value="FROZEN" />
                <el-option label="特殊样本柜" value="SPECIAL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存放位置" prop="storagePosition">
              <el-input v-model="form.storagePosition" placeholder="如：A-01-02" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="保存期限" prop="expiryDate">
              <el-date-picker 
                v-model="form.expiryDate" 
                type="date" 
                placeholder="选择保存期限"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处置方式" prop="disposalMethod">
              <el-select v-model="form.disposalMethod" placeholder="请选择" style="width: 100%">
                <el-option label="继续保存" value="KEEP" />
                <el-option label="销毁" value="DESTROY" />
                <el-option label="送检" value="TRANSFER" />
                <el-option label="返还" value="RETURN" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="处置日期" prop="disposalDate">
              <el-date-picker 
                v-model="form.disposalDate" 
                type="date" 
                placeholder="选择处置日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="操作人" prop="operator">
              <el-input v-model="form.operator" placeholder="操作人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16" v-if="form.disposalMethod === 'DESTROY'">
          <el-col :span="12">
            <el-form-item label="销毁方式">
              <el-select v-model="form.destroyMethod" placeholder="请选择" style="width: 100%">
                <el-option label="高温高压灭菌" value="AUTOCLAVE" />
                <el-option label="焚烧" value="INCINERATION" />
                <el-option label="化学消毒" value="CHEMICAL" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="监督人">
              <el-input v-model="form.supervisor" placeholder="监督人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16" v-if="form.disposalMethod === 'TRANSFER'">
          <el-col :span="12">
            <el-form-item label="送检单位">
              <el-input v-model="form.transferDestination" placeholder="如：XX检测中心" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="送检单号">
              <el-input v-model="form.transferNo" placeholder="送检单号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="处置原因" prop="reason">
          <el-input 
            v-model="form.reason" 
            type="textarea" 
            :rows="2" 
            placeholder="请输入处置原因"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input 
            v-model="form.remarks" 
            type="textarea" 
            :rows="2" 
            placeholder="其他备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialog.visible = false">取消</el-button>
        <el-button type="primary" class="btn-action" @click="handleSave">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="detailDialog.visible"
      title="处置记录详情"
      width="700px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="detailDialog.data">
        <el-descriptions-item label="样本条码" :span="1">
          <strong>{{ detailDialog.data.barcode }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="样本类型" :span="1">
          <el-tag size="small" effect="plain">
            {{ sampleTypeLabels[detailDialog.data.sampleType] || detailDialog.data.sampleType }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="保存位置" :span="1">
          {{ storageLocationLabels[detailDialog.data.storageLocation] || detailDialog.data.storageLocation }}
        </el-descriptions-item>
        <el-descriptions-item label="存放位置" :span="1">
          {{ detailDialog.data.storagePosition || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="保存期限" :span="1">
          <span :class="getExpiryClass(detailDialog.data)">{{ detailDialog.data.expiryDate }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="处置方式" :span="1">
          <el-tag :type="getDisposalMethodType(detailDialog.data.disposalMethod)" size="small" effect="dark">
            {{ disposalMethodLabels[detailDialog.data.disposalMethod] || detailDialog.data.disposalMethod }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处置日期" :span="1">
          {{ detailDialog.data.disposalDate }}
        </el-descriptions-item>
        <el-descriptions-item label="操作人" :span="1">
          {{ detailDialog.data.operator }}
        </el-descriptions-item>
        <el-descriptions-item label="处置原因" :span="2">
          {{ detailDialog.data.reason || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态" :span="1">
          <el-tag :type="detailDialog.data.status === 'COMPLETED' ? 'success' : 'warning'" size="small">
            {{ statusLabels[detailDialog.data.status] || detailDialog.data.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="1">
          {{ detailDialog.data.createTime || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ detailDialog.data.remarks || '-' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialog.visible = false">关闭</el-button>
        <el-button type="primary" v-if="detailDialog.data?.status !== 'COMPLETED'" @click="handleComplete">
          <el-icon><CircleCheck /></el-icon> 确认完成
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Delete,
  ArrowLeft,
  Refresh,
  Plus,
  Box,
  FolderChecked,
  Van,
  InfoFilled,
  Document,
  Search,
  List,
  View,
  Edit,
  Check,
  CollectionTag,
  Location,
  Calendar,
  User,
  FullScreen,
  Warning,
  CircleCheck
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface DisposalRecord {
  id: number
  barcode: string
  sampleType: string
  storageLocation: string
  storagePosition: string
  expiryDate: string
  disposalMethod: string
  disposalDate: string
  operator: string
  reason: string
  status: string
  destroyMethod?: string
  supervisor?: string
  transferDestination?: string
  transferNo?: string
  remarks: string
  createTime: string
}

interface AlertSample {
  id: number
  barcode: string
  expiryDate: string
  daysRemaining: number
}

// ==================== 常量定义 ====================
const sampleTypeLabels: Record<string, string> = {
  'TISSUE': '组织块',
  'WAX_BLOCK': '蜡块',
  'SLIDE': '切片',
  'CYTOLOGY': '细胞学涂片',
  'FLUID': '体液样本'
}

const storageLocationLabels: Record<string, string> = {
  'ROOM_A': '常温库A',
  'ROOM_B': '常温库B',
  'REFRIGERATED': '冷藏库',
  'FROZEN': '冷冻库',
  'SPECIAL': '特殊样本柜'
}

const disposalMethodLabels: Record<string, string> = {
  'KEEP': '继续保存',
  'DESTROY': '销毁',
  'TRANSFER': '送检',
  'RETURN': '返还'
}

const statusLabels: Record<string, string> = {
  'PENDING': '待处置',
  'COMPLETED': '已完成',
  'CANCELLED': '已取消'
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const formRef = ref<FormInstance>()

// 统计数据
const statistics = reactive({
  pendingDisposal: 0,
  saved: 0,
  destroyed: 0,
  transferred: 0
})

// 即将到期样本
const expiringSamples = ref<AlertSample[]>([])

// 搜索表单
const searchForm = reactive({
  barcode: '',
  sampleType: '',
  disposalMethod: '',
  storageLocation: '',
  dateRange: [] as string[]
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0,
  start: 1,
  end: 10
})

// 表格数据
const disposalList = ref<DisposalRecord[]>([])

// 对话框
const dialog = reactive({
  visible: false,
  title: '登记处置',
  isEdit: false,
  editId: null as number | null
})

// 详情对话框
const detailDialog = reactive({
  visible: false,
  data: null as DisposalRecord | null
})

// 表单
const form = reactive({
  barcode: '',
  sampleType: '',
  storageLocation: '',
  storagePosition: '',
  expiryDate: '',
  disposalMethod: '',
  disposalDate: '',
  operator: '',
  reason: '',
  destroyMethod: '',
  supervisor: '',
  transferDestination: '',
  transferNo: '',
  remarks: ''
})

// 表单验证规则
const rules: FormRules = {
  barcode: [{ required: true, message: '请输入样本条码', trigger: 'blur' }],
  sampleType: [{ required: true, message: '请选择样本类型', trigger: 'change' }],
  storageLocation: [{ required: true, message: '请选择保存位置', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择保存期限', trigger: 'change' }],
  disposalMethod: [{ required: true, message: '请选择处置方式', trigger: 'change' }],
  disposalDate: [{ required: true, message: '请选择处置日期', trigger: 'change' }],
  operator: [{ required: true, message: '请输入操作人', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入处置原因', trigger: 'blur' }]
}

// ==================== 方法 ====================
const getDisposalMethodType = (method: string): string => {
  const typeMap: Record<string, string> = {
    'KEEP': 'success',
    'DESTROY': 'danger',
    'TRANSFER': 'primary',
    'RETURN': 'warning'
  }
  return typeMap[method] || 'info'
}

const getExpiryClass = (row: DisposalRecord): string => {
  const days = getDaysRemaining(row)
  if (days <= 0) return 'expiry-overdue'
  if (days <= 7) return 'expiry-urgent'
  if (days <= 30) return 'expiry-warning'
  return ''
}

const getDaysRemaining = (row: DisposalRecord): number => {
  const expiry = new Date(row.expiryDate)
  const today = new Date()
  const diff = expiry.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// 生成模拟数据
const generateMockData = (): DisposalRecord[] => {
  const mockData: DisposalRecord[] = []
  const sampleTypes = ['TISSUE', 'WAX_BLOCK', 'SLIDE', 'CYTOLOGY', 'FLUID']
  const locations = ['ROOM_A', 'ROOM_B', 'REFRIGERATED', 'FROZEN', 'SPECIAL']
  const methods = ['KEEP', 'DESTROY', 'TRANSFER', 'RETURN']
  const statuses = ['PENDING', 'COMPLETED', 'CANCELLED']
  
  const today = new Date()
  
  for (let i = 1; i <= 48; i++) {
    const method = methods[Math.floor(Math.random() * methods.length)]
    const status = statuses[Math.floor(Math.random() * statuses.length)]
    
    // 随机生成保存期限（部分即将到期）
    const expiryOffset = Math.random() > 0.7 
      ? Math.floor(Math.random() * 14) - 7  // 部分已到期或即将到期
      : Math.floor(Math.random() * 180) + 30  // 大部分正常
    const expiryDate = new Date(today)
    expiryDate.setDate(expiryDate.getDate() + expiryOffset)
    
    // 处置日期
    const disposalOffset = Math.floor(Math.random() * 30) - 15
    const disposalDate = new Date(today)
    disposalDate.setDate(disposalDate.getDate() + disposalOffset)
    
    mockData.push({
      id: i,
      barcode: `SD${new Date().getFullYear()}${String(i).padStart(5, '0')}`,
      sampleType: sampleTypes[Math.floor(Math.random() * sampleTypes.length)],
      storageLocation: locations[Math.floor(Math.random() * locations.length)],
      storagePosition: `${String.fromCharCode(65 + Math.floor(Math.random() * 5))}-${String(Math.floor(Math.random() * 9) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 9) + 1).padStart(2, '0')}`,
      expiryDate: expiryDate.toISOString().split('T')[0],
      disposalMethod: method,
      disposalDate: disposalDate.toISOString().split('T')[0],
      operator: `技术员${Math.floor(Math.random() * 5) + 1}`,
      reason: method === 'DESTROY' ? '保存期限到期' : method === 'TRANSFER' ? '外送检测' : method === 'RETURN' ? '患者要求返还' : '继续保存',
      status: status,
      destroyMethod: method === 'DESTROY' ? ['AUTOCLAVE', 'INCINERATION', 'CHEMICAL'][Math.floor(Math.random() * 3)] : undefined,
      supervisor: method === 'DESTROY' ? `监督员${Math.floor(Math.random() * 3) + 1}` : undefined,
      transferDestination: method === 'TRANSFER' ? 'XX医学检验中心' : undefined,
      transferNo: method === 'TRANSFER' ? `TF${String(Math.floor(Math.random() * 9000) + 1000)}` : undefined,
      remarks: '',
      createTime: `2024-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`
    })
  }
  return mockData
}

// 加载数据
const loadData = () => {
  loading.value = true
  // 模拟API调用
  setTimeout(() => {
    const allData = generateMockData()
    
    // 过滤
    let filteredData = allData
    if (searchForm.barcode) {
      filteredData = filteredData.filter(item => item.barcode.includes(searchForm.barcode))
    }
    if (searchForm.sampleType) {
      filteredData = filteredData.filter(item => item.sampleType === searchForm.sampleType)
    }
    if (searchForm.disposalMethod) {
      filteredData = filteredData.filter(item => item.disposalMethod === searchForm.disposalMethod)
    }
    if (searchForm.storageLocation) {
      filteredData = filteredData.filter(item => item.storageLocation === searchForm.storageLocation)
    }
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      filteredData = filteredData.filter(item => 
        item.disposalDate >= searchForm.dateRange[0] && item.disposalDate <= searchForm.dateRange[1]
      )
    }
    
    // 更新统计数据
    statistics.pendingDisposal = allData.filter(item => item.status === 'PENDING').length
    statistics.saved = allData.filter(item => item.disposalMethod === 'KEEP').length
    statistics.destroyed = allData.filter(item => item.disposalMethod === 'DESTROY').length
    statistics.transferred = allData.filter(item => item.disposalMethod === 'TRANSFER').length
    
    // 更新到期警告
    const today = new Date()
    expiringSamples.value = allData
      .filter(item => {
        const expiry = new Date(item.expiryDate)
        const days = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
        return days <= 30 && days >= -7 && item.disposalMethod !== 'DESTROY'
      })
      .map(item => ({
        id: item.id,
        barcode: item.barcode,
        expiryDate: item.expiryDate,
        daysRemaining: Math.ceil((new Date(item.expiryDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      }))
      .sort((a, b) => a.daysRemaining - b.daysRemaining)
    
    // 分页
    pagination.total = filteredData.length
    const start = (pagination.current - 1) * pagination.size
    const end = Math.min(start + pagination.size, filteredData.length)
    pagination.start = start + 1
    pagination.end = end
    disposalList.value = filteredData.slice(start, end)
    
    loading.value = false
  }, 300)
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  loadData()
}

// 重置搜索
const resetSearch = () => {
  searchForm.barcode = ''
  searchForm.sampleType = ''
  searchForm.disposalMethod = ''
  searchForm.storageLocation = ''
  searchForm.dateRange = []
  handleSearch()
}

// 刷新
const refreshData = () => {
  loadData()
  ElMessage.success('数据已刷新')
}

// 分页变化
const handlePageChange = (page: number) => {
  pagination.current = page
  loadData()
}

// 每页条数变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.current = 1
  loadData()
}

// 打开新增对话框
const openAddDialog = () => {
  dialog.isEdit = false
  dialog.editId = null
  dialog.title = '登记处置'
  
  // 重置表单
  Object.assign(form, {
    barcode: '',
    sampleType: '',
    storageLocation: '',
    storagePosition: '',
    expiryDate: '',
    disposalMethod: '',
    disposalDate: new Date().toISOString().split('T')[0],
    operator: '',
    reason: '',
    destroyMethod: '',
    supervisor: '',
    transferDestination: '',
    transferNo: '',
    remarks: ''
  })
  
  dialog.visible = true
}

// 打开编辑对话框
const handleEdit = (row: DisposalRecord) => {
  dialog.isEdit = true
  dialog.editId = row.id
  dialog.title = '编辑处置记录'
  
  Object.assign(form, {
    barcode: row.barcode,
    sampleType: row.sampleType,
    storageLocation: row.storageLocation,
    storagePosition: row.storagePosition,
    expiryDate: row.expiryDate,
    disposalMethod: row.disposalMethod,
    disposalDate: row.disposalDate,
    operator: row.operator,
    reason: row.reason,
    destroyMethod: row.destroyMethod || '',
    supervisor: row.supervisor || '',
    transferDestination: row.transferDestination || '',
    transferNo: row.transferNo || '',
    remarks: row.remarks
  })
  
  dialog.visible = true
}

// 保存
const handleSave = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  // 模拟保存
  ElMessage.success(dialog.isEdit ? '处置记录更新成功' : '处置记录登记成功')
  dialog.visible = false
  loadData()
}

// 查看详情
const handleView = (row: DisposalRecord) => {
  detailDialog.data = row
  detailDialog.visible = true
}

// 确认完成
const handleComplete = () => {
  if (!detailDialog.data) return
  
  ElMessageBox.confirm(
    `确认完成样本 "${detailDialog.data.barcode}" 的处置记录吗？`,
    '确认完成',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(() => {
    if (detailDialog.data) {
      detailDialog.data.status = 'COMPLETED'
    }
    ElMessage.success('处置记录已确认完成')
    detailDialog.visible = false
    loadData()
  }).catch(() => {
    // 取消
  })
}

// 删除
const handleDelete = (row: DisposalRecord) => {
  ElMessageBox.confirm(
    `确定要删除处置记录 "${row.barcode}" 吗？此操作不可恢复。`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
    loadData()
  }).catch(() => {
    // 取消删除
  })
}

// 从警告卡片直接处置
const handleDispose = (sample: AlertSample) => {
  dialog.isEdit = false
  dialog.editId = null
  dialog.title = '登记处置'
  
  Object.assign(form, {
    barcode: sample.barcode,
    sampleType: '',
    storageLocation: '',
    storagePosition: '',
    expiryDate: sample.expiryDate,
    disposalMethod: 'DESTROY',
    disposalDate: new Date().toISOString().split('T')[0],
    operator: '',
    reason: '保存期限到期',
    destroyMethod: '',
    supervisor: '',
    transferDestination: '',
    transferNo: '',
    remarks: ''
  })
  
  dialog.visible = true
}

// 初始化
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
// 紫色渐变主题
$primary-purple: #5a67d8;
$primary-purple-dark: #6b46c1;
$bg-color: #f8fafc;
$card-bg: #ffffff;

// 状态颜色
$status-pending: #f59e0b;
$status-processing: #3b82f6;
$status-completed: #10b981;
$status-danger: #ef4444;

.sample-disposal {
  min-height: 100vh;
  background: $bg-color;
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, $primary-purple 0%, $primary-purple-dark 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1.5rem;
    }
    p {
      margin: 0.5rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;
  }

  .btn-action {
    background: rgba(255,255,255,0.2);
    border-color: rgba(255,255,255,0.4);
    &:hover {
      background: rgba(255,255,255,0.3);
      border-color: rgba(255,255,255,0.5);
    }
  }
}

// 条款提示
.alert-clause {
  :deep(.el-alert__title) {
    font-size: 0.9rem;
  }
}

.d-flex {
  display: flex;
}

.align-items-start {
  align-items: flex-start;
}

.me-1 { margin-right: 0.25rem; }
.me-2 { margin-right: 0.5rem; }
.mt-1 { margin-top: 0.25rem; }
.ms-1 { margin-left: 0.25rem; }
.ms-2 { margin-left: 0.5rem; }

// 统计卡片
.stat-card {
  background: $card-bg;
  border-radius: 12px;
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  transition: all 0.3s;
  border-left: 4px solid;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  
  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    background: linear-gradient(135deg, $primary-purple 0%, $primary-purple-dark 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.5rem;
    
    &.success {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    }
    
    &.danger {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    }
    
    &.info {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    }
  }
  
  .stat-content {
    flex: 1;
  }
  
  .stat-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #1f2937;
    line-height: 1.2;
  }
  
  .stat-label {
    color: #6b7280;
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }
}

.stat-card.border-primary { border-left-color: $primary-purple; }
.stat-card.border-success { border-left-color: $status-completed; }
.stat-card.border-danger { border-left-color: $status-danger; }
.stat-card.border-info { border-left-color: $status-processing; }

// 预警卡片
.alert-card {
  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e5e7eb;
  }
  
  :deep(.el-card__body) {
    padding: 1rem 1.25rem;
  }
  
  .alert-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1rem;
    background: #fef3c7;
    border-radius: 8px;
    border-left: 4px solid #f59e0b;
    
    &.urgent {
      background: #fee2e2;
      border-left-color: #ef4444;
    }
    
    .alert-info {
      .sample-barcode {
        font-weight: 600;
        color: #1f2937;
      }
      
      .sample-expiry {
        font-size: 0.875rem;
        color: #6b7280;
        margin-top: 0.25rem;
      }
    }
  }
}

// 筛选卡片
.filter-card {
  :deep(.el-card__body) {
    padding: 1rem 1.25rem;
  }
}

// 表格卡片
.table-card {
  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  :deep(.el-card__body) {
    padding: 0;
  }
}

.card-header-custom {
  font-weight: 600;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

// 表格样式
.table-modern {
  --el-table-header-bg-color: #f9fafb;
  --el-table-header-text-color: #374151;
  
  .barcode-cell {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: $primary-purple;
  }
  
  .sample-type-tag {
    border-radius: 4px;
  }
  
  .location-cell {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: #374151;
    
    .storage-position {
      margin-left: 0.25rem;
      padding: 0.125rem 0.375rem;
      background: #e5e7eb;
      border-radius: 4px;
      font-size: 0.75rem;
      color: #4b5563;
    }
  }
  
  .expiry-cell {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: #374151;
    
    &.expiry-overdue {
      color: #9ca3af;
      text-decoration: line-through;
    }
    
    &.expiry-urgent {
      color: #dc2626;
      font-weight: 600;
    }
    
    &.expiry-warning {
      color: #d97706;
    }
  }
  
  .disposal-method-tag {
    border-radius: 4px;
  }
  
  .operator-cell {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: #374151;
  }
  
  .reason-text {
    color: #6b7280;
  }
}

// 卡片底部
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-top: 1px solid #e5e7eb;
}

// 通用样式
.text-muted {
  color: #6b7280;
}

.small {
  font-size: 0.875rem;
}

.text-end {
  text-align: right;
}

.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

.p-4 {
  padding: 1.5rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}
</style>
