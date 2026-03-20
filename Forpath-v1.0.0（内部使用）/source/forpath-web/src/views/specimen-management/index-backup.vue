<template>
  <div class="specimen-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Box /></el-icon> 7.2 检验前过程</h3>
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
              <strong>7.2 检验前过程</strong> 实验室应建立和实施样本采集、标识、处理和追踪的全过程管理，确保样本完整性和可追溯性。样本采集前应进行患者身份确认，采集后应立即进行唯一性标识。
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
            <el-input
              v-model="searchForm.pathologyNo"
              placeholder="病理号..."
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Document /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-input
              v-model="searchForm.patientName"
              placeholder="患者姓名..."
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.specimenType" placeholder="样本类型" clearable @change="handleSearch" style="width: 100%">
              <el-option label="全部类型" value="" />
              <el-option label="组织活检" value="BIOPSY" />
              <el-option label="手术切除" value="RESECTION" />
              <el-option label="细胞学" value="CYTOLOGY" />
              <el-option label="术中冰冻" value="FROZEN" />
              <el-option label="骨髓穿刺" value="BONE_MARROW" />
              <el-option label="体液" value="FLUID" />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4">
            <el-select v-model="searchForm.status" placeholder="流程状态" clearable @change="handleSearch" style="width: 100%">
              <el-option label="全部状态" value="" />
              <el-option label="待接收" value="PENDING">
                <span class="badge badge-pending">待接收</span>
              </el-option>
              <el-option label="已接收" value="RECEIVED">
                <span class="badge badge-received">已接收</span>
              </el-option>
              <el-option label="处理中" value="PROCESSING">
                <span class="badge badge-processing">处理中</span>
              </el-option>
              <el-option label="诊断中" value="DIAGNOSING">
                <span class="badge badge-diagnosing">诊断中</span>
              </el-option>
              <el-option label="已报告" value="REPORTED">
                <span class="badge badge-reported">已报告</span>
              </el-option>
              <el-option label="已拒收" value="REJECTED">
                <span class="badge badge-rejected">已拒收</span>
              </el-option>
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
          <el-col :xs="24" :sm="12" :md="3" class="text-end">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="handleReset">
              <el-icon><Refresh /></el-icon>
            </el-button>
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
        
        <el-table
          :data="specimenList"
          class="table-modern"
          v-loading="loading"
          stripe
          border
          highlight-current-row
        >
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column prop="pathologyNo" label="病理号" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="pathology-no">{{ row.pathologyNo }}</span>
            </template>
          </el-table-column>
          <el-table-column label="患者信息" min-width="160">
            <template #default="{ row }">
              <div class="patient-info">
                <el-avatar :size="32" class="patient-avatar">
                  {{ row.patientName.charAt(0) }}
                </el-avatar>
                <div class="patient-details">
                  <div class="patient-name">{{ row.patientName }}</div>
                  <div class="patient-id">ID: {{ row.patientId }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="specimenType" label="样本类型" width="100" align="center">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" class="specimen-type-tag">
                {{ specimenTypeLabels[row.specimenType] || row.specimenType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="specimenSite" label="取材部位" min-width="100" show-overflow-tooltip />
          <el-table-column prop="clinicalDiagnosis" label="临床诊断" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="clinical-text">{{ row.clinicalDiagnosis || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="流程状态" width="100" align="center" fixed="right">
            <template #default="{ row }">
              <span :class="['badge', `badge-${getStatusClass(row.status)}`]">
                {{ statusLabels[row.status] || row.status }}
              </span>
            </template>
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
              <el-button size="small" type="primary" plain @click="viewDetail(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button 
                v-if="row.status === 'PENDING'" 
                size="small" 
                type="success" 
                plain 
                @click="openReceiveModal(row)"
              >
                <el-icon><Check /></el-icon> 接收
              </el-button>
              <el-button v-else size="small" type="success" plain @click="handleEdit(row)">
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

    <!-- 登记样本弹窗 (Create) -->
    <el-dialog
      v-model="createDialogVisible"
      title="登记样本"
      width="800px"
      destroy-on-close
      :close-on-click-modal="false"
      class="modal-primary"
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createFormRules"
        label-width="100px"
        label-position="right"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="病理号" prop="pathologyNo">
              <el-input v-model="createForm.pathologyNo" placeholder="如：P2024-00123" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样本条码" prop="barcode">
              <el-input v-model="createForm.barcode" placeholder="扫描或输入样本条码">
                <template #append>
                  <el-button><el-icon><FullScreen /></el-icon></el-button>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="患者姓名" prop="patientName">
              <el-input v-model="createForm.patientName" placeholder="患者姓名">
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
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
                <el-option label="组织活检" value="BIOPSY" />
                <el-option label="手术切除" value="RESECTION" />
                <el-option label="细胞学" value="CYTOLOGY" />
                <el-option label="术中冰冻" value="FROZEN" />
                <el-option label="骨髓穿刺" value="BONE_MARROW" />
                <el-option label="体液" value="FLUID" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="取材部位" prop="specimenSite">
              <el-input v-model="createForm.specimenSite" placeholder="如：胃窦" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="样本数量">
              <el-input-number v-model="createForm.quantity" :min="1" :max="20" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送检科室" prop="department">
              <el-select v-model="createForm.department" placeholder="请选择" style="width: 100%">
                <el-option label="消化内科" value="消化内科" />
                <el-option label="呼吸内科" value="呼吸内科" />
                <el-option label="普外科" value="普外科" />
                <el-option label="妇科" value="妇科" />
                <el-option label="泌尿外科" value="泌尿外科" />
                <el-option label="肿瘤科" value="肿瘤科" />
                <el-option label="胸外科" value="胸外科" />
                <el-option label="其他" value="其他" />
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
              <el-date-picker 
                v-model="createForm.collectionTime" 
                type="datetime" 
                placeholder="选择采集时间"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="固定时间" prop="fixationTime">
              <el-date-picker 
                v-model="createForm.fixationTime" 
                type="datetime" 
                placeholder="选择固定时间"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="临床诊断" prop="clinicalDiagnosis">
          <el-input 
            v-model="createForm.clinicalDiagnosis" 
            type="textarea" 
            :rows="2" 
            placeholder="临床诊断信息"
          />
        </el-form-item>
        <el-form-item label="病史摘要" prop="clinicalHistory">
          <el-input 
            v-model="createForm.clinicalHistory" 
            type="textarea" 
            :rows="2" 
            placeholder="患者病史摘要"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input 
            v-model="createForm.remarks" 
            type="textarea" 
            :rows="2" 
            placeholder="其他备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="createDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleCreateSubmit" :loading="submitLoading">
            <el-icon><CircleCheck /></el-icon> 保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 样本接收弹窗 (Receive) -->
    <el-dialog
      v-model="receiveDialogVisible"
      title="样本接收"
      width="600px"
      destroy-on-close
      :close-on-click-modal="false"
      class="modal-success"
    >
      <el-alert
        v-if="currentSpecimen"
        :title="`病理号: ${currentSpecimen.pathologyNo}`"
        type="success"
        :closable="false"
        class="mb-4"
      >
        <div>患者: {{ currentSpecimen.patientName }} | 样本类型: {{ specimenTypeLabels[currentSpecimen.specimenType] }}</div>
      </el-alert>
      <el-form
        ref="receiveFormRef"
        :model="receiveForm"
        :rules="receiveFormRules"
        label-width="100px"
      >
        <el-form-item label="接收人" prop="receiver">
          <el-select v-model="receiveForm.receiver" placeholder="请选择接收人" style="width: 100%">
            <el-option label="张技术员" value="张技术员" />
            <el-option label="李技术员" value="李技术员" />
            <el-option label="王技术员" value="王技术员" />
            <el-option label="赵技术员" value="赵技术员" />
          </el-select>
        </el-form-item>
        <el-form-item label="接收时间" prop="receiveTime">
          <el-date-picker 
            v-model="receiveForm.receiveTime" 
            type="datetime" 
            placeholder="选择接收时间"
            style="width: 100%"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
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
          <el-input 
            v-model="receiveForm.remarks" 
            type="textarea" 
            :rows="2" 
            placeholder="接收备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="receiveDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleReceiveSubmit" :loading="submitLoading">
            <el-icon><CircleCheck /></el-icon> 确认接收
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 样本详情弹窗 (Detail) -->
    <el-dialog
      v-model="detailDialogVisible"
      title="样本详情"
      width="700px"
      destroy-on-close
      class="modal-info"
    >
      <el-descriptions :column="2" border v-if="currentSpecimen">
        <el-descriptions-item label="病理号" :span="1">
          <strong>{{ currentSpecimen.pathologyNo }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="样本条码" :span="1">
          {{ currentSpecimen.barcode }}
        </el-descriptions-item>
        <el-descriptions-item label="患者姓名" :span="1">
          {{ currentSpecimen.patientName }}
        </el-descriptions-item>
        <el-descriptions-item label="患者ID" :span="1">
          {{ currentSpecimen.patientId }}
        </el-descriptions-item>
        <el-descriptions-item label="样本类型" :span="1">
          <el-tag size="small" effect="plain">
            {{ specimenTypeLabels[currentSpecimen.specimenType] || currentSpecimen.specimenType }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="流程状态" :span="1">
          <span :class="['badge', `badge-${getStatusClass(currentSpecimen.status)}`]">
            {{ statusLabels[currentSpecimen.status] || currentSpecimen.status }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="取材部位" :span="2">
          {{ currentSpecimen.specimenSite || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="送检科室" :span="1">
          {{ currentSpecimen.department || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="送检医生" :span="1">
          {{ currentSpecimen.doctor || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="采集时间" :span="1">
          {{ currentSpecimen.collectionTime || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="固定时间" :span="1">
          {{ currentSpecimen.fixationTime || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="接收时间" :span="1">
          {{ currentSpecimen.receiveTime || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="接收人" :span="1">
          {{ currentSpecimen.receiver || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="临床诊断" :span="2">
          {{ currentSpecimen.clinicalDiagnosis || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="病史摘要" :span="2">
          {{ currentSpecimen.clinicalHistory || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ currentSpecimen.remarks || '-' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="printLabel">
          <el-icon><Printer /></el-icon> 打印标签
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
  Box,
  ArrowLeft,
  Refresh,
  Collection,
  Document,
  Search,
  Plus,
  View,
  Edit,
  Check,
  List,
  Timer,
  Loading,
  CircleCheck,
  CircleClose,
  FirstAidKit,
  User,
  FullScreen,
  Printer
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface Specimen {
  id: number
  barcode: string
  pathologyNo: string
  patientName: string
  patientId: string
  specimenType: 'BIOPSY' | 'RESECTION' | 'CYTOLOGY' | 'FROZEN' | 'BONE_MARROW' | 'FLUID'
  specimenSite: string
  quantity: number
  status: 'PENDING' | 'RECEIVED' | 'PROCESSING' | 'DIAGNOSING' | 'REPORTED' | 'REJECTED'
  department: string
  doctor: string
  collectionTime: string
  fixationTime: string
  receiveTime: string
  receiver: string
  clinicalDiagnosis: string
  clinicalHistory: string
  remarks: string
}

interface Statistics {
  total: number
  pending: number
  processing: number
  diagnosing: number
  reported: number
  rejected: number
}

// ==================== 常量定义 ====================
const statusLabels: Record<string, string> = {
  'PENDING': '待接收',
  'RECEIVED': '已接收',
  'PROCESSING': '处理中',
  'DIAGNOSING': '诊断中',
  'REPORTED': '已报告',
  'REJECTED': '已拒收'
}

const specimenTypeLabels: Record<string, string> = {
  'BIOPSY': '组织活检',
  'RESECTION': '手术切除',
  'CYTOLOGY': '细胞学',
  'FROZEN': '术中冰冻',
  'BONE_MARROW': '骨髓穿刺',
  'FLUID': '体液'
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const submitLoading = ref(false)
const createDialogVisible = ref(false)
const receiveDialogVisible = ref(false)
const detailDialogVisible = ref(false)
const createFormRef = ref<FormInstance>()
const receiveFormRef = ref<FormInstance>()
const currentSpecimen = ref<Specimen | null>(null)

// 统计数据
const statistics = reactive<Statistics>({
  total: 0,
  pending: 0,
  processing: 0,
  diagnosing: 0,
  reported: 0,
  rejected: 0
})

// 搜索表单
const searchForm = reactive({
  pathologyNo: '',
  patientName: '',
  specimenType: '',
  status: '',
  dateRange: [] as string[]
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 样本列表
const specimenList = ref<Specimen[]>([])

// 登记样本表单
const createForm = reactive({
  barcode: '',
  pathologyNo: '',
  patientName: '',
  patientId: '',
  specimenType: 'BIOPSY',
  specimenSite: '',
  quantity: 1,
  department: '',
  doctor: '',
  collectionTime: '',
  fixationTime: '',
  clinicalDiagnosis: '',
  clinicalHistory: '',
  remarks: ''
})

// 登记表单校验规则
const createFormRules: FormRules = {
  pathologyNo: [{ required: true, message: '请输入病理号', trigger: 'blur' }],
  barcode: [{ required: true, message: '请输入样本条码', trigger: 'blur' }],
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  patientId: [{ required: true, message: '请输入患者ID', trigger: 'blur' }],
  specimenType: [{ required: true, message: '请选择样本类型', trigger: 'change' }],
  specimenSite: [{ required: true, message: '请输入取材部位', trigger: 'blur' }],
  department: [{ required: true, message: '请选择送检科室', trigger: 'change' }],
  doctor: [{ required: true, message: '请输入送检医生', trigger: 'blur' }]
}

// 接收表单
const receiveForm = reactive({
  receiver: '',
  receiveTime: '',
  specimenCondition: '合格',
  rejectReason: '',
  remarks: ''
})

// 接收表单校验规则
const receiveFormRules: FormRules = {
  receiver: [{ required: true, message: '请选择接收人', trigger: 'change' }],
  receiveTime: [{ required: true, message: '请选择接收时间', trigger: 'change' }],
  rejectReason: [{ required: true, message: '请选择拒收原因', trigger: 'change', 
    validator: (rule, value, callback) => {
      if (receiveForm.specimenCondition === '不合格' && !value) {
        callback(new Error('请选择拒收原因'))
      } else {
        callback()
      }
    }
  }]
}

// ==================== Mock数据 ====================
const generateMockData = (): Specimen[] => {
  const mockData: Specimen[] = [
    {
      id: 1,
      barcode: 'SP202400001',
      pathologyNo: 'P2024-00001',
      patientName: '张伟',
      patientId: 'P123456',
      specimenType: 'BIOPSY',
      specimenSite: '胃窦',
      quantity: 2,
      status: 'PENDING',
      department: '消化内科',
      doctor: '李医生',
      collectionTime: '2024-03-15 09:30:00',
      fixationTime: '2024-03-15 09:45:00',
      receiveTime: '',
      receiver: '',
      clinicalDiagnosis: '慢性胃炎伴糜烂，待病理确诊',
      clinicalHistory: '患者上腹部隐痛2月，伴反酸嗳气',
      remarks: ''
    },
    {
      id: 2,
      barcode: 'SP202400002',
      pathologyNo: 'P2024-00002',
      patientName: '王芳',
      patientId: 'P123457',
      specimenType: 'RESECTION',
      specimenSite: '右肺上叶',
      quantity: 1,
      status: 'RECEIVED',
      department: '胸外科',
      doctor: '张主任',
      collectionTime: '2024-03-15 10:00:00',
      fixationTime: '2024-03-15 10:30:00',
      receiveTime: '2024-03-15 11:00:00',
      receiver: '张技术员',
      clinicalDiagnosis: '右肺占位，考虑肺癌',
      clinicalHistory: '患者咳嗽咯血1月，CT示右肺上叶肿块',
      remarks: ''
    },
    {
      id: 3,
      barcode: 'SP202400003',
      pathologyNo: 'P2024-00003',
      patientName: '李明',
      patientId: 'P123458',
      specimenType: 'CYTOLOGY',
      specimenSite: '宫颈',
      quantity: 1,
      status: 'PROCESSING',
      department: '妇科',
      doctor: '刘医生',
      collectionTime: '2024-03-14 14:00:00',
      fixationTime: '2024-03-14 14:15:00',
      receiveTime: '2024-03-14 15:00:00',
      receiver: '李技术员',
      clinicalDiagnosis: '宫颈病变筛查',
      clinicalHistory: '体检发现宫颈异常',
      remarks: ''
    },
    {
      id: 4,
      barcode: 'SP202400004',
      pathologyNo: 'P2024-00004',
      patientName: '陈静',
      patientId: 'P123459',
      specimenType: 'FROZEN',
      specimenSite: '乳腺',
      quantity: 1,
      status: 'DIAGNOSING',
      department: '普外科',
      doctor: '王主任',
      collectionTime: '2024-03-15 08:00:00',
      fixationTime: '2024-03-15 08:10:00',
      receiveTime: '2024-03-15 08:15:00',
      receiver: '王技术员',
      clinicalDiagnosis: '右乳肿块，术中快速诊断',
      clinicalHistory: '右乳肿块3月，术中送检',
      remarks: '冰冻优先处理'
    },
    {
      id: 5,
      barcode: 'SP202400005',
      pathologyNo: 'P2024-00005',
      patientName: '刘强',
      patientId: 'P123460',
      specimenType: 'BIOPSY',
      specimenSite: '结肠',
      quantity: 3,
      status: 'REPORTED',
      department: '消化内科',
      doctor: '赵医生',
      collectionTime: '2024-03-10 09:00:00',
      fixationTime: '2024-03-10 09:30:00',
      receiveTime: '2024-03-10 10:00:00',
      receiver: '张技术员',
      clinicalDiagnosis: '结肠息肉',
      clinicalHistory: '便血1周，肠镜发现多发息肉',
      remarks: ''
    },
    {
      id: 6,
      barcode: 'SP202400006',
      pathologyNo: 'P2024-00006',
      patientName: '赵丽',
      patientId: 'P123461',
      specimenType: 'BONE_MARROW',
      specimenSite: '髂骨',
      quantity: 1,
      status: 'REJECTED',
      department: '血液科',
      doctor: '孙主任',
      collectionTime: '2024-03-15 11:00:00',
      fixationTime: '',
      receiveTime: '',
      receiver: '',
      clinicalDiagnosis: '疑似白血病',
      clinicalHistory: '发热伴出血倾向',
      remarks: '样本标识不清，拒收'
    },
    {
      id: 7,
      barcode: 'SP202400007',
      pathologyNo: 'P2024-00007',
      patientName: '周杰',
      patientId: 'P123462',
      specimenType: 'FLUID',
      specimenSite: '胸腔',
      quantity: 1,
      status: 'PENDING',
      department: '呼吸内科',
      doctor: '钱医生',
      collectionTime: '2024-03-15 13:00:00',
      fixationTime: '2024-03-15 13:30:00',
      receiveTime: '',
      receiver: '',
      clinicalDiagnosis: '胸腔积液待查',
      clinicalHistory: '呼吸困难1周，CT示胸腔积液',
      remarks: ''
    },
    {
      id: 8,
      barcode: 'SP202400008',
      pathologyNo: 'P2024-00008',
      patientName: '吴敏',
      patientId: 'P123463',
      specimenType: 'RESECTION',
      specimenSite: '甲状腺',
      quantity: 1,
      status: 'PROCESSING',
      department: '普外科',
      doctor: '郑主任',
      collectionTime: '2024-03-14 09:00:00',
      fixationTime: '2024-03-14 09:30:00',
      receiveTime: '2024-03-14 10:00:00',
      receiver: '赵技术员',
      clinicalDiagnosis: '甲状腺结节',
      clinicalHistory: '颈部肿块2年，近期增大',
      remarks: ''
    },
    {
      id: 9,
      barcode: 'SP202400009',
      pathologyNo: 'P2024-00009',
      patientName: '郑浩',
      patientId: 'P123464',
      specimenType: 'BIOPSY',
      specimenSite: '前列腺',
      quantity: 6,
      status: 'DIAGNOSING',
      department: '泌尿外科',
      doctor: '马医生',
      collectionTime: '2024-03-13 10:00:00',
      fixationTime: '2024-03-13 10:30:00',
      receiveTime: '2024-03-13 11:00:00',
      receiver: '李技术员',
      clinicalDiagnosis: '前列腺癌待排',
      clinicalHistory: 'PSA升高，MRI示前列腺异常信号',
      remarks: ''
    },
    {
      id: 10,
      barcode: 'SP202400010',
      pathologyNo: 'P2024-00010',
      patientName: '黄丽',
      patientId: 'P123465',
      specimenType: 'CYTOLOGY',
      specimenSite: '甲状腺',
      quantity: 1,
      status: 'REPORTED',
      department: '普外科',
      doctor: '冯医生',
      collectionTime: '2024-03-08 14:00:00',
      fixationTime: '2024-03-08 14:15:00',
      receiveTime: '2024-03-08 15:00:00',
      receiver: '王技术员',
      clinicalDiagnosis: '甲状腺结节细针穿刺',
      clinicalHistory: '体检发现甲状腺结节',
      remarks: ''
    }
  ]
  return mockData
}

// ==================== 方法 ====================
// 初始化数据
const initData = () => {
  const allData = generateMockData()
  specimenList.value = allData.slice((pagination.current - 1) * pagination.size, pagination.current * pagination.size)
  pagination.total = allData.length
  updateStatistics(allData)
}

// 更新统计数据
const updateStatistics = (data: Specimen[]) => {
  statistics.total = data.length
  statistics.pending = data.filter(item => item.status === 'PENDING').length
  statistics.processing = data.filter(item => item.status === 'PROCESSING').length
  statistics.diagnosing = data.filter(item => item.status === 'DIAGNOSING').length
  statistics.reported = data.filter(item => item.status === 'REPORTED').length
  statistics.rejected = data.filter(item => item.status === 'REJECTED').length
}

// 获取状态样式类名
const getStatusClass = (status: string): string => {
  const classMap: Record<string, string> = {
    'PENDING': 'pending',
    'RECEIVED': 'received',
    'PROCESSING': 'processing',
    'DIAGNOSING': 'diagnosing',
    'REPORTED': 'reported',
    'REJECTED': 'rejected'
  }
  return classMap[status] || 'pending'
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  filterData()
}

// 重置
const handleReset = () => {
  searchForm.pathologyNo = ''
  searchForm.patientName = ''
  searchForm.specimenType = ''
  searchForm.status = ''
  searchForm.dateRange = []
  pagination.current = 1
  initData()
}

// 筛选数据
const filterData = () => {
  let allData = generateMockData()
  
  if (searchForm.pathologyNo) {
    allData = allData.filter(item => item.pathologyNo.includes(searchForm.pathologyNo))
  }
  
  if (searchForm.patientName) {
    allData = allData.filter(item => item.patientName.includes(searchForm.patientName))
  }
  
  if (searchForm.specimenType) {
    allData = allData.filter(item => item.specimenType === searchForm.specimenType)
  }
  
  if (searchForm.status) {
    allData = allData.filter(item => item.status === searchForm.status)
  }
  
  pagination.total = allData.length
  specimenList.value = allData.slice((pagination.current - 1) * pagination.size, pagination.current * pagination.size)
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

// 打开登记样本弹窗
const openCreateModal = () => {
  Object.assign(createForm, {
    barcode: '',
    pathologyNo: `P${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`,
    patientName: '',
    patientId: '',
    specimenType: 'BIOPSY',
    specimenSite: '',
    quantity: 1,
    department: '',
    doctor: '',
    collectionTime: '',
    fixationTime: '',
    clinicalDiagnosis: '',
    clinicalHistory: '',
    remarks: ''
  })
  createDialogVisible.value = true
}

// 提交登记
const handleCreateSubmit = async () => {
  if (!createFormRef.value) return
  
  await createFormRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        ElMessage.success('样本登记成功')
        submitLoading.value = false
        createDialogVisible.value = false
        refreshData()
      }, 500)
    }
  })
}

// 打开接收弹窗
const openReceiveModal = (row: Specimen) => {
  currentSpecimen.value = row
  Object.assign(receiveForm, {
    receiver: '',
    receiveTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
    specimenCondition: '合格',
    rejectReason: '',
    remarks: ''
  })
  receiveDialogVisible.value = true
}

// 提交接收
const handleReceiveSubmit = async () => {
  if (!receiveFormRef.value) return
  
  await receiveFormRef.value.validate((valid) => {
    if (valid) {
      submitLoading.value = true
      setTimeout(() => {
        if (currentSpecimen.value) {
          if (receiveForm.specimenCondition === '不合格') {
            currentSpecimen.value.status = 'REJECTED'
            ElMessage.warning('样本已拒收')
          } else {
            currentSpecimen.value.status = 'RECEIVED'
            currentSpecimen.value.receiver = receiveForm.receiver
            currentSpecimen.value.receiveTime = receiveForm.receiveTime
            ElMessage.success('样本接收成功')
          }
        }
        submitLoading.value = false
        receiveDialogVisible.value = false
        refreshData()
      }, 500)
    }
  })
}

// 查看详情
const viewDetail = (row: Specimen) => {
  currentSpecimen.value = row
  detailDialogVisible.value = true
}

// 编辑
const handleEdit = (row: Specimen) => {
  currentSpecimen.value = row
  Object.assign(createForm, {
    barcode: row.barcode,
    pathologyNo: row.pathologyNo,
    patientName: row.patientName,
    patientId: row.patientId,
    specimenType: row.specimenType,
    specimenSite: row.specimenSite,
    quantity: row.quantity,
    department: row.department,
    doctor: row.doctor,
    collectionTime: row.collectionTime,
    fixationTime: row.fixationTime,
    clinicalDiagnosis: row.clinicalDiagnosis,
    clinicalHistory: row.clinicalHistory,
    remarks: row.remarks
  })
  createDialogVisible.value = true
}

// 打印标签
const printLabel = () => {
  ElMessage.success('正在打印样本标签...')
}

// ==================== 生命周期 ====================
onMounted(() => {
  initData()
})
</script>

<style scoped lang="scss">
.specimen-management-page {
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

    .btn-white {
      background: white;
      border-color: white;
      color: #5a67d8;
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

  // 统计卡片 - 6个卡片在一行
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
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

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

    .stat-info {
      flex: 1;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .stat-label {
      font-size: 0.8rem;
      color: #64748b;
      margin-top: 0.25rem;
    }

    // 边框和文字颜色
    &.border-primary {
      border-left-color: #0ea5e9;
      .stat-icon.primary {
        background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
        color: #0ea5e9;
      }
      .text-primary { color: #0ea5e9; }
    }

    &.border-warning {
      border-left-color: #f59e0b;
      .stat-icon.warning {
        background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
        color: #f59e0b;
      }
      .text-warning { color: #f59e0b; }
    }

    &.border-info {
      border-left-color: #06b6d4;
      .stat-icon.info {
        background: linear-gradient(135deg, #cffafe 0%, #a5f3fc 100%);
        color: #06b6d4;
      }
      .text-info { color: #06b6d4; }
    }

    &.border-secondary {
      border-left-color: #6b7280;
      .stat-icon.secondary {
        background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
        color: #6b7280;
      }
      .text-secondary { color: #6b7280; }
    }

    &.border-success {
      border-left-color: #10b981;
      .stat-icon.success {
        background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
        color: #10b981;
      }
      .text-success { color: #10b981; }
    }

    &.border-danger {
      border-left-color: #ef4444;
      .stat-icon.danger {
        background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
        color: #ef4444;
      }
      .text-danger { color: #ef4444; }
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

    // 病理号
    .pathology-no {
      font-family: 'Consolas', 'Monaco', monospace;
      font-weight: 600;
      color: #5a67d8;
    }

    // 患者信息
    .patient-info {
      display: flex;
      align-items: center;
      gap: 10px;

      .patient-avatar {
        background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
        color: white;
        font-weight: 600;
        font-size: 0.9rem;
      }

      .patient-details {
        .patient-name {
          font-weight: 600;
          color: #1f2937;
        }
        .patient-id {
          font-size: 0.75rem;
          color: #9ca3af;
        }
      }
    }

    // 样本类型标签
    .specimen-type-tag {
      border-radius: 4px;
    }

    // 临床诊断
    .clinical-text {
      color: #4b5563;
      font-size: 0.9rem;
    }

    // 状态徽章
    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
      white-space: nowrap;

      &.badge-pending {
        background: #fff3cd;
        color: #856404;
      }

      &.badge-received {
        background: #d1ecf1;
        color: #0c5460;
      }

      &.badge-processing {
        background: #d4edda;
        color: #155724;
      }

      &.badge-diagnosing {
        background: #e2e3f3;
        color: #383d7a;
      }

      &.badge-reported {
        background: #c3e6cb;
        color: #155724;
      }

      &.badge-rejected {
        background: #f8d7da;
        color: #721c24;
      }
    }

    // 接收信息
    .receive-info {
      .receive-time {
        font-size: 0.85rem;
        color: #4b5563;
      }
      .receiver {
        font-size: 0.75rem;
        color: #9ca3af;
        margin-top: 2px;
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

  // 弹窗样式
  :deep(.modal-primary) {
    .el-dialog__header {
      background: #5a67d8;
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
  }

  :deep(.modal-success) {
    .el-dialog__header {
      background: #10b981;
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
  }

  :deep(.modal-info) {
    .el-dialog__header {
      background: #0ea5e9;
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
  }

  :deep(.el-dialog) {
    border-radius: 12px;
    overflow: hidden;
    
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

  // 响应式调整
  @media (max-width: 1200px) {
    .stat-card {
      margin-bottom: 1rem;
    }
  }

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

// 通用工具类
.d-flex {
  display: flex;
}

.align-items-start {
  align-items: flex-start;
}

.me-1 { margin-right: 0.25rem; }
.me-2 { margin-right: 0.5rem; }
.mt-1 { margin-top: 0.25rem; }
.ms-2 { margin-left: 0.5rem; }
.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}
.mt-3 {
  margin-top: 1rem;
}
.mb-4 {
  margin-bottom: 1.5rem;
}
.text-muted {
  color: #6b7280;
}
.small {
  font-size: 0.875rem;
}
.text-end {
  text-align: right;
}
</style>
