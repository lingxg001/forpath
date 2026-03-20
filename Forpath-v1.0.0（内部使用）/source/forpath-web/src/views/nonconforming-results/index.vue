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
              placeholder="搜索样本号/检验项目/责任人..."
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
          <el-table-column prop="testItem" label="检验项目" min-width="180" show-overflow-tooltip />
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
            <el-form-item label="检验项目" prop="testItem">
              <el-input v-model="formData.testItem" placeholder="请输入检验项目名称" />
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
          <el-descriptions-item label="检验项目">{{ currentRow.testItem }}</el-descriptions-item>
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
              <el-option label="检验科" value="检验科" />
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
        <el-descriptions-item label="检验项目" :span="1">{{ currentRow.testItem }}</el-descriptions-item>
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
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

// ==================== 类型定义 ====================
interface NonconformingResult {
  id: number
  specimenNo: string
  testItem: string
  reasonType: 'SPECIMEN' | 'RESULT' | 'EQUIPMENT' | 'REAGENT' | 'OPERATION' | 'OTHER'
  discoveryDate: string
  responsiblePerson: string
  severity: 'MINOR' | 'MODERATE' | 'SERIOUS' | 'CRITICAL'
  status: 'PENDING' | 'INVESTIGATING' | 'INVESTIGATED' | 'CLOSED'
  description?: string
  impactScope?: string
  initialAction?: string
  rootCause?: string
  correctiveAction?: string
  investigator?: string
  investigationDate?: string
  responsibleDept?: string
  dueDate?: string
  verificationResult?: 'PENDING' | 'EFFECTIVE' | 'INEFFECTIVE'
  reporter?: string
  remarks?: string
  createTime?: string
  updateTime?: string
}

interface Statistics {
  total: number
  pending: number
  investigating: number
  closed: number
}

// ==================== 常量定义 ====================
const statusLabels: Record<string, string> = {
  'PENDING': '待处理',
  'INVESTIGATING': '调查中',
  'INVESTIGATED': '已调查',
  'CLOSED': '已关闭'
}

const reasonTypeLabels: Record<string, string> = {
  'SPECIMEN': '样本不合格',
  'RESULT': '结果异常',
  'EQUIPMENT': '设备故障',
  'REAGENT': '试剂问题',
  'OPERATION': '操作失误',
  'OTHER': '其他原因'
}

