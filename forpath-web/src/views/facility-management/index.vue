<template>
  <div class="facility-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><OfficeBuilding /></el-icon> 设施环境管理</h3>
        <p class="header-subtitle">CNAS-CL02:2023 Clause 6.3 设施和环境条件</p>
      </div>
      <div>
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增设施
        </el-button>
        <el-button @click="openMonitorModal">
          <el-icon><Odometer /></el-icon> 环境监测
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6" v-for="stat in STATISTICS_CONFIG" :key="stat.key">
          <div class="stat-card" :class="stat.cardClass">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics[stat.key as keyof Statistics] }}</div>
                <div class="stat-label">{{ stat.label }}</div>
              </div>
              <el-icon class="stat-icon" :class="stat.iconClass">
                <component :is="stat.icon" />
              </el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 使用BaseTable -->
      <BaseTable
        :data="facilityList"
        :columns="columns"
        :loading="loading"
        :searchFields="searchFields"
        :total="totalElements"
        :currentPage="currentPage"
        :pageSize="pageSize"
        @search="handleSearch"
        @edit="editFacility"
        @delete="deleteFacility"
        @pageChange="handleCurrentChange"
        @sizeChange="handleSizeChange"
      >
        <!-- 自定义设施名称列 -->
        <template #name="{ row }">
          <strong>{{ row.name }}</strong>
        </template>
        
        <!-- 自定义部门列 -->
        <template #department="{ row }">
          {{ row.department?.name || '-' }}
        </template>
      </BaseTable>
    </div>

    <!-- 新增/编辑设施弹窗 -->
    <el-dialog
      v-model="facilityDialogVisible"
      :title="facilityDialogTitle"
      width="800px"
      destroy-on-close
    >
      <el-form
        ref="facilityFormRef"
        :model="facilityForm"
        :rules="facilityRules"
        label-width="120px"
        class="facility-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设施编号" prop="facilityCode">
              <el-input v-model="facilityForm.facilityCode" placeholder="请输入设施编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设施名称" prop="name">
              <el-input v-model="facilityForm.name" placeholder="请输入设施名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设施类型" prop="type">
              <el-select v-model="facilityForm.type" placeholder="请选择类型" style="width: 100%">
                <el-option
                  v-for="(label, value) in FACILITY_TYPES"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属部门" prop="departmentId">
              <el-select v-model="facilityForm.departmentId" placeholder="请选择部门" style="width: 100%">
                <el-option
                  v-for="dept in departments"
                  :key="dept.id"
                  :label="dept.name"
                  :value="dept.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="位置" prop="location">
          <el-input v-model="facilityForm.location" placeholder="请输入设施位置" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生物安全等级">
              <el-select v-model="facilityForm.biosafetyLevel" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="level in BIOSAFETY_LEVELS"
                  :key="level.value"
                  :label="level.label"
                  :value="level.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="facilityForm.status" placeholder="请选择状态" style="width: 100%">
                <el-option
                  v-for="(label, value) in FACILITY_STATUSES"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="负责人">
          <el-select v-model="facilityForm.responsiblePersonId" placeholder="请选择负责人" style="width: 100%">
            <el-option
              v-for="person in responsiblePersons"
              :key="person.id"
              :label="person.name"
              :value="person.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="facilityForm.description" type="textarea" :rows="3" placeholder="请输入描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="facilityDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveFacility" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 环境监测弹窗 -->
    <el-dialog v-model="monitorDialogVisible" title="环境监测记录" width="900px">
      <el-table :data="monitorRecords" stripe>
        <el-table-column prop="monitorTime" label="监测时间" width="160" />
        <el-table-column prop="facilityName" label="设施" min-width="120" />
        <el-table-column prop="temperature" label="温度(C)" width="100" />
        <el-table-column prop="humidity" label="湿度(%RH)" width="100" />
        <el-table-column prop="pressure" label="压差(Pa)" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'NORMAL' ? 'success' : 'danger'">
              {{ row.status === 'NORMAL' ? '正常' : '异常' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>


<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  OfficeBuilding, ArrowLeft, Plus, Odometer, Check,
  TrendCharts, Warning
} from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import { useFacilityData, useFacilityForm } from './composables'
import {
  FACILITY_TYPES, FACILITY_STATUSES, BIOSAFETY_LEVELS,
  STATISTICS_CONFIG, DEFAULT_DEPARTMENTS, DEFAULT_RESPONSIBLE_PERSONS
} from './utils/constants'
import type { Statistics } from './types'

const router = useRouter()

// 部门列表
const departments = ref(DEFAULT_DEPARTMENTS.map(d => ({ id: d.value, name: d.label })))

// 负责人列表
const responsiblePersons = ref(DEFAULT_RESPONSIBLE_PERSONS.map(p => ({ id: p.value, name: p.label })))

// 表格列配置
const columns = [
  { prop: 'facilityCode', label: '设施编号', minWidth: 120 },
  { prop: 'name', label: '设施名称', minWidth: 150, slot: 'name' },
  { prop: 'type', label: '类型', minWidth: 100, formatter: (val: string) => FACILITY_TYPES[val] || val },
  { prop: 'department', label: '所属部门', minWidth: 120, slot: 'department' },
  { prop: 'location', label: '位置', minWidth: 120, emptyText: '-' },
  { prop: 'biosafetyLevel', label: '生物安全等级', minWidth: 120, emptyText: '-' },
  {
    prop: 'status',
    label: '状态',
    minWidth: 100,
    tag: {
      type: (val: string) => ({ ACTIVE: 'success', MAINTENANCE: 'warning', INACTIVE: 'info' }[val] || 'info'),
      label: (val: string) => FACILITY_STATUSES[val] || val
    }
  },
  { prop: 'responsiblePerson', label: '负责人', minWidth: 100, formatter: (val: any) => val?.name || '-' }
]

// 搜索字段配置
const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索设施名称/编号', span: 6 },
  {
    type: 'select',
    prop: 'type',
    placeholder: '所有类型',
    span: 4,
    options: [
      { label: '实验室', value: 'LAB' },
      { label: '办公室', value: 'OFFICE' },
      { label: '仓库', value: 'WAREHOUSE' },
      { label: '洁净区', value: 'CLEANROOM' }
    ]
  },
  {
    type: 'select',
    prop: 'status',
    placeholder: '所有状态',
    span: 4,
    options: [
      { label: '在用', value: 'ACTIVE' },
      { label: '维护中', value: 'MAINTENANCE' },
      { label: '停用', value: 'INACTIVE' }
    ]
  },
  {
    type: 'select',
    prop: 'departmentId',
    placeholder: '所有部门',
    span: 4,
    options: departments.value.map(d => ({ label: d.name, value: d.id }))
  }
]

