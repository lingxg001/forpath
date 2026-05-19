<template>
  <div class="reagent-management">
    <div class="page-header">
      <div>
        <h3><el-icon><Delete /></el-icon>试剂耗材管理</h3>
        <p>CNAS-CL02:2023 Clause 6.6 - 试剂和耗材的验收与储存</p>
      </div>
      <div>
        <el-button @click="$router.back()"><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <el-button type="primary" @click="openModal"><el-icon><Plus /></el-icon>新增批号</el-button>
      </div>
    </div>

    <el-alert title="CNAS-CL02:2023 条款6.6要求" description="实验室应建立试剂和耗材的验收、储存和库存管理系统，确保试剂和耗材在有效期内使用，并监控库存水平。" type="info" :closable="false" show-icon class="mx-4 mt-4" />

    <el-row :gutter="16" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6" v-for="s in statsConfig" :key="s.key">
        <div class="stat-card" :class="s.class">
          <div class="stat-value">{{ statistics[s.key as keyof Statistics] }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </el-col>
    </el-row>

    <el-tabs v-model="activeTab" type="border-card" class="main-tabs">
      <el-tab-pane label="试剂管理" name="reagent">
        <BaseTable
          :data="reagentList"
          :columns="reagentCols"
          :loading="loading"
          :searchFields="reagentSearch"
          :total="reagentList.length"
          @edit="(row) => openEdit(row, reagentForm, reagentModal)"
          @view="viewDetail"
          @delete="(row) => handleDelete(row, reagentList, '试剂')"
        >
          <template #type="{ row }">
            <el-tag :type="typeMap[row.type]?.type" size="small">{{ typeMap[row.type]?.label }}</el-tag>
          </template>
          <template #expiry="{ row }">
            <span :class="getExpiryClass(row)">{{ row.expiry_date }}</span>
          </template>
          <template #stock="{ row }">
            <el-tag :type="row.stock_quantity <= row.min_stock ? 'danger' : 'success'" effect="plain">{{ row.stock_quantity }}</el-tag>
          </template>
          <template #status="{ row }">
            <el-tag :type="getStatusType(row)" effect="dark" size="small">{{ getStatusText(row) }}</el-tag>
          </template>
        </BaseTable>
      </el-tab-pane>

      <el-tab-pane label="耗材管理" name="consumable">
        <BaseTable
          :data="consumableList"
          :columns="consumableCols"
          :loading="loading"
          :searchFields="consumableSearch"
          :total="consumableList.length"
          @edit="(row) => openEdit(row, consumableForm, consumableModal)"
          @view="viewDetail"
          @delete="(row) => handleDelete(row, consumableList, '耗材')"
        >
          <template #stock="{ row }">
            <el-tag :type="row.stock_quantity <= row.min_stock ? 'danger' : 'success'" effect="plain">{{ row.stock_quantity }}</el-tag>
          </template>
        </BaseTable>
      </el-tab-pane>

      <el-tab-pane label="入库记录" name="inbound">
        <BaseTable
          :data="inboundList"
          :columns="recordCols"
          :loading="loading"
          :searchFields="recordSearch"
          :total="inboundList.length"
          :showActions="false"
        >
          <template #type="{ row }">
            <el-tag :type="typeMap[row.type]?.type" size="small">{{ typeMap[row.type]?.label }}</el-tag>
          </template>
        </BaseTable>
      </el-tab-pane>

      <el-tab-pane label="出库记录" name="outbound">
        <BaseTable
          :data="outboundList"
          :columns="outboundCols"
          :loading="loading"
          :searchFields="recordSearch"
          :total="outboundList.length"
          :showActions="false"
        >
          <template #type="{ row }">
            <el-tag :type="typeMap[row.type]?.type" size="small">{{ typeMap[row.type]?.label }}</el-tag>
          </template>
        </BaseTable>
      </el-tab-pane>

      <el-tab-pane label="库存预警" name="warning">
        <el-tabs type="card">
          <el-tab-pane label="库存不足">
            <BaseTable
              :data="lowStockList"
              :columns="warningCols"
              :loading="loading"
              :showActions="false"
              :showPagination="false"
            >
              <template #type="{ row }">
                <el-tag :type="typeMap[row.type]?.type" size="small">{{ typeMap[row.type]?.label }}</el-tag>
              </template>
              <template #gap="{ row }">
                <span class="text-danger">{{ (row.min_stock || 0) - row.stock_quantity }}</span>
              </template>
            </BaseTable>
          </el-tab-pane>
          <el-tab-pane label="即将过期">
            <BaseTable
              :data="expiringList"
              :columns="expiryCols"
              :loading="loading"
              :showActions="false"
              :showPagination="false"
            >
              <template #remaining="{ row }">
                <el-tag :type="getRemainingDays(row.expiry_date || '') <= 7 ? 'danger' : 'warning'" effect="dark" size="small">
                  {{ getRemainingDays(row.expiry_date || '') }}天
                </el-tag>
              </template>
            </BaseTable>
          </el-tab-pane>
          <el-tab-pane label="已过期">
            <BaseTable
              :data="expiredList"
              :columns="expiryCols"
              :loading="loading"
              :showActions="false"
              :showPagination="false"
            >
              <template #remaining="{ row }">
                <span class="text-danger">{{ Math.abs(getRemainingDays(row.expiry_date || '')) }}天</span>
              </template>
            </BaseTable>
          </el-tab-pane>
        </el-tabs>
      </el-tab-pane>
    </el-tabs>

    <ReagentDialog
      v-model="reagentModal.visible"
      :editData="reagentModal.isEdit ? reagentForm : null"
      @submit="(e) => handleSave(e, reagentList, reagentModal, 'REAGENT')"
      v-if="activeTab==='reagent'"
    />
    <ConsumableDialog
      v-model="consumableModal.visible"
      :editData="consumableModal.isEdit ? consumableForm : null"
      @submit="(e) => handleSave(e, consumableList, consumableModal, 'CONSUMABLE')"
      v-else
    />
    <DetailDialog v-model="detailModal.visible" :data="detailModal.data" />
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Plus, Delete } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import ReagentDialog from './components/ReagentDialog.vue'
import ConsumableDialog from './components/ConsumableDialog.vue'
import DetailDialog from './components/DetailDialog.vue'
import { useReagentData } from './composables'
import {
  typeMap, statsConfig, reagentCols, consumableCols, recordCols, warningCols, expiryCols,
  reagentSearch, consumableSearch, recordSearch
} from './utils/constants'
import type { ReagentItem, ModalState, Statistics } from './types'