const severityLabels: Record<string, string> = {
  'MINOR': '轻微',
  'MODERATE': '一般',
  'SERIOUS': '严重',
  'CRITICAL': '重大'
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const submitLoading = ref(false)
const investigationLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const investigationVisible = ref(false)
const dialogTitle = ref('登记不符合项')
const formRef = ref<FormInstance>()
const currentRow = ref<NonconformingResult | null>(null)
const isEdit = ref(false)

// 统计数据
const statistics = reactive<Statistics>({
  total: 0,
  pending: 0,
  investigating: 0,
  closed: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  reasonType: '',
  dateRange: [] as string[]
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 表单数据
const formData = reactive<Partial<NonconformingResult>>({
  specimenNo: '',
  testItem: '',
  reasonType: 'SPECIMEN',
  discoveryDate: '',
  responsiblePerson: '',
  severity: 'MODERATE',
  status: 'PENDING',
  description: '',
  impactScope: '',
  initialAction: '',
  reporter: '当前用户',
  remarks: ''
})

// 调查表单
const investigationForm = reactive({
  rootCause: '',
  investigator: '',
  investigationDate: ''
})

// 纠正措施表单
const correctiveForm = reactive({
  correctiveAction: '',
  responsibleDept: '',
  dueDate: '',
  verificationResult: 'PENDING'
})

// 表单校验规则
const formRules: FormRules = {
  specimenNo: [
    { required: true, message: '请输入样本号', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  testItem: [
    { required: true, message: '请输入检验项目', trigger: 'blur' }
  ],
  reasonType: [
    { required: true, message: '请选择不符合原因', trigger: 'change' }
  ],
  discoveryDate: [
    { required: true, message: '请选择发现日期', trigger: 'change' }
  ],
  responsiblePerson: [
    { required: true, message: '请选择责任人', trigger: 'change' }
  ],
  severity: [
    { required: true, message: '请选择严重程度', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择处理状态', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入不符合描述', trigger: 'blur' }
  ]
}

// 数据列表
const nonconformingList = ref<NonconformingResult[]>([])
const allData = ref<NonconformingResult[]>([])

// ==================== Mock数据 ====================
const generateMockData = (): NonconformingResult[] => {
  return [
    {
      id: 1,
      specimenNo: 'PATH-2024-0156',
      testItem: '胃黏膜活检病理检查',
      reasonType: 'SPECIMEN',
      discoveryDate: '2024-03-15',
      responsiblePerson: '张技师',
      severity: 'MODERATE',
      status: 'CLOSED',
      description: '样本固定不及时，导致组织自溶，影响诊断',
      impactScope: '需重新采集样本，延误诊断2天',
      initialAction: '立即通知临床重新采样',
      rootCause: '样本接收后未及时固定，固定液量不足',
      correctiveAction: '加强样本接收培训，规定30分钟内必须固定',
      investigator: '王质量主管',
      investigationDate: '2024-03-16',
      responsibleDept: '检验科',
      dueDate: '2024-03-20',
      verificationResult: 'EFFECTIVE',
      reporter: '李医师',
      remarks: '已对相关人员进行培训'
    },
    {
      id: 2,
      specimenNo: 'PATH-2024-0189',
      testItem: '免疫组化检查（HER2）',
      reasonType: 'REAGENT',
      discoveryDate: '2024-03-18',
      responsiblePerson: '李技师',
      severity: 'SERIOUS',
      status: 'INVESTIGATING',
      description: '抗体效价下降，导致染色结果不稳定',
      impactScope: '影响3例样本的检测结果，需重新检测',
      initialAction: '暂停使用该批次抗体，更换新批次',
      reporter: '赵医师',
      remarks: '正在调查试剂储存条件'
    },
    {
      id: 3,
      specimenNo: 'PATH-2024-0201',
      testItem: '术中快速冰冻病理诊断',
      reasonType: 'OPERATION',
      discoveryDate: '2024-03-20',
      responsiblePerson: '王医师',
      severity: 'CRITICAL',
      status: 'PENDING',
      description: '冰冻切片厚度不均匀，影响诊断准确性',
      impactScope: '术中诊断延迟15分钟',
      initialAction: '立即更换切片刀，重新制片',
      reporter: '张主任',
      remarks: '需进行切片技术培训'
    },
    {
      id: 4,
      specimenNo: 'PATH-2024-0215',
      testItem: '宫颈液基细胞学检查（TCT）',
      reasonType: 'EQUIPMENT',
      discoveryDate: '2024-03-21',
      responsiblePerson: '刘技师',
      severity: 'MODERATE',
      status: 'CLOSED',
      description: '液基细胞制片机故障，导致细胞分布不均',
      impactScope: '5例样本制片不合格，需重新制片',
      initialAction: '启用备用设备，联系厂家维修',
      rootCause: '设备滤网堵塞，未按时维护',
      correctiveAction: '制定设备维护计划，每周清洁滤网',
      investigator: '赵技术主管',
      investigationDate: '2024-03-22',
      responsibleDept: '设备科',
      dueDate: '2024-03-25',
      verificationResult: 'EFFECTIVE',
      reporter: '孙医师',
      remarks: '设备已维修，运行正常'
    },
    {
      id: 5,
      specimenNo: 'PATH-2024-0228',
      testItem: '乳腺肿块切除标本病理检查',
      reasonType: 'RESULT',
      discoveryDate: '2024-03-22',
      responsiblePerson: '赵医师',
      severity: 'SERIOUS',
      status: 'INVESTIGATED',
      description: '免疫组化Ki-67指数判读误差较大',
      impactScope: '影响治疗方案选择',
      initialAction: '组织病理会诊，重新判读',
      rootCause: '计数方法不统一，缺乏标准化流程',
      correctiveAction: '制定Ki-67判读标准操作规程，双人复核',
      investigator: '张主任',
      investigationDate: '2024-03-23',
      responsibleDept: '检验科',
      dueDate: '2024-03-30',
      verificationResult: 'PENDING',
      reporter: '李副主任',
      remarks: '等待验证结果'
    },
    {
      id: 6,
      specimenNo: 'PATH-2024-0235',
      testItem: '骨髓活检病理检查',
      reasonType: 'SPECIMEN',
      discoveryDate: '2024-03-23',
      responsiblePerson: '张技师',
      severity: 'MINOR',
      status: 'CLOSED',
      description: '骨髓组织取材过小，难以完整评估',
      impactScope: '建议临床重新取材',
      initialAction: '与临床沟通，说明取材要求',
      rootCause: '临床取材经验不足',
      correctiveAction: '组织临床培训，提供取材指南',
      investigator: '王质量主管',
      investigationDate: '2024-03-24',
      responsibleDept: '检验科',
      dueDate: '2024-04-01',
      verificationResult: 'EFFECTIVE',
      reporter: '周医师',
      remarks: '已向相关科室发送取材指南'
    },
    {
      id: 7,
      specimenNo: 'PATH-2024-0241',
      testItem: '肺癌基因检测（EGFR）',
      reasonType: 'RESULT',
      discoveryDate: '2024-03-24',
      responsiblePerson: '李技师',
      severity: 'SERIOUS',
      status: 'PENDING',
      description: 'PCR扩增效率低，导致假阴性结果',
      impactScope: '1例样本需重新检测',
      initialAction: '重新提取DNA，优化扩增条件',
      reporter: '吴医师',
      remarks: '正在查找原因'
    },
    {
      id: 8,
      specimenNo: 'PATH-2024-0256',
      testItem: '特殊染色（PAS）',
      reasonType: 'REAGENT',
      discoveryDate: '2024-03-25',
      responsiblePerson: '刘技师',
      severity: 'MINOR',
      status: 'INVESTIGATING',
      description: 'PAS染色过染，背景过深',
      impactScope: '2例样本染色不清晰',
      initialAction: '调整染色时间，重新配制染液',
      reporter: '郑医师',
      remarks: '怀疑染液浓度过高'
    },
    {
      id: 9,
      specimenNo: 'PATH-2024-0268',
      testItem: '淋巴结活检病理检查',
      reasonType: 'OPERATION',
      discoveryDate: '2024-03-26',
      responsiblePerson: '王医师',
      severity: 'MODERATE',
      status: 'CLOSED',
      description: '切片标记错误，导致样本混淆',
      impactScope: '2例样本标记需重新核对',
      initialAction: '立即停止操作，核对所有样本',
      rootCause: '工作量大，疲劳导致疏忽',
      correctiveAction: '实行双人核对制度，限制连续工作时长',
      investigator: '李副主任',
      investigationDate: '2024-03-27',
      responsibleDept: '检验科',
      dueDate: '2024-04-05',
      verificationResult: 'EFFECTIVE',
      reporter: '陈医师',
      remarks: '已实施双人核对制度'
    },
    {
      id: 10,
      specimenNo: 'PATH-2024-0280',
      testItem: 'FISH检测（HER2）',
      reasonType: 'EQUIPMENT',
      discoveryDate: '2024-03-27',
      responsiblePerson: '赵医师',
      severity: 'SERIOUS',
      status: 'PENDING',
      description: '荧光显微镜光源不稳定，影响信号判读',
      impactScope: '4例样本需重新观察',
      initialAction: '联系设备科检修，使用备用显微镜',
      reporter: '钱主任',
      remarks: '设备已过保修期，考虑更换'
    },
    {
      id: 11,
      specimenNo: 'PATH-2024-0295',
      testItem: '结直肠癌MSI检测',
      reasonType: 'OTHER',
      discoveryDate: '2024-03-28',
      responsiblePerson: '孙技师',
      severity: 'MODERATE',
      status: 'INVESTIGATED',
      description: '质控品结果异常，提示检测系统不稳定',
      impactScope: '当批次检测需重新进行',
      initialAction: '更换质控品，重新校准设备',
      rootCause: '质控品储存温度异常',
      correctiveAction: '加强质控品管理，每日记录温度',
      investigator: '王质量主管',
      investigationDate: '2024-03-29',
      responsibleDept: '质控科',
      dueDate: '2024-04-10',
      verificationResult: 'PENDING',
      reporter: '冯医师',
      remarks: '质控管理已加强'
    },
    {
      id: 12,
      specimenNo: 'PATH-2024-0302',
      testItem: '皮肤病变活检',
      reasonType: 'SPECIMEN',
      discoveryDate: '2024-03-29',
      responsiblePerson: '周技师',
      severity: 'MINOR',
      status: 'PENDING',
      description: '样本干燥，表皮与真皮分离',
      impactScope: '局部组织结构观察受影响',
      initialAction: '建议临床补充送检',
      reporter: '吴医师',
      remarks: '需加强样本保湿措施'
    }
  ]
}

// ==================== 方法 ====================
// 初始化数据
const initData = () => {
  allData.value = generateMockData()
  filterData()
}

// 更新统计数据
const updateStatistics = (data: NonconformingResult[]) => {
  statistics.total = data.length
  statistics.pending = data.filter(item => item.status === 'PENDING').length
  statistics.investigating = data.filter(item => item.status === 'INVESTIGATING' || item.status === 'INVESTIGATED').length
  statistics.closed = data.filter(item => item.status === 'CLOSED').length
}

// 获取状态标签类型
const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'PENDING': 'warning',
    'INVESTIGATING': 'primary',
    'INVESTIGATED': 'info',
    'CLOSED': 'success'
  }
  return typeMap[status] || 'info'
}

// 获取原因类型标签类型
const getReasonTypeType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'SPECIMEN': 'warning',
    'RESULT': 'danger',
    'EQUIPMENT': 'primary',
    'REAGENT': 'info',
    'OPERATION': 'danger',
    'OTHER': ''
  }
  return typeMap[type] || ''
}

// 获取严重程度标签类型
const getSeverityType = (severity: string): string => {
  const typeMap: Record<string, string> = {
    'MINOR': 'info',
    'MODERATE': 'warning',
    'SERIOUS': 'danger',
    'CRITICAL': 'danger'
  }
  return typeMap[severity] || 'info'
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
  searchForm.reasonType = ''
  searchForm.dateRange = []
  pagination.current = 1
  filterData()
}

// 筛选数据
const filterData = () => {
  loading.value = true
  
  setTimeout(() => {
    let filtered = [...allData.value]
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      filtered = filtered.filter(item => 
        item.specimenNo.toLowerCase().includes(keyword) ||
        item.testItem.toLowerCase().includes(keyword) ||
        item.responsiblePerson.toLowerCase().includes(keyword)
      )
    }
    
    if (searchForm.status) {
      filtered = filtered.filter(item => item.status === searchForm.status)
    }
    
    if (searchForm.reasonType) {
      filtered = filtered.filter(item => item.reasonType === searchForm.reasonType)
    }
    
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      filtered = filtered.filter(item => 
        item.discoveryDate >= searchForm.dateRange[0] && 
        item.discoveryDate <= searchForm.dateRange[1]
      )
    }
    
    // 排序：按发现日期倒序
    filtered.sort((a, b) => new Date(b.discoveryDate).getTime() - new Date(a.discoveryDate).getTime())
    
    updateStatistics(filtered)
    pagination.total = filtered.length
    
    const start = (pagination.current - 1) * pagination.size
    const end = start + pagination.size
    nonconformingList.value = filtered.slice(start, end)
    
    loading.value = false
  }, 300)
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
  dialogTitle.value = '登记不符合项'
  resetForm()
  formData.discoveryDate = new Date().toISOString().split('T')[0]
  dialogVisible.value = true
}