// 数据管理
const {
  statistics,
  loading,
  facilityList,
  currentPage,
  pageSize,
  totalElements,
  monitorRecords,
  handleSearch,
  handleCurrentChange,
  handleSizeChange,
  loadFacilities
} = useFacilityData()

// 表单管理
const {
  facilityDialogVisible,
  facilityDialogTitle,
  facilityFormRef,
  facilityForm,
  facilityRules,
  saving,
  openAddModal,
  editFacility,
  deleteFacility,
  saveFacility
} = useFacilityForm(loadFacilities)

// 环境监测弹窗
const monitorDialogVisible = ref(false)
const openMonitorModal = () => {
  monitorDialogVisible.value = true
}

// 返回
const goBack = () => {
  router.back()
}
</script>


<style scoped lang="scss">
.facility-management {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);

  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .header-subtitle {
      margin: 0.25rem 0 0 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }
  }

  .content-area {
    padding: 1.5rem 2rem;
  }

  .stat-row {
    margin-bottom: 1.5rem;

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 1.25rem;

      &.border-primary { border-left: 4px solid var(--medical-blue); }
      &.border-success { border-left: 4px solid #67c23a; }
      &.border-warning { border-left: 4px solid #e6a23c; }
      &.border-danger { border-left: 4px solid #f56c6c; }

      .stat-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .stat-value {
        font-size: 1.75rem;
        font-weight: 700;
        color: #303133;
      }

      .stat-label {
        color: #909399;
        font-size: 0.875rem;
      }

      .stat-icon {
        font-size: 2rem;
      }

      .text-primary { color: var(--medical-blue); }
      .text-success { color: #67c23a; }
      .text-warning { color: #e6a23c; }
      .text-danger { color: #f56c6c; }
    }
  }

  // 表格样式 - 禁止换行
  :deep(.el-table) {
    .el-table__cell {
      white-space: nowrap;
    }

    // 操作列按钮不换行
    .el-button {
      white-space: nowrap;
      margin-left: 0;
      margin-right: 8px;

      &:last-child {
        margin-right: 0;
      }
    }

    // 操作列单元格
    td:last-child .cell {
      white-space: nowrap;
      display: flex;
      flex-wrap: nowrap;
      justify-content: flex-start;
      align-items: center;
    }
  }
}
</style>
