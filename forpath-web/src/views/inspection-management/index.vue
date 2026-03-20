<template>
  <div class="inspection-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><FirstAidKit /></el-icon> 检验过程概览</h3>
        <p>CNAS-CL02:2023 Clause 7 检验过程管理</p>
      </div>
      <div>
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增检验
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
              <strong>7 检验过程</strong> 实验室应建立、实施和保持检验过程管理程序，确保检验过程受控。包括检验申请、样本采集、样本处理、检验方法选择、检验结果审核、报告发布等全过程管理
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 检验过程管理程序、样本采集手册、检验方法验证程序、危急值报告程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-icon bg-primary">
              <el-icon><Calendar /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.todayCount }}</div>
              <div class="stat-label">今日检验数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-icon bg-warning">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.inProgressCount }}</div>
              <div class="stat-label">在检样本</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-icon bg-info">
              <el-icon><DocumentChecked /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.pendingReviewCount }}</div>
              <div class="stat-label">待审核报告</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-icon bg-danger">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.criticalValueCount }}</div>
              <div class="stat-label">危急值数量</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 搜索筛选区 -->
      <el-card class="filter-card mb-4">
        <template #header>
          <div class="card-header-title">
            <el-icon><Search /></el-icon>
            <span>查询条件</span>
          </div>
        </template>
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索患者姓名/样本编号/检验项目..."
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="检验状态" clearable @change="handleSearch">
              <el-option label="全部状态" value="" />
              <el-option label="待检验" value="PENDING" />
              <el-option label="检验中" value="IN_PROGRESS" />
              <el-option label="待审核" value="PENDING_REVIEW" />
              <el-option label="已审核" value="REVIEWED" />
              <el-option label="已发布" value="PUBLISHED" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.testType" placeholder="检验类型" clearable @change="handleSearch">
              <el-option label="全部类型" value="" />
              <el-option label="常规病理" value="ROUTINE" />
              <el-option label="细胞病理" value="CYTOLOGY" />
              <el-option label="免疫组化" value="IHC" />
              <el-option label="分子病理" value="MOLECULAR" />
              <el-option label="术中冰冻" value="FROZEN" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.priority" placeholder="优先级" clearable @change="handleSearch">
              <el-option label="全部优先级" value="" />
              <el-option label="普通" value="NORMAL" />
              <el-option label="加急" value="URGENT" />
              <el-option label="危急" value="CRITICAL" />
            </el-select>
          </el-col>
          <el-col :span="6" class="text-end">
            <el-button type="primary" plain @click="handleSearch">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button plain @click="resetSearch">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
            <el-dropdown class="ms-2">
              <el-button type="success" plain>
                <el-icon><Download /></el-icon> 导出
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="exportData">
                    <el-icon><Document /></el-icon> 导出当前数据
                  </el-dropdown-item>
                  <el-dropdown-item @click="exportStatistics">
                    <el-icon><TrendCharts /></el-icon> 导出统计报表
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="mt-3">
          <el-col :span="12">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="申请开始日期"
              end-placeholder="申请结束日期"
              value-format="YYYY-MM-DD"
              @change="handleSearch"
            />
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card">
        <template #header>
          <div class="card-header-title">
            <div>
              <el-icon><List /></el-icon>
              <span>检验列表</span>
              <el-tag type="info" class="ms-2">共 {{ pagination.total }} 条</el-tag>
            </div>
            <div>
              <el-button type="primary" plain size="small" @click="loadData">
                <el-icon><RefreshRight /></el-icon> 刷新
              </el-button>
            </div>
          </div>
        </template>

        <el-table
          :data="inspectionList"
          v-loading="loading"
          class="table-modern"
          stripe
          highlight-current-row
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="specimenNo" label="样本编号" min-width="130">
            <template #default="{ row }">
              <el-link type="primary" @click="viewDetail(row)">{{ row.specimenNo }}</el-link>
            </template>
          </el-table-column>
          <el-table-column prop="patientName" label="患者姓名" min-width="100" />
          <el-table-column prop="patientGender" label="性别" width="60" align="center">
            <template #default="{ row }">
              <span :class="row.patientGender === '男' ? 'text-primary' : 'text-danger'">
                {{ row.patientGender }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="patientAge" label="年龄" width="60" align="center" />
          <el-table-column prop="testType" label="检验类型" min-width="110">
            <template #default="{ row }">
              <span class="type-badge" :class="`type-${row.testType}`">
                {{ testTypeLabels[row.testType] || row.testType }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="testItems" label="检验项目" min-width="180" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ statusLabels[row.status] || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="priority" label="优先级" min-width="90" align="center">
            <template #default="{ row }">
              <span class="priority-badge" :class="`priority-${row.priority}`">
                {{ priorityLabels[row.priority] || row.priority }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="applyTime" label="申请时间" min-width="150" />
          <el-table-column prop="expectedTime" label="预计完成" min-width="150" />
          <el-table-column prop="inspector" label="检验员" min-width="100" />
          <el-table-column label="操作" fixed="right" min-width="220" align="center">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="viewDetail(row)">查看</el-button>
              <el-button size="small" type="success" plain @click="openEditModal(row)">编辑</el-button>
              <el-button size="small" type="danger" plain @click="handleDelete(row)">删除</el-button>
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
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑检验弹窗 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.isEdit ? '编辑检验' : '新增检验'"
      width="850px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="inspection-form"
      >
        <el-divider content-position="left">患者信息</el-divider>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="患者姓名" prop="patientName">
              <el-input v-model="formData.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="性别" prop="patientGender">
              <el-select v-model="formData.patientGender" placeholder="请选择" style="width: 100%">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
                <el-option label="未知" value="未知" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="年龄" prop="patientAge">
              <el-input-number v-model="formData.patientAge" :min="0" :max="150" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="岁/月" prop="ageUnit">
              <el-select v-model="formData.ageUnit" placeholder="" style="width: 100%">
                <el-option label="岁" value="岁" />
                <el-option label="月" value="月" />
                <el-option label="天" value="天" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="病历号" prop="medicalRecordNo">
              <el-input v-model="formData.medicalRecordNo" placeholder="请输入病历号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="送检科室" prop="department">
              <el-input v-model="formData.department" placeholder="如：消化内科" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="申请医师" prop="applyDoctor">
              <el-input v-model="formData.applyDoctor" placeholder="请输入申请医师" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">检验信息</el-divider>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="样本编号" prop="specimenNo">
              <el-input v-model="formData.specimenNo" placeholder="如：PATH-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="检验类型" prop="testType">
              <el-select v-model="formData.testType" placeholder="请选择" style="width: 100%">
                <el-option label="常规病理" value="ROUTINE" />
                <el-option label="细胞病理" value="CYTOLOGY" />
                <el-option label="免疫组化" value="IHC" />
                <el-option label="分子病理" value="MOLECULAR" />
                <el-option label="术中冰冻" value="FROZEN" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="formData.priority" placeholder="请选择" style="width: 100%">
                <el-option label="普通" value="NORMAL" />
                <el-option label="加急" value="URGENT" />
                <el-option label="危急" value="CRITICAL" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="检验项目" prop="testItems">
              <el-input v-model="formData.testItems" placeholder="请输入检验项目，多个项目用逗号分隔" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="样本类型" prop="specimenType">
              <el-select v-model="formData.specimenType" placeholder="请选择" style="width: 100%">
                <el-option label="活检组织" value="BIOPSY" />
                <el-option label="手术切除" value="RESECTION" />
                <el-option label="细胞学涂片" value="SMEAR" />
                <el-option label="体液" value="FLUID" />
                <el-option label="血液" value="BLOOD" />
                <el-option label="骨髓" value="BONE_MARROW" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="取样部位" prop="samplingSite">
              <el-input v-model="formData.samplingSite" placeholder="如：胃窦、肺部" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="检验员" prop="inspector">
              <el-input v-model="formData.inspector" placeholder="请输入检验员" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="申请时间" prop="applyTime">
              <el-date-picker
                v-model="formData.applyTime"
                type="datetime"
                placeholder="请选择"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预计完成" prop="expectedTime">
              <el-date-picker
                v-model="formData.expectedTime"
                type="datetime"
                placeholder="请选择"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="检验状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option label="待检验" value="PENDING" />
                <el-option label="检验中" value="IN_PROGRESS" />
                <el-option label="待审核" value="PENDING_REVIEW" />
                <el-option label="已审核" value="REVIEWED" />
                <el-option label="已发布" value="PUBLISHED" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">临床信息</el-divider>
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="临床表现" prop="clinicalManifestation">
              <el-input
                v-model="formData.clinicalManifestation"
                type="textarea"
                :rows="2"
                placeholder="请输入临床表现"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="病史摘要" prop="medicalHistory">
              <el-input
                v-model="formData.medicalHistory"
                type="textarea"
                :rows="2"
                placeholder="请输入病史摘要"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="备注" prop="remarks">
              <el-input
                v-model="formData.remarks"
                type="textarea"
                :rows="2"
                placeholder="请输入备注信息"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="dialog.visible = false">取消</el-button>
        <el-button type="primary" class="btn-action" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailDialog.visible" title="检验详情" width="800px" destroy-on-close>
      <el-descriptions :column="2" border v-if="detailDialog.data">
        <el-descriptions-item label="样本编号" :span="1">{{ detailDialog.data.specimenNo }}</el-descriptions-item>
        <el-descriptions-item label="检验状态" :span="1">
          <el-tag :type="getStatusType(detailDialog.data.status)">
            {{ statusLabels[detailDialog.data.status] }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="患者姓名" :span="1">{{ detailDialog.data.patientName }}</el-descriptions-item>
        <el-descriptions-item label="性别/年龄" :span="1">
          {{ detailDialog.data.patientGender }} / {{ detailDialog.data.patientAge }}岁
        </el-descriptions-item>
        <el-descriptions-item label="病历号" :span="1">{{ detailDialog.data.medicalRecordNo }}</el-descriptions-item>
        <el-descriptions-item label="送检科室" :span="1">{{ detailDialog.data.department }}</el-descriptions-item>
        <el-descriptions-item label="检验类型" :span="1">
          {{ testTypeLabels[detailDialog.data.testType] }}
        </el-descriptions-item>
        <el-descriptions-item label="优先级" :span="1">
          <span class="priority-badge" :class="`priority-${detailDialog.data.priority}`">
            {{ priorityLabels[detailDialog.data.priority] }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="检验项目" :span="2">{{ detailDialog.data.testItems }}</el-descriptions-item>
        <el-descriptions-item label="申请时间" :span="1">{{ detailDialog.data.applyTime }}</el-descriptions-item>
        <el-descriptions-item label="预计完成" :span="1">{{ detailDialog.data.expectedTime }}</el-descriptions-item>
        <el-descriptions-item label="申请医师" :span="1">{{ detailDialog.data.applyDoctor }}</el-descriptions-item>
        <el-descriptions-item label="检验员" :span="1">{{ detailDialog.data.inspector }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialog.visible = false">关闭</el-button>
        <el-button type="primary" @click="editFromDetail">编辑</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  FirstAidKit,
  ArrowLeft,
  Plus,
  Search,
  RefreshRight,
  Download,
  Document,
  TrendCharts,
  List,
  Collection,
  Calendar,
  Loading,
  DocumentChecked,
  Warning
} from '@element-plus/icons-vue'

// ==================== 常量定义 ====================
const statusLabels: Record<string, string> = {
  'PENDING': '待检验',
  'IN_PROGRESS': '检验中',
  'PENDING_REVIEW': '待审核',
  'REVIEWED': '已审核',
  'PUBLISHED': '已发布'
}

const statusTypeMap: Record<string, string> = {
  'PENDING': 'info',
  'IN_PROGRESS': 'warning',
  'PENDING_REVIEW': 'primary',
  'REVIEWED': 'success',
  'PUBLISHED': 'success'
}

const testTypeLabels: Record<string, string> = {
  'ROUTINE': '常规病理',
  'CYTOLOGY': '细胞病理',
  'IHC': '免疫组化',
  'MOLECULAR': '分子病理',
  'FROZEN': '术中冰冻'
}

const priorityLabels: Record<string, string> = {
  'NORMAL': '普通',
  'URGENT': '加急',
  'CRITICAL': '危急'
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const formRef = ref<FormInstance>()

// 统计数据
const statistics = reactive({
  todayCount: 0,
  inProgressCount: 0,
  pendingReviewCount: 0,
  criticalValueCount: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  testType: '',
  priority: '',
  dateRange: [] as string[]
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 数据列表
const inspectionList = ref<any[]>([])

// 弹窗数据
const dialog = reactive({
  visible: false,
  isEdit: false,
  currentId: null as number | null
})

// 表单数据
const formData = reactive({
  patientName: '',
  patientGender: '男',
  patientAge: 45,
  ageUnit: '岁',
  medicalRecordNo: '',
  department: '',
  applyDoctor: '',
  specimenNo: '',
  testType: 'ROUTINE',
  priority: 'NORMAL',
  testItems: '',
  specimenType: '',
  samplingSite: '',
  inspector: '',
  applyTime: '',
  expectedTime: '',
  status: 'PENDING',
  clinicalManifestation: '',
  medicalHistory: '',
  remarks: ''
})

// 表单校验规则
const formRules: FormRules = {
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  patientGender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  specimenNo: [{ required: true, message: '请输入样本编号', trigger: 'blur' }],
  testType: [{ required: true, message: '请选择检验类型', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  testItems: [{ required: true, message: '请输入检验项目', trigger: 'blur' }],
  status: [{ required: true, message: '请选择检验状态', trigger: 'change' }]
}

// 详情弹窗
const detailDialog = reactive({
  visible: false,
  data: null as any
})

// ==================== 方法 ====================

// 获取状态标签类型
const getStatusType = (status: string) => {
  return statusTypeMap[status] || 'info'
}

// 加载统计数据
const loadStatistics = () => {
  const stored = localStorage.getItem('mockInspections')
  const list = stored ? JSON.parse(stored) : []
  const today = new Date().toISOString().split('T')[0]

  statistics.todayCount = list.filter((item: any) => item.applyTime?.startsWith(today)).length
  statistics.inProgressCount = list.filter((item: any) => item.status === 'IN_PROGRESS').length
  statistics.pendingReviewCount = list.filter((item: any) => item.status === 'PENDING_REVIEW').length
  statistics.criticalValueCount = list.filter((item: any) => item.priority === 'CRITICAL').length
}

// 加载数据列表
const loadData = () => {
  loading.value = true
  try {
    const stored = localStorage.getItem('mockInspections')
    let list = stored ? JSON.parse(stored) : []

    // 搜索过滤
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      list = list.filter((item: any) =>
        (item.patientName && item.patientName.toLowerCase().includes(keyword)) ||
        (item.specimenNo && item.specimenNo.toLowerCase().includes(keyword)) ||
        (item.testItems && item.testItems.toLowerCase().includes(keyword))
      )
    }

    if (searchForm.status) {
      list = list.filter((item: any) => item.status === searchForm.status)
    }

    if (searchForm.testType) {
      list = list.filter((item: any) => item.testType === searchForm.testType)
    }

    if (searchForm.priority) {
      list = list.filter((item: any) => item.priority === searchForm.priority)
    }

    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      const startDate = searchForm.dateRange[0]
      const endDate = searchForm.dateRange[1]
      list = list.filter((item: any) => {
        if (!item.applyTime) return false
        const date = item.applyTime.split(' ')[0]
        return date >= startDate && date <= endDate
      })
    }

    // 排序：按申请时间倒序
    list.sort((a: any, b: any) => new Date(b.applyTime).getTime() - new Date(a.applyTime).getTime())

    pagination.total = list.length

    // 分页
    const start = (pagination.current - 1) * pagination.size
    const end = start + pagination.size
    inspectionList.value = list.slice(start, end)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  loadData()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.testType = ''
  searchForm.priority = ''
  searchForm.dateRange = []
  pagination.current = 1
  loadData()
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

// 打开新增弹窗
const openAddModal = () => {
  dialog.isEdit = false
  dialog.currentId = null
  dialog.visible = true

  // 重置表单
  Object.assign(formData, {
    patientName: '',
    patientGender: '男',
    patientAge: 45,
    ageUnit: '岁',
    medicalRecordNo: '',
    department: '',
    applyDoctor: '',
    specimenNo: `PATH-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
    testType: 'ROUTINE',
    priority: 'NORMAL',
    testItems: '',
    specimenType: 'BIOPSY',
    samplingSite: '',
    inspector: '',
    applyTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    expectedTime: '',
    status: 'PENDING',
    clinicalManifestation: '',
    medicalHistory: '',
    remarks: ''
  })
}

// 打开编辑弹窗
const openEditModal = (row: any) => {
  dialog.isEdit = true
  dialog.currentId = row.id
  dialog.visible = true

  Object.assign(formData, {
    patientName: row.patientName || '',
    patientGender: row.patientGender || '男',
    patientAge: row.patientAge || 0,
    ageUnit: row.ageUnit || '岁',
    medicalRecordNo: row.medicalRecordNo || '',
    department: row.department || '',
    applyDoctor: row.applyDoctor || '',
    specimenNo: row.specimenNo || '',
    testType: row.testType || 'ROUTINE',
    priority: row.priority || 'NORMAL',
    testItems: row.testItems || '',
    specimenType: row.specimenType || '',
    samplingSite: row.samplingSite || '',
    inspector: row.inspector || '',
    applyTime: row.applyTime || '',
    expectedTime: row.expectedTime || '',
    status: row.status || 'PENDING',
    clinicalManifestation: row.clinicalManifestation || '',
    medicalHistory: row.medicalHistory || '',
    remarks: row.remarks || ''
  })
}

// 保存
const handleSave = async () => {
  if (!formRef.value) return

  await formRef.value.validate((valid) => {
    if (!valid) return

    const stored = localStorage.getItem('mockInspections')
    let list = stored ? JSON.parse(stored) : []

    if (dialog.isEdit && dialog.currentId) {
      // 更新
      const index = list.findIndex((item: any) => item.id === dialog.currentId)
      if (index !== -1) {
        list[index] = {
          ...list[index],
          ...formData,
          id: dialog.currentId,
          updateTime: new Date().toISOString()
        }
      }
      ElMessage.success('检验记录更新成功')
    } else {
      // 新增
      const newId = list.length > 0 ? Math.max(...list.map((item: any) => item.id)) + 1 : 1
      list.push({
        ...formData,
        id: newId,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString()
      })
      ElMessage.success('检验记录创建成功')
    }

    localStorage.setItem('mockInspections', JSON.stringify(list))
    dialog.visible = false
    loadData()
    loadStatistics()
  })
}

// 删除
const handleDelete = (row: any) => {
  ElMessageBox.confirm('确定要删除该检验记录吗？此操作不可恢复！', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const stored = localStorage.getItem('mockInspections')
    let list = stored ? JSON.parse(stored) : []
    list = list.filter((item: any) => item.id !== row.id)
    localStorage.setItem('mockInspections', JSON.stringify(list))
    ElMessage.success('删除成功')
    loadData()
    loadStatistics()
  }).catch(() => {})
}

// 查看详情
const viewDetail = (row: any) => {
  detailDialog.data = row
  detailDialog.visible = true
}

// 从详情编辑
const editFromDetail = () => {
  detailDialog.visible = false
  if (detailDialog.data) {
    openEditModal(detailDialog.data)
  }
}

// 导出
const exportData = () => {
  ElMessage.info('导出功能开发中')
}

const exportStatistics = () => {
  ElMessage.info('导出统计报表功能开发中')
}

// 初始化MOCK数据
const initMockData = () => {
  const stored = localStorage.getItem('mockInspections')
  if (!stored) {
    const defaultData = [
      {
        id: 1,
        specimenNo: 'PATH-2024-001',
        patientName: '张三',
        patientGender: '男',
        patientAge: 58,
        ageUnit: '岁',
        medicalRecordNo: 'MR2024001',
        department: '消化内科',
        applyDoctor: '李医生',
        testType: 'ROUTINE',
        priority: 'NORMAL',
        testItems: '胃黏膜活检病理检查',
        specimenType: 'BIOPSY',
        samplingSite: '胃窦',
        inspector: '王技师',
        applyTime: '2024-03-15 09:30:00',
        expectedTime: '2024-03-18 17:00:00',
        status: 'IN_PROGRESS',
        clinicalManifestation: '上腹部不适3个月，伴有反酸、嗳气',
        medicalHistory: '高血压病史5年，口服降压药控制良好',
        remarks: ''
      },
      {
        id: 2,
        specimenNo: 'PATH-2024-002',
        patientName: '李四',
        patientGender: '女',
        patientAge: 42,
        ageUnit: '岁',
        medicalRecordNo: 'MR2024002',
        department: '乳腺外科',
        applyDoctor: '张医生',
        testType: 'ROUTINE',
        priority: 'URGENT',
        testItems: '乳腺肿块切除标本病理检查',
        specimenType: 'RESECTION',
        samplingSite: '右乳',
        inspector: '赵技师',
        applyTime: '2024-03-15 10:15:00',
        expectedTime: '2024-03-16 12:00:00',
        status: 'PENDING_REVIEW',
        clinicalManifestation: '右乳肿块2个月，质地硬，边界不清',
        medicalHistory: '无特殊病史',
        remarks: '加急处理'
      },
      {
        id: 3,
        specimenNo: 'PATH-2024-003',
        patientName: '王五',
        patientGender: '男',
        patientAge: 65,
        ageUnit: '岁',
        medicalRecordNo: 'MR2024003',
        department: '呼吸内科',
        applyDoctor: '陈医生',
        testType: 'IHC',
        priority: 'NORMAL',
        testItems: '免疫组化检查（TTF-1, Napsin A, CK7, P40）',
        specimenType: 'BIOPSY',
        samplingSite: '右肺上叶',
        inspector: '刘技师',
        applyTime: '2024-03-14 14:20:00',
        expectedTime: '2024-03-19 17:00:00',
        status: 'REVIEWED',
        clinicalManifestation: '咳嗽、痰中带血1个月',
        medicalHistory: '吸烟史40年',
        remarks: ''
      },
      {
        id: 4,
        specimenNo: 'PATH-2024-004',
        patientName: '赵六',
        patientGender: '女',
        patientAge: 35,
        ageUnit: '岁',
        medicalRecordNo: 'MR2024004',
        department: '妇科',
        applyDoctor: '周医生',
        testType: 'CYTOLOGY',
        priority: 'NORMAL',
        testItems: '宫颈液基细胞学检查（TCT）',
        specimenType: 'SMEAR',
        samplingSite: '宫颈',
        inspector: '孙技师',
        applyTime: '2024-03-15 08:00:00',
        expectedTime: '2024-03-18 17:00:00',
        status: 'PENDING',
        clinicalManifestation: '常规体检',
        medicalHistory: '无特殊病史',
        remarks: ''
      },
      {
        id: 5,
        specimenNo: 'PATH-2024-005',
        patientName: '钱七',
        patientGender: '男',
        patientAge: 52,
        ageUnit: '岁',
        medicalRecordNo: 'MR2024005',
        department: '神经外科',
        applyDoctor: '吴医生',
        testType: 'FROZEN',
        priority: 'CRITICAL',
        testItems: '术中快速冰冻病理诊断',
        specimenType: 'RESECTION',
        samplingSite: '左颞叶',
        inspector: '郑技师',
        applyTime: '2024-03-15 11:00:00',
        expectedTime: '2024-03-15 11:30:00',
        status: 'PUBLISHED',
        clinicalManifestation: '头痛、呕吐2周，MRI提示占位',
        medicalHistory: '无特殊病史',
        remarks: '术中冰冻，30分钟出报告'
      },
      {
        id: 6,
        specimenNo: 'PATH-2024-006',
        patientName: '孙八',
        patientGender: '女',
        patientAge: 48,
        ageUnit: '岁',
        medicalRecordNo: 'MR2024006',
        department: '血液内科',
        applyDoctor: '郑医生',
        testType: 'MOLECULAR',
        priority: 'URGENT',
        testItems: '骨髓活检病理+免疫分型+FISH检测',
        specimenType: 'BONE_MARROW',
        samplingSite: '髂骨',
        inspector: '钱技师',
        applyTime: '2024-03-14 09:00:00',
        expectedTime: '2024-03-17 17:00:00',
        status: 'IN_PROGRESS',
        clinicalManifestation: '乏力、面色苍白2个月',
        medicalHistory: '贫血待查',
        remarks: ''
      },
      {
        id: 7,
        specimenNo: 'PATH-2024-007',
        patientName: '周九',
        patientGender: '男',
        patientAge: 70,
        ageUnit: '岁',
        medicalRecordNo: 'MR2024007',
        department: '泌尿外科',
        applyDoctor: '王医生',
        testType: 'ROUTINE',
        priority: 'NORMAL',
        testItems: '前列腺穿刺活检病理',
        specimenType: 'BIOPSY',
        samplingSite: '前列腺',
        inspector: '冯技师',
        applyTime: '2024-03-13 15:30:00',
        expectedTime: '2024-03-18 17:00:00',
        status: 'PENDING_REVIEW',
        clinicalManifestation: 'PSA升高，直肠指检触及结节',
        medicalHistory: '前列腺增生10年',
        remarks: ''
      },
      {
        id: 8,
        specimenNo: 'PATH-2024-008',
        patientName: '吴十',
        patientGender: '女',
        patientAge: 28,
        ageUnit: '岁',
        medicalRecordNo: 'MR2024008',
        department: '皮肤科',
        applyDoctor: '冯医生',
        testType: 'ROUTINE',
        priority: 'NORMAL',
        testItems: '皮肤病变切除标本病理',
        specimenType: 'RESECTION',
        samplingSite: '背部',
        inspector: '陈技师',
        applyTime: '2024-03-15 13:00:00',
        expectedTime: '2024-03-19 17:00:00',
        status: 'PENDING',
        clinicalManifestation: '背部色素痣增大、破溃1个月',
        medicalHistory: '无特殊病史',
        remarks: ''
      }
    ]
    localStorage.setItem('mockInspections', JSON.stringify(defaultData))
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  initMockData()
  loadData()
  loadStatistics()
})
</script>

<style scoped lang="scss">
.inspection-management {
  --primary: #5a67d8;
  --primary-dark: #6b46c1;
  --secondary: #718096;
  --success: #22c55e;
  --warning: #eab308;
  --danger: #ef4444;
  --info: #0ea5e9;
  background-color: #f8fafc;
  min-height: 100vh;
}

.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    color: white;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  }

  p {
    margin: 0.25rem 0 0 0;
    color: white;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  }
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.25s ease;

  &:hover {
    border-color: #5a67d8;
    box-shadow: 0 8px 24px rgba(90, 103, 216, 0.15);
    transform: translateY(-2px);
  }

  &.border-primary { border-left: 4px solid #5a67d8; }
  &.border-warning { border-left: 4px solid #eab308; }
  &.border-info { border-left: 4px solid #0ea5e9; }
  &.border-danger { border-left: 4px solid #ef4444; }

  .stat-icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: white;

    &.bg-primary { background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%); }
    &.bg-warning { background: linear-gradient(135deg, #eab308 0%, #d97706 100%); }
    &.bg-info { background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); }
    &.bg-danger { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
  }

  .stat-content {
    flex: 1;
  }

  .stat-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #1e293b;
    line-height: 1.2;
  }

  .stat-label {
    color: #64748b;
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }
}

.filter-card {
  :deep(.el-card__header) {
    background: #f8fafc;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e2e8f0;
  }
}

.card-header-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: #2d3748;

  span {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

.table-card {
  :deep(.el-card__header) {
    background: #f8fafc;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e2e8f0;
  }
}

.table-modern {
  :deep(.el-table__header-wrapper th) {
    background: #f8fafc;
    color: #475569;
    font-weight: 600;
    font-size: 0.875rem;
    padding: 1rem;
  }

  :deep(.el-table__body-wrapper td) {
    padding: 0.875rem 1rem;
    color: #334155;
  }

  :deep(.el-table__row:hover) {
    background: #f1f5f9;
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding: 1rem;
  border-top: 1px solid #e2e8f0;
}

.type-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;
  display: inline-block;

  &.type-ROUTINE { background: #dbeafe; color: #1e40af; }
  &.type-CYTOLOGY { background: #fce7f3; color: #be185d; }
  &.type-IHC { background: #d1fae5; color: #047857; }
  &.type-MOLECULAR { background: #e0e7ff; color: #4338ca; }
  &.type-FROZEN { background: #fef3c7; color: #b45309; }
}

.priority-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;

  &.priority-NORMAL { background: #f1f5f9; color: #475569; }
  &.priority-URGENT { background: #fef3c7; color: #b45309; }
  &.priority-CRITICAL { background: #fee2e2; color: #dc2626; }
}

.btn-action {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  border: none;
  color: white;
  padding: 0.5rem 1.25rem;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(90, 103, 216, 0.4);
    color: white;
    opacity: 0.95;
  }
}

.alert-clause {
  :deep(.el-alert__title) {
    font-size: 14px;
    line-height: 1.5;
  }
}

.inspection-form {
  :deep(.el-divider__text) {
    font-weight: 600;
    color: #5a67d8;
    font-size: 0.9rem;
  }
}

// 工具类
.text-primary { color: #5a67d8; }
.text-danger { color: #ef4444; }
.text-muted { color: #64748b; }
.text-end { text-align: right; }

.ms-1 { margin-left: 0.25rem; }
.ms-2 { margin-left: 0.5rem; }
.me-1 { margin-right: 0.25rem; }
.me-2 { margin-right: 0.5rem; }
.mt-1 { margin-top: 0.25rem; }
.mt-3 { margin-top: 0.75rem; }
.mb-4 { margin-bottom: 1.5rem; }
.mx-4 { margin-left: 1.5rem; margin-right: 1.5rem; }
.p-4 { padding: 1.5rem; }

.d-flex { display: flex; }
.align-items-start { align-items: flex-start; }
.small { font-size: 0.875rem; }
</style>
