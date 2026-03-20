<template>
  <div class="critical-value-management-page">
    <!-- 页面头部 - 红色渐变主题 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="pulse-icon"><WarningFilled /></el-icon>
          危急值报告管理
        </h3>
        <p>CNAS-CL02:2023 7.4 检验后过程 - 危急值管理</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增危急值
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="error" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><Warning /></el-icon>
            <div>
              <strong>7.4 检验后过程 - 危急值管理</strong> 
              实验室应建立危急值报告程序，确保危及患者生命的检验结果能够及时、准确地通知到临床医护人员。危急值报告应记录报告时间、接收人及确认信息。
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>
                关联文件: 危急值报告程序、危急值清单、报告记录表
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
          <div class="stat-card stat-danger">
            <div class="stat-icon">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total }}</div>
              <div class="stat-label">危急值总数</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-warning">
            <div class="stat-icon">
              <el-icon><Bell /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pending }}</div>
              <div class="stat-label">待报告</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-primary">
            <div class="stat-icon">
              <el-icon><Phone /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.reported }}</div>
              <div class="stat-label">已报告</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card stat-success">
            <div class="stat-icon">
              <el-icon><CircleCheck /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.confirmed }}</div>
              <div class="stat-label">已确认</div>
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
              placeholder="搜索患者姓名/病历号..."
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.status" placeholder="报告状态" clearable @change="handleSearch">
              <el-option label="全部状态" value="" />
              <el-option label="待报告" value="PENDING">
                <el-tag type="danger" size="small" effect="dark">待报告</el-tag>
              </el-option>
              <el-option label="已报告" value="REPORTED">
                <el-tag type="warning" size="small" effect="dark">已报告</el-tag>
              </el-option>
              <el-option label="已确认" value="CONFIRMED">
                <el-tag type="success" size="small" effect="dark">已确认</el-tag>
              </el-option>
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.testItem" placeholder="检验项目" clearable @change="handleSearch">
              <el-option label="全部项目" value="" />
              <el-option label="血钾" value="K" />
              <el-option label="血钠" value="Na" />
              <el-option label="血糖" value="GLU" />
              <el-option label="血红蛋白" value="HGB" />
              <el-option label="白细胞" value="WBC" />
              <el-option label="血小板" value="PLT" />
              <el-option label="PT" value="PT" />
              <el-option label="APTT" value="APTT" />
              <el-option label="血气pH" value="PH" />
              <el-option label="血气PO2" value="PO2" />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="5">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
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
              <span>危急值列表</span>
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
          :data="criticalValueList"
          class="table-modern"
          v-loading="loading"
          stripe
          border
          highlight-current-row
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="紧急程度" width="100" align="center">
            <template #default="{ row }">
              <div :class="['urgency-badge', getUrgencyClass(row)]">
                <el-icon v-if="row.status === 'PENDING'" class="pulse"><WarningFilled /></el-icon>
                {{ getUrgencyLabel(row) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="患者信息" min-width="150">
            <template #default="{ row }">
              <div class="patient-info">
                <div class="patient-name">
                  <el-icon><User /></el-icon>
                  {{ row.patientName }}
                </div>
                <div class="patient-id">病历号: {{ row.patientId }}</div>
                <div class="patient-dept">{{ row.department }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="检验项目" min-width="140">
            <template #default="{ row }">
              <div class="test-item">
                <el-tag size="small" effect="plain" type="danger">{{ row.testItemName }}</el-tag>
                <div class="test-item-code">{{ row.testItemCode }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="危急值" min-width="120" align="center">
            <template #default="{ row }">
              <div class="critical-value">
                <span class="value">{{ row.criticalValue }}</span>
                <span class="unit">{{ row.unit }}</span>
              </div>
              <div class="reference-range">
                参考: {{ row.referenceRange }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="偏离程度" width="100" align="center">
            <template #default="{ row }">
              <el-tag 
                :type="getDeviationType(row.deviation)" 
                size="small"
                effect="dark"
              >
                {{ row.deviation }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="reportStatus" label="报告状态" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="dark" class="status-tag">
                <el-icon v-if="row.status === 'PENDING'" class="rotate"><Bell /></el-icon>
                {{ statusLabels[row.status] || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="报告时间" min-width="150" align="center">
            <template #default="{ row }">
              <div class="time-info">
                <div>{{ row.reportTime }}</div>
                <div class="reporter">检验: {{ row.reporter }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="接收人" min-width="120" align="center">
            <template #default="{ row }">
              <div class="receiver-info">
                <template v-if="row.receiver">
                  <el-icon><UserFilled /></el-icon>
                  {{ row.receiver }}
                </template>
                <el-tag v-else type="info" size="small">未接收</el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="viewDetail(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button 
                size="small" 
                type="warning" 
                plain 
                @click="openReportModal(row)"
                v-if="row.status === 'PENDING'"
              >
                <el-icon><Phone /></el-icon> 报告
              </el-button>
              <el-button size="small" type="success" plain @click="openEditModal(row)">
                <el-icon><Edit /></el-icon> 编辑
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

    <!-- 新增/编辑危急值弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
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
          <el-icon><User /></el-icon> 患者信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="患者姓名" prop="patientName">
              <el-input v-model="formData.patientName" placeholder="请输入患者姓名">
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="病历号" prop="patientId">
              <el-input v-model="formData.patientId" placeholder="请输入病历号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="科室" prop="department">
              <el-select v-model="formData.department" placeholder="请选择科室" style="width: 100%">
                <el-option label="急诊科" value="急诊科" />
                <el-option label="ICU" value="ICU" />
                <el-option label="心内科" value="心内科" />
                <el-option label="呼吸内科" value="呼吸内科" />
                <el-option label="消化内科" value="消化内科" />
                <el-option label="肾内科" value="肾内科" />
                <el-option label="血液科" value="血液科" />
                <el-option label="普外科" value="普外科" />
                <el-option label="骨科" value="骨科" />
                <el-option label="妇产科" value="妇产科" />
                <el-option label="儿科" value="儿科" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="床号">
              <el-input v-model="formData.bedNo" placeholder="如：12床" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><FirstAidKit /></el-icon> 检验信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="检验项目" prop="testItemCode">
              <el-select v-model="formData.testItemCode" placeholder="请选择检验项目" style="width: 100%">
                <el-option label="血钾 (K)" value="K" />
                <el-option label="血钠 (Na)" value="Na" />
                <el-option label="血糖 (GLU)" value="GLU" />
                <el-option label="血红蛋白 (HGB)" value="HGB" />
                <el-option label="白细胞 (WBC)" value="WBC" />
                <el-option label="血小板 (PLT)" value="PLT" />
                <el-option label="凝血酶原时间 (PT)" value="PT" />
                <el-option label="活化部分凝血活酶时间 (APTT)" value="APTT" />
                <el-option label="血气pH" value="PH" />
                <el-option label="血气PO2" value="PO2" />
                <el-option label="血气PCO2" value="PCO2" />
                <el-option label="血乳酸" value="LAC" />
                <el-option label="肌钙蛋白" value="cTnI" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="危急值" prop="criticalValue">
              <el-input v-model="formData.criticalValue" placeholder="请输入检测值">
                <template #append>{{ formData.unit || '—' }}</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参考范围">
              <el-input v-model="formData.referenceRange" placeholder="如：3.5-5.5" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="偏离程度">
              <el-radio-group v-model="formData.deviation">
                <el-radio-button label="极高">极高</el-radio-button>
                <el-radio-button label="偏高">偏高</el-radio-button>
                <el-radio-button label="偏低">偏低</el-radio-button>
                <el-radio-button label="极低">极低</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">
          <el-icon><Phone /></el-icon> 报告信息
        </el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="报告状态" prop="status">
              <el-radio-group v-model="formData.status">
                <el-radio-button label="PENDING">待报告</el-radio-button>
                <el-radio-button label="REPORTED">已报告</el-radio-button>
                <el-radio-button label="CONFIRMED">已确认</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.status !== 'PENDING'">
            <el-form-item label="接收人" prop="receiver">
              <el-input v-model="formData.receiver" placeholder="请输入接收人姓名">
                <template #prefix>
                  <el-icon><UserFilled /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="formData.status !== 'PENDING'">
            <el-form-item label="报告时间">
              <el-date-picker
                v-model="formData.reportTime"
                type="datetime"
                placeholder="选择报告时间"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注说明">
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
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
            <el-icon><Check /></el-icon> 保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 电话报告弹窗 -->
    <el-dialog
      v-model="reportDialogVisible"
      title="危急值电话报告"
      width="500px"
      destroy-on-close
    >
      <div class="report-dialog-content" v-if="currentRow">
        <el-alert
          type="error"
          :closable="false"
          show-icon
          class="mb-3"
        >
          <template #title>
            <strong>危急值报告确认</strong>
          </template>
          <div>患者 {{ currentRow.patientName }} 的 {{ currentRow.testItemName }} 检测值为 {{ currentRow.criticalValue }} {{ currentRow.unit }}，已超出危急值范围！</div>
        </el-alert>
        
        <el-form :model="reportForm" label-width="90px">
          <el-form-item label="接收科室">
            <el-input v-model="currentRow.department" disabled />
          </el-form-item>
          <el-form-item label="接收人" required>
            <el-input v-model="reportForm.receiver" placeholder="请输入接收人姓名" />
          </el-form-item>
          <el-form-item label="接收人工号">
            <el-input v-model="reportForm.receiverId" placeholder="请输入工号" />
          </el-form-item>
          <el-form-item label="报告时间">
            <el-date-picker
              v-model="reportForm.reportTime"
              type="datetime"
              placeholder="选择报告时间"
              style="width: 100%"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
          <el-form-item label="报告方式">
            <el-checkbox-group v-model="reportForm.methods">
              <el-checkbox label="phone">电话</el-checkbox>
              <el-checkbox label="system">系统</el-checkbox>
              <el-checkbox label="sms">短信</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label="备注">
            <el-input
              v-model="reportForm.remarks"
              type="textarea"
              :rows="2"
              placeholder="其他需要记录的信息"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="reportDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="handleReportSubmit" :loading="reportLoading">
          <el-icon><Phone /></el-icon> 确认报告
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="危急值详情"
      width="650px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="currentRow">
        <el-descriptions-item label="患者姓名" :span="1">
          <strong>{{ currentRow.patientName }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="病历号" :span="1">
          {{ currentRow.patientId }}
        </el-descriptions-item>
        <el-descriptions-item label="科室/床号" :span="1">
          {{ currentRow.department }} {{ currentRow.bedNo ? '/ ' + currentRow.bedNo : '' }}
        </el-descriptions-item>
        <el-descriptions-item label="报告状态" :span="1">
          <el-tag :type="getStatusType(currentRow.status)" effect="dark" size="large">
            {{ statusLabels[currentRow.status] || currentRow.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="检验项目" :span="1">
          <el-tag type="danger" size="small" effect="plain">{{ currentRow.testItemName }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="项目代码" :span="1">
          {{ currentRow.testItemCode }}
        </el-descriptions-item>
        <el-descriptions-item label="危急值" :span="1">
          <span class="critical-value-highlight">{{ currentRow.criticalValue }} {{ currentRow.unit }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="参考范围" :span="1">
          {{ currentRow.referenceRange }}
        </el-descriptions-item>
        <el-descriptions-item label="偏离程度" :span="1">
          <el-tag :type="getDeviationType(currentRow.deviation)" effect="dark">
            {{ currentRow.deviation }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="检测时间" :span="1">
          {{ currentRow.testTime }}
        </el-descriptions-item>
        <el-descriptions-item label="检验人员" :span="1">
          {{ currentRow.reporter }}
        </el-descriptions-item>
        <el-descriptions-item label="报告时间" :span="1">
          {{ currentRow.reportTime || '—' }}
        </el-descriptions-item>
        <el-descriptions-item label="接收人" :span="1">
          {{ currentRow.receiver || '—' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ currentRow.remarks || '—' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="editFromDetail" v-if="currentRow">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
        <el-button 
          type="danger" 
          @click="openReportModal(currentRow)" 
          v-if="currentRow && currentRow.status === 'PENDING'"
        >
          <el-icon><Phone /></el-icon> 立即报告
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
  WarningFilled,
  ArrowLeft,
  Plus,
  Search,
  RefreshRight,
  Download,
  DocumentChecked,
  Document,
  List,
  View,
  Edit,
  Check,
  User,
  UserFilled,
  Bell,
  Phone,
  CircleCheck,
  Warning,
  FirstAidKit
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface CriticalValue {
  id: number
  patientName: string
  patientId: string
  department: string
  bedNo?: string
  testItemCode: string
  testItemName: string
  criticalValue: string
  unit: string
  referenceRange: string
  deviation: string
  status: 'PENDING' | 'REPORTED' | 'CONFIRMED'
  testTime: string
  reportTime?: string
  reporter: string
  receiver?: string
  remarks?: string
}

interface Statistics {
  total: number
  pending: number
  reported: number
  confirmed: number
}

// ==================== 常量定义 ====================
const statusLabels: Record<string, string> = {
  'PENDING': '待报告',
  'REPORTED': '已报告',
  'CONFIRMED': '已确认'
}

const testItemMap: Record<string, { name: string; unit: string; range: string }> = {
  'K': { name: '血钾', unit: 'mmol/L', range: '3.5-5.5' },
  'Na': { name: '血钠', unit: 'mmol/L', range: '136-145' },
  'GLU': { name: '血糖', unit: 'mmol/L', range: '3.9-6.1' },
  'HGB': { name: '血红蛋白', unit: 'g/L', range: 'M:130-175 F:115-150' },
  'WBC': { name: '白细胞', unit: '×10⁹/L', range: '4.0-10.0' },
  'PLT': { name: '血小板', unit: '×10⁹/L', range: '100-300' },
  'PT': { name: '凝血酶原时间', unit: 's', range: '11-14' },
  'APTT': { name: '活化部分凝血活酶时间', unit: 's', range: '25-37' },
  'PH': { name: '血气pH', unit: '', range: '7.35-7.45' },
  'PO2': { name: '血气PO2', unit: 'mmHg', range: '80-100' },
  'PCO2': { name: '血气PCO2', unit: 'mmHg', range: '35-45' },
  'LAC': { name: '血乳酸', unit: 'mmol/L', range: '0.5-1.6' },
  'cTnI': { name: '肌钙蛋白', unit: 'ng/L', range: '<26' }
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const reportDialogVisible = ref(false)
const reportLoading = ref(false)
const dialogTitle = ref('新增危急值')
const formRef = ref<FormInstance>()
const currentRow = ref<CriticalValue | null>(null)
const isEdit = ref(false)

// 统计数据
const statistics = reactive<Statistics>({
  total: 0,
  pending: 0,
  reported: 0,
  confirmed: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  testItem: '',
  dateRange: [] as string[]
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 表单数据
const formData = reactive<Partial<CriticalValue>>({
  patientName: '',
  patientId: '',
  department: '',
  bedNo: '',
  testItemCode: '',
  testItemName: '',
  criticalValue: '',
  unit: '',
  referenceRange: '',
  deviation: '极高',
  status: 'PENDING',
  reporter: '张检验师',
  remarks: ''
})

// 报告表单
const reportForm = reactive({
  receiver: '',
  receiverId: '',
  reportTime: '',
  methods: ['phone'] as string[],
  remarks: ''
})

// 表单校验规则
const formRules: FormRules = {
  patientName: [
    { required: true, message: '请输入患者姓名', trigger: 'blur' }
  ],
  patientId: [
    { required: true, message: '请输入病历号', trigger: 'blur' }
  ],
  department: [
    { required: true, message: '请选择科室', trigger: 'change' }
  ],
  testItemCode: [
    { required: true, message: '请选择检验项目', trigger: 'change' }
  ],
  criticalValue: [
    { required: true, message: '请输入危急值', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择报告状态', trigger: 'change' }
  ],
  receiver: [
    { required: true, message: '请输入接收人', trigger: 'blur' }
  ]
}

// 危急值列表
const criticalValueList = ref<CriticalValue[]>([])

// ==================== Mock数据 ====================
const generateMockData = (): CriticalValue[] => {
  const mockData: CriticalValue[] = [
    {
      id: 1,
      patientName: '王大伟',
      patientId: 'M202403001',
      department: '急诊科',
      bedNo: '抢救1床',
      testItemCode: 'K',
      testItemName: '血钾',
      criticalValue: '6.8',
      unit: 'mmol/L',
      referenceRange: '3.5-5.5',
      deviation: '极高',
      status: 'PENDING',
      testTime: '2024-03-15 09:23:15',
      reporter: '李检验',
      remarks: '患者意识模糊，需立即处理'
    },
    {
      id: 2,
      patientName: '李秀英',
      patientId: 'M202403002',
      department: 'ICU',
      bedNo: 'ICU-08',
      testItemCode: 'GLU',
      testItemName: '血糖',
      criticalValue: '1.8',
      unit: 'mmol/L',
      referenceRange: '3.9-6.1',
      deviation: '极低',
      status: 'REPORTED',
      testTime: '2024-03-15 08:45:30',
      reportTime: '2024-03-15 08:52:10',
      reporter: '王检验',
      receiver: '刘医生',
      remarks: '已电话报告ICU值班医生'
    },
    {
      id: 3,
      patientName: '张建国',
      patientId: 'M202403003',
      department: '心内科',
      bedNo: '1206',
      testItemCode: 'cTnI',
      testItemName: '肌钙蛋白',
      criticalValue: '5200',
      unit: 'ng/L',
      referenceRange: '<26',
      deviation: '极高',
      status: 'CONFIRMED',
      testTime: '2024-03-15 07:30:00',
      reportTime: '2024-03-15 07:38:25',
      reporter: '赵检验',
      receiver: '陈主任',
      remarks: '急性心梗，已启动绿色通道'
    },
    {
      id: 4,
      patientName: '刘美华',
      patientId: 'M202403004',
      department: '血液科',
      bedNo: '1503',
      testItemCode: 'PLT',
      testItemName: '血小板',
      criticalValue: '8',
      unit: '×10⁹/L',
      referenceRange: '100-300',
      deviation: '极低',
      status: 'PENDING',
      testTime: '2024-03-15 10:15:45',
      reporter: '孙检验',
      remarks: ''
    },
    {
      id: 5,
      patientName: '陈志强',
      patientId: 'M202403005',
      department: '肾内科',
      bedNo: '802',
      testItemCode: 'K',
      testItemName: '血钾',
      criticalValue: '7.2',
      unit: 'mmol/L',
      referenceRange: '3.5-5.5',
      deviation: '极高',
      status: 'CONFIRMED',
      testTime: '2024-03-15 06:20:10',
      reportTime: '2024-03-15 06:28:00',
      reporter: '周检验',
      receiver: '吴医生',
      remarks: '尿毒症合并高钾血症，已紧急透析'
    },
    {
      id: 6,
      patientName: '赵小红',
      patientId: 'M202403006',
      department: '妇产科',
      bedNo: '待产室',
      testItemCode: 'HGB',
      testItemName: '血红蛋白',
      criticalValue: '52',
      unit: 'g/L',
      referenceRange: '115-150',
      deviation: '极低',
      status: 'REPORTED',
      testTime: '2024-03-15 09:00:30',
      reportTime: '2024-03-15 09:08:45',
      reporter: '钱检验',
      receiver: '郑医生',
      remarks: '产后大出血，已备血'
    },
    {
      id: 7,
      patientName: '周明德',
      patientId: 'M202403007',
      department: 'ICU',
      bedNo: 'ICU-03',
      testItemCode: 'PH',
      testItemName: '血气pH',
      criticalValue: '7.12',
      unit: '',
      referenceRange: '7.35-7.45',
      deviation: '极低',
      status: 'CONFIRMED',
      testTime: '2024-03-15 05:45:20',
      reportTime: '2024-03-15 05:52:00',
      reporter: '马检验',
      receiver: '黄主任',
      remarks: '严重酸中毒，已调整呼吸机参数'
    },
    {
      id: 8,
      patientName: '吴淑芬',
      patientId: 'M202403008',
      department: '呼吸内科',
      bedNo: '1105',
      testItemCode: 'PO2',
      testItemName: '血气PO2',
      criticalValue: '42',
      unit: 'mmHg',
      referenceRange: '80-100',
      deviation: '极低',
      status: 'PENDING',
      testTime: '2024-03-15 10:30:15',
      reporter: '林检验',
      remarks: ''
    },
    {
      id: 9,
      patientName: '郑国强',
      patientId: 'M202403009',
      department: '普外科',
      bedNo: '906',
      testItemCode: 'APTT',
      testItemName: '活化部分凝血活酶时间',
      criticalValue: '89',
      unit: 's',
      referenceRange: '25-37',
      deviation: '极高',
      status: 'REPORTED',
      testTime: '2024-03-15 08:10:00',
      reportTime: '2024-03-15 08:18:30',
      reporter: '何检验',
      receiver: '冯医生',
      remarks: '术前凝血功能异常，已申请会诊'
    },
    {
      id: 10,
      patientName: '黄丽华',
      patientId: 'M202403010',
      department: '儿科',
      bedNo: '儿科-12',
      testItemCode: 'Na',
      testItemName: '血钠',
      criticalValue: '118',
      unit: 'mmol/L',
      referenceRange: '136-145',
      deviation: '极低',
      status: 'CONFIRMED',
      testTime: '2024-03-15 07:00:00',
      reportTime: '2024-03-15 07:08:15',
      reporter: '徐检验',
      receiver: '杨医生',
      remarks: '婴儿腹泻脱水，已补液治疗'
    },
    {
      id: 11,
      patientName: '何建国',
      patientId: 'M202403011',
      department: '急诊科',
      bedNo: '抢救2床',
      testItemCode: 'LAC',
      testItemName: '血乳酸',
      criticalValue: '8.5',
      unit: 'mmol/L',
      referenceRange: '0.5-1.6',
      deviation: '极高',
      status: 'PENDING',
      testTime: '2024-03-15 10:45:00',
      reporter: '朱检验',
      remarks: '疑似脓毒症休克'
    },
    {
      id: 12,
      patientName: '林小芳',
      patientId: 'M202403012',
      department: '血液科',
      bedNo: '1601',
      testItemCode: 'WBC',
      testItemName: '白细胞',
      criticalValue: '0.8',
      unit: '×10⁹/L',
      referenceRange: '4.0-10.0',
      deviation: '极低',
      status: 'CONFIRMED',
      testTime: '2024-03-15 06:50:20',
      reportTime: '2024-03-15 06:58:00',
      reporter: '高检验',
      receiver: '谢主任',
      remarks: '化疗后骨髓抑制，已保护性隔离'
    }
  ]
  return mockData
}

// ==================== 方法 ====================
// 初始化数据
const initData = () => {
  const allData = generateMockData()
  criticalValueList.value = allData.slice((pagination.current - 1) * pagination.size, pagination.current * pagination.size)
  pagination.total = allData.length
  updateStatistics(allData)
}

// 更新统计数据
const updateStatistics = (data: CriticalValue[]) => {
  statistics.total = data.length
  statistics.pending = data.filter(item => item.status === 'PENDING').length
  statistics.reported = data.filter(item => item.status === 'REPORTED').length
  statistics.confirmed = data.filter(item => item.status === 'CONFIRMED').length
}

// 获取状态类型
const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'PENDING': 'danger',
    'REPORTED': 'warning',
    'CONFIRMED': 'success'
  }
  return typeMap[status] || 'info'
}

// 获取偏离程度类型
const getDeviationType = (deviation: string): string => {
  if (deviation.includes('极高') || deviation.includes('极低')) return 'danger'
  if (deviation.includes('高') || deviation.includes('低')) return 'warning'
  return 'info'
}

// 获取紧急程度标签
const getUrgencyLabel = (row: CriticalValue): string => {
  if (row.status === 'PENDING') return '紧急'
  if (row.status === 'REPORTED') return '已报'
  return '已处理'
}

// 获取紧急程度样式
const getUrgencyClass = (row: CriticalValue): string => {
  if (row.status === 'PENDING') return 'urgency-critical'
  if (row.status === 'REPORTED') return 'urgency-warning'
  return 'urgency-normal'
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
  searchForm.testItem = ''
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
      item.patientName.toLowerCase().includes(keyword) ||
      item.patientId.toLowerCase().includes(keyword)
    )
  }
  
  if (searchForm.status) {
    allData = allData.filter(item => item.status === searchForm.status)
  }
  
  if (searchForm.testItem) {
    allData = allData.filter(item => item.testItemCode === searchForm.testItem)
  }
  
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    allData = allData.filter(item => 
      item.testTime >= searchForm.dateRange[0] && 
      item.testTime <= searchForm.dateRange[1]
    )
  }
  
  pagination.total = allData.length
  criticalValueList.value = allData.slice((pagination.current - 1) * pagination.size, pagination.current * pagination.size)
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
  dialogTitle.value = '新增危急值'
  resetForm()
  dialogVisible.value = true
}

// 打开编辑弹窗
const openEditModal = (row: CriticalValue) => {
  isEdit.value = true
  dialogTitle.value = '编辑危急值'
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 打开报告弹窗
const openReportModal = (row: CriticalValue) => {
  currentRow.value = row
  reportForm.receiver = ''
  reportForm.receiverId = ''
  reportForm.reportTime = new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
  reportForm.methods = ['phone']
  reportForm.remarks = ''
  reportDialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    patientName: '',
    patientId: '',
    department: '',
    bedNo: '',
    testItemCode: '',
    testItemName: '',
    criticalValue: '',
    unit: '',
    referenceRange: '',
    deviation: '极高',
    status: 'PENDING',
    reporter: '张检验师',
    receiver: '',
    remarks: ''
  })
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      
      // 自动填充检验项目名称、单位、参考范围
      if (formData.testItemCode && testItemMap[formData.testItemCode]) {
        const item = testItemMap[formData.testItemCode]
        formData.testItemName = item.name
        formData.unit = item.unit
        formData.referenceRange = item.range
      }
      
      setTimeout(() => {
        if (isEdit.value && formData.id) {
          const index = criticalValueList.value.findIndex(item => item.id === formData.id)
          if (index > -1) {
            criticalValueList.value[index] = { ...criticalValueList.value[index], ...formData } as CriticalValue
          }
          ElMessage.success('修改成功')
        } else {
          const newItem: CriticalValue = {
            id: Date.now(),
            ...formData as CriticalValue,
            testTime: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
          }
          criticalValueList.value.unshift(newItem)
          pagination.total++
          statistics.total++
          if (newItem.status === 'PENDING') statistics.pending++
          else if (newItem.status === 'REPORTED') statistics.reported++
          else if (newItem.status === 'CONFIRMED') statistics.confirmed++
          ElMessage.success('新增成功')
        }
        submitLoading.value = false
        dialogVisible.value = false
      }, 500)
    }
  })
}

// 提交报告
const handleReportSubmit = () => {
  if (!reportForm.receiver) {
    ElMessage.warning('请输入接收人姓名')
    return
  }
  
  reportLoading.value = true
  setTimeout(() => {
    if (currentRow.value) {
      currentRow.value.status = 'REPORTED'
      currentRow.value.receiver = reportForm.receiver
      currentRow.value.reportTime = reportForm.reportTime
      
      const index = criticalValueList.value.findIndex(item => item.id === currentRow.value?.id)
      if (index > -1) {
        criticalValueList.value[index] = { ...currentRow.value }
      }
      
      statistics.pending--
      statistics.reported++
      
      ElMessage.success('危急值报告成功')
    }
    reportLoading.value = false
    reportDialogVisible.value = false
  }, 500)
}

// 查看详情
const viewDetail = (row: CriticalValue) => {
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
// 红色渐变主题 - 危急值专用
$primary-red: #dc2626;
$primary-red-dark: #b91c1c;
$bg-color: #f8fafc;
$card-bg: #ffffff;

.critical-value-management-page {
  min-height: 100vh;
  background: $bg-color;

  // 页面头部 - 红色渐变
  .page-header {
    background: linear-gradient(135deg, $primary-red 0%, $primary-red-dark 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4px 6px -1px rgba(220, 38, 38, 0.3);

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
        
        .pulse-icon {
          animation: pulse 2s infinite;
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
        color: $primary-red-dark;
        border-color: white;
      }
    }

    .btn-action {
      background: #ffffff;
      color: $primary-red;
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

  // CNAS条款提示 - 红色主题
  .alert-clause {
    background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
    border: 1px solid #fca5a5;
    border-radius: 8px;
    
    :deep(.el-alert__title) {
      color: $primary-red;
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

    // 危险色（红色）- 危急值专用
    &.stat-danger {
      border-left-color: #dc2626;
      .stat-icon {
        background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
        color: #dc2626;
      }
      .stat-value {
        color: #dc2626;
      }
    }

    // 警告色（橙色）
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

    // 主色（蓝色）
    &.stat-primary {
      border-left-color: #3b82f6;
      .stat-icon {
        background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
        color: #3b82f6;
      }
      .stat-value {
        color: #3b82f6;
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
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .patient-id {
        font-size: 0.8rem;
        color: #64748b;
        margin-top: 2px;
      }
      .patient-dept {
        font-size: 0.8rem;
        color: #94a3b8;
        margin-top: 2px;
      }
    }

    // 检验项目
    .test-item {
      .test-item-code {
        font-size: 0.75rem;
        color: #94a3b8;
        margin-top: 2px;
      }
    }

    // 危急值
    .critical-value {
      .value {
        font-size: 1.25rem;
        font-weight: 700;
        color: #dc2626;
      }
      .unit {
        font-size: 0.8rem;
        color: #94a3b8;
        margin-left: 4px;
      }
    }
    .reference-range {
      font-size: 0.75rem;
      color: #64748b;
      margin-top: 2px;
    }

    // 时间信息
    .time-info {
      .reporter {
        font-size: 0.8rem;
        color: #94a3b8;
        margin-top: 2px;
      }
    }

    // 接收人信息
    .receiver-info {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      color: #475569;
    }

    // 紧急程度徽章
    .urgency-badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;

      &.urgency-critical {
        background: #fee2e2;
        color: #dc2626;
        border: 1px solid #fecaca;
      }
      &.urgency-warning {
        background: #fef3c7;
        color: #d97706;
        border: 1px solid #fde68a;
      }
      &.urgency-normal {
        background: #d1fae5;
        color: #059669;
        border: 1px solid #a7f3d0;
      }
    }

    // 状态标签
    .status-tag {
      .el-icon {
        margin-right: 4px;
      }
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

  // 弹窗样式 - 红色主题
  :deep(.el-dialog) {
    border-radius: 12px;
    overflow: hidden;
    
    .el-dialog__header {
      background: linear-gradient(135deg, $primary-red 0%, $primary-red-dark 100%);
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
    color: $primary-red;
    background: white;
    padding: 0 12px;
    
    .el-icon {
      font-size: 1rem;
    }
  }

  // 详情页危急值高亮
  .critical-value-highlight {
    font-size: 1.5rem;
    font-weight: 700;
    color: #dc2626;
  }

  // 报告弹窗内容
  .report-dialog-content {
    padding: 0 1rem;
  }

  // 动画
  @keyframes pulse {
    0% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(1.1);
      opacity: 0.8;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }

  .pulse {
    animation: pulse 2s infinite;
  }

  @keyframes rotate {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .rotate {
    animation: rotate 2s linear infinite;
  }

  // 工具类
  .d-flex {
    display: flex;
  }

  .align-items-start {
    align-items: flex-start;
  }

  .me-1 { margin-right: 0.25rem; }
  .me-2 { margin-right: 0.5rem; }
  .mt-1 { margin-top: 0.25rem; }
  .mt-3 { margin-top: 1rem; }
  .mb-3 { margin-bottom: 1rem; }
  .mb-4 { margin-bottom: 1.5rem; }
  .ms-2 { margin-left: 0.5rem; }
  .mx-4 { margin-left: 1.5rem; margin-right: 1.5rem; }
  .p-4 { padding: 1.5rem; }
  .text-end { text-align: right; }
  .text-muted { color: #6b7280; }
  .small { font-size: 0.875rem; }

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