// 打开编辑弹窗
const openEditModal = (row: NonconformingResult) => {
  isEdit.value = true
  dialogTitle.value = '编辑不符合项'
  currentRow.value = row
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    specimenNo: '',
    testItem: '',
    reasonType: 'SPECIMEN',
    discoveryDate: '',
    responsiblePerson: '',
    severity: 'MODERATE',
    status: 'PENDING',
    description: '',
    impactScope: '',
    initialAction: '',
    reporter: '当前用户',
    remarks: ''
  })
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (!valid) return
    
    submitLoading.value = true
    
    setTimeout(() => {
      if (isEdit.value && currentRow.value) {
        // 更新
        const index = allData.value.findIndex(item => item.id === currentRow.value?.id)
        if (index !== -1) {
          allData.value[index] = {
            ...allData.value[index],
            ...formData,
            updateTime: new Date().toISOString()
          } as NonconformingResult
        }
        ElMessage.success('不符合项更新成功')
      } else {
        // 新增
        const newId = allData.value.length > 0 ? Math.max(...allData.value.map(item => item.id)) + 1 : 1
        allData.value.push({
          ...formData,
          id: newId,
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString()
        } as NonconformingResult)
        ElMessage.success('不符合项登记成功')
      }
      
      dialogVisible.value = false
      filterData()
      submitLoading.value = false
    }, 500)
  })
}

