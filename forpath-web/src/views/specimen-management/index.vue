<template>
  <div class="specimen-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Box /></el-icon> 7.2 检测前过程</h3>
        <p>CNAS-CL02:2023 Clause 7.2 - 样本采集和处理</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-white" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button class="btn-white" @click="refreshData">
          <el-icon><Refresh /></el-icon> 刷新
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
              <strong>7.2 检测前过程</strong> 实验室应建立和实施样本采集、标识、处理和追踪的全过程管理，确保样本完整性和可追溯性。样本采集前应进行患者身份确认，采集后应立即进行唯一性标识。
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 样本采集手册、样本接收程序、样本拒收准则、样本追踪程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 - 6个卡片 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :xs="24" :sm="12" :md="4">
          <div class="stat-card border-primary">
            <div class="stat-icon primary">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-primary">{{ statistics.total }}</div>
              <div class="stat-label">样本总数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="4">
          <div class="stat-card border-warning">
            <div class="stat-icon warning">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-warning">{{ statistics.pending }}</div>
              <div class="stat-label">待接收</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="4">
          <div class="stat-card border-info">
            <div class="stat-icon info">
              <el-icon><Loading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-info">{{ statistics.processing }}</div>
              <div class="stat-label">处理中</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="4">
          <div class="stat-card border-secondary">
            <div class="stat-icon secondary">
              <el-icon><FirstAidKit /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-secondary">{{ statistics.diagnosing }}</div>
              <div class="stat-label">诊断中</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="4">
          <div class="stat-card border-success">
            <div class="stat-icon success">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-success">{{ statistics.reported }}</div>
              <div class="stat-label">已报告</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="4">
          <div class="stat-card border-danger">
            <div class="stat-icon danger">
              <el-icon><CircleClose /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value text-danger">{{ statistics.rejected }}</div>
              <div class="stat-label">已拒收</div>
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
            <el-input v-model="searchForm.pathologyNo" placeholder="病理号..." clearable @keyup.enter="handleSearch">
              <template #prefix><el-icon><Document /></el-icon></template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-input v-model="searchForm.patientName" placeholder="患者姓名..." clearable @keyup.enter="handleSearch">
              <template #prefix><el-icon><User /></el-icon></template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.specimenType" placeholder="样本类型" clearable @change="handleSearch" style="width: 100%">
              <el-option label="全部类型" value="" />
              <el-option v-for="opt in SPECIMEN_TYPE_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.status" placeholder="流程状态" clearable @change="handleSearch" style="width: 100%">
              <el-option label="全部状态" value="" />
              <el-option v-for="opt in SPECIMEN_STATUS_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value">
                <span :class="'badge badge-' + getStatusClass(opt.value)">{{ opt.label }}</span>
              </el-option>
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-date-picker v-model="searchForm.dateRange" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" @change="handleSearch" style="width: 100%" />
          </el-col>
          <el-col :xs="24" :sm="12" :md="3" class="text-end">
            <el-button type="primary" @click="handleSearch"><el-icon><Search /></el-icon> 查询</el-button>
            <el-button @click="handleReset"><el-icon><Refresh /></el-icon></el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="card-header-title">
            <div>
              <el-icon><List /></el-icon>
              <span>样本列表</span>
              <el-tag class="ms-2" type="info" size="small">共 {{ pagination.total }} 条</el-tag>
            </div>
            <div>
              <el-button type="primary" @click="openCreateModal">
                <el-icon><Plus /></el-icon> 登记样本
              </el-button>
            </div>
          </div>
        </template>
        
        <el-table :data="specimenList" class="table-modern" v-loading="loading" stripe border highlight-current-row>
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column prop="pathologyNo" label="病理号" min-width="120" show-overflow-tooltip>
            <template #default="{ row }"><span class="pathology-no">{{ row.pathologyNo }}</span></template>
          </el-table-column>
          <el-table-column label="患者信息" min-width="160">
            <template #default="{ row }">
              <div class="patient-info">
                <el-avatar :size="32" class="patient-avatar">{{ row.patientName.charAt(0) }}</el-avatar>
                <div class="patient-details">
                  <div class="patient-name">{{ row.patientName }}</div>
                  <div class="patient-id">ID: {{ row.patientId }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="specimenType" label="样本类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" class="specimen-type-tag">{{ getSpecimenTypeLabel(row.specimenType) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="specimenSite" label="取材部位" min-width="100" show-overflow-tooltip />
          <el-table-column prop="clinicalDiagnosis" label="临床诊断" min-width="150" show-overflow-tooltip>
            <template #default="{ row }"><span class="clinical-text">{{ row.clinicalDiagnosis || '-' }}</span></template>
          </el-table-column>
          <el-table-column prop="status" label="流程状态" width="100" align="center" fixed="right">
            <template #default="{ row }"><span :class="['badge', 'badge-' + getStatusClass(row.status)]">{{ getStatusLabel(row.status) }}</span></template>
          </el-table-column>
          <el-table-column label="接收信息" min-width="140" align="center">
            <template #default="{ row }">
              <div class="receive-info">
                <div class="receive-time">{{ row.receiveTime }}</div>
                <div class="receiver">{{ row.receiver }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="viewDetail(row)"><el-icon><View /></el-icon> 查看</el-button>
              <el-button v-if="row.status === 'PENDING'" size="small" type="success" plain @click="openReceiveModal(row)"><el-icon><Check /></el-icon> 接收</el-button>
              <el-button v-else size="small" type="success" plain @click="handleEdit(row)"><el-icon><Edit /></el-icon> 编辑</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination v-model:current-page="pagination.current" v-model:page-size="pagination.size" :total="pagination.total" :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
        </div>
      </el-card>
    </div>

    <!-- 登记样本弹窗 -->
    <el-dialog v-model="createDialogVisible" title="登记样本" width="800px" destroy-on-close :close-on-click-modal="false" class="modal-primary">
      <el-form ref="createFormRef" :model="createForm" :rules="createFormRules" label-width="100px" label-position="right">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="病理号" prop="pathologyNo">
              <el-input v-model="createForm.pathologyNo" placeholder="如：P2024-00123" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样本条码" prop="barcode">
              <el-input v-model="createForm.barcode" placeholder="扫描或输入样本条码">
                <template #append><el-button><el-icon><FullScreen /></el-icon></el-button></template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="患者姓名" prop="patientName">
              <el-input v-model="createForm.patientName" placeholder="患者姓名"><template #prefix><el-icon><User /></el-icon></template></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="患者ID" prop="patientId">
              <el-input v-model="createForm.patientId" placeholder="病历号/门诊号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="样本类型" prop="specimenType">
              <el-select v-model="createForm.specimenType" placeholder="请选择" style="width: 100%">
                <el-option v-for="opt in SPECIMEN_TYPE_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="取材部位" prop="specimenSite">
              <el-input v-model="createForm.specimenSite" placeholder="如：胃窦" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="样本数量"><el-input-number v-model="createForm.quantity" :min="1" :max="20" style="width: 100%" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送检科室" prop="department">
              <el-select v-model="createForm.department" placeholder="请选择" style="width: 100%">
                <el-option v-for="opt in DEPARTMENT_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="送检医生" prop="doctor">
              <el-input v-model="createForm.doctor" placeholder="送检医生姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采集时间" prop="collectionTime">
              <el-date-picker v-model="createForm.collectionTime" type="datetime" placeholder="选择采集时间" style="width: 100%" value-format="YYYY-MM-DD HH:mm:ss" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="固定时间" prop="fixationTime">
              <el-date-picker v-model="createForm.fixationTime" type="datetime" placeholder="选择固定时间" style="width: 100%" value-format="YYYY-MM-DD HH:mm:ss" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="临床诊断" prop="clinicalDiagnosis">
          <el-input v-model="createForm.clinicalDiagnosis" type="textarea" :rows="2" placeholder="临床诊断信息" />
        </el-form-item>
        <el-form-item label="病史摘要" prop="clinicalHistory">
          <el-input v-model="createForm.clinicalHistory" type="textarea" :rows="2" placeholder="患者病史摘要" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="createForm.remarks" type="textarea" :rows="2" placeholder="其他备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleCreateSubmit" :loading="submitLoading"><el-icon><CircleCheck /></el-icon> 保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 样本接收弹窗 -->
    <el-dialog v-model="receiveDialogVisible" title="样本接收" width="600px" destroy-on-close :close-on-click-modal="false" class="modal-success">
      <el-alert v-if="currentSpecimen" :title="`病理号: ${currentSpecimen.pathologyNo}`" type="success" :closable="false" class="mb-4">
        <div>患者: {{ currentSpecimen.patientName }} | 样本类型: {{ getSpecimenTypeLabel(currentSpecimen.specimenType) }}</div>
      </el-alert>
      <el-form ref="receiveFormRef" :model="receiveForm" :rules="receiveFormRules" label-width="100px">
        <el-form-item label="接收人" prop="receiver">
          <el-select v-model="receiveForm.receiver" placeholder="请选择接收人" style="width: 100%">
            <el-option label="张技术员" value="张技术员" />
            <el-option label="李技术员" value="李技术员" />
            <el-option label="王技术员" value="王技术员" />
            <el-option label="赵技术员" value="赵技术员" />
          </el-select>
        </el-form-item>
        <el-form-item label="接收时间" prop="receiveTime">
          <el-date-picker v-model="receiveForm.receiveTime" type="datetime" placeholder="选择接收时间" style="width: 100%" value-format="YYYY-MM-DD HH:mm:ss" />
        </el-form-item>
        <el-form-item label="样本状态" prop="specimenCondition">
          <el-radio-group v-model="receiveForm.specimenCondition">
            <el-radio label="合格">合格</el-radio>
            <el-radio label="不合格">不合格</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="拒收原因" v-if="receiveForm.specimenCondition === '不合格'" prop="rejectReason">
          <el-select v-model="receiveForm.rejectReason" placeholder="请选择拒收原因" style="width: 100%">
            <el-option label="样本标识不清" value="样本标识不清" />
            <el-option label="样本量不足" value="样本量不足" />
            <el-option label="样本固定不当" value="样本固定不当" />
            <el-option label="样本容器破损" value="样本容器破损" />
            <el-option label="申请单信息不全" value="申请单信息不全" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="receiveForm.remarks" type="textarea" :rows="2" placeholder="接收备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="receiveDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleReceiveSubmit" :loading="submitLoading"><el-icon><CircleCheck /></el-icon> 确认接收</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 样本详情弹窗 -->
    <el-dialog v-model="detailDialogVisible" title="样本详情" width="700px" destroy-on-close class="modal-info">
      <el-descriptions :column="2" border v-if="currentSpecimen">
        <el-descriptions-item label="病理号" :span="1"><strong>{{ currentSpecimen.pathologyNo }}</strong></el-descriptions-item>
        <el-descriptions-item label="样本条码" :span="1">{{ currentSpecimen.barcode }}</el-descriptions-item>
        <el-descriptions-item label="患者姓名" :span="1">{{ currentSpecimen.patientName }}</el-descriptions-item>
        <el-descriptions-item label="患者ID" :span="1">{{ currentSpecimen.patientId }}</el-descriptions-item>
        <el-descriptions-item label="样本类型" :span="1"><el-tag size="small" effect="plain">{{ getSpecimenTypeLabel(currentSpecimen.specimenType) }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="流程状态" :span="1"><span :class="['badge', 'badge-' + getStatusClass(currentSpecimen.status)]">{{ getStatusLabel(currentSpecimen.status) }}</span></el-descriptions-item>
        <el-descriptions-item label="取材部位" :span="2">{{ currentSpecimen.specimenSite || '-' }}</el-descriptions-item>
        <el-descriptions-item label="送检科室" :span="1">{{ currentSpecimen.department || '-' }}</el-descriptions-item>
        <el-descriptions-item label="送检医生" :span="1">{{ currentSpecimen.doctor || '-' }}</el-descriptions-item>
        <el-descriptions-item label="采集时间" :span="1">{{ currentSpecimen.collectionTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="固定时间" :span="1">{{ currentSpecimen.fixationTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="接收时间" :span="1">{{ currentSpecimen.receiveTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="接收人" :span="1">{{ currentSpecimen.receiver || '-' }}</el-descriptions-item>
        <el-descriptions-item label="临床诊断" :span="2">{{ currentSpecimen.clinicalDiagnosis || '-' }}</el-descriptions-item>
        <el-descriptions-item label="病史摘要" :span="2">{{ currentSpecimen.clinicalHistory || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentSpecimen.remarks || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="printLabel"><el-icon><Printer /></el-icon> 打印标签</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Box, ArrowLeft, Refresh, Collection, Document, Search, Plus, View, Edit, Check,
  List, Timer, Loading, CircleCheck, CircleClose, FirstAidKit, User, FullScreen, Printer
} from '@element-plus/icons-vue'
import { useSpecimen, useSpecimenDialog } from './composables'
import { SPECIMEN_TYPE_OPTIONS, SPECIMEN_STATUS_OPTIONS, DEPARTMENT_OPTIONS } from './utils/constants'

// 使用 composables
const {
  specimenList, loading, pagination, statistics, currentSpecimen, searchForm,
  handleSearch, handleReset, handleSizeChange, handleCurrentChange, refreshData,
  initData, filterData, getStatusClass, getStatusLabel, getSpecimenTypeLabel, allSpecimens
} = useSpecimen()

const {
  createDialogVisible, createFormRef, createForm, createFormRules, submitLoading,
  receiveDialogVisible, receiveFormRef, receiveForm, receiveFormRules,
  detailDialogVisible, openCreateModal, openEditModal, openReceiveModal, submitCreate, submitReceive, viewDetail
} = useSpecimenDialog()

// 合并表单校验规则
Object.assign(createFormRules, {
  pathologyNo: [{ required: true, message: '请输入病理号', trigger: 'blur' }],
  barcode: [{ required: true, message: '请输入样本条码', trigger: 'blur' }],
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  patientId: [{ required: true, message: '请输入患者ID', trigger: 'blur' }],
  specimenType: [{ required: true, message: '请选择样本类型', trigger: 'change' }],
  specimenSite: [{ required: true, message: '请输入取材部位', trigger: 'blur' }],
  department: [{ required: true, message: '请选择送检科室', trigger: 'change' }],
  doctor: [{ required: true, message: '请输入送检医生', trigger: 'blur' }]
})

// 编辑功能
const handleEdit = (row: any) => {
  currentSpecimen.value = row
  Object.assign(createForm, { ...row })
  createDialogVisible.value = true
}

// 提交登记
const handleCreateSubmit = async () => {
  const success = await submitCreate(allSpecimens.value, filterData)
  if (success) ElMessage.success('样本登记成功')
}

// 提交接收
const handleReceiveSubmit = async () => {
  await submitReceive(currentSpecimen.value, filterData)
}

// 打印标签
const printLabel = () => {
  ElMessage.success('正在打印样本标签...')
}

// 初始化
onMounted(() => {
  initData()
})
</script>

<style scoped lang="scss">
.specimen-management-page {
  min-height: 100vh;
  background: #f8fafc;

  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4px 6px -1px rgba(var(--medical-blue-rgb), 0.3);

    .header-left {
      h3 {
        margin: 0;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 1.5rem;
        .el-icon { font-size: 1.75rem; }
      }
      p { margin: 0.5rem 0 0 0; opacity: 0.9; font-size: 0.95rem; }
    }

    .header-actions { display: flex; gap: 12px; align-items: center; }

    .btn-white {
      background: white;
      border-color: white;
      color: var(--medical-blue);
      font-weight: 500;
      transition: all 0.3s ease;
      &:hover {
        background: #f3f4f6;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
    }
  }

  .alert-clause {
    background: linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%);
    border: 1px solid #7dd3fc;
    border-radius: 8px;
    :deep(.el-alert__title) { color: var(--medical-blue); font-size: 0.95rem; }
  }

  .content-wrapper { padding: 1.5rem; max-width: 1600px; margin: 0 auto; }

  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    border-left: 4px solid;
    text-align: center;
    &:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); }

    .stat-icon {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      flex-shrink: 0;
    }
    .stat-info { flex: 1; }
    .stat-value { font-size: 1.5rem; font-weight: 700; line-height: 1.2; }
    .stat-label { font-size: 0.8rem; color: #64748b; margin-top: 0.25rem; }

    &.border-primary { border-left-color: #0ea5e9; .stat-icon.primary { background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%); color: #0ea5e9; } .text-primary { color: #0ea5e9; } }
    &.border-warning { border-left-color: #f59e0b; .stat-icon.warning { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); color: #f59e0b; } .text-warning { color: #f59e0b; } }
    &.border-info { border-left-color: #06b6d4; .stat-icon.info { background: linear-gradient(135deg, #cffafe 0%, #a5f3fc 100%); color: #06b6d4; } .text-info { color: #06b6d4; } }
    &.border-secondary { border-left-color: #6b7280; .stat-icon.secondary { background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%); color: #6b7280; } .text-secondary { color: #6b7280; } }
    &.border-success { border-left-color: #10b981; .stat-icon.success { background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); color: #10b981; } .text-success { color: #10b981; } }
    &.border-danger { border-left-color: #ef4444; .stat-icon.danger { background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%); color: #ef4444; } .text-danger { color: #ef4444; } }
  }

  .filter-card, .table-card {
    :deep(.el-card__header) { background: #f8fafc; padding: 1rem 1.5rem; }
  }

  .card-header-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
    color: #374151;
  }

  .pathology-no { font-family: 'Consolas', monospace; font-weight: 600; color: var(--medical-blue); }

  .patient-info {
    display: flex;
    align-items: center;
    gap: 10px;
    .patient-avatar {
      background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
      color: white;
      font-weight: 600;
      font-size: 0.9rem;
    }
    .patient-details {
      .patient-name { font-weight: 600; color: #1f2937; }
      .patient-id { font-size: 0.75rem; color: #9ca3af; }
    }
  }

  .specimen-type-tag { border-radius: 4px; }
  .clinical-text { color: #4b5563; font-size: 0.9rem; }

  .badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 600;
    white-space: nowrap;
    &.badge-pending { background: #fff3cd; color: #856404; }
    &.badge-received { background: #d1ecf1; color: #0c5460; }
    &.badge-processing { background: #d4edda; color: #155724; }
    &.badge-diagnosing { background: #e2e3f3; color: #383d7a; }
    &.badge-reported { background: #c3e6cb; color: #155724; }
    &.badge-rejected { background: #f8d7da; color: #721c24; }
  }

  .receive-info {
    .receive-time { font-size: 0.85rem; color: #4b5563; }
    .receiver { font-size: 0.75rem; color: #9ca3af; }
  }

  .pagination-wrapper { margin-top: 1.5rem; display: flex; justify-content: flex-end; }

  :deep(.modal-primary) .el-dialog__header {
    background: var(--medical-blue);
    margin: 0;
    padding: 1.25rem 1.5rem;
    .el-dialog__title { color: white; font-weight: 600; }
    .el-dialog__headerbtn .el-dialog__close { color: white; &:hover { color: #f3f4f6; } }
  }

  :deep(.modal-success) .el-dialog__header {
    background: #10b981;
    margin: 0;
    padding: 1.25rem 1.5rem;
    .el-dialog__title { color: white; font-weight: 600; }
    .el-dialog__headerbtn .el-dialog__close { color: white; &:hover { color: #f3f4f6; } }
  }

  :deep(.modal-info) .el-dialog__header {
    background: #0ea5e9;
    margin: 0;
    padding: 1.25rem 1.5rem;
    .el-dialog__title { color: white; font-weight: 600; }
    .el-dialog__headerbtn .el-dialog__close { color: white; &:hover { color: #f3f4f6; } }
  }

  :deep(.el-dialog) {
    border-radius: 12px;
    overflow: hidden;
    .el-dialog__body { padding: 1.5rem; max-height: 60vh; overflow-y: auto; }
    .el-dialog__footer { padding: 1rem 1.5rem; border-top: 1px solid #e5e7eb; background: #f9fafb; }
  }

  .dialog-footer { display: flex; justify-content: flex-end; gap: 12px; }
}

.d-flex { display: flex; }
.align-items-start { align-items: flex-start; }
.me-1 { margin-right: 0.25rem; }
.me-2 { margin-right: 0.5rem; }
.mt-1 { margin-top: 0.25rem; }
.ms-2 { margin-left: 0.5rem; }
.mx-4 { margin-left: 1.5rem; margin-right: 1.5rem; }
.mt-3 { margin-top: 1rem; }
.mb-4 { margin-bottom: 1.5rem; }
.text-muted { color: #6b7280; }
.small { font-size: 0.875rem; }
.text-end { text-align: right; }
</style>
