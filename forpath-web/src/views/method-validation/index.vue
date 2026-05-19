<template>
  <div class="method-validation">
    <!-- 头部 -->
    <div class="page-header">
      <div>
        <h3><i class="bi bi-check2-square"></i>方法学验证管理</h3>
        <p>CNAS-CL02:2023 Clause 7.3 - 检测过程和方法验证</p>
      </div>
      <div>
        <el-button @click="$router.back()"><i class="bi bi-arrow-left"></i>返回</el-button>
        <el-button type="primary" @click="openModal('validation')"><i class="bi bi-plus-lg"></i>新建验证计划</el-button>
      </div>
    </div>
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stats-row">
      <el-col :span="6" v-for="(s, i) in stats" :key="i">
        <div class="stat-card" :class="s.class">
          <div class="stat-icon"><i :class="s.icon"></i></div>
          <div>
            <div class="stat-value">{{ s.value }}</div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
        </div>
      </el-col>
    </el-row>
    <!-- Tab表格 -->
    <el-tabs v-model="activeTab" class="main-tabs">
      <el-tab-pane v-for="tab in tabsConfig" :key="tab.name" :name="tab.name">
        <template #label><i :class="tab.icon"></i>{{ tab.label }}</template>
        <BaseTable :ref="el => { if (el) tableRefs[tab.name] = el }" :data="tableData[tab.name as keyof typeof tableData]" :loading="loading[tab.name as keyof typeof loading]" :columns="(tab as any).columns" :search-fields="(tab as any).searchFields" :action-span="(tab as any).actionSpan || 6" :show-export="false" @search="(form: any) => handleSearch(tab.name, form)" @reset="handleReset(tab.name)">
          <template #toolbar-right>
            <el-button size="small" @click="refresh(tab.name)"><i class="bi bi-arrow-clockwise"></i>刷新</el-button>
            <el-button v-if="tab.name === 'list'" size="small" @click="batchImport"><i class="bi bi-upload"></i>导入</el-button>
            <el-button v-if="tab.name === 'plan'" type="primary" size="small" @click="openModal('plan')"><i class="bi bi-plus-lg"></i>新建计划</el-button>
            <el-button v-if="tab.name === 'comparison'" type="primary" size="small" @click="openModal('comparison')"><i class="bi bi-plus-lg"></i>新建比对</el-button>
            <el-button v-if="tab.name === 'report'" type="primary" size="small" @click="generateReport"><i class="bi bi-file-earmark-plus"></i>生成报告</el-button>
          </template>
          <template #type="{ row }"><span class="tag">{{ typeLabels[row.type] }}</span></template>
          <template #status="{ row }"><span :class="getStatusClass(row.status)">{{ statusMap[row.status] || row.status }}</span></template>
          <template #planStatus="{ row }"><span :class="getStatusClass(row.status)">{{ planLabels[row.status] }}</span></template>
          <template #compStatus="{ row }"><span :class="getStatusClass(row.status)">{{ compLabels[row.status] }}</span></template>
          <template #reportStatus="{ row }"><span :class="getStatusClass(row.status)">{{ reportLabels[row.status] }}</span></template>
          <template #cycle="{ row }">{{ row.startDate }} ~ {{ row.endDate }}</template>
          <template #progress="{ row }"><el-progress :percentage="row.progress" :stroke-width="6" /></template>
          <template #date="{ row }">{{ row.completeDate || row.comparisonDate || row.generateDate || '-' }}</template>
          <template #actions="{ row }">
            <el-button type="primary" link @click="viewDetail(row)"><i class="bi bi-eye"></i></el-button>
            <el-button v-if="activeTab === 'list'" type="success" link @click="openDataEntry(row)"><i class="bi bi-input-cursor"></i></el-button>
            <el-button type="info" link @click="editRow(row)"><i class="bi bi-pencil"></i></el-button>
          </template>
        </BaseTable>
      </el-tab-pane>
    </el-tabs>
    <!-- 验证项目弹窗 -->
    <el-dialog v-model="modals.validation" :title="form.validation.id ? '编辑验证项目' : '新建验证项目'" width="800px" class="validation-dialog">
      <el-form :model="form.validation" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12" v-for="f in validationFormFields" :key="f.prop">
            <el-form-item :label="f.label" :required="(f as any).required">
              <el-input v-if="f.type === 'input'" v-model="(form.validation as any)[f.prop]" :placeholder="(f as any).placeholder" />
              <el-select v-else-if="f.type === 'select'" v-model="(form.validation as any)[f.prop]" :placeholder="(f as any).placeholder" style="width:100%"><el-option v-for="opt in (f as any).options" :key="opt.value" :label="opt.label" :value="opt.value" /></el-select>
              <el-date-picker v-else-if="f.type === 'date'" v-model="(form.validation as any)[f.prop]" type="date" placeholder="选择日期" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24" v-for="f in validationTextFields" :key="f.prop"><el-form-item :label="f.label"><el-input v-model="(form.validation as any)[f.prop]" type="textarea" :rows="2" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="modals.validation = false">取消</el-button><el-button type="primary" @click="saveValidation">保存</el-button></template>
    </el-dialog>
    <!-- 验证计划弹窗 -->
    <el-dialog v-model="modals.plan" :title="form.plan.id ? '编辑验证计划' : '新建验证计划'" width="700px" class="validation-dialog">
      <el-form :model="form.plan" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="计划编号"><el-input v-model="form.plan.code" placeholder="如：VP-2026-001" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="计划名称" required><el-input v-model="form.plan.name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="开始日期"><el-date-picker v-model="form.plan.startDate" type="date" style="width:100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="结束日期"><el-date-picker v-model="form.plan.endDate" type="date" style="width:100%" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="计划描述"><el-input v-model="form.plan.description" type="textarea" :rows="3" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="modals.plan = false">取消</el-button><el-button type="primary" @click="savePlan">保存</el-button></template>
    </el-dialog>
    <!-- 方法比对弹窗 -->
    <el-dialog v-model="modals.comparison" title="方法比对分析" width="1000px" class="validation-dialog">
      <el-form :model="form.comparison" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="比对编号" required><el-input v-model="form.comparison.code" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="项目名称" required><el-input v-model="form.comparison.name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="原方法" required><el-input v-model="form.comparison.oldMethod" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="新方法" required><el-input v-model="form.comparison.newMethod" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="样本数"><el-input-number v-model="form.comparison.sampleCount" :min="5" style="width:100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="比对日期"><el-date-picker v-model="form.comparison.comparisonDate" type="date" style="width:100%" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="modals.comparison = false">取消</el-button><el-button type="primary" @click="saveComparison">保存</el-button></template>
    </el-dialog>
    <!-- 详情弹窗 -->
    <el-dialog v-model="modals.detail" title="验证项目详情" width="900px" class="validation-dialog">
      <el-descriptions :column="2" border v-if="currentRow">
        <el-descriptions-item v-for="f in detailFields" :key="f.prop" :label="f.label">{{ f.format ? f.format(currentRow[f.prop]) : (currentRow[f.prop] || '-') }}</el-descriptions-item>
      </el-descriptions>
      <template #footer><el-button @click="modals.detail = false">关闭</el-button><el-button type="primary" @click="editFromDetail">编辑</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import BaseTable from '@/components/BaseTable/index.vue'