// 删除
const handleDelete = (row: NonconformingResult) => {
  ElMessageBox.confirm('确定要删除该不符合项记录吗？此操作不可恢复！', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    allData.value = allData.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
    filterData()
  }).catch(() => {})
}

// 查看详情
const viewDetail = (row: NonconformingResult) => {
  currentRow.value = row
  detailVisible.value = true
}

// 从详情编辑
const editFromDetail = () => {
  detailVisible.value = false
  if (currentRow.value) {
    openEditModal(currentRow.value)
  }
}

// 打开调查弹窗
const openInvestigationModal = (row: NonconformingResult) => {
  currentRow.value = row
  investigationForm.rootCause = row.rootCause || ''
  investigationForm.investigator = row.investigator || ''
  investigationForm.investigationDate = row.investigationDate || ''
  correctiveForm.correctiveAction = row.correctiveAction || ''
  correctiveForm.responsibleDept = row.responsibleDept || ''
  correctiveForm.dueDate = row.dueDate || ''
  correctiveForm.verificationResult = row.verificationResult || 'PENDING'
  investigationVisible.value = true
}

// 保存调查
const handleSaveInvestigation = () => {
  investigationLoading.value = true
  
  setTimeout(() => {
    if (currentRow.value) {
      const index = allData.value.findIndex(item => item.id === currentRow.value?.id)
      if (index !== -1) {
        allData.value[index] = {
          ...allData.value[index],
          rootCause: investigationForm.rootCause,
          investigator: investigationForm.investigator,
          investigationDate: investigationForm.investigationDate,
          correctiveAction: correctiveForm.correctiveAction,
          responsibleDept: correctiveForm.responsibleDept,
          dueDate: correctiveForm.dueDate,
          verificationResult: correctiveForm.verificationResult,
          status: 'INVESTIGATED',
          updateTime: new Date().toISOString()
        }
      }
      ElMessage.success('调查信息保存成功')
    }
    
    investigationVisible.value = false
    filterData()
    investigationLoading.value = false
  }, 500)
}

