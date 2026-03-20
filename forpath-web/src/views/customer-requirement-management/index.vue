<template>
  <div class="contract-review-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><DocumentChecked /></el-icon> 合同评审管理</h3>
        <p>CNAS-CL02:2023 Clause 7.1 合同评审</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增合同
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><Collection /></el-icon>
            <div>
              <strong>7.1 合同评审</strong> 实验室应建立合同评审程序，确保有能力满足客户要求。评审内容包括检测项目、方法、时限、样本要求等
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 合同评审程序、客户要求管理程序、服务协议模板
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-primary">
            <div class="stat-icon"><el-icon><Document /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total }}</div>
              <div class="stat-label">合同总数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-warning">
            <div class="stat-icon"><el-icon><Timer /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pending }}</div>
              <div class="stat-label">待评审</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-success">
            <div class="stat-icon"><el-icon><CircleCheck /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.approved }}</div>
              <div class="stat-label">已批准</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-danger">
            <div class="stat-icon"><el-icon><CircleClose /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.rejected }}</div>
              <div class="stat-label">已拒绝</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 搜索筛选区域 -->
      <el-card class="filter-card mb-4" shadow="never">
        <template #header>
          <div class="card-header-title">
            <el-icon><Search /></el-icon>
            <span>搜索筛选</span>
          </div>
        </template>
        <el-row :gutter="16" class="align-items-center">
          <el-col :xs="24" :sm="12" :md="6">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索合同编号/项目名称/客户..."
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.status" placeholder="评审状态" clearable @change="handleSearch">
              <el-option label="全部状态" value="" />
              <el-option label="待评审" value="PENDING">
                <el-tag type="warning" size="small">待评审</el-tag>
              </el-option>
              <el-option label="评审中" value="IN_REVIEW">
                <el-tag type="primary" size="small">评审中</el-tag>
              </el-option>
              <el-option label="已批准" value="APPROVED">
                <el-tag type="success" size="small">已批准</el-tag>
              </el-option>
              <el-option label="已拒绝" value="REJECTED">
                <el-tag type="danger" size="small">已拒绝</el-tag>
              </el-option>
              <el-option label="已取消" value="CANCELLED">
                <el-tag type="info" size="small">已取消</el-tag>
              </el-option>
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.contractType" placeholder="合同类型" clearable @change="handleSearch">
              <el-option label="全部类型" value="" />
              <el-option label="常规检测" value="ROUTINE" />
              <el-option label="特殊检测" value="SPECIAL" />
              <el-option label="外送检测" value="REFERRAL" />
              <el-option label="科研合作" value="RESEARCH" />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              @change="handleSearch"
              style="width: 100%"
            />
          </el-col>
          <el-col :xs="24" :sm="12" :md="6" class="text-end">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon> 搜索
            </el-button>
            <el-button @click="handleReset">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
            <el-dropdown class="ms-2">
              <el-button type="success" plain>
                <el-icon><Download /></el-icon> 导出
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="exportData('excel')">
                    <el-icon><DocumentChecked /></el-icon> 导出Excel
                  </el-dropdown-item>
                  <el-dropdown-item @click="exportData('pdf')">
                    <el-icon><Document /></el-icon> 导出PDF
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="card-header-title">
            <div>
              <el-icon><List /></el-icon>
              <span>合同列表</span>
              <el-tag class="ms-2" type="info" size="small">共 {{ pagination.total }} 条</el-tag>
            </div>
            <div>
              <el-button type="primary" plain size="small" @click="refreshData">
                <el-icon><RefreshRight /></el-icon> 刷新
              </el-button>
            </div>
          </div>
        </template>
        
        <el-table
          :data="contractList"
          class="table-modern"
          v-loading="loading"
          stripe
          border
          highlight-current-row
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="contractNo" label="合同编号" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              <el-link type="primary" :underline="false" @click="viewDetail(row)">
                {{ row.contractNo }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column prop="projectName" label="项目名称" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              <strong>{{ row.projectName }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="customerName" label="客户名称" min-width="150" show-overflow-tooltip />
          <el-table-column prop="contractType" label="类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="getContractTypeType(row.contractType)">
                {{ contractTypeLabels[row.contractType] || row.contractType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="amount" label="金额" width="120" align="right">
            <template #default="{ row }">
              <span class="amount-text">¥{{ formatAmount(row.amount) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="submitDate" label="提交日期" width="110" align="center" />
          <el-table-column prop="reviewer" label="评审人" width="100" align="center" />
          <el-table-column prop="status" label="状态" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="light">
                {{ statusLabels[row.status] || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="viewDetail(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button size="small" type="success" plain @click="openEditModal(row)">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
              <el-button size="small" type="danger" plain @click="handleDelete(row)">
                <el-icon><Delete /></el-icon> 删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.current"
            v-model:page-size="pagination.size"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑合同弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="850px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="110px"
        label-position="right"
      >
        <el-divider content-position="left">
          <el-icon><Document /></el-icon> 基本信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="合同编号" prop="contractNo">
              <el-input v-model="formData.contractNo" placeholder="如：CTR-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合同类型" prop="contractType">
              <el-select v-model="formData.contractType" placeholder="请选择合同类型" style="width: 100%">
                <el-option label="常规检测" value="ROUTINE" />
                <el-option label="特殊检测" value="SPECIAL" />
                <el-option label="外送检测" value="REFERRAL" />
                <el-option label="科研合作" value="RESEARCH" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="formData.projectName" placeholder="请输入项目名称" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><User /></el-icon> 客户信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户名称" prop="customerName">
              <el-input v-model="formData.customerName" placeholder="请输入客户名称">
                <template #prefix>
                  <el-icon><OfficeBuilding /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系人">
              <el-input v-model="formData.contactPerson" placeholder="请输入联系人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="formData.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="电子邮箱">
              <el-input v-model="formData.contactEmail" placeholder="请输入电子邮箱" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><Coin /></el-icon> 合同详情
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="合同金额" prop="amount">
              <el-input-number
                v-model="formData.amount"
                :precision="2"
                :min="0"
                style="width: 100%"
                placeholder="请输入合同金额"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提交日期" prop="submitDate">
              <el-date-picker
                v-model="formData.submitDate"
                type="date"
                placeholder="请选择提交日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker
                v-model="formData.startDate"
                type="date"
                placeholder="请选择开始日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate">
              <el-date-picker
                v-model="formData.endDate"
                type="date"
                placeholder="请选择结束日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="评审人" prop="reviewer">
              <el-select v-model="formData.reviewer" placeholder="请选择评审人" style="width: 100%">
                <el-option label="张主任" value="张主任" />
                <el-option label="李副主任" value="李副主任" />
                <el-option label="王质量主管" value="王质量主管" />
                <el-option label="赵技术主管" value="赵技术主管" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><EditPen /></el-icon> 评审信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="评审状态" prop="status">
              <el-radio-group v-model="formData.status">
                <el-radio-button label="PENDING">待评审</el-radio-button>
                <el-radio-button label="IN_REVIEW">评审中</el-radio-button>
                <el-radio-button label="APPROVED">已批准</el-radio-button>
                <el-radio-button label="REJECTED">已拒绝</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="检测要求">
              <el-input
                v-model="formData.testRequirements"
                type="textarea"
                :rows="2"
                placeholder="请输入检测项目、方法、样本要求等"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="评审意见">
              <el-input
                v-model="formData.reviewComments"
                type="textarea"
                :rows="3"
                placeholder="请输入评审意见和结论"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注说明">
              <el-input
                v-model="formData.remarks"
                type="textarea"
                :rows="2"
                placeholder="请输入其他备注信息"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            <el-icon><Check /></el-icon> 保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 合同详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="合同评审详情"
      width="750px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="currentRow">
        <el-descriptions-item label="合同编号" :span="1">{{ currentRow.contractNo }}</el-descriptions-item>
        <el-descriptions-item label="合同类型" :span="1">
          <el-tag size="small" :type="getContractTypeType(currentRow.contractType)">
            {{ contractTypeLabels[currentRow.contractType] || currentRow.contractType }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="项目名称" :span="2">
          <strong>{{ currentRow.projectName }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="客户名称" :span="1">{{ currentRow.customerName }}</el-descriptions-item>
        <el-descriptions-item label="联系人" :span="1">{{ currentRow.contactPerson || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话" :span="1">{{ currentRow.contactPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="电子邮箱" :span="1">{{ currentRow.contactEmail || '-' }}</el-descriptions-item>
        <el-descriptions-item label="合同金额" :span="1">
          <span class="amount-text text-primary">¥{{ formatAmount(currentRow.amount) }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="评审状态" :span="1">
          <el-tag :type="getStatusType(currentRow.status)" effect="dark">
            {{ statusLabels[currentRow.status] || currentRow.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="提交日期" :span="1">{{ currentRow.submitDate }}</el-descriptions-item>
        <el-descriptions-item label="评审人" :span="1">{{ currentRow.reviewer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="合同周期" :span="2">
          {{ currentRow.startDate || '-' }} 至 {{ currentRow.endDate || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="检测要求" :span="2">{{ currentRow.testRequirements || '-' }}</el-descriptions-item>
        <el-descriptions-item label="评审意见" :span="2">{{ currentRow.reviewComments || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注说明" :span="2">{{ currentRow.remarks || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="editFromDetail">
          <el-icon><Edit /></el-icon> 编辑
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
  DocumentChecked,
  ArrowLeft,
  Plus,
  Document,
  Collection,
  Search,
  RefreshRight,
  Download,
  DocumentChecked as DocumentCheckedIcon,
  List,
  View,
  Edit,
  Delete,
  Check,
  User,
  OfficeBuilding,
  Coin,
  EditPen,
  Timer,
  CircleCheck,
  CircleClose
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface ContractReview {
  id: number
  contractNo: string
  projectName: string
  customerName: string
  contactPerson?: string
  contactPhone?: string
  contactEmail?: string
  contractType: 'ROUTINE' | 'SPECIAL' | 'REFERRAL' | 'RESEARCH'
  amount: number
  submitDate: string
  startDate?: string
  endDate?: string
  reviewer?: string
  status: 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'CANCELLED'
  testRequirements?: string
  reviewComments?: string
  remarks?: string
}

interface Statistics {
  total: number
  pending: number
  approved: number
  rejected: number
}

// ==================== 常量定义 ====================
const statusLabels: Record<string, string> = {
  'PENDING': '待评审',
  'IN_REVIEW': '评审中',
  'APPROVED': '已批准',
  'REJECTED': '已拒绝',
  'CANCELLED': '已取消'
}

const contractTypeLabels: Record<string, string> = {
  'ROUTINE': '常规检测',
  'SPECIAL': '特殊检测',
  'REFERRAL': '外送检测',
  'RESEARCH': '科研合作'
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增合同')
const formRef = ref<FormInstance>()
const currentRow = ref<ContractReview | null>(null)
const isEdit = ref(false)

// 统计数据
const statistics = reactive<Statistics>({
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  contractType: '',
  dateRange: [] as string[]
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 表单数据
const formData = reactive<Partial<ContractReview>>({
  contractNo: '',
  projectName: '',
  customerName: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  contractType: 'ROUTINE',
  amount: 0,
  submitDate: '',
  startDate: '',
  endDate: '',
  reviewer: '',
  status: 'PENDING',
  testRequirements: '',
  reviewComments: '',
  remarks: ''
})

// 表单校验规则
const formRules: FormRules = {
  contractNo: [
    { required: true, message: '请输入合同编号', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  projectName: [
    { required: true, message: '请输入项目名称', trigger: 'blur' },
    { min: 2, max: 200, message: '长度在 2 到 200 个字符', trigger: 'blur' }
  ],
  customerName: [
    { required: true, message: '请输入客户名称', trigger: 'blur' }
  ],
  contractType: [
    { required: true, message: '请选择合同类型', trigger: 'change' }
  ],
  amount: [
    { required: true, message: '请输入合同金额', trigger: 'blur' }
  ],
  submitDate: [
    { required: true, message: '请选择提交日期', trigger: 'change' }
  ],
  reviewer: [
    { required: true, message: '请选择评审人', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择评审状态', trigger: 'change' }
  ]
}

// 合同列表数据
const contractList = ref<ContractReview[]>([])

// ==================== Mock数据 ====================
const generateMockData = (): ContractReview[] => {
  const mockData: ContractReview[] = [
    {
      id: 1,
      contractNo: 'CTR-2024-001',
      projectName: '某三甲医院病理检测服务协议',
      customerName: '上海市第一人民医院',
      contactPerson: '张主任',
      contactPhone: '13800138001',
      contactEmail: 'zhang@hospital.com',
      contractType: 'ROUTINE',
      amount: 150000.00,
      submitDate: '2024-03-15',
      startDate: '2024-04-01',
      endDate: '2025-03-31',
      reviewer: '张主任',
      status: 'APPROVED',
      testRequirements: '常规组织病理检测、免疫组化检测、细胞学检测',
      reviewComments: '客户资质齐全，检测能力满足要求，同意签订',
      remarks: '年度框架协议'
    },
    {
      id: 2,
      contractNo: 'CTR-2024-002',
      projectName: '肿瘤基因检测合作',
      customerName: '华大基因研究院',
      contactPerson: '李经理',
      contactPhone: '13900139002',
      contactEmail: 'li@genomics.cn',
      contractType: 'RESEARCH',
      amount: 280000.00,
      submitDate: '2024-03-18',
      startDate: '2024-04-15',
      endDate: '2025-04-14',
      reviewer: '王质量主管',
      status: 'IN_REVIEW',
      testRequirements: 'NGS基因检测、数据分析、报告解读',
      reviewComments: '正在评估技术能力和设备配置',
      remarks: '需技术主管进一步评估'
    },
    {
      id: 3,
      contractNo: 'CTR-2024-003',
      projectName: '疑难病例外送检测',
      customerName: '北京协和医院',
      contactPerson: '王教授',
      contactPhone: '13700137003',
      contractType: 'REFERRAL',
      amount: 85000.00,
      submitDate: '2024-03-20',
      reviewer: '张主任',
      status: 'PENDING',
      testRequirements: '特殊染色、分子病理检测',
      remarks: ''
    },
    {
      id: 4,
      contractNo: 'CTR-2024-004',
      projectName: '皮肤淋巴瘤FISH检测',
      customerName: '中国医学科学院皮肤病医院',
      contactPerson: '陈主任',
      contactPhone: '13600136004',
      contactEmail: 'chen@derma.cn',
      contractType: 'SPECIAL',
      amount: 120000.00,
      submitDate: '2024-03-22',
      startDate: '2024-05-01',
      endDate: '2024-12-31',
      reviewer: '赵技术主管',
      status: 'REJECTED',
      testRequirements: 'FISH检测、基因重排分析',
      reviewComments: '当前设备不支持该项检测，建议转送其他机构',
      remarks: '设备能力不足'
    },
    {
      id: 5,
      contractNo: 'CTR-2024-005',
      projectName: '妇科细胞学筛查项目',
      customerName: '广州市妇幼保健院',
      contactPerson: '刘科长',
      contactPhone: '13500135005',
      contractType: 'ROUTINE',
      amount: 95000.00,
      submitDate: '2024-03-25',
      startDate: '2024-04-20',
      endDate: '2024-10-19',
      reviewer: '李副主任',
      status: 'APPROVED',
      testRequirements: 'TCT细胞学检测、HPV分型检测',
      reviewComments: '常规项目，能力满足，同意',
      remarks: ''
    },
    {
      id: 6,
      contractNo: 'CTR-2024-006',
      projectName: '胃癌HER2检测',
      customerName: '四川大学华西医院',
      contactPerson: '周主任',
      contactPhone: '13400134006',
      contactEmail: 'zhou@scu.edu.cn',
      contractType: 'SPECIAL',
      amount: 68000.00,
      submitDate: '2024-03-28',
      startDate: '2024-04-10',
      endDate: '2025-04-09',
      reviewer: '赵技术主管',
      status: 'APPROVED',
      testRequirements: '免疫组化HER2检测、FISH验证',
      reviewComments: '技术能力符合要求',
      remarks: ''
    },
    {
      id: 7,
      contractNo: 'CTR-2024-007',
      projectName: '淋巴瘤分型检测',
      customerName: '浙江大学医学院附属第一医院',
      contactPerson: '吴教授',
      contactPhone: '13300133007',
      contractType: 'SPECIAL',
      amount: 175000.00,
      submitDate: '2024-04-01',
      reviewer: '王质量主管',
      status: 'PENDING',
      testRequirements: '流式细胞术、免疫组化、分子检测',
      remarks: '等待客户补充样本要求说明'
    },
    {
      id: 8,
      contractNo: 'CTR-2024-008',
      projectName: '前列腺癌基因检测',
      customerName: '中山大学肿瘤防治中心',
      contactPerson: '郑主任',
      contactPhone: '13200132008',
      contactEmail: 'zheng@sysucc.org.cn',
      contractType: 'RESEARCH',
      amount: 320000.00,
      submitDate: '2024-04-05',
      startDate: '2024-05-01',
      endDate: '2026-04-30',
      reviewer: '张主任',
      status: 'IN_REVIEW',
      testRequirements: '多基因panel检测、生物信息学分析',
      reviewComments: '正在评估数据安全和伦理合规性',
      remarks: '科研合作项目，需伦理委员会审批'
    },
    {
      id: 9,
      contractNo: 'CTR-2024-009',
      projectName: '甲状腺细针穿刺细胞学',
      customerName: '山东大学齐鲁医院',
      contactPerson: '孙主任',
      contactPhone: '13100131009',
      contractType: 'ROUTINE',
      amount: 56000.00,
      submitDate: '2024-04-08',
      startDate: '2024-04-15',
      endDate: '2024-12-31',
      reviewer: '李副主任',
      status: 'APPROVED',
      testRequirements: '细胞学涂片、液基细胞学',
      reviewComments: '常规项目，同意签订',
      remarks: ''
    },
    {
      id: 10,
      contractNo: 'CTR-2024-010',
      projectName: '肺腺癌ALK检测',
      customerName: '复旦大学附属肿瘤医院',
      contactPerson: '钱教授',
      contactPhone: '13000130010',
      contactEmail: 'qian@fudan.edu.cn',
      contractType: 'SPECIAL',
      amount: 145000.00,
      submitDate: '2024-04-10',
      startDate: '2024-05-01',
      endDate: '2025-04-30',
      reviewer: '赵技术主管',
      status: 'APPROVED',
      testRequirements: 'Ventana ALK(D5F3)检测、FISH验证',
      reviewComments: '技术能力满足，同意',
      remarks: ''
    },
    {
      id: 11,
      contractNo: 'CTR-2024-011',
      projectName: '结直肠癌MSI检测',
      customerName: '南京医科大学第一附属医院',
      contactPerson: '冯主任',
      contactPhone: '12900129011',
      contractType: 'SPECIAL',
      amount: 78000.00,
      submitDate: '2024-04-12',
      reviewer: '王质量主管',
      status: 'PENDING',
      testRequirements: '免疫组化MMR蛋白检测、PCR-MSI检测',
      remarks: '等待质控方案确认'
    },
    {
      id: 12,
      contractNo: 'CTR-2024-012',
      projectName: '乳腺癌21基因检测',
      customerName: '天津医科大学肿瘤医院',
      contactPerson: '卫主任',
      contactPhone: '12800128012',
      contactEmail: 'wei@tjmuch.com',
      contractType: 'REFERRAL',
      amount: 210000.00,
      submitDate: '2024-04-15',
      reviewer: '张主任',
      status: 'CANCELLED',
      testRequirements: 'Oncotype DX检测',
      reviewComments: '客户取消委托',
      remarks: '客户已通知取消'
    }
  ]
  return mockData
}

// ==================== 方法 ====================
// 初始化数据
const initData = () => {
  const allData = generateMockData()
  contractList.value = allData.slice((pagination.current - 1) * pagination.size, pagination.current * pagination.size)
  pagination.total = allData.length
  updateStatistics(allData)
}

// 更新统计数据
const updateStatistics = (data: ContractReview[]) => {
  statistics.total = data.length
  statistics.pending = data.filter(item => item.status === 'PENDING').length
  statistics.approved = data.filter(item => item.status === 'APPROVED').length
  statistics.rejected = data.filter(item => item.status === 'REJECTED').length
}

// 获取状态类型
const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'PENDING': 'warning',
    'IN_REVIEW': 'primary',
    'APPROVED': 'success',
    'REJECTED': 'danger',
    'CANCELLED': 'info'
  }
  return typeMap[status] || 'info'
}

// 获取合同类型类型
const getContractTypeType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'ROUTINE': 'success',
    'SPECIAL': 'warning',
    'REFERRAL': 'primary',
    'RESEARCH': 'danger'
  }
  return typeMap[type] || 'info'
}

// 格式化金额
const formatAmount = (amount: number): string => {
  return amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  filterData()
}

// 重置
const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.contractType = ''
  searchForm.dateRange = []
  pagination.current = 1
  initData()
}

// 筛选数据
const filterData = () => {
  let allData = generateMockData()
  
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    allData = allData.filter(item => 
      item.contractNo.toLowerCase().includes(keyword) ||
      item.projectName.toLowerCase().includes(keyword) ||
      item.customerName.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.status) {
    allData = allData.filter(item => item.status === searchForm.status)
  }
  
  if (searchForm.contractType) {
    allData = allData.filter(item => item.contractType === searchForm.contractType)
  }
  
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    allData = allData.filter(item => 
      item.submitDate >= searchForm.dateRange[0] && 
      item.submitDate <= searchForm.dateRange[1]
    )
  }
  
  pagination.total = allData.length
  contractList.value = allData.slice((pagination.current - 1) * pagination.size, pagination.current * pagination.size)
  updateStatistics(allData)
}

// 刷新数据
const refreshData = () => {
  loading.value = true
  setTimeout(() => {
    filterData()
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 500)
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.size = size
  filterData()
}

// 页码变化
const handleCurrentChange = (page: number) => {
  pagination.current = page
  filterData()
}

// 打开新增弹窗
const openAddModal = () => {
  isEdit.value = false
  dialogTitle.value = '新增合同评审'
  resetForm()
  dialogVisible.value = true
}

// 打开编辑弹窗
const openEditModal = (row: ContractReview) => {
  isEdit.value = true
  dialogTitle.value = '编辑合同评审'
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    contractNo: '',
    projectName: '',
    customerName: '',
    contactPerson: '',
    contactPhone: '',
    contactEmail: '',
    contractType: 'ROUTINE',
    amount: 0,
    submitDate: '',
    startDate: '',
    endDate: '',
    reviewer: '',
    status: 'PENDING',
    testRequirements: '',
    reviewComments: '',
    remarks: ''
  })
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        if (isEdit.value && formData.id) {
          const index = contractList.value.findIndex(item => item.id === formData.id)
          if (index > -1) {
            contractList.value[index] = { ...contractList.value[index], ...formData } as ContractReview
          }
          ElMessage.success('修改成功')
        } else {
          const newContract: ContractReview = {
            id: Date.now(),
            ...formData as ContractReview
          }
          contractList.value.unshift(newContract)
          pagination.total++
          statistics.total++
          if (newContract.status === 'PENDING') statistics.pending++
          else if (newContract.status === 'APPROVED') statistics.approved++
          else if (newContract.status === 'REJECTED') statistics.rejected++
          ElMessage.success('新增成功')
        }
        submitLoading.value = false
        dialogVisible.value = false
      }, 500)
    }
  })
}

// 查看详情
const viewDetail = (row: ContractReview) => {
  currentRow.value = row
  detailVisible.value = true
}

// 从详情编辑
const editFromDetail = () => {
  if (currentRow.value) {
    detailVisible.value = false
    openEditModal(currentRow.value)
  }
}

// 删除
const handleDelete = (row: ContractReview) => {
  ElMessageBox.confirm(
    `确定要删除合同 "${row.contractNo}" 吗？此操作不可恢复。`,
    '确认删除',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = contractList.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      contractList.value.splice(index, 1)
      pagination.total--
      statistics.total--
      if (row.status === 'PENDING') statistics.pending--
      else if (row.status === 'APPROVED') statistics.approved--
      else if (row.status === 'REJECTED') statistics.rejected--
      ElMessage.success('删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 导出数据
const exportData = (type: string) => {
  ElMessage.success(`正在导出${type === 'excel' ? 'Excel' : 'PDF'}格式数据...`)
}

// ==================== 生命周期 ====================
onMounted(() => {
  initData()
})
</script>

<style scoped lang="scss">
.contract-review-management-page {
  min-height: 100vh;
  background: #f8fafc;

  // 页面头部 - 紫色渐变
  .page-header {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4px 6px -1px rgba(90, 103, 216, 0.3);

    .header-left {
      h3 {
        margin: 0;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 1.5rem;
        
        .el-icon {
          font-size: 1.75rem;
        }
      }
      
      p {
        margin: 0.5rem 0 0 0;
        opacity: 0.9;
        font-size: 0.95rem;
      }
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .btn-outline-light {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.5);
      color: white;
      transition: all 0.3s ease;
      
      &:hover {
        background: rgba(255, 255, 255, 0.95);
        color: #6b46c1;
        border-color: white;
      }
    }

    .btn-action {
      background: #ffffff;
      color: #6b46c1;
      border: none;
      font-weight: 500;
      transition: all 0.3s ease;
      
      &:hover {
        background: #f3f4f6;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
    }
  }

  // CNAS条款提示
  .alert-clause {
    background: linear-gradient(135deg, #e0e7ff 0%, #ede9fe 100%);
    border: 1px solid #c7b8f8;
    border-radius: 8px;
    
    :deep(.el-alert__title) {
      color: #5a67d8;
      font-size: 0.95rem;
    }
  }

  // 内容区域
  .content-wrapper {
    padding: 1.5rem;
    max-width: 1600px;
    margin: 0 auto;
  }

  // 统计卡片
  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    border-left: 4px solid;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
    }

    .stat-info {
      flex: 1;
    }

    .stat-value {
      font-size: 1.875rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .stat-label {
      font-size: 0.875rem;
      color: #64748b;
      margin-top: 0.25rem;
    }

    // 主色调（紫色）
    &.stat-primary {
      border-left-color: #5a67d8;
      .stat-icon {
        background: linear-gradient(135deg, #e0e7ff 0%, #ede9fe 100%);
        color: #5a67d8;
      }
      .stat-value {
        color: #5a67d8;
      }
    }

    // 警告色（黄色）
    &.stat-warning {
      border-left-color: #f59e0b;
      .stat-icon {
        background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
        color: #f59e0b;
      }
      .stat-value {
        color: #f59e0b;
      }
    }

    // 成功色（绿色）
    &.stat-success {
      border-left-color: #10b981;
      .stat-icon {
        background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
        color: #10b981;
      }
      .stat-value {
        color: #10b981;
      }
    }

    // 危险色（红色）
    &.stat-danger {
      border-left-color: #ef4444;
      .stat-icon {
        background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
        color: #ef4444;
      }
      .stat-value {
        color: #ef4444;
      }
    }
  }

  // 筛选卡片
  .filter-card {
    border-radius: 12px;
    
    :deep(.el-card__header) {
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 1rem 1.25rem;
    }

    .card-header-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #374151;
    }
  }

  // 表格卡片
  .table-card {
    border-radius: 12px;
    
    :deep(.el-card__header) {
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 1rem 1.25rem;
    }

    .card-header-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      
      > div:first-child {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        color: #374151;
      }
    }
  }

  // 现代表格样式
  .table-modern {
    :deep(th) {
      background: #f1f5f9 !important;
      color: #475569;
      font-weight: 600;
      padding: 12px 16px;
    }
    
    :deep(td) {
      padding: 12px 16px;
    }
    
    :deep(.el-table__row) {
      transition: background-color 0.2s;
      
      &:hover {
        background-color: #f8fafc !important;
      }
    }

    .amount-text {
      font-family: 'Consolas', 'Monaco', monospace;
      font-weight: 600;
      color: #059669;
    }
  }

  // 分页
  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    padding: 1rem 0 0;
    border-top: 1px solid #e2e8f0;
    margin-top: 1rem;
  }

  // 弹窗样式
  :deep(.el-dialog) {
    border-radius: 12px;
    overflow: hidden;
    
    .el-dialog__header {
      background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
      margin: 0;
      padding: 1.25rem 1.5rem;
      
      .el-dialog__title {
        color: white;
        font-weight: 600;
      }
      
      .el-dialog__headerbtn {
        .el-dialog__close {
          color: white;
          
          &:hover {
            color: #f3f4f6;
          }
        }
      }
    }
    
    .el-dialog__body {
      padding: 1.5rem;
      max-height: 60vh;
      overflow-y: auto;
    }

    .el-dialog__footer {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
    }
  }

  // 分割线样式
  :deep(.el-divider__text) {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
    color: #5a67d8;
    background: white;
    padding: 0 12px;
    
    .el-icon {
      font-size: 1rem;
    }
  }

  // 响应式调整
  @media (max-width: 768px) {
    .page-header {
      flex-direction: column;
      gap: 1rem;
      text-align: center;
      
      .header-actions {
        width: 100%;
        justify-content: center;
      }
    }

    .stat-card {
      margin-bottom: 1rem;
    }

    .text-end {
      text-align: left;
      margin-top: 1rem;
    }
  }
}
</style>
