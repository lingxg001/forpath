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
import { onMounted } from 'vue'
import type { FormInstance } from 'element-plus'
import {
  DocumentChecked,
  ArrowLeft,
  Plus,
  Document,
  Collection,
  Search,
  RefreshRight,
  Download,
  List,
  View,
  Edit,
  Delete
} from '@element-plus/icons-vue'
import { useCustomerRequirement } from './composables'
import { formRules, contractTypeOptions, statusOptions } from './utils/constants'

const {
  loading,
  submitLoading,
  dialogVisible,
  detailVisible,
  dialogTitle,
  formRef,
  currentRow,
  isEdit,
  statistics,
  searchForm,
  pagination,
  formData,
  contractList,
  statusLabels,
  contractTypeLabels,
  getStatusType,
  getContractTypeType,
  formatAmount,
  handleSearch,
  handleReset,
  refreshData,
  handleSizeChange,
  handleCurrentChange,
  openAddModal,
  openEditModal,
  handleSubmit,
  viewDetail,
  editFromDetail,
  handleDelete,
  exportData,
  initData
} = useCustomerRequirement()

onMounted(() => {
  initData()
})
</script>

<style scoped lang="scss">
.contract-review-management-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);

  // 页面头部 - 紫色渐变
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

  // CNAS条款提示
  .alert-clause {
    background: linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%);
    border: 1px solid #7dd3fc;
    border-radius: 8px;
    
    :deep(.el-alert__title) {
      color: var(--medical-blue);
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
      border-left-color: var(--medical-blue);
      .stat-icon {
        background: linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%);
        color: var(--medical-blue);
      }
      .stat-value {
        color: var(--medical-blue);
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
      background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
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
      background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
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
      background: #f0f9ff !important;
      color: #475569;
      font-weight: 600;
      padding: 12px 16px;
    }
    
    :deep(td) {
      padding: 12px 16px;
      white-space: nowrap;
    }
    
    :deep(.el-table__row) {
      transition: background-color 0.2s;
      
      &:hover {
        background-color: #f8fafc !important;
      }
    }
    
    // 防止表格内容换行
    :deep(.el-table__cell) {
      white-space: nowrap;
      
      .cell {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
    
    // 操作列按钮不换行
    :deep(td:last-child .cell) {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      justify-content: center;
      gap: 4px;
      
      .el-button {
        white-space: nowrap;
        flex-shrink: 0;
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
      background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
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
    color: var(--medical-blue);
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
