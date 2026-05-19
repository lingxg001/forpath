<template>
  <div class="nonconforming-results-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><CircleClose /></el-icon> 不符合结果管理</h3>
        <p>CNAS-CL02:2023 Clause 7.8 不符合结果</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 登记不符合项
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
              <strong>7.8 不符合结果</strong> 实验室应建立不符合结果管理程序，确保不符合检验结果得到及时识别、记录、调查和处置。包括标本不合格、结果异常、设备故障等引起的检验质量问题
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 不符合结果管理程序、纠正措施控制程序、标本不合格处理程序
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
            <div class="stat-icon"><el-icon><Warning /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total }}</div>
              <div class="stat-label">不符合总数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-warning">
            <div class="stat-icon"><el-icon><Timer /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pending }}</div>
              <div class="stat-label">待处理</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-info">
            <div class="stat-icon"><el-icon><Search /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.investigating }}</div>
              <div class="stat-label">调查中</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-success">
            <div class="stat-icon"><el-icon><CircleCheck /></el-icon></div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.closed }}</div>
              <div class="stat-label">已关闭</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 搜索筛选区域 -->
      <el-card class="filter-card mb-4" shadow="never">
        <template #header>
          <div class="card-header-title">
            <el-icon><Filter /></el-icon>
            <span>搜索筛选</span>
          </div>
        </template>
        <el-row :gutter="16" class="align-items-center">
          <el-col :xs="24" :sm="12" :md="5">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索样本号/检测项目/责任人..."
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.status" placeholder="处理状态" clearable @change="handleSearch">
              <el-option label="全部状态" value="" />
              <el-option label="待处理" value="PENDING">
                <el-tag type="warning" size="small">待处理</el-tag>
              </el-option>
              <el-option label="调查中" value="INVESTIGATING">
                <el-tag type="primary" size="small">调查中</el-tag>
              </el-option>
              <el-option label="已调查" value="INVESTIGATED">
                <el-tag type="info" size="small">已调查</el-tag>
              </el-option>
              <el-option label="已关闭" value="CLOSED">
                <el-tag type="success" size="small">已关闭</el-tag>
              </el-option>
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.reasonType" placeholder="不符合原因" clearable @change="handleSearch">
              <el-option label="全部原因" value="" />
              <el-option label="样本不合格" value="SPECIMEN" />
              <el-option label="结果异常" value="RESULT" />
              <el-option label="设备故障" value="EQUIPMENT" />
              <el-option label="试剂问题" value="REAGENT" />
              <el-option label="操作失误" value="OPERATION" />
              <el-option label="其他原因" value="OTHER" />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="5">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="发现开始日期"
              end-placeholder="发现结束日期"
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
              <span>不符合结果列表</span>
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
          :data="nonconformingList"
          class="table-modern"
          v-loading="loading"
          stripe
          border
          highlight-current-row
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="specimenNo" label="样本号" min-width="130" show-overflow-tooltip>
            <template #default="{ row }">
              <el-link type="primary" :underline="false" @click="viewDetail(row)">
                {{ row.specimenNo }}
              </el-link>
            </template>
          </el-table-column>
          <el-table-column prop="testItem" label="检测项目" min-width="180" show-overflow-tooltip />
          <el-table-column prop="reasonType" label="不符合原因" width="120" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="getReasonTypeType(row.reasonType)">
                {{ reasonTypeLabels[row.reasonType] || row.reasonType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="discoveryDate" label="发现日期" width="110" align="center" />
          <el-table-column prop="responsiblePerson" label="责任人" width="100" align="center" />
          <el-table-column prop="severity" label="严重程度" width="90" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="getSeverityType(row.severity)" effect="dark">
                {{ severityLabels[row.severity] || row.severity }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="light">
                {{ statusLabels[row.status] || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="280" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="viewDetail(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button size="small" type="success" plain @click="openEditModal(row)">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
              <el-button 
                v-if="row.status !== 'CLOSED'" 
                size="small" 
                type="warning" 
                plain 
                @click="openInvestigationModal(row)"
              >
                <el-icon><Pointer /></el-icon> 调查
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

    <!-- 新增/编辑不符合项弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="900px"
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
            <el-form-item label="样本号" prop="specimenNo">
              <el-input v-model="formData.specimenNo" placeholder="如：PATH-2024-001">
                <template #prefix>
                  <el-icon><Collection /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检测项目" prop="testItem">
              <el-input v-model="formData.testItem" placeholder="请输入检测项目名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发现日期" prop="discoveryDate">
              <el-date-picker
                v-model="formData.discoveryDate"
                type="date"
                placeholder="请选择发现日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任人" prop="responsiblePerson">
              <el-select v-model="formData.responsiblePerson" placeholder="请选择责任人" style="width: 100%">
                <el-option label="张技师" value="张技师" />
                <el-option label="李技师" value="李技师" />
                <el-option label="王医师" value="王医师" />
                <el-option label="赵医师" value="赵医师" />
                <el-option label="刘技师" value="刘技师" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><Warning /></el-icon> 不符合信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="不符合原因" prop="reasonType">
              <el-select v-model="formData.reasonType" placeholder="请选择不符合原因" style="width: 100%">
                <el-option label="样本不合格" value="SPECIMEN" />
                <el-option label="结果异常" value="RESULT" />
                <el-option label="设备故障" value="EQUIPMENT" />
                <el-option label="试剂问题" value="REAGENT" />
                <el-option label="操作失误" value="OPERATION" />
                <el-option label="其他原因" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="严重程度" prop="severity">
              <el-select v-model="formData.severity" placeholder="请选择严重程度" style="width: 100%">
                <el-option label="轻微" value="MINOR" />
                <el-option label="一般" value="MODERATE" />
                <el-option label="严重" value="SERIOUS" />
                <el-option label="重大" value="CRITICAL" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="不符合描述" prop="description">
              <el-input
                v-model="formData.description"
                type="textarea"
                :rows="3"
                placeholder="请详细描述不符合的具体情况"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="影响范围">
              <el-input
                v-model="formData.impactScope"
                type="textarea"
                :rows="2"
                placeholder="请描述该不符合项可能造成的影响"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><EditPen /></el-icon> 处理信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="处理状态" prop="status">
              <el-radio-group v-model="formData.status">
                <el-radio-button label="PENDING">待处理</el-radio-button>
                <el-radio-button label="INVESTIGATING">调查中</el-radio-button>
                <el-radio-button label="INVESTIGATED">已调查</el-radio-button>
                <el-radio-button label="CLOSED">已关闭</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报告人">
              <el-input v-model="formData.reporter" placeholder="请输入报告人姓名" disabled />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="初步措施">
              <el-input
                v-model="formData.initialAction"
                type="textarea"
                :rows="2"
                placeholder="请描述已采取或计划采取的初步措施"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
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

    <!-- 调查与纠正措施弹窗 -->
    <el-dialog
      v-model="investigationVisible"
      title="调查与纠正措施"
      width="850px"
      destroy-on-close
    >
      <div v-if="currentRow" class="investigation-content">
        <!-- 基本信息展示 -->
        <el-descriptions :column="2" border class="mb-4">
          <el-descriptions-item label="样本号">{{ currentRow.specimenNo }}</el-descriptions-item>
          <el-descriptions-item label="检测项目">{{ currentRow.testItem }}</el-descriptions-item>
          <el-descriptions-item label="不符合原因">
            <el-tag size="small" :type="getReasonTypeType(currentRow.reasonType)">
              {{ reasonTypeLabels[currentRow.reasonType] }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="严重程度">
            <el-tag size="small" :type="getSeverityType(currentRow.severity)" effect="dark">
              {{ severityLabels[currentRow.severity] }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>

        <!-- 调查信息 -->
        <el-divider content-position="left">
          <el-icon><Search /></el-icon> 调查结果
        </el-divider>
        <el-form :model="investigationForm" label-width="100px">
          <el-form-item label="根本原因">
            <el-input
              v-model="investigationForm.rootCause"
              type="textarea"
              :rows="3"
              placeholder="分析并描述导致不符合发生的根本原因"
            />
          </el-form-item>
          <el-form-item label="调查人员">
            <el-select v-model="investigationForm.investigator" placeholder="请选择调查人员" style="width: 100%">
              <el-option label="张主任" value="张主任" />
              <el-option label="李副主任" value="李副主任" />
              <el-option label="王质量主管" value="王质量主管" />
              <el-option label="赵技术主管" value="赵技术主管" />
            </el-select>
          </el-form-item>
          <el-form-item label="调查日期">
            <el-date-picker
              v-model="investigationForm.investigationDate"
              type="date"
              placeholder="请选择调查日期"
              style="width: 100%"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-form>

        <!-- 纠正措施 -->
        <el-divider content-position="left">
          <el-icon><Check /></el-icon> 纠正措施
        </el-divider>
        <el-form :model="correctiveForm" label-width="100px">
          <el-form-item label="纠正措施">
            <el-input
              v-model="correctiveForm.correctiveAction"
              type="textarea"
              :rows="3"
              placeholder="描述为消除不符合原因所采取的措施"
            />
          </el-form-item>
          <el-form-item label="责任部门">
            <el-select v-model="correctiveForm.responsibleDept" placeholder="请选择责任部门" style="width: 100%">
              <el-option label="病理科" value="病理科" />
              <el-option label="质控科" value="质控科" />
              <el-option label="设备科" value="设备科" />
              <el-option label="试剂科" value="试剂科" />
            </el-select>
          </el-form-item>
          <el-form-item label="完成期限">
            <el-date-picker
              v-model="correctiveForm.dueDate"
              type="date"
              placeholder="请选择完成期限"
              style="width: 100%"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
          <el-form-item label="验证结果">
            <el-radio-group v-model="correctiveForm.verificationResult">
              <el-radio label="PENDING">待验证</el-radio>
              <el-radio label="EFFECTIVE">有效</el-radio>
              <el-radio label="INEFFECTIVE">无效</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="investigationVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveInvestigation" :loading="investigationLoading">
          <el-icon><Check /></el-icon> 保存调查
        </el-button>
        <el-button type="success" @click="handleCloseNonconforming" :loading="investigationLoading">
          <el-icon><CircleCheck /></el-icon> 关闭不符合项
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="不符合结果详情"
      width="800px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="currentRow">
        <el-descriptions-item label="样本号" :span="1">{{ currentRow.specimenNo }}</el-descriptions-item>
        <el-descriptions-item label="检测项目" :span="1">{{ currentRow.testItem }}</el-descriptions-item>
        <el-descriptions-item label="不符合原因" :span="1">
          <el-tag size="small" :type="getReasonTypeType(currentRow.reasonType)">
            {{ reasonTypeLabels[currentRow.reasonType] || currentRow.reasonType }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="严重程度" :span="1">
          <el-tag size="small" :type="getSeverityType(currentRow.severity)" effect="dark">
            {{ severityLabels[currentRow.severity] || currentRow.severity }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="发现日期" :span="1">{{ currentRow.discoveryDate }}</el-descriptions-item>
        <el-descriptions-item label="责任人" :span="1">{{ currentRow.responsiblePerson }}</el-descriptions-item>
        <el-descriptions-item label="处理状态" :span="1">
          <el-tag :type="getStatusType(currentRow.status)" effect="dark">
            {{ statusLabels[currentRow.status] || currentRow.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="报告人" :span="1">{{ currentRow.reporter || '-' }}</el-descriptions-item>
        <el-descriptions-item label="不符合描述" :span="2">{{ currentRow.description || '-' }}</el-descriptions-item>
        <el-descriptions-item label="影响范围" :span="2">{{ currentRow.impactScope || '-' }}</el-descriptions-item>
        <el-descriptions-item label="初步措施" :span="2">{{ currentRow.initialAction || '-' }}</el-descriptions-item>
        <el-descriptions-item label="根本原因" :span="2">{{ currentRow.rootCause || '-' }}</el-descriptions-item>
        <el-descriptions-item label="纠正措施" :span="2">{{ currentRow.correctiveAction || '-' }}</el-descriptions-item>
        <el-descriptions-item label="调查人员" :span="1">{{ currentRow.investigator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="调查日期" :span="1">{{ currentRow.investigationDate || '-' }}</el-descriptions-item>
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
import {
  CircleClose,
  ArrowLeft,
  Plus,
  Collection,
  Document,
  Search,
  RefreshRight,
  Download,
  DocumentChecked,
  List,
  View,
  Edit,
  Delete,
  Check,
  Warning,
  Timer,
  CircleCheck,
  Filter,
  Pointer,
  EditPen
} from '@element-plus/icons-vue'
import { useNonconformingResults } from './composables/useNonconformingResults'

const {
  // 状态
  loading,
  submitLoading,
  investigationLoading,
  dialogVisible,
  detailVisible,
  investigationVisible,
  dialogTitle,
  formRef,
  currentRow,
  // 数据
  nonconformingList,
  statistics,
  // 搜索与分页
  searchForm,
  pagination,
  // 表单
  formData,
  investigationForm,
  correctiveForm,
  // 常量
  statusLabels,
  reasonTypeLabels,
  severityLabels,
  formRules,
  // 工具函数
  getStatusType,
  getReasonTypeType,
  getSeverityType,
  // 操作方法
  handleSearch,
  handleReset,
  refreshData,
  handleSizeChange,
  handleCurrentChange,
  openAddModal,
  openEditModal,
  handleSubmit,
  handleDelete,
  viewDetail,
  editFromDetail,
  openInvestigationModal,
  handleSaveInvestigation,
  handleCloseNonconforming,
  exportData
} = useNonconformingResults()
</script>

<style scoped lang="scss">
.nonconforming-results-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);

  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      h3 {
        margin: 0;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.4rem;
      }
      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.9;
        font-size: 0.9rem;
      }
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }

    .btn-outline-light {
      background: transparent;
      border-color: rgba(255,255,255,0.5);
      color: white;
      &:hover {
        background: rgba(255,255,255,0.9);
        color: var(--medical-blue);
      }
    }

    .btn-action {
      background: rgba(255,255,255,0.9);
      border-color: transparent;
      color: var(--medical-blue);
      font-weight: 500;
      &:hover {
        background: #fff;
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      }
    }
  }

  .content-wrapper {
    padding: 1.5rem;
  }

  // 统计卡片
  .stat-card {
    background: #fff;
    border-radius: 8px;
    padding: 1.25rem;
    display: flex;
    align-items: center;
    gap: 1rem;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;

      .el-icon {
        color: #fff;
      }
    }

    .stat-info {
      flex: 1;
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: #1e293b;
      line-height: 1.2;
    }

    .stat-label {
      font-size: 0.875rem;
      color: #64748b;
      margin-top: 2px;
    }

    &.stat-primary {
      .stat-icon { background: linear-gradient(135deg, var(--medical-blue), var(--medical-blue-light)); }
    }
    &.stat-warning {
      .stat-icon { background: linear-gradient(135deg, #f59e0b, #d97706); }
    }
    &.stat-info {
      .stat-icon { background: linear-gradient(135deg, #0ea5e9, #0284c7); }
    }
    &.stat-success {
      .stat-icon { background: linear-gradient(135deg, #10b981, #059669); }
    }
    &.stat-danger {
      .stat-icon { background: linear-gradient(135deg, #ef4444, #dc2626); }
    }
  }

  // 卡片样式
  .filter-card, .table-card {
    border-radius: 8px;
    border: none;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08);

    :deep(.el-card__header) {
      background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
      border-bottom: 1px solid #e2e8f0;
      padding: 0.75rem 1rem;
    }
  }

  .card-header-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 600;
    color: #334155;

    .el-icon {
      margin-right: 6px;
      color: var(--medical-blue);
    }
  }

  // 表格样式
  .table-modern {
    :deep(.el-table__header) {
      th {
        background: #f0f9ff;
        color: #475569;
        font-weight: 600;
        font-size: 0.875rem;
        white-space: nowrap;
      }
    }

    :deep(.el-table__row) {
      td {
        font-size: 0.875rem;
        color: #334155;
        white-space: nowrap;
      }

      &:hover {
        background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
      }

      &.current-row {
        background: linear-gradient(180deg, #e0f2fe 0%, #bae6fd 100%) !important;
      }
    }

    :deep(.el-link) {
      font-weight: 500;
      white-space: nowrap;
    }

    :deep(.el-tag) {
      font-weight: 500;
      border-radius: 4px;
      white-space: nowrap;
    }

    :deep(.cell) {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  // 分页
  .pagination-wrapper {
    display: flex;
    justify-content: flex-end;
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid #e2e8f0;
  }

  // 调查弹窗内容
  .investigation-content {
    :deep(.el-divider__text) {
      font-weight: 600;
      color: var(--medical-blue);

      .el-icon {
        margin-right: 4px;
      }
    }
  }

  // 对话框底部
  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
}

// 工具类
.mx-4 { margin-left: 1.5rem; margin-right: 1.5rem; }
.mt-3 { margin-top: 0.75rem; }
.mb-4 { margin-bottom: 1rem; }
.ms-2 { margin-left: 0.5rem; }
.text-end { text-align: right; }
.align-items-center { align-items: center; }
</style>
