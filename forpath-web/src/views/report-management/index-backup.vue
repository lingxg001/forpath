<template>
  <div class="report-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Document /></el-icon> 结果报告管理</h3>
        <p>CNAS-CL02:2023 Clause 7.5 结果报告</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button class="btn-outline-light" @click="refreshData">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button type="primary" class="btn-action" @click="openGenerateDialog">
          <el-icon><Plus /></el-icon> 生成报告
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><CollectionTag /></el-icon>
            <div>
              <strong>7.5 结果报告</strong> 实验室应确保检验结果准确、清晰、及时报告。报告内容应包括患者信息、检验项目、结果、参考范围、检验者及审核者签名等
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>参考条款: 结果报告应经过审核后发布，修改需记录原因并保留原始报告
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
              <div class="stat-value">{{ statistics.todayCount }}</div>
              <div class="stat-label">今日报告</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-warning">
            <div class="stat-icon"><el-icon><Timer /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pendingReview }}</div>
              <div class="stat-label">待审核</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-success">
            <div class="stat-icon"><el-icon><CircleCheck /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.published }}</div>
              <div class="stat-label">已发布</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-info">
            <div class="stat-icon"><el-icon><FolderChecked /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.archived }}</div>
              <div class="stat-label">已归档</div>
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
          <el-col :xs="24" :sm="12" :md="5">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索报告号/患者姓名..."
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.status" placeholder="报告状态" clearable @change="handleSearch" style="width: 100%">
              <el-option label="全部状态" value="" />
              <el-option label="待审核" value="PENDING_REVIEW">
                <el-tag type="warning" size="small">待审核</el-tag>
              </el-option>
              <el-option label="已发布" value="PUBLISHED">
                <el-tag type="success" size="small">已发布</el-tag>
              </el-option>
              <el-option label="已修改" value="MODIFIED">
                <el-tag type="primary" size="small">已修改</el-tag>
              </el-option>
              <el-option label="已作废" value="CANCELLED">
                <el-tag type="danger" size="small">已作废</el-tag>
              </el-option>
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.reportType" placeholder="报告类型" clearable @change="handleSearch" style="width: 100%">
              <el-option label="全部类型" value="" />
              <el-option label="常规病理" value="ROUTINE" />
              <el-option label="免疫组化" value="IHC" />
              <el-option label="分子病理" value="MOLECULAR" />
              <el-option label="细胞学" value="CYTOLOGY" />
              <el-option label="冰冻快速" value="FROZEN" />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="6">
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
          <el-col :xs="24" :sm="12" :md="5" class="text-end">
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
              <span>报告列表</span>
              <el-tag class="ms-2" type="info" size="small">共 {{ pagination.total }} 条</el-tag>
            </div>
            <div>
              <el-button type="primary" plain size="small" @click="handlePrintBatch">
                <el-icon><Printer /></el-icon> 批量打印
              </el-button>
            </div>
          </div>
        </template>
        
        <el-table
          :data="reportList"
          class="table-modern"
          v-loading="loading"
          stripe
          border
          highlight-current-row
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" align="center" />
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="reportNo" label="报告号" min-width="130" show-overflow-tooltip>
            <template #default="{ row }">
              <el-link type="primary" :underline="false" @click="viewDetail(row)">
                <strong>{{ row.reportNo }}</strong>
              </el-link>
            </template>
          </el-table-column>
          <el-table-column label="患者信息" min-width="140">
            <template #default="{ row }">
              <div class="patient-info">
                <div class="patient-name">{{ row.patientName }}</div>
                <div class="patient-id">ID: {{ row.patientId }}</div>
                <div class="patient-gender-age">{{ row.gender }} | {{ row.age }}岁</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="testItems" label="检验项目" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag size="small" :type="getReportTypeType(row.reportType)">
                {{ reportTypeLabels[row.reportType] || row.reportType }}
              </el-tag>
              <div class="test-items-text">{{ row.testItems }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="result" label="结果" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="result-text" :class="getResultClass(row.result)">{{ row.result }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="referenceRange" label="参考范围" min-width="120" align="center">
            <template #default="{ row }">
              <span class="reference-text">{{ row.referenceRange || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="reporter" label="报告人" min-width="100" align="center">
            <template #default="{ row }">
              <div class="reporter-info">
                <el-icon><User /></el-icon>
                <span>{{ row.reporter }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="light" size="small">
                {{ statusLabels[row.status] || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reportTime" label="报告时间" width="150" align="center">
            <template #default="{ row }">
              <div class="time-info">
                <div>{{ row.reportTime }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220" align="center" fixed="right">
            <template #default="{ row }">
              <el-button 
                v-if="row.status === 'PENDING_REVIEW'" 
                size="small" 
                type="success" 
                plain 
                @click="handleAudit(row)"
              >
                <el-icon><Check /></el-icon> 审核
              </el-button>
              <el-button size="small" type="primary" plain @click="viewDetail(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-dropdown @command="(cmd) => handleMoreAction(cmd, row)" trigger="click">
                <el-button size="small" type="default">
                  <el-icon><More /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">
                      <el-icon><Edit /></el-icon> 编辑
                    </el-dropdown-item>
                    <el-dropdown-item command="print">
                      <el-icon><Printer /></el-icon> 打印
                    </el-dropdown-item>
                    <el-dropdown-item command="export" divided>
                      <el-icon><Download /></el-icon> 导出
                    </el-dropdown-item>
                    <el-dropdown-item command="cancel" :disabled="row.status === 'CANCELLED'">
                      <el-icon><CircleClose /></el-icon> 作废
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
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

    <!-- 生成报告弹窗 -->
    <el-dialog
      v-model="generateDialogVisible"
      title="生成检验报告"
      width="850px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="generateFormRef"
        :model="generateForm"
        :rules="generateFormRules"
        label-width="100px"
        label-position="right"
      >
        <el-divider content-position="left">
          <el-icon><User /></el-icon> 患者信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="患者姓名" prop="patientName">
              <el-input v-model="generateForm.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="患者ID" prop="patientId">
              <el-input v-model="generateForm.patientId" placeholder="请输入患者ID" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="性别/年龄">
              <el-input v-model="generateForm.genderAge" placeholder="如：男/45" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><FirstAidKit /></el-icon> 检验信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="报告类型" prop="reportType">
              <el-select v-model="generateForm.reportType" placeholder="请选择报告类型" style="width: 100%">
                <el-option label="常规病理" value="ROUTINE" />
                <el-option label="免疫组化" value="IHC" />
                <el-option label="分子病理" value="MOLECULAR" />
                <el-option label="细胞学" value="CYTOLOGY" />
                <el-option label="冰冻快速" value="FROZEN" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检验项目" prop="testItems">
              <el-input v-model="generateForm.testItems" placeholder="请输入检验项目名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="检验结果" prop="result">
          <el-input
            v-model="generateForm.result"
            type="textarea"
            :rows="3"
            placeholder="请输入检验结果..."
          />
        </el-form-item>
        <el-form-item label="参考范围">
          <el-input v-model="generateForm.referenceRange" placeholder="请输入参考范围（如适用）" />
        </el-form-item>

        <el-divider content-position="left">
          <el-icon><UserFilled /></el-icon> 报告信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="报告人" prop="reporter">
              <el-select v-model="generateForm.reporter" placeholder="请选择报告人" style="width: 100%">
                <el-option label="张医生" value="张医生" />
                <el-option label="李医生" value="李医生" />
                <el-option label="王医生" value="王医生" />
                <el-option label="刘医生" value="刘医生" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核人" prop="auditor">
              <el-select v-model="generateForm.auditor" placeholder="请选择审核人" style="width: 100%">
                <el-option label="张主任" value="张主任" />
                <el-option label="李副主任" value="李副主任" />
                <el-option label="王质量主管" value="王质量主管" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注说明">
          <el-input
            v-model="generateForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="generateDialogVisible = false">取消</el-button>
          <el-button type="info" @click="saveDraft">保存草稿</el-button>
          <el-button type="primary" @click="submitReport" :loading="submitLoading">
            <el-icon><Check /></el-icon> 提交审核
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 报告详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="检验报告详情"
      width="750px"
      destroy-on-close
    >
      <div class="report-detail" v-if="currentRow">
        <div class="report-header">
          <h3>检验报告</h3>
          <el-tag :type="getStatusType(currentRow.status)" effect="dark">
            {{ statusLabels[currentRow.status] }}
          </el-tag>
        </div>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="报告号" :span="1">{{ currentRow.reportNo }}</el-descriptions-item>
          <el-descriptions-item label="报告类型" :span="1">
            <el-tag size="small" :type="getReportTypeType(currentRow.reportType)">
              {{ reportTypeLabels[currentRow.reportType] }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="患者姓名" :span="1">{{ currentRow.patientName }}</el-descriptions-item>
          <el-descriptions-item label="患者ID" :span="1">{{ currentRow.patientId }}</el-descriptions-item>
          <el-descriptions-item label="性别/年龄" :span="1">{{ currentRow.gender }} / {{ currentRow.age }}岁</el-descriptions-item>
          <el-descriptions-item label="报告时间" :span="1">{{ currentRow.reportTime }}</el-descriptions-item>
          <el-descriptions-item label="检验项目" :span="2">
            <strong>{{ currentRow.testItems }}</strong>
          </el-descriptions-item>
          <el-descriptions-item label="检验结果" :span="2">
            <div class="detail-result" :class="getResultClass(currentRow.result)">{{ currentRow.result }}</div>
          </el-descriptions-item>
          <el-descriptions-item label="参考范围" :span="2">{{ currentRow.referenceRange || '-' }}</el-descriptions-item>
          <el-descriptions-item label="报告人" :span="1">{{ currentRow.reporter }}</el-descriptions-item>
          <el-descriptions-item label="审核人" :span="1">{{ currentRow.auditor || '待审核' }}</el-descriptions-item>
          <el-descriptions-item label="备注说明" :span="2">{{ currentRow.remarks || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="editFromDetail">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
        <el-button type="success" @click="handlePrint(currentRow)">
          <el-icon><Printer /></el-icon> 打印
        </el-button>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog
      v-model="auditVisible"
      title="报告审核"
      width="500px"
      destroy-on-close
    >
      <el-form :model="auditForm" label-width="80px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.result">
            <el-radio label="APPROVE">审核通过</el-radio>
            <el-radio label="REJECT">退回修改</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input
            v-model="auditForm.comment"
            type="textarea"
            :rows="4"
            placeholder="请输入审核意见..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAudit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Document,
  ArrowLeft,
  Refresh,
  Plus,
  CollectionTag,
  Search,
  RefreshRight,
  Download,
  DocumentChecked,
  List,
  View,
  Edit,
  Check,
  User,
  FirstAidKit,
  UserFilled,
  Timer,
  CircleCheck,
  FolderChecked,
  Printer,
  More,
  CircleClose
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface ReportRecord {
  id: number
  reportNo: string
  patientName: string
  patientId: string
  gender: string
  age: number
  reportType: 'ROUTINE' | 'IHC' | 'MOLECULAR' | 'CYTOLOGY' | 'FROZEN'
  testItems: string
  result: string
  referenceRange?: string
  reporter: string
  auditor?: string
  status: 'PENDING_REVIEW' | 'PUBLISHED' | 'MODIFIED' | 'CANCELLED'
  reportTime: string
  remarks?: string
}

interface Statistics {
  todayCount: number
  pendingReview: number
  published: number
  archived: number
}

// ==================== 常量定义 ====================
const statusLabels: Record<string, string> = {
  'PENDING_REVIEW': '待审核',
  'PUBLISHED': '已发布',
  'MODIFIED': '已修改',
  'CANCELLED': '已作废'
}

const reportTypeLabels: Record<string, string> = {
  'ROUTINE': '常规病理',
  'IHC': '免疫组化',
  'MOLECULAR': '分子病理',
  'CYTOLOGY': '细胞学',
  'FROZEN': '冰冻快速'
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const submitLoading = ref(false)
const generateDialogVisible = ref(false)
const detailVisible = ref(false)
const auditVisible = ref(false)
const generateFormRef = ref<FormInstance>()
const currentRow = ref<ReportRecord | null>(null)
const selectedRows = ref<ReportRecord[]>([])

// 统计数据
const statistics = reactive<Statistics>({
  todayCount: 0,
  pendingReview: 0,
  published: 0,
  archived: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  reportType: '',
  dateRange: [] as string[]
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 报告列表数据
const reportList = ref<ReportRecord[]>([])

// 生成报告表单
const generateForm = reactive({
  patientName: '',
  patientId: '',
  genderAge: '',
  reportType: 'ROUTINE',
  testItems: '',
  result: '',
  referenceRange: '',
  reporter: '',
  auditor: '',
  remarks: ''
})

// 表单校验规则
const generateFormRules: FormRules = {
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  patientId: [{ required: true, message: '请输入患者ID', trigger: 'blur' }],
  reportType: [{ required: true, message: '请选择报告类型', trigger: 'change' }],
  testItems: [{ required: true, message: '请输入检验项目', trigger: 'blur' }],
  result: [{ required: true, message: '请输入检验结果', trigger: 'blur' }],
  reporter: [{ required: true, message: '请选择报告人', trigger: 'change' }],
  auditor: [{ required: true, message: '请选择审核人', trigger: 'change' }]
}

// 审核表单
const auditForm = reactive({
  reportId: null as number | null,
  result: 'APPROVE',
  comment: ''
})

// ==================== Mock数据 ====================
const generateMockData = (): ReportRecord[] => {
  const mockData: ReportRecord[] = [
    {
      id: 1,
      reportNo: 'R20260316001',
      patientName: '张三',
      patientId: 'PT001',
      gender: '男',
      age: 45,
      reportType: 'ROUTINE',
      testItems: '组织病理学检查',
      result: '(胃窦)黏膜慢性炎，轻度肠上皮化生',
      referenceRange: '正常黏膜组织',
      reporter: '张医生',
      auditor: '李主任',
      status: 'PUBLISHED',
      reportTime: '2026-03-16 14:30:00'
    },
    {
      id: 2,
      reportNo: 'R20260316002',
      patientName: '李四',
      patientId: 'PT002',
      gender: '女',
      age: 52,
      reportType: 'IHC',
      testItems: 'HER2免疫组化检测',
      result: 'HER2(+++)，阳性',
      referenceRange: '阴性/弱阳性/阳性',
      reporter: '李医生',
      status: 'PENDING_REVIEW',
      reportTime: '2026-03-16 10:15:00'
    },
    {
      id: 3,
      reportNo: 'R20260316003',
      patientName: '王五',
      patientId: 'PT003',
      gender: '男',
      age: 38,
      reportType: 'MOLECULAR',
      testItems: 'EGFR基因突变检测',
      result: '19外显子缺失突变(+)',
      referenceRange: '野生型/突变型',
      reporter: '王医生',
      auditor: '张主任',
      status: 'PUBLISHED',
      reportTime: '2026-03-16 09:45:00'
    },
    {
      id: 4,
      reportNo: 'R20260315001',
      patientName: '赵六',
      patientId: 'PT004',
      gender: '女',
      age: 65,
      reportType: 'ROUTINE',
      testItems: '组织病理学检查',
      result: '(右肺上叶)中分化鳞状细胞癌',
      referenceRange: '正常肺组织',
      reporter: '刘医生',
      auditor: '李主任',
      status: 'MODIFIED',
      reportTime: '2026-03-15 16:20:00',
      remarks: '补充免疫组化结果'
    },
    {
      id: 5,
      reportNo: 'R20260315002',
      patientName: '孙七',
      patientId: 'PT005',
      gender: '男',
      age: 28,
      reportType: 'CYTOLOGY',
      testItems: '宫颈TCT检查',
      result: '未见上皮内病变(NILM)',
      referenceRange: 'NILM/ASC-US/LSIL/HSIL',
      reporter: '张医生',
      auditor: '王主任',
      status: 'PUBLISHED',
      reportTime: '2026-03-15 11:30:00'
    },
    {
      id: 6,
      reportNo: 'R20260315003',
      patientName: '周八',
      patientId: 'PT006',
      gender: '女',
      age: 41,
      reportType: 'FROZEN',
      testItems: '术中冰冻快速病理',
      result: '纤维腺瘤，良性',
      referenceRange: '良性/交界性/恶性',
      reporter: '李医生',
      status: 'PENDING_REVIEW',
      reportTime: '2026-03-15 10:00:00'
    },
    {
      id: 7,
      reportNo: 'R20260314001',
      patientName: '吴九',
      patientId: 'PT007',
      gender: '男',
      age: 55,
      reportType: 'MOLECULAR',
      testItems: 'KRAS/NRAS/BRAF基因检测',
      result: 'KRAS突变(+)，NRAS/BRAF野生型',
      referenceRange: '野生型/突变型',
      reporter: '王医生',
      auditor: '张主任',
      status: 'CANCELLED',
      reportTime: '2026-03-14 15:45:00',
      remarks: '样本质量问题，需重新采样'
    },
    {
      id: 8,
      reportNo: 'R20260314002',
      patientName: '郑十',
      patientId: 'PT008',
      gender: '女',
      age: 33,
      reportType: 'IHC',
      testItems: 'PD-L1表达检测',
      result: 'TPS=45%，CPS=52',
      referenceRange: 'TPS<1%/1-49%/>50%',
      reporter: '刘医生',
      auditor: '李主任',
      status: 'PUBLISHED',
      reportTime: '2026-03-14 09:20:00'
    },
    {
      id: 9,
      reportNo: 'R20260313001',
      patientName: '钱十一',
      patientId: 'PT009',
      gender: '男',
      age: 48,
      reportType: 'ROUTINE',
      testItems: '组织病理学检查',
      result: '(甲状腺)乳头状癌，经典型',
      referenceRange: '正常甲状腺组织',
      reporter: '张医生',
      auditor: '王主任',
      status: 'PUBLISHED',
      reportTime: '2026-03-13 14:00:00'
    },
    {
      id: 10,
      reportNo: 'R20260313002',
      patientId: 'PT010',
      patientName: '陈十二',
      gender: '女',
      age: 29,
      reportType: 'CYTOLOGY',
      testItems: '胸水细胞学检查',
      result: '查见腺癌细胞',
      referenceRange: '阴性/可疑/阳性',
      reporter: '李医生',
      auditor: '张主任',
      status: 'PENDING_REVIEW',
      reportTime: '2026-03-13 11:00:00'
    },
    {
      id: 11,
      reportNo: 'R20260312001',
      patientName: '林十三',
      patientId: 'PT011',
      gender: '男',
      age: 62,
      reportType: 'IHC',
      testItems: '淋巴瘤免疫组化套餐',
      result: 'CD20(+), CD79a(+), BCL-2(+), Ki-67 60%',
      referenceRange: '根据标记组合判读',
      reporter: '王医生',
      auditor: '李主任',
      status: 'PUBLISHED',
      reportTime: '2026-03-12 16:30:00'
    },
    {
      id: 12,
      reportNo: 'R20260312002',
      patientName: '黄十四',
      patientId: 'PT012',
      gender: '女',
      age: 36,
      reportType: 'MOLECULAR',
      testItems: 'ALK融合基因检测',
      result: 'ALK重排阳性(EML4-ALK)',
      referenceRange: '阴性/阳性',
      reporter: '刘医生',
      auditor: '张主任',
      status: 'MODIFIED',
      reportTime: '2026-03-12 10:45:00',
      remarks: '更新检测方法说明'
    }
  ]
  return mockData
}

// ==================== 方法 ====================
// 初始化数据
const initData = () => {
  const allData = generateMockData()
  reportList.value = allData.slice((pagination.current - 1) * pagination.size, pagination.current * pagination.size)
  pagination.total = allData.length
  updateStatistics(allData)
}

// 更新统计数据
const updateStatistics = (data: ReportRecord[]) => {
  const today = new Date().toISOString().split('T')[0]
  statistics.todayCount = data.filter(item => item.reportTime.startsWith(today)).length
  statistics.pendingReview = data.filter(item => item.status === 'PENDING_REVIEW').length
  statistics.published = data.filter(item => item.status === 'PUBLISHED').length
  statistics.archived = data.filter(item => item.status === 'PUBLISHED' || item.status === 'MODIFIED').length
}

// 获取状态类型
const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'PENDING_REVIEW': 'warning',
    'PUBLISHED': 'success',
    'MODIFIED': 'primary',
    'CANCELLED': 'danger'
  }
  return typeMap[status] || 'info'
}

// 获取报告类型样式
const getReportTypeType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'ROUTINE': 'success',
    'IHC': 'warning',
    'MOLECULAR': 'danger',
    'CYTOLOGY': 'primary',
    'FROZEN': 'info'
  }
  return typeMap[type] || 'info'
}

// 获取结果样式类
const getResultClass = (result: string): string => {
  if (result.includes('癌') || result.includes('阳性') || result.includes('突变(+)')) {
    return 'result-abnormal'
  }
  if (result.includes('良性') || result.includes('正常') || result.includes('阴性') || result.includes('NILM')) {
    return 'result-normal'
  }
  return ''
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
  searchForm.reportType = ''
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
      item.reportNo.toLowerCase().includes(keyword) ||
      item.patientName.toLowerCase().includes(keyword) ||
      item.patientId.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.status) {
    allData = allData.filter(item => item.status === searchForm.status)
  }
  
  if (searchForm.reportType) {
    allData = allData.filter(item => item.reportType === searchForm.reportType)
  }
  
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    allData = allData.filter(item => 
      item.reportTime >= searchForm.dateRange[0] && 
      item.reportTime <= searchForm.dateRange[1] + ' 23:59:59'
    )
  }
  
  pagination.total = allData.length
  reportList.value = allData.slice((pagination.current - 1) * pagination.size, pagination.current * pagination.size)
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

// 多选变化
const handleSelectionChange = (selection: ReportRecord[]) => {
  selectedRows.value = selection
}

// 打开生成报告弹窗
const openGenerateDialog = () => {
  Object.assign(generateForm, {
    patientName: '',
    patientId: '',
    genderAge: '',
    reportType: 'ROUTINE',
    testItems: '',
    result: '',
    referenceRange: '',
    reporter: '',
    auditor: '',
    remarks: ''
  })
  generateDialogVisible.value = true
}

// 保存草稿
const saveDraft = () => {
  ElMessage.success('草稿已保存')
  generateDialogVisible.value = false
}

// 提交报告
const submitReport = async () => {
  if (!generateFormRef.value) return
  
  await generateFormRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        const newReport: ReportRecord = {
          id: Date.now(),
          reportNo: 'R' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + String(Math.floor(Math.random() * 900) + 100).padStart(3, '0'),
          patientName: generateForm.patientName,
          patientId: generateForm.patientId,
          gender: generateForm.genderAge.split('/')[0] || '男',
          age: parseInt(generateForm.genderAge.split('/')[1]) || 30,
          reportType: generateForm.reportType as any,
          testItems: generateForm.testItems,
          result: generateForm.result,
          referenceRange: generateForm.referenceRange,
          reporter: generateForm.reporter,
          auditor: generateForm.auditor,
          status: 'PENDING_REVIEW',
          reportTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
          remarks: generateForm.remarks
        }
        reportList.value.unshift(newReport)
        pagination.total++
        statistics.pendingReview++
        ElMessage.success('报告已提交审核')
        submitLoading.value = false
        generateDialogVisible.value = false
      }, 500)
    }
  })
}

// 查看详情
const viewDetail = (row: ReportRecord) => {
  currentRow.value = row
  detailVisible.value = true
}

// 从详情编辑
const editFromDetail = () => {
  if (currentRow.value) {
    detailVisible.value = false
    openEditDialog(currentRow.value)
  }
}

// 打开编辑弹窗
const openEditDialog = (row: ReportRecord) => {
  Object.assign(generateForm, {
    patientName: row.patientName,
    patientId: row.patientId,
    genderAge: row.gender + '/' + row.age,
    reportType: row.reportType,
    testItems: row.testItems,
    result: row.result,
    referenceRange: row.referenceRange || '',
    reporter: row.reporter,
    auditor: row.auditor || '',
    remarks: row.remarks || ''
  })
  generateDialogVisible.value = true
}

// 处理审核
const handleAudit = (row: ReportRecord) => {
  auditForm.reportId = row.id
  auditForm.result = 'APPROVE'
  auditForm.comment = ''
  auditVisible.value = true
}

// 确认审核
const confirmAudit = () => {
  if (auditForm.result === 'REJECT' && !auditForm.comment) {
    ElMessage.warning('请填写退回原因')
    return
  }
  
  const report = reportList.value.find(item => item.id === auditForm.reportId)
  if (report) {
    report.status = auditForm.result === 'APPROVE' ? 'PUBLISHED' : 'PENDING_REVIEW'
    if (auditForm.result === 'APPROVE') {
      report.auditor = '当前审核人'
    }
    ElMessage.success(auditForm.result === 'APPROVE' ? '审核通过' : '已退回修改')
    filterData()
  }
  auditVisible.value = false
}

// 更多操作
const handleMoreAction = (command: string, row: ReportRecord) => {
  switch (command) {
    case 'edit':
      openEditDialog(row)
      break
    case 'print':
      handlePrint(row)
      break
    case 'export':
      exportSingleReport(row)
      break
    case 'cancel':
      handleCancel(row)
      break
  }
}

// 打印报告
const handlePrint = (row: ReportRecord | null) => {
  if (!row) return
  ElMessage.success(`正在打印报告 ${row.reportNo}...`)
}

// 批量打印
const handlePrintBatch = () => {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要打印的报告')
    return
  }
  ElMessage.success(`正在批量打印 ${selectedRows.value.length} 份报告...`)
}

// 导出单个报告
const exportSingleReport = (row: ReportRecord) => {
  ElMessage.success(`正在导出报告 ${row.reportNo}...`)
}

// 作废报告
const handleCancel = (row: ReportRecord) => {
  ElMessageBox.confirm(
    `确定要作废报告 "${row.reportNo}" 吗？此操作不可恢复。`,
    '确认作废',
    {
      confirmButtonText: '确定作废',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    row.status = 'CANCELLED'
    filterData()
    ElMessage.success('报告已作废')
  }).catch(() => {
    // 取消作废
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
.report-management-page {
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

    // 信息色（蓝色）
    &.stat-info {
      border-left-color: #3b82f6;
      .stat-icon {
        background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
        color: #3b82f6;
      }
      .stat-value {
        color: #3b82f6;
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

    // 患者信息
    .patient-info {
      .patient-name {
        font-weight: 600;
        color: #1e293b;
      }
      .patient-id {
        font-size: 0.75rem;
        color: #64748b;
        margin-top: 2px;
      }
      .patient-gender-age {
        font-size: 0.75rem;
        color: #94a3b8;
        margin-top: 2px;
      }
    }

    // 检验项目
    .test-items-text {
      margin-top: 4px;
      font-size: 0.875rem;
      color: #475569;
    }

    // 结果
    .result-text {
      font-weight: 500;
      
      &.result-normal {
        color: #10b981;
      }
      
      &.result-abnormal {
        color: #ef4444;
      }
    }

    // 参考范围
    .reference-text {
      font-size: 0.875rem;
      color: #64748b;
    }

    // 报告人
    .reporter-info {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #475569;
      
      .el-icon {
        font-size: 0.875rem;
      }
    }

    // 时间
    .time-info {
      font-size: 0.875rem;
      color: #64748b;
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

  // 报告详情
  .report-detail {
    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e5e7eb;
      
      h3 {
        margin: 0;
        color: #1e293b;
      }
    }
    
    .detail-result {
      font-weight: 600;
      padding: 0.5rem;
      border-radius: 4px;
      
      &.result-normal {
        color: #10b981;
        background: #d1fae5;
      }
      
      &.result-abnormal {
        color: #ef4444;
        background: #fee2e2;
      }
    }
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
