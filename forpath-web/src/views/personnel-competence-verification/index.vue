<template>
  <div class="personnel-page">
    <!-- Header -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><UserFilled /></el-icon> 人员能力验证</h3>
        <p>CNAS-CL02:2023 Clause 6.2 人员能力评价</p>
      </div>
      <div class="header-actions">
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-button @click="exportData">
          <el-icon><Download /></el-icon> 导出
        </el-button>
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon> 新增验证
        </el-button>
      </div>
    </div>

    <!-- Stats Cards -->
    <el-row :gutter="16" class="stats-row">
      <el-col :span="4">
        <div class="stat-card">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">验证人员</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card excellent">
          <div class="stat-value">{{ stats.excellent }}</div>
          <div class="stat-label">优秀(≥90)</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card good">
          <div class="stat-value">{{ stats.good }}</div>
          <div class="stat-label">良好(80-89)</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card competent">
          <div class="stat-value">{{ stats.competent }}</div>
          <div class="stat-label">合格(60-79)</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card warning">
          <div class="stat-value">{{ stats.needsImprovement }}</div>
          <div class="stat-label">需改进(&lt;60)</div>
        </div>
      </el-col>
      <el-col :span="4">
        <div class="stat-card info">
          <div class="stat-value">{{ stats.unassessed }}</div>
          <div class="stat-label">待评估</div>
        </div>
      </el-col>
    </el-row>

    <!-- Filter -->
    <el-card class="filter-card">
      <el-form :model="filterForm" inline>
        <el-form-item label="部门">
          <el-select v-model="filterForm.dept" placeholder="全部" clearable style="width: 120px">
            <el-option v-for="opt in deptOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="验证方法">
          <el-select v-model="filterForm.method" placeholder="全部" clearable style="width: 120px">
            <el-option v-for="opt in methodOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filterForm.status" placeholder="全部" clearable style="width: 100px">
            <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleFilter">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- Personnel Table -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>人员能力矩阵</span>
          <el-radio-group v-model="viewMode" size="small">
            <el-radio-button label="matrix">能力矩阵</el-radio-button>
            <el-radio-button label="records">验证记录</el-radio-button>
          </el-radio-group>
        </div>
      </template>

      <!-- Matrix View -->
      <el-table v-if="viewMode === 'matrix'" :data="filteredPersonnel" border v-loading="loading">
        <el-table-column label="人员" min-width="140" fixed="left">
          <template #default="{ row }">
            <div class="person-cell">
              <el-avatar :size="32" :icon="UserFilled" />
              <div class="person-info">
                <el-link type="primary" @click="showDetail(row)">{{ row.name }}</el-link>
                <div class="text-muted">{{ row.position }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="dept" label="部门" width="100" />
        <el-table-column label="综合评分" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getScoreType(row.overallScore)" effect="dark">
              {{ row.overallScore }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column
          v-for="item in competenceItems"
          :key="item.id"
          :label="item.name"
          min-width="90"
          align="center"
        >
          <template #default="{ row }">
            <span :class="levelClassMap[row.competences[item.id]?.level] || 'level-none'">
              {{ row.competences[item.id]?.score ?? '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="showDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- Records View -->
      <el-table v-else :data="filteredRecords" border v-loading="loading">
        <el-table-column type="index" width="50" align="center" />
        <el-table-column prop="personnelName" label="人员" width="100" />
        <el-table-column prop="dept" label="部门" width="100" />
        <el-table-column prop="item" label="能力项" width="120" />
        <el-table-column prop="method" label="验证方法" width="120">
          <template #default="{ row }">
            <el-tag :type="methodTypeMap[row.method] || 'info'" size="small">{{ row.method }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="result" label="验证结果" width="100" />
        <el-table-column prop="score" label="得分" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="getScoreType(row.score)" size="small">{{ row.score }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="conclusion" label="结论" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.conclusion === '合格' ? 'success' : 'danger'" size="small">
              {{ row.conclusion }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="date" label="验证日期" width="110" />
        <el-table-column prop="assessor" label="评估人" width="100" />
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="editRecord(row)">编辑</el-button>
            <el-button type="danger" link @click="deleteRecord(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑验证记录' : '新增能力验证'"
      width="650px"
    >
      <el-form :model="form" label-width="100px" :rules="formRules" ref="formRef">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="人员" prop="personnelId">
              <el-select v-model="form.personnelId" placeholder="选择人员" style="width: 100%" @change="onPersonChange">
                <el-option v-for="p in personnelList" :key="p.id" :label="p.name" :value="p.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证日期" prop="date">
              <el-date-picker v-model="form.date" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="能力项" prop="item">
              <el-select v-model="form.item" placeholder="选择能力项" style="width: 100%">
                <el-option v-for="item in competenceItems" :key="item.id" :label="item.name" :value="item.name" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证方法" prop="method">
              <el-select v-model="form.method" placeholder="选择方法" style="width: 100%">
                <el-option v-for="opt in methodOptions.slice(1)" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="评判标准" prop="standard">
              <el-input v-model="form.standard" placeholder="如：符合率≥90%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证结果" prop="result">
              <el-input v-model="form.result" placeholder="如：95%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="得分" prop="score">
              <el-slider v-model="form.score" :max="100" show-input />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结论" prop="conclusion">
              <el-radio-group v-model="form.conclusion">
                <el-radio v-for="opt in conclusionOptions" :key="opt.value" :label="opt.value">{{ opt.label }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="评估人" prop="assessor">
          <el-input v-model="form.assessor" placeholder="输入评估人" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remarks" type="textarea" :rows="2" placeholder="输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecord">保存</el-button>
      </template>
    </el-dialog>

    <!-- Detail Dialog -->
    <el-dialog v-model="detailVisible" title="人员能力详情" width="700px">
      <div v-if="currentPerson">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-card>
              <template #header>基本信息</template>
              <p><strong>姓名：</strong>{{ currentPerson.name }}</p>
              <p><strong>部门：</strong>{{ currentPerson.dept }}</p>
              <p><strong>岗位：</strong>{{ currentPerson.position }}</p>
              <p>
                <strong>综合评分：</strong>
                <el-tag :type="getScoreType(currentPerson.overallScore)">
                  {{ currentPerson.overallScore }}分
                </el-tag>
              </p>
            </el-card>
          </el-col>
          <el-col :span="16">
            <el-card>
              <template #header>能力详情</template>
              <div v-for="item in competenceItems" :key="item.id" class="competence-item">
                <span class="item-name">{{ item.name }}</span>
                <el-progress
                  :percentage="currentPerson.competences[item.id]?.score || 0"
                  :color="progressColors"
                  :status="getProgressStatus(currentPerson.competences[item.id]?.score)"
                />
                <span class="item-score">{{ currentPerson.competences[item.id]?.score || 0 }}分</span>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import {
  UserFilled, Download, Plus, Search, ArrowLeft
} from '@element-plus/icons-vue'
import { usePersonnelCompetence } from './composables/usePersonnelCompetence'
import {
  competenceItems,
  deptOptions,
  methodOptions,
  statusOptions,
  conclusionOptions,
  formRules,
  progressColors,
  methodTypeMap,
  levelClassMap
} from './utils/constants'

const {
  loading,
  viewMode,
  personnelList,
  currentPerson,
  dialogVisible,
  detailVisible,
  isEdit,
  formRef,
  filterForm,
  stats,
  form,
  filteredPersonnel,
  filteredRecords,
  goBack,
  getScoreType,
  getProgressStatus,
  handleFilter,
  resetFilter,
  openAddDialog,
  onPersonChange,
  saveRecord,
  editRecord,
  deleteRecord,
  showDetail,
  exportData,
  initData
} = usePersonnelCompetence()

onMounted(() => {
  initData()
})
</script>

<style scoped lang="scss">
.personnel-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.25);

  h3 {
    margin: 0;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.9;
    font-size: 0.9rem;
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;
  }
}

.stats-row {
  padding: 1.5rem 2rem 0;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1.25rem;
  text-align: center;
  border-left: 4px solid #e2e8f0;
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

  &.excellent { border-left-color: #10b981; }
  &.good { border-left-color: #3b82f6; }
  &.competent { border-left-color: #f59e0b; }
  &.warning { border-left-color: #ef4444; }
  &.info { border-left-color: #6b7280; }
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1.25rem;
  text-align: center;
  border-left: 4px solid #cbd5e0;

  &.excellent { border-left-color: #10b981; }
  &.good { border-left-color: #3b82f6; }
  &.competent { border-left-color: #f59e0b; }
  &.warning { border-left-color: #ef4444; }
  &.info { border-left-color: #6b7280; }
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 700;
  color: #333;
}

.stat-label {
  color: #666;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.filter-card {
  margin: 1.5rem 2rem;
  background: white;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

.table-card {
  margin: 0 2rem 2rem;
  background: white;
  border-radius: 10px;
  border: 1px solid #e2e8f0;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: var(--medical-blue);
    font-weight: 600;
    background: linear-gradient(135deg, #f8fafc 0%, #f0f9ff 100%);
    padding: 1rem;
    border-bottom: 1px solid #e2e8f0;
  }
}

.person-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;

  .person-info {
    .text-muted {
      font-size: 0.75rem;
      color: #909399;
    }
  }
}

.level-excellent {
  background: #d1fae5;
  color: #065f46;
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

.level-good {
  background: #dbeafe;
  color: #1e40af;
  font-weight: 500;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

.level-competent {
  background: #fef3c7;
  color: #92400e;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

.level-needs-improvement {
  background: #fee2e2;
  color: #991b1b;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  display: inline-block;
}

.level-none {
  color: #999;
}

.competence-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;

  .item-name {
    width: 100px;
    font-size: 0.875rem;
  }

  :deep(.el-progress) {
    flex: 1;
  }

  .item-score {
    width: 50px;
    text-align: right;
    font-size: 0.875rem;
    color: #666;
  }
}
</style>
