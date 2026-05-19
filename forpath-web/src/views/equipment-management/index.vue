<template>
  <div class="equipment-management">
    <PageHeader title="设备管理" subtitle="CNAS-CL02:2023 Clause 6.4 - 设备校准、维护与性能验证">
      <template #actions>
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openEquipmentModal()">
          <el-icon><Plus /></el-icon> 新增设备
        </el-button>
      </template>
    </PageHeader>

    <div class="mx-4 mt-3">
      <ClauseAlert title="6.4 设备" content="设备应定期校准、维护，确保检测结果的准确性。需建立设备台账、校准计划和维护记录" />
    </div>

    <div class="p-4">
      <StatCards :stats="statList" class="mb-4" />

      <el-tabs v-model="activeTab" class="nav-tabs-custom" @tab-change="handleTabChange">
        <el-tab-pane name="list">
          <template #label><span><el-icon><List /></el-icon> 设备台账</span></template>
          <BaseTable
            :data="equipmentList"
            :columns="equipmentColumns"
            :loading="loading"
            :total="pagination.total"
            :searchFields="equipmentSearchFields"
            @search="handleSearch('equipment', $event)"
            @view="viewEquipment"
            @edit="openEquipmentModal"
            @delete="del('equipment', $event)"
            @pageChange="handlePageChange"
          >
            <template #name="{ row }"><strong>{{ row.name }}</strong></template>
            <template #equipment_category="{ row }">
              <span class="category-badge">{{ categoryLabels[row.equipment_category] || '-' }}</span>
            </template>
            <template #status="{ row }">
              <span :class="['status-badge', `status-${row.status}`]">{{ statusLabels[row.status] }}</span>
            </template>
            <template #nextCalibrationDate="{ row }">
              <span v-if="row.nextCalibrationDate" :class="{ 'text-danger': isAlert(row.nextCalibrationDate) }">
                <el-icon v-if="isAlert(row.nextCalibrationDate)"><Warning /></el-icon>
                {{ row.nextCalibrationDate }}
              </span>
              <span v-else>-</span>
            </template>
          </BaseTable>
        </el-tab-pane>

        <el-tab-pane name="calibration">
          <template #label><span><el-icon><ScaleToOriginal /></el-icon> 校准记录</span></template>
          <BaseTable
            :data="calibrationList"
            :columns="calibrationColumns"
            :loading="calLoading"
            :searchFields="calibrationSearchFields"
            @search="handleSearch('calibration', $event)"
            @view="(row) => viewRecord(row, 'calibration')"
            @delete="del('calibration', $event)"
          >
            <template #toolbar-right>
              <el-button type="primary" size="small" @click="calModal = true">
                <el-icon><Plus /></el-icon> 新增
              </el-button>
            </template>
            <template #calibrationType="{ row }">{{ calibrationTypeLabels[row.calibrationType] || row.calibrationType }}</template>
            <template #calibrationResult="{ row }">
              <el-tag :type="getCalibrationResultType(row.calibrationResult)" size="small">
                {{ calibrationResultLabels[row.calibrationResult] || row.calibrationResult }}
              </el-tag>
            </template>
          </BaseTable>
        </el-tab-pane>

        <el-tab-pane name="maintenance">
          <template #label><span><el-icon><FirstAidKit /></el-icon> 维护记录</span></template>
          <BaseTable
            :data="maintenanceList"
            :columns="maintenanceColumns"
            :loading="maintLoading"
            :searchFields="maintenanceSearchFields"
            @search="handleSearch('maintenance', $event)"
            @view="(row) => viewRecord(row, 'maintenance')"
            @delete="del('maintenance', $event)"
          >
            <template #toolbar-right>
              <el-button type="primary" size="small" @click="maintModal = true">
                <el-icon><Plus /></el-icon> 新增
              </el-button>
            </template>
            <template #maintenanceType="{ row }">{{ maintenanceTypeLabels[row.maintenanceType] || row.maintenanceType }}</template>
            <template #affectsResults="{ row }">
              <el-tag :type="row.affectsResults ? 'danger' : 'success'" size="small">{{ row.affectsResults ? '是' : '否' }}</el-tag>
            </template>
          </BaseTable>
        </el-tab-pane>

        <el-tab-pane name="verification">
          <template #label><span><el-icon><CircleCheck /></el-icon> 性能验证</span></template>
          <BaseTable
            :data="verificationList"
            :columns="verificationColumns"
            :loading="verifLoading"
            :searchFields="verificationSearchFields"
            @search="handleSearch('verification', $event)"
            @view="(row) => viewRecord(row, 'verification')"
            @edit="openVerificationModal"
            @delete="del('verification', $event)"
          >
            <template #toolbar-right>
              <el-button type="primary" size="small" @click="openVerificationModal()">
                <el-icon><Plus /></el-icon> 新增验证记录
              </el-button>
            </template>
            <template #result="{ row }">
              <el-tag :type="getVerificationResultType(row.result)" size="small">{{ getVerificationResultLabel(row.result) }}</el-tag>
            </template>
            <template #status="{ row }">
              <el-tag :type="getVerificationStatusType(row.status)" size="small">{{ getVerificationStatusLabel(row.status) }}</el-tag>
            </template>
          </BaseTable>
        </el-tab-pane>

        <el-tab-pane name="alert">
          <template #label>
            <span>
              <el-icon><Bell /></el-icon> 到期提醒
              <el-badge v-if="statistics.alertCount > 0" :value="statistics.alertCount" class="alert-badge" type="danger" />
            </span>
          </template>
          <BaseTable
            :data="alertList"
            :columns="alertColumns"
            :loading="alertLoading"
            :searchFields="alertSearchFields"
            @search="handleSearch('alert', $event)"
            @view="viewEquipment"
          >
            <template #name="{ row }"><strong>{{ row.name }}</strong></template>
            <template #equipment_category="{ row }">
              <span class="category-badge">{{ categoryLabels[row.equipment_category] || '-' }}</span>
            </template>
            <template #alertType="{ row }">
              <el-tag :type="getAlertType(row.alertType)" size="small">
                {{ getAlertTypeLabel(row.alertType) }}
              </el-tag>
            </template>
            <template #daysRemaining="{ row }">
              <span :class="getDaysRemainingClass(row.daysRemaining)">
                {{ getDaysRemainingText(row.daysRemaining) }}
              </span>
            </template>
          </BaseTable>
        </el-tab-pane>
      </el-tabs>
    </div>

    <EquipmentModal v-model="eqModal" :is-edit="!!eqEditData" :data="eqEditData" @save="save('equipment', $event)" />
    <CalibrationModal v-model="calModal" :equipment-list="inUseList" @save="save('calibration', $event)" />
    <MaintenanceModal v-model="maintModal" :equipment-list="inUseList" @save="save('maintenance', $event)" />
    <VerificationModal v-model="verifModal" :is-edit="!!verifEditData" :data="verifEditData" :equipment-list="inUseList" @save="save('verification', $event)" />
    <DetailModal v-model="detailModal" :data="detailData" @edit="editFromDetail" />
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft, Plus, List, ScaleToOriginal, FirstAidKit, CircleCheck, Warning, Bell } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import PageHeader from '@/components/PageHeader/index.vue'
import ClauseAlert from '@/components/ClauseAlert/index.vue'
import StatCards from '@/components/StatCards/index.vue'
import EquipmentModal from './components/EquipmentModal.vue'
import CalibrationModal from './components/CalibrationModal.vue'
import MaintenanceModal from './components/MaintenanceModal.vue'
import VerificationModal from './components/VerificationModal.vue'
import DetailModal from './components/DetailModal.vue'

