<template>
  <div class="sample-disposal">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Delete /></el-icon> 样本处置管理</h3>
        <p>CNAS-CL02:2023 Clause 7.9 样本处置</p>
      </div>
      <div class="header-actions">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="info" plain @click="refreshData">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddDialog">
          <el-icon><Plus /></el-icon> 登记处置
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><InfoFilled /></el-icon>
            <div>
              <strong>7.9 样本处置</strong> 实验室应建立样本保存和处置的程序，确保样本在规定期限内保存，并在超出保存期限后按照规定方法安全处置。样本处置应记录并确保可追溯。
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 样本保存程序、样本处置程序、生物安全管理制度、医疗废物管理程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :xs="24" :sm="12" :lg="6">
          <div class="stat-card border-primary">
            <div class="stat-icon">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.pendingDisposal }}</div>
              <div class="stat-label">待处置样本</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :lg="6">
          <div class="stat-card border-success">
            <div class="stat-icon" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
              <el-icon><FolderChecked /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.saved }}</div>
              <div class="stat-label">继续保存</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :lg="6">
          <div class="stat-card border-danger">
            <div class="stat-icon" style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);">
              <el-icon><Delete /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.destroyed }}</div>
              <div class="stat-label">已销毁</div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :lg="6">
          <div class="stat-card border-info">
            <div class="stat-icon" style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);">
              <el-icon><Van /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.transferred }}</div>
              <div class="stat-label">已送检</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 即将到期警告 -->
      <el-alert
        v-if="expiringSamples.length > 0"
        type="warning"
        :closable="false"
        class="mb-4"
      >
        <template #title>
          <div class="d-flex align-items-center">
            <el-icon class="me-2"><Warning /></el-icon>
            <span>样本保存期限提醒：有 {{ expiringSamples.length }} 个样本即将到期或已过期</span>
          </div>
        </template>
        <div class="expiring-samples mt-2">
          <el-tag
            v-for="sample in expiringSamples.slice(0, 5)"
            :key="sample.id"
            :type="sample.daysRemaining <= 0 ? 'danger' : sample.daysRemaining <= 7 ? 'warning' : 'info'"
            class="me-2 mb-2"
            effect="dark"
          >
            {{ sample.barcode }} ({{ sample.daysRemaining <= 0 ? '已过期' : sample.daysRemaining + '天' }})
          </el-tag>
          <el-button 
            v-if="expiringSamples.length > 5" 
            link 
            type="primary"
            @click="searchForm.disposalMethod = ''; resetSearch()"
          >
            查看全部
          </el-button>
        </div>
      </el-alert>

      <!-- 搜索筛选 -->
      <el-card class="search-card mb-4" shadow="never">
        <template #header>
          <div class="card-header">
            <span><el-icon><Search /></el-icon> 搜索筛选</span>
          </div>
        </template>
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-input
              v-model="searchForm.barcode"
              placeholder="样本条码"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><CollectionTag /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-select v-model="searchForm.sampleType" placeholder="样本类型" clearable style="width: 100%" @change="handleSearch">
              <el-option
                v-for="(label, value) in sampleTypeLabels"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-select v-model="searchForm.disposalMethod" placeholder="处置方式" clearable style="width: 100%" @change="handleSearch">
              <el-option
                v-for="(label, value) in disposalMethodLabels"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-select v-model="searchForm.storageLocation" placeholder="保存位置" clearable style="width: 100%" @change="handleSearch">
              <el-option
                v-for="(label, value) in storageLocationLabels"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
        </el-row>
        <el-row :gutter="16" class="mt-3">
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 100%"
              @change="handleSearch"
            />
          </el-col>
          <el-col :xs="24" :sm="12" :md="16" :lg="18" class="text-end">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon> 搜索
            </el-button>
            <el-button @click="resetSearch">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div>
              <el-icon><List /></el-icon>
              <span class="ms-2">处置记录列表</span>
              <el-tag type="info" size="small" class="ms-2">共 {{ pagination.total }} 条</el-tag>
            </div>
          </div>
        </template>
        
        <el-table 
          :data="disposalList" 
          class="table-modern" 
          v-loading="loading"
          stripe
        >
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="barcode" label="样本号" min-width="130">
            <template #default="{ row }">
              <div class="barcode-cell">
                <el-icon><CollectionTag /></el-icon>
                <strong>{{ row.barcode }}</strong>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="样本类型" min-width="110">
            <template #default="{ row }">
              <el-tag size="small" effect="plain" class="sample-type-tag">
                {{ sampleTypeLabels[row.sampleType] || row.sampleType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="保存位置" min-width="130">
            <template #default="{ row }">
              <div class="location-cell">
                <el-icon><Location /></el-icon>
                <span>{{ storageLocationLabels[row.storageLocation] || row.storageLocation }}</span>
                <span v-if="row.storagePosition" class="storage-position">{{ row.storagePosition }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="保存期限" min-width="130">
            <template #default="{ row }">
              <div :class="['expiry-cell', getExpiryClass(row)]">
                <el-icon><Calendar /></el-icon>
                <span>{{ row.expiryDate }}</span>
                <el-tag v-if="getDaysRemaining(row) <= 7 && getDaysRemaining(row) > 0" type="danger" size="small" effect="dark" class="ms-1">
                  {{ getDaysRemaining(row) }}天
                </el-tag>
                <el-tag v-else-if="getDaysRemaining(row) <= 0" type="info" size="small" effect="dark" class="ms-1">
                  已到期
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="处置方式" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag 
                :type="getDisposalMethodType(row.disposalMethod)" 
                size="small"
                effect="dark"
                class="disposal-method-tag"
              >
                {{ disposalMethodLabels[row.disposalMethod] || row.disposalMethod }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="disposalDate" label="处置日期" min-width="120" />
          <el-table-column label="操作人" min-width="120">
            <template #default="{ row }">
              <div class="operator-cell">
                <el-icon><User /></el-icon>
                <span>{{ row.operator }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="处置原因" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="reason-text">{{ row.reason || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" min-width="90" align="center">
            <template #default="{ row }">
              <el-tag 
                :type="row.status === 'COMPLETED' ? 'success' : 'warning'" 
                size="small"
                effect="plain"
              >
                {{ statusLabels[row.status] || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="200">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="handleView(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button size="small" type="success" plain @click="handleEdit(row)" :disabled="row.status === 'COMPLETED'">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
              <el-button size="small" type="danger" plain @click="handleDelete(row)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="card-footer">
          <span class="text-muted small">
            显示 {{ pagination.start }} - {{ pagination.end }} 条
          </span>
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

    <!-- 登记/编辑对话框 -->
    <el-dialog
      v-model="dialog.visible"
      :title="dialog.title"
      width="800px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        label-position="right"
      >
        <el-divider content-position="left">样本信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="样本条码" prop="barcode">
              <el-input v-model="form.barcode" placeholder="扫描或输入样本条码">
                <template #prefix>
                  <el-icon><CollectionTag /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样本类型" prop="sampleType">
              <el-select v-model="form.sampleType" placeholder="选择样本类型" style="width: 100%">
                <el-option
                  v-for="(label, value) in sampleTypeLabels"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保存位置" prop="storageLocation">
              <el-select v-model="form.storageLocation" placeholder="选择保存位置" style="width: 100%">
                <el-option
                  v-for="(label, value) in storageLocationLabels"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存放位置">
              <el-input v-model="form.storagePosition" placeholder="如：A-01-02" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保存期限" prop="expiryDate">
              <el-date-picker
                v-model="form.expiryDate"
                type="date"
                placeholder="选择保存期限"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">处置信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="处置方式" prop="disposalMethod">
              <el-select v-model="form.disposalMethod" placeholder="选择处置方式" style="width: 100%">
                <el-option
                  v-for="(label, value) in disposalMethodLabels"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处置日期" prop="disposalDate">
              <el-date-picker
                v-model="form.disposalDate"
                type="date"
                placeholder="选择处置日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 销毁选项 -->
        <template v-if="form.disposalMethod === 'DESTROY'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="销毁方式">
                <el-select v-model="form.destroyMethod" placeholder="选择销毁方式" style="width: 100%">
                  <el-option label="高压灭菌" value="AUTOCLAVE" />
                  <el-option label="焚烧" value="INCINERATION" />
                  <el-option label="化学处理" value="CHEMICAL" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="监督人员">
                <el-input v-model="form.supervisor" placeholder="输入监督人员姓名" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 送检选项 -->
        <template v-if="form.disposalMethod === 'TRANSFER'">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="送检单位">
                <el-input v-model="form.transferDestination" placeholder="输入送检单位名称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="送检单号">
                <el-input v-model="form.transferNo" placeholder="输入送检单号" />
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="操作人" prop="operator">
              <el-input v-model="form.operator" placeholder="输入操作人姓名">
                <template #prefix>
                  <el-icon><User /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="处置原因" prop="reason">
              <el-input v-model="form.reason" placeholder="输入处置原因" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                v-model="form.remarks"
                type="textarea"
                :rows="3"
                placeholder="输入备注信息"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialog.visible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="loading">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialog.visible"
      title="处置详情"
      width="700px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="detailDialog.data">
        <el-descriptions-item label="样本条码" :span="2">
          <strong>{{ detailDialog.data.barcode }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="样本类型">
          {{ sampleTypeLabels[detailDialog.data.sampleType] || detailDialog.data.sampleType }}
        </el-descriptions-item>
        <el-descriptions-item label="保存位置">
          {{ storageLocationLabels[detailDialog.data.storageLocation] || detailDialog.data.storageLocation }}
          <span v-if="detailDialog.data.storagePosition">({{ detailDialog.data.storagePosition }})</span>
        </el-descriptions-item>
        <el-descriptions-item label="保存期限">
          {{ detailDialog.data.expiryDate }}
          <el-tag 
            v-if="getDaysRemaining(detailDialog.data) <= 7" 
            type="danger" 
            size="small" 
            effect="dark"
            class="ms-1"
          >
            {{ getDaysRemaining(detailDialog.data) <= 0 ? '已过期' : getDaysRemaining(detailDialog.data) + '天' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处置方式">
          <el-tag :type="getDisposalMethodType(detailDialog.data.disposalMethod)" effect="dark">
            {{ disposalMethodLabels[detailDialog.data.disposalMethod] || detailDialog.data.disposalMethod }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处置日期">{{ detailDialog.data.disposalDate }}</el-descriptions-item>
        <el-descriptions-item label="操作人">{{ detailDialog.data.operator }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="detailDialog.data.status === 'COMPLETED' ? 'success' : 'warning'" effect="plain">
            {{ statusLabels[detailDialog.data.status] || detailDialog.data.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处置原因" :span="2">{{ detailDialog.data.reason || '-' }}</el-descriptions-item>
        
        <!-- 销毁详情 -->
        <template v-if="detailDialog.data.disposalMethod === 'DESTROY'">
          <el-descriptions-item label="销毁方式">
            {{ detailDialog.data.destroyMethod === 'AUTOCLAVE' ? '高压灭菌' : detailDialog.data.destroyMethod === 'INCINERATION' ? '焚烧' : detailDialog.data.destroyMethod === 'CHEMICAL' ? '化学处理' : detailDialog.data.destroyMethod || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="监督人员">{{ detailDialog.data.supervisor || '-' }}</el-descriptions-item>
        </template>
        
        <!-- 送检详情 -->
        <template v-if="detailDialog.data.disposalMethod === 'TRANSFER'">
          <el-descriptions-item label="送检单位">{{ detailDialog.data.transferDestination || '-' }}</el-descriptions-item>
          <el-descriptions-item label="送检单号">{{ detailDialog.data.transferNo || '-' }}</el-descriptions-item>
        </template>
        
        <el-descriptions-item label="备注" :span="2">{{ detailDialog.data.remarks || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ detailDialog.data.createTime }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialog.visible = false">关闭</el-button>
        <el-button 
          v-if="detailDialog.data && detailDialog.data.status !== 'COMPLETED'"
          type="success" 
          @click="handleComplete"
        >
          <el-icon><CircleCheck /></el-icon> 确认完成
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  Delete,
  ArrowLeft,
  Refresh,
  Plus,
  Box,
  FolderChecked,
  Van,
  InfoFilled,
  Document,
  Search,
  List,
  View,
  Edit,
  Check,
  CollectionTag,
  Location,
  Calendar,
  User,
  Warning,
  CircleCheck
} from '@element-plus/icons-vue'
import { useSampleDisposal } from './composables/useSampleDisposal'

const {
  // 状态
  loading,
  formRef,
  // 数据
  statistics,
  expiringSamples,
  searchForm,
  pagination,
  disposalList,
  dialog,
  detailDialog,
  form,
  // 常量
  sampleTypeLabels,
  storageLocationLabels,
  disposalMethodLabels,
  statusLabels,
  formRules,
  // 工具函数
  getDisposalMethodType,
  getDaysRemaining,
  getExpiryClass,
  // 操作方法
  handleSearch,
  resetSearch,
  refreshData,
  handlePageChange,
  handleSizeChange,
  openAddDialog,
  handleEdit,
  handleSave,
  handleView,
  handleComplete,
  handleDelete
} = useSampleDisposal()
</script>

<style scoped lang="scss">
// 紫色渐变主题
$primary-blue: var(--medical-blue);
$primary-blue-light: var(--medical-blue-light);
$primary-blue-dark: #005a8c;
$bg-color: #f8fafc;
$card-bg: #ffffff;

// 状态颜色
$status-pending: #f59e0b;
$status-processing: #3b82f6;
$status-completed: #10b981;
$status-danger: #ef4444;

.sample-disposal {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, $primary-blue 0%, $primary-blue-light 100%);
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
    }
    p {
      margin: 0.5rem 0 0 0;
      opacity: 0.9;
      font-size: 0.95rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }

  .btn-action {
    background: rgba(255,255,255,0.95);
    border-color: transparent;
    color: $primary-blue;
    font-weight: 600;
    &:hover {
      background: #fff;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
  }
}

// 统计卡片
.stat-card {
  background: $card-bg;
  border-radius: 12px;
  padding: 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border-left: 4px solid transparent;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }

  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    background: linear-gradient(135deg, $primary-blue 0%, $primary-blue-light 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 1.5rem;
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
    font-size: 0.875rem;
    color: #64748b;
    margin-top: 2px;
  }
}

.stat-card.border-primary { border-left-color: $primary-blue; }
.stat-card.border-success { border-left-color: $status-completed; }
.stat-card.border-danger { border-left-color: $status-danger; }
.stat-card.border-info { border-left-color: $status-processing; }

// 即将到期样本
.expiring-samples {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

// 卡片样式
.search-card, .table-card {
  border-radius: 12px;
  border: none;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  overflow: hidden;

  :deep(.el-card__header) {
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    padding: 0.875rem 1.25rem;
  }
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: #374151;

  .el-icon {
    margin-right: 6px;
    color: $primary-blue;
  }
}

// 表格样式
.table-modern {
  --el-table-header-bg-color: #f9fafb;
  --el-table-header-text-color: #374151;
  
  .barcode-cell {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: $primary-blue;
  }
  
  .sample-type-tag {
    border-radius: 4px;
  }
  
  .location-cell {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: #374151;
    
    .storage-position {
      margin-left: 0.25rem;
      padding: 0.125rem 0.375rem;
      background: #e5e7eb;
      border-radius: 4px;
      font-size: 0.75rem;
      color: #4b5563;
    }
  }
  
  .expiry-cell {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: #374151;
    
    &.expiry-overdue {
      color: #9ca3af;
      text-decoration: line-through;
    }
    
    &.expiry-urgent {
      color: #dc2626;
      font-weight: 600;
    }
    
    &.expiry-warning {
      color: #d97706;
    }
  }
  
  .disposal-method-tag {
    border-radius: 4px;
  }
  
  .operator-cell {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: #374151;
  }
  
  .reason-text {
    color: #6b7280;
  }
  
  // 表格内容不换行
  :deep(.el-table__header) {
    th {
      white-space: nowrap;
    }
  }

  :deep(.el-table__row) {
    td {
      white-space: nowrap;
    }
  }

  :deep(.cell) {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

// 卡片底部
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-top: 1px solid #e5e7eb;
}

// 通用样式
.text-muted {
  color: #6b7280;
}

.small {
  font-size: 0.875rem;
}

.text-end {
  text-align: right;
}

.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

.p-4 {
  padding: 1.5rem;
}

// 工具类
.d-flex {
  display: flex;
}

.align-items-center {
  align-items: center;
}

.align-items-start {
  align-items: flex-start;
}

.me-1 {
  margin-right: 0.25rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.ms-1 {
  margin-left: 0.25rem;
}

.ms-2 {
  margin-left: 0.5rem;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-2 {
  margin-top: 0.5rem;
}
</style>
