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
              <strong>7.5 结果报告</strong> 实验室应确保检测结果准确、清晰、及时报告。报告内容应包括患者信息、检测项目、结果、参考范围、检测者及审核者签名等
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
                  <el-dropdown-item @click="batchExport">
                    <el-icon><DocumentChecked /></el-icon> 导出Excel
                  </el-dropdown-item>
                  <el-dropdown-item @click="batchPrint">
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
              <el-button v-if="selectedRows.length > 0" type="primary" plain @click="batchPrint">
                <el-icon><Printer /></el-icon> 批量打印 ({{ selectedRows.length }})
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
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column type="index" label="序号" width="55" align="center" />
          <el-table-column prop="reportNo" label="报告号" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <el-link type="primary" :underline="false" @click="viewDetail(row)">
                <strong>{{ row.reportNo }}</strong>
              </el-link>
            </template>
          </el-table-column>
          <el-table-column label="患者信息" min-width="120">
            <template #default="{ row }">
              <div class="patient-info">
                <div class="patient-name">{{ row.patientName }}</div>
                <div class="patient-id">{{ row.patientId }}</div>
                <div class="patient-gender-age">{{ row.gender }} | {{ row.age }}岁</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="testItems" label="检测项目" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag size="small" :type="getReportTypeType(row.reportType)">
                {{ getReportTypeLabel(row.reportType) }}
              </el-tag>
              <div class="test-items-text">{{ row.testItems }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="result" label="结果" min-width="100" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="result-text" :class="getResultClass(row.result)">{{ row.result }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="reporter" label="报告人" width="90" align="center">
            <template #default="{ row }">
              <div class="reporter-info">
                <span>{{ row.reporter }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="85" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="light" size="small">
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reportTime" label="报告时间" min-width="135" align="center">
            <template #default="{ row }">
              <div class="time-info">{{ row.reportTime }}</div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" align="center" fixed="right">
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
              <el-dropdown @command="(cmd) => handleMoreAction(cmd, row)" trigger="hover">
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

    <!-- 生成/编辑报告弹窗 -->
    <el-dialog
      v-model="generateDialogVisible"
      title="生成病理报告"
      width="800px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="generateFormRef"
        :model="generateForm"
        :rules="GENERATE_FORM_RULES"
        label-width="100px"
        label-position="right"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="患者姓名" prop="patientName">
              <el-input v-model="generateForm.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="患者ID" prop="patientId">
              <el-input v-model="generateForm.patientId" placeholder="请输入患者ID" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="性别/年龄">
              <el-input v-model="generateForm.genderAge" placeholder="如：男/45" />
            </el-form-item>
          </el-col>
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
        </el-row>
        <el-form-item label="检测项目" prop="testItems">
          <el-input v-model="generateForm.testItems" placeholder="请输入检测项目名称" />
        </el-form-item>
        <el-form-item label="检验结果" prop="result">
          <el-input
            v-model="generateForm.result"
            type="textarea"
            :rows="3"
            placeholder="请输入病理诊断结果"
          />
        </el-form-item>
        <el-form-item label="参考范围">
          <el-input v-model="generateForm.referenceRange" placeholder="请输入参考范围（如适用）" />
        </el-form-item>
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
                <el-option label="李主任" value="李主任" />
                <el-option label="张主任" value="张主任" />
                <el-option label="王主任" value="王主任" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input
            v-model="generateForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="其他备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="generateDialogVisible = false">取消</el-button>
          <el-button @click="saveDraft">保存草稿</el-button>
          <el-button type="primary" :loading="submitLoading" @click="submitReport(generateFormRef)">
            <el-icon><CircleCheck /></el-icon> 提交审核
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 报告详情弹窗 -->
    <el-dialog v-model="detailVisible" title="报告详情" width="800px">
      <el-descriptions :column="2" border v-if="currentRow">
        <el-descriptions-item label="报告号">{{ currentRow.reportNo }}</el-descriptions-item>
        <el-descriptions-item label="报告时间">{{ currentRow.reportTime }}</el-descriptions-item>
        <el-descriptions-item label="患者姓名">{{ currentRow.patientName }}</el-descriptions-item>
        <el-descriptions-item label="患者ID">{{ currentRow.patientId }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ currentRow.gender }}</el-descriptions-item>
        <el-descriptions-item label="年龄">{{ currentRow.age }}岁</el-descriptions-item>
        <el-descriptions-item label="报告类型">
          <el-tag :type="getReportTypeType(currentRow.reportType)">
            {{ getReportTypeLabel(currentRow.reportType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentRow.status)" effect="dark">
            {{ getStatusLabel(currentRow.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="检测项目" :span="2">{{ currentRow.testItems }}</el-descriptions-item>
        <el-descriptions-item label="检验结果" :span="2">
          <div :class="getResultClass(currentRow.result)">{{ currentRow.result }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="参考范围" :span="2">{{ currentRow.referenceRange || '-' }}</el-descriptions-item>
        <el-descriptions-item label="报告人">{{ currentRow.reporter }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentRow.auditor || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentRow.remarks || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="handlePrint(currentRow)">
          <el-icon><Printer /></el-icon> 打印
        </el-button>
      </template>
    </el-dialog>

    <!-- 审核弹窗 -->
    <el-dialog v-model="auditVisible" title="报告审核" width="500px">
      <el-form :model="auditForm" label-width="100px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="auditForm.result">
            <el-radio label="APPROVE">通过</el-radio>
            <el-radio label="REJECT">退回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input
            v-model="auditForm.comment"
            type="textarea"
            :rows="3"
            placeholder="请输入审核意见"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAudit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Document, ArrowLeft, Refresh, Plus, Search, RefreshRight, Download,
  CollectionTag, Timer, CircleCheck, FolderChecked, List, Check,
  View, More, Edit, Printer, CircleClose
} from '@element-plus/icons-vue'
import { useReportManagement } from './composables'

const generateFormRef = ref<FormInstance>()

const GENERATE_FORM_RULES: FormRules = {
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  patientId: [{ required: true, message: '请输入患者ID', trigger: 'blur' }],
  reportType: [{ required: true, message: '请选择报告类型', trigger: 'change' }],
  testItems: [{ required: true, message: '请输入检测项目', trigger: 'blur' }],
  result: [{ required: true, message: '请输入检验结果', trigger: 'blur' }],
  reporter: [{ required: true, message: '请选择报告人', trigger: 'change' }],
  auditor: [{ required: true, message: '请选择审核人', trigger: 'change' }]
}

const {
  loading, submitLoading, generateDialogVisible, detailVisible, auditVisible,
  currentRow, selectedRows, statistics, searchForm, pagination, reportList,
  generateForm, auditForm,
  getStatusType, getReportTypeType, getStatusLabel, getReportTypeLabel, getResultClass,
  initData, handleSearch, handleReset, handleSizeChange, handleCurrentChange,
  refreshData, handleSelectionChange, openGenerateDialog, saveDraft, submitReport,
  viewDetail, handleAudit, submitAudit, handleEdit, handlePrint, handleExport, handleCancel,
  batchExport, batchPrint
} = useReportManagement()

const handleMoreAction = (command: string, row: any) => {
  switch (command) {
    case 'edit': handleEdit(row); break
    case 'print': handlePrint(row); break
    case 'export': handleExport(row); break
    case 'cancel': handleCancel(row); break
  }
}

onMounted(() => {
  initData()
})
</script>

<style scoped lang="scss">
.report-management-page {
  min-height: 100vh;
  background: #f8fafc;

  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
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
        .el-icon { font-size: 1.75rem; }
      }
      p { margin: 0.5rem 0 0 0; opacity: 0.9; font-size: 0.95rem; }
    }

    .header-actions { display: flex; gap: 12px; align-items: center; }

    .btn-outline-light {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.5);
      color: white;
      transition: all 0.3s ease;
      &:hover {
        background: rgba(255, 255, 255, 0.95);
        color: var(--medical-blue);
        border-color: white;
      }
    }

    .btn-action {
      background: #ffffff;
      color: var(--medical-blue);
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

  .alert-clause {
    background: linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%);
    border: 1px solid #c7b8f8;
    border-radius: 8px;
    :deep(.el-alert__title) { color: var(--medical-blue); font-size: 0.95rem; }
  }

  .content-wrapper { padding: 1.5rem; max-width: 1600px; margin: 0 auto; }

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
    &:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
    }
    .stat-info { flex: 1; }
    .stat-value { font-size: 1.875rem; font-weight: 700; line-height: 1.2; }
    .stat-label { font-size: 0.875rem; color: #64748b; margin-top: 0.25rem; }

    &.stat-primary { border-left-color: var(--medical-blue); .stat-icon { background: linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%); color: var(--medical-blue); } .stat-value { color: var(--medical-blue); } }
    &.stat-warning { border-left-color: #f59e0b; .stat-icon { background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); color: #f59e0b; } .stat-value { color: #f59e0b; } }
    &.stat-success { border-left-color: #10b981; .stat-icon { background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); color: #10b981; } .stat-value { color: #10b981; } }
    &.stat-info { border-left-color: #3b82f6; .stat-icon { background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%); color: #3b82f6; } .stat-value { color: #3b82f6; } }
  }

  .filter-card {
    border-radius: 12px;
    :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 1rem 1.25rem; }
    .card-header-title { display: flex; align-items: center; gap: 8px; font-weight: 600; color: #374151; }
  }

  .table-card {
    border-radius: 12px;
    :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 1rem 1.25rem; }
    .card-header-title { display: flex; align-items: center; justify-content: space-between; width: 100%; > div:first-child { display: flex; align-items: center; gap: 8px; font-weight: 600; color: #374151; } }
  }

  .table-modern {
    :deep(th) { background: #f1f5f9 !important; color: #475569; font-weight: 600; padding: 10px 12px; white-space: nowrap; }
    :deep(td) { padding: 10px 12px; }
    :deep(.cell) { white-space: nowrap; }
    :deep(.el-table__row) { transition: background-color 0.2s; &:hover { background-color: #f8fafc !important; } }

    .patient-info {
      line-height: 1.4;
      .patient-name { font-weight: 600; color: #1e293b; font-size: 0.875rem; }
      .patient-id { font-size: 0.7rem; color: #64748b; }
      .patient-gender-age { font-size: 0.7rem; color: #94a3b8; }
    }
    .test-items-text { margin-top: 4px; font-size: 0.875rem; color: #475569; }
    .result-text {
      font-weight: 500;
      &.result-normal { color: #10b981; }
      &.result-abnormal { color: #ef4444; }
    }
    .reporter-info { display: flex; align-items: center; gap: 4px; color: #475569; }
    .time-info { font-size: 0.875rem; color: #64748b; }
  }

  .pagination-wrapper { display: flex; justify-content: flex-end; padding: 1rem 0 0; border-top: 1px solid #e2e8f0; margin-top: 1rem; }
  .dialog-footer { display: flex; justify-content: flex-end; gap: 12px; }
}

.mx-4 { margin-left: 1.5rem; margin-right: 1.5rem; }
.mt-3 { margin-top: 1rem; }
.mb-4 { margin-bottom: 1.5rem; }
.ms-2 { margin-left: 0.5rem; }
.text-end { text-align: right; }
.d-flex { display: flex; }
.align-items-start { align-items: flex-start; }
.align-items-center { align-items: center; }
</style>