import { useMethodValidation } from './composables/useMethodValidation'
import {
  tabsConfig,
  validationFormFields,
  validationTextFields,
  detailFields,
  planLabels,
  compLabels,
  reportLabels
} from './utils/constants'

const {
  activeTab,
  tableRefs,
  currentRow,
  modals,
  form,
  stats,
  loading,
  tableData,
  statusMap,
  typeLabels,
  getStatusClass,
  handleSearch,
  handleReset,
  refresh,
  openModal,
  saveValidation,
  savePlan,
  saveComparison,
  viewDetail,
  editRow,
  editFromDetail,
  openDataEntry,
  batchImport,
  generateReport
} = useMethodValidation()
</script>

<style scoped lang="scss">
.method-validation { background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%); min-height: 100vh; }
.page-header { background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%); color: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center;
  h3 { margin: 0; font-weight: 600; i { margin-right: 0.5rem; } } p { margin: 0.25rem 0 0; opacity: 0.95; font-size: 0.9rem; }
}
.stats-row { padding: 1rem 1.5rem 0; }
.stat-card { background: white; border-radius: 12px; padding: 1.25rem; display: flex; align-items: center; gap: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  &.warning { border-left: 4px solid #f59e0b; i { color: #f59e0b; } } &.info { border-left: 4px solid #3b82f6; i { color: #3b82f6; } } &.success { border-left: 4px solid #22c55e; i { color: #22c55e; } } &.danger { border-left: 4px solid #ef4444; i { color: #ef4444; } }
}
.stat-icon i { font-size: 2rem; } .stat-value { font-size: 1.75rem; font-weight: 700; color: var(--medical-blue); } .stat-label { color: #6c757d; font-size: 0.875rem; }
.main-tabs { padding: 1rem 1.5rem; }
.tag { padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; background: #e0f7fa; color: var(--medical-blue); }
.status-badge { padding: 0.35rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 600; display: inline-block; }
.status-PENDING { background: #fef3c7; color: #92400e; } .status-IN_PROGRESS { background: #dbeafe; color: #1e40af; } .status-COMPLETED { background: #d1fae5; color: #065f46; } .status-EXPIRED { background: #fee2e2; color: #991b1b; } .status-APPROVED { background: #c7d2fe; color: #3730a3; }
</style>