// Composables
import { useEquipmentData, useEquipmentModal } from './composables'

// Constants
import {
  statusLabels, categoryLabels, calibrationTypeLabels, calibrationResultLabels, maintenanceTypeLabels,
  equipmentColumns, equipmentSearchFields, calibrationColumns, calibrationSearchFields, maintenanceColumns,
  maintenanceSearchFields, verificationColumns, verificationSearchFields, alertColumns, alertSearchFields
} from './utils/constants'

// 数据管理
const {
  activeTab,
  loading, calLoading, maintLoading, verifLoading, alertLoading,
  pagination,
  statistics,
  statList,
  equipmentList, calibrationList, maintenanceList, verificationList, alertList,
  inUseList,
  isAlert,
  handleSearch,
  handlePageChange,
  handleTabChange,
  loadData
} = useEquipmentData()

// 弹窗管理
const {
  eqModal, calModal, maintModal, verifModal, detailModal,
  eqEditData, verifEditData, detailData,
  openEquipmentModal,
  openVerificationModal,
  viewEquipment,
  editFromDetail,
  viewRecord,
  save,
  del
} = useEquipmentModal(loadData)

// 辅助函数
const getCalibrationResultType = (result: string) => {
  return result === 'PASS' ? 'success' : result === 'FAIL' ? 'danger' : 'warning'
}

const getVerificationResultType = (result: string) => {
  return result === 'PASS' ? 'success' : result === 'FAIL' ? 'danger' : 'warning'
}

const getVerificationResultLabel = (result: string) => {
  return result === 'PASS' ? '通过' : result === 'FAIL' ? '失败' : '待定'
}

const getVerificationStatusType = (status: string) => {
  return status === 'APPROVED' ? 'success' : status === 'PENDING' ? 'warning' : 'danger'
}

const getVerificationStatusLabel = (status: string) => {
  return status === 'APPROVED' ? '已批准' : status === 'PENDING' ? '待审批' : '已拒绝'
}

const getAlertType = (type: string) => {
  return type === 'CALIBRATION' ? 'warning' : type === 'MAINTENANCE' ? 'success' : 'info'
}

const getAlertTypeLabel = (type: string) => {
  const labels: Record<string, string> = {
    CALIBRATION: '校准到期',
    MAINTENANCE: '维护到期',
    VERIFICATION: '验证到期',
    QC: '质控到期'
  }
  return labels[type] || type
}

const getDaysRemainingClass = (days: number) => {
  if (days < 0) return 'text-danger'
  if (days <= 7) return 'text-warning'
  return 'text-info'
}

const getDaysRemainingText = (days: number) => {
  if (days < 0) return `已过期 ${Math.abs(days)} 天`
  return `剩余 ${days} 天`
}
</script>

<style scoped lang="scss">
.equipment-management {
  background: #f0f5f9;
  min-height: 100vh;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;
}

.status-badge.status-IN_USE {
  background: #dcfce7;
  color: #166534;
}

.status-badge.status-MAINTENANCE {
  background: #fef9c3;
  color: #854d0e;
}

.status-badge.status-CALIBRATION {
  background: #fef9c3;
  color: #854d0e;
}

.status-badge.status-RETIRED {
  background: #fee2e2;
  color: #991b1b;
}

.status-badge.status-STORED {
  background: #f1f5f9;
  color: #475569;
}

.category-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  background: #e2e8f0;
  color: #4a5568;
}

.text-danger {
  color: #ef4444;
}

.text-warning {
  color: #f59e0b;
}

.text-info {
  color: #3b82f6;
}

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

.p-4 {
  padding: 1.5rem;
}

:deep(.alert-badge) {
  margin-left: 4px;

  .el-badge__content {
    background-color: #ef4444;
    border: none;
    font-size: 10px;
    height: 16px;
    line-height: 16px;
    padding: 0 5px;
  }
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