// 数据管理
const {
  activeTab,
  loading,
  statistics,
  reagentList,
  consumableList,
  inboundList,
  outboundList,
  lowStockList,
  expiringList,
  expiredList,
  reagentModal,
  consumableModal,
  detailModal,
  reagentForm,
  consumableForm,
  getRemainingDays,
  getExpiryClass,
  getStatusType,
  getStatusText,
  saveItem,
  deleteItem
} = useReagentData()

// 出库记录列（修改日期字段）
const outboundCols = recordCols.map(c =>
  c.prop === 'in_date' ? { ...c, prop: 'out_date', label: '出库日期' } : c
)

// 打开弹窗
const openModal = () => {
  const m = activeTab.value === 'reagent' ? reagentModal : consumableModal
  m.isEdit = false
  m.visible = true
}

// 打开编辑
const openEdit = (row: ReagentItem, form: Partial<ReagentItem>, modal: ModalState) => {
  modal.isEdit = true
  Object.assign(form, row)
  modal.visible = true
}

// 查看详情
const viewDetail = (row: ReagentItem) => {
  detailModal.data = row
  detailModal.visible = true
}

// 保存
const handleSave = (form: Partial<ReagentItem>, list: ReagentItem[], modal: ModalState, type: string) => {
  saveItem(form, list, modal, type)
}

// 删除
const handleDelete = (row: ReagentItem, list: ReagentItem[], name: string) => {
  deleteItem(row, list, name)
}
</script>

<style scoped lang="scss">
.reagent-management {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
  padding-bottom: 24px;
}

.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  p {
    margin: 0.25rem 0 0;
    opacity: 0.9;
    font-size: 0.9rem;
  }
}

.mx-4 {
  margin: 0 2rem;
}

.mt-4 {
  margin-top: 1rem;
}

.stat-cards {
  padding: 1.5rem 2rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border-left: 4px solid;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  text-align: center;

  &.border-primary {
    border-left-color: var(--medical-blue);
  }

  &.border-success {
    border-left-color: #10b981;
  }

  &.border-warning {
    border-left-color: #f59e0b;
  }

  &.border-danger {
    border-left-color: #ef4444;
  }

  .stat-value {
    font-size: 2rem;
    font-weight: 700;
    color: #333;
  }

  .stat-label {
    color: #666;
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }
}

.main-tabs {
  margin: 0 2rem;
  background: white;
  border-radius: 12px;
  overflow: hidden;
}

.expired {
  color: #ef4444;
  font-weight: 600;
}

.expiring {
  color: #f59e0b;
  font-weight: 600;
}

.text-danger {
  color: #ef4444;
  font-weight: 600;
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

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .stat-cards,
  .main-tabs,
  .mx-4 {
    padding: 1rem;
    margin: 0 1rem;
  }
}
</style>