// 关闭不符合项
const handleCloseNonconforming = () => {
  investigationLoading.value = true
  
  setTimeout(() => {
    if (currentRow.value) {
      const index = allData.value.findIndex(item => item.id === currentRow.value?.id)
      if (index !== -1) {
        allData.value[index] = {
          ...allData.value[index],
          rootCause: investigationForm.rootCause,
          investigator: investigationForm.investigator,
          investigationDate: investigationForm.investigationDate,
          correctiveAction: correctiveForm.correctiveAction,
          responsibleDept: correctiveForm.responsibleDept,
          dueDate: correctiveForm.dueDate,
          verificationResult: correctiveForm.verificationResult,
          status: 'CLOSED',
          updateTime: new Date().toISOString()
        }
      }
      ElMessage.success('不符合项已关闭')
    }
    
    investigationVisible.value = false
    filterData()
    investigationLoading.value = false
  }, 500)
}

// 导出
const exportData = (type: string) => {
  ElMessage.info(`导出${type.toUpperCase()}功能开发中`)
}

// 初始化
onMounted(() => {
  initData()
})
</script>

<style scoped lang="scss">
.nonconforming-results-page {
  min-height: 100vh;
  background: #f8fafc;

  .page-header {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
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
        color: #6b46c1;
      }
    }

    .btn-action {
      background: rgba(255,255,255,0.9);
      border-color: transparent;
      color: #6b46c1;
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
      .stat-icon { background: linear-gradient(135deg, #5a67d8, #6b46c1); }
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
      background: #f8fafc;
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
      color: #5a67d8;
    }
  }

  // 表格样式
  .table-modern {
    :deep(.el-table__header) {
      th {
        background: #f1f5f9;
        color: #475569;
        font-weight: 600;
        font-size: 0.875rem;
      }
    }

    :deep(.el-table__row) {
      td {
        font-size: 0.875rem;
        color: #334155;
      }

      &:hover {
        background: #f8fafc;
      }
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
      color: #5a67d8;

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
