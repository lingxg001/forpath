<template>
  <div class="reference-material-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><Box /></el-icon>参考物质管理</h3>
        <p>CNAS-CL02:2023 Clause 6.5 计量溯源</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-primary-custom" @click="showAddModal">
          <el-icon><Plus /></el-icon> 新增参考物质
        </el-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statTotal }}</div>
                <div class="stat-label">参考物质总数</div>
              </div>
              <el-icon class="stat-icon bg-primary"><Box /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statActive }}</div>
                <div class="stat-label">在用</div>
              </div>
              <el-icon class="stat-icon bg-success"><Check /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statExpiring }}</div>
                <div class="stat-label">即将过期</div>
              </div>
              <el-icon class="stat-icon bg-warning"><Clock /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statExpired }}</div>
                <div class="stat-label">已过期</div>
              </div>
              <el-icon class="stat-icon bg-danger"><Warning /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16" align="middle">
          <el-col :span="6">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索编号/名称/检测项"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.type" placeholder="所有类型" clearable style="width: 100%">
              <el-option label="标准物质" value="STANDARD" />
              <el-option label="质控品" value="QC" />
              <el-option label="校准品" value="CALIBRATION" />
              <el-option label="参考物质" value="REFERENCE" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="所有状态" clearable style="width: 100%">
              <el-option label="在用" value="ACTIVE" />
              <el-option label="停用" value="INACTIVE" />
              <el-option label="即将过期" value="EXPIRING_SOON" />
              <el-option label="已过期" value="EXPIRED" />
            </el-select>
          </el-col>
          <el-col :span="10">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="handleReset">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="table-header">
            <span><el-icon><List /></el-icon> 参考物质列表</span>
            <el-button size="small" @click="loadMaterials">
              <el-icon><RefreshRight /></el-icon> 刷新
            </el-button>
          </div>
        </template>

        <el-table
          :data="materialList"
          v-loading="loading"
          stripe
          class="material-table"
        >
          <el-table-column prop="code" label="编号" min-width="120" />
          <el-table-column prop="name" label="名称" min-width="150" />
          <el-table-column prop="type" label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.type)" size="small">
                {{ getTypeText(row.type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="testItems" label="检测项目" min-width="150" />
          <el-table-column prop="assignedValue" label="赋值" width="120">
            <template #default="{ row }">
              <span class="assigned-value">{{ row.assignedValue }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="uncertainty" label="不确定度" width="120">
            <template #default="{ row }">
              <span class="uncertainty-value">{{ row.uncertainty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="expiryDate" label="有效期" width="120">
            <template #default="{ row }">
              <span :class="getExpiryClass(row.expiryDate)">{{ row.expiryDate }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" size="small" effect="light">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="handleView(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button link type="primary" @click="handleEdit(row)">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="编号" prop="code">
              <el-input v-model="formData.code" placeholder="如：RM-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名称" prop="name">
              <el-input v-model="formData.name" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="类型" prop="type">
              <el-select v-model="formData.type" placeholder="请选择" style="width: 100%">
                <el-option label="标准物质" value="STANDARD" />
                <el-option label="质控品" value="QC" />
                <el-option label="校准品" value="CALIBRATION" />
                <el-option label="参考物质" value="REFERENCE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌/供应商">
              <el-input v-model="formData.supplier" placeholder="如：伯乐、朗道等" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="批号">
              <el-input v-model="formData.batchNumber" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格">
              <el-input v-model="formData.specification" placeholder="如：10mL×6" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="检测项目" prop="testItems">
          <el-input v-model="formData.testItems" placeholder="如：ALT、AST、TP" />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="赋值" prop="assignedValue">
              <el-input v-model="formData.assignedValue" placeholder="如：45.2 U/L" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="不确定度" prop="uncertainty">
              <el-input v-model="formData.uncertainty" placeholder="如：±1.5 U/L 或 3.2%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="有效期" prop="expiryDate">
              <el-date-picker
                v-model="formData.expiryDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option label="在用" value="ACTIVE" />
                <el-option label="停用" value="INACTIVE" />
                <el-option label="即将过期" value="EXPIRING_SOON" />
                <el-option label="已过期" value="EXPIRED" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="存放位置">
              <el-input v-model="formData.storageLocation" placeholder="如：2-8°C冰箱 A3" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="溯源证书编号">
              <el-input v-model="formData.traceabilityCertNo" placeholder="如有" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="溯源信息">
          <el-input
            v-model="formData.traceabilityInfo"
            type="textarea"
            :rows="2"
            placeholder="溯源至国家标准或国际参考物质的说明"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input v-model="formData.remarks" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="参考物质详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentMaterial">
        <el-descriptions-item label="编号">{{ currentMaterial.code }}</el-descriptions-item>
        <el-descriptions-item label="名称">{{ currentMaterial.name }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag :type="getTypeTagType(currentMaterial.type)" size="small">
            {{ getTypeText(currentMaterial.type) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentMaterial.status)" size="small">
            {{ getStatusText(currentMaterial.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="品牌/供应商">{{ currentMaterial.supplier || '-' }}</el-descriptions-item>
        <el-descriptions-item label="批号">{{ currentMaterial.batchNumber || '-' }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ currentMaterial.specification || '-' }}</el-descriptions-item>
        <el-descriptions-item label="存放位置">{{ currentMaterial.storageLocation || '-' }}</el-descriptions-item>
        <el-descriptions-item label="检测项目" :span="2">{{ currentMaterial.testItems }}</el-descriptions-item>
        <el-descriptions-item label="赋值">
          <span class="assigned-value">{{ currentMaterial.assignedValue }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="不确定度">
          <span class="uncertainty-value">{{ currentMaterial.uncertainty }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="有效期">
          <span :class="getExpiryClass(currentMaterial.expiryDate)">{{ currentMaterial.expiryDate }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="溯源证书编号">{{ currentMaterial.traceabilityCertNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="溯源信息" :span="2">{{ currentMaterial.traceabilityInfo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentMaterial.remarks || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import {
  Box, ArrowLeft, Plus, Search, RefreshRight, List,
  Check, Clock, Warning, View, Edit
} from '@element-plus/icons-vue'
import { useReferenceMaterial } from './composables'
import { formRules } from './utils/constants'

const {
  // 状态
  loading,
  saving,
  dialogVisible,
  detailVisible,
  dialogTitle,
  currentPage,
  pageSize,
  total,
  materialList,
  currentMaterial,
  formRef,
  searchForm,
  formData,
  // 计算属性
  statTotal,
  statActive,
  statExpiring,
  statExpired,
  // 方法
  loadData,
  loadMaterials,
  handleSearch,
  handleReset,
  showAddModal,
  handleEdit,
  handleView,
  handleSave,
  handleSizeChange,
  handleCurrentChange,
  getTypeText,
  getTypeTagType,
  getStatusText,
  getStatusTagType,
  getExpiryClass,
  goBack
} = useReferenceMaterial()

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
// 医疗科技蓝色主题配色
$primary-color: var(--medical-blue);
$primary-dark: var(--medical-blue-light);
$primary-light: #e8f4f8;
$bg-color: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);

.reference-material-page {
  min-height: 100vh;
  background: $bg-color;
  
  // 输入框聚焦蓝色边框
  :deep(.el-input__wrapper.is-focus) {
    box-shadow: 0 0 0 1px var(--medical-blue) inset;
  }
  
  :deep(.el-select .el-input.is-focus .el-input__wrapper) {
    box-shadow: 0 0 0 1px var(--medical-blue) inset;
  }
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1.5rem;

      .header-icon {
        font-size: 1.5rem;
      }
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 12px;

    .btn-outline-light {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.5);
      color: white;

      &:hover {
        background: rgba(255, 255, 255, 0.9);
        color: var(--medical-blue);
      }
    }

    .btn-primary-custom {
      background: white;
      border-color: white;
      color: var(--medical-blue);

      &:hover {
        background: rgba(255, 255, 255, 0.9);
      }
    }
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem;
}

// 统计卡片
.stat-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border-left: 4px solid $primary-color;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  }

  &.border-success {
    border-left-color: #22c55e;
  }

  &.border-warning {
    border-left-color: #f59e0b;
  }

  &.border-danger {
    border-left-color: #ef4444;
  }

  .stat-content {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .stat-info {
      .stat-value {
        font-size: 2rem;
        font-weight: 700;
        background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        margin-bottom: 0.25rem;
      }

      .stat-label {
        color: #6c757d;
        font-size: 0.875rem;
      }
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;

      &.bg-primary {
        background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
        color: white;
      }

      &.bg-success {
        background: #22c55e;
        color: white;
      }

      &.bg-warning {
        background: #f59e0b;
        color: white;
      }

      &.bg-danger {
        background: #ef4444;
        color: white;
      }
    }
  }
}

// 筛选卡片
.filter-card {
  margin-bottom: 1.5rem;
  background: white;
  border-radius: 12px;

  :deep(.el-card__body) {
    padding: 1rem;
  }
}

// 表格卡片
.table-card {
  background: white;
  border-radius: 12px;

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    background: #f8f9fa;
    border-bottom: 1px solid #e9ecef;
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: #495057;

    .el-icon {
      margin-right: 8px;
    }
  }
}

// 表格样式
.material-table {
  :deep(thead th) {
    background: #f8f9fa;
    font-weight: 600;
    color: #495057;
    border-bottom: 2px solid #dee2e6;
  }

  :deep(tbody td) {
    padding: 0.75rem 1rem;
  }

  .assigned-value {
    font-family: 'Consolas', monospace;
    font-weight: 600;
  }

  .uncertainty-value {
    font-family: 'Consolas', monospace;
    color: #0369a1;
    font-weight: 500;
  }

  .expiry-expired {
    color: #dc2626;
    font-weight: 600;
  }

  .expiry-warning {
    color: #d97706;
    font-weight: 600;
  }

  .expiry-ok {
    color: #16a34a;
  }
}

// 分页
.pagination-wrapper {
  padding-top: 1rem;
  display: flex;
  justify-content: flex-end;
}

// Element Plus 样式覆盖
:deep(.el-dialog__header) {
  border-bottom: 1px solid #e9ecef;
  margin-right: 0;
  padding: 1rem 1.25rem;

  .el-dialog__title {
    font-weight: 600;
  }
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #e9ecef;
  padding: 1rem 1.25rem;
}

// 表格样式 - 防止换行
:deep(.el-table) {
  .el-table__cell {
    white-space: nowrap;

    .cell {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  // 操作列按钮不换行
  td:last-child .cell {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 4px;

    .el-button {
      white-space: nowrap;
      flex-shrink: 0;
    }
  }
}
</style>
