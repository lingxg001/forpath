<template>
  <div class="qc-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><TrendCharts /></el-icon>室内质控管理 (IQC)</h3>
        <p class="mb-0 opacity-75">CNAS-CL02:2023 室内质量控制</p>
      </div>
      <div>
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-button type="default" @click="openPlanModal">
          <el-icon><Plus /></el-icon> 新建质控计划
        </el-button>
        <el-button type="default" plain class="ms-2" @click="openResultModal">
          <el-icon><DocumentAdd /></el-icon> 录入质控结果
        </el-button>
      </div>
    </div>
    
    <!-- 内容区 -->
    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.totalPlans }}</div>
                <div class="text-muted">质控计划</div>
              </div>
              <el-icon class="stat-icon text-primary"><Document /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.inControlCount }}</div>
                <div class="text-muted">本月在控</div>
              </div>
              <el-icon class="stat-icon text-success"><CircleCheck /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.warningCount }}</div>
                <div class="text-muted">本月警告</div>
              </div>
              <el-icon class="stat-icon text-warning"><Warning /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.outOfControlCount }}</div>
                <div class="text-muted">本月失控</div>
              </div>
              <el-icon class="stat-icon text-danger"><CircleClose /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>
      
      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" type="border-card" class="qc-tabs">
        <!-- 质控计划 -->
        <el-tab-pane name="plan">
          <template #label>
            <el-icon><List /></el-icon>
            <span>质控计划</span>
          </template>
          <div class="tab-content">
            <!-- 筛选 -->
            <el-row :gutter="12" class="mb-3">
              <el-col :span="8">
                <el-input v-model="planFilters.keyword" placeholder="搜索检测项或编号" clearable />
              </el-col>
              <el-col :span="6">
                <el-select v-model="planFilters.status" placeholder="所有状态" clearable style="width: 100%">
                  <el-option v-for="(label, value) in planStatuses" :key="value" :label="label" :value="value" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-select v-model="planFilters.level" placeholder="所有水平" clearable style="width: 100%">
                  <el-option v-for="(label, value) in controlLevels" :key="value" :label="label" :value="value" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-button type="primary" @click="loadPlans" style="width: 100%">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
              </el-col>
            </el-row>
            
            <!-- 表格 -->
            <el-table :data="planList" stripe v-loading="planLoading">
              <el-table-column prop="batchNo" label="计划编号" min-width="120" />
              <el-table-column prop="testItem" label="检测项" min-width="150" />
              <el-table-column prop="methodology" label="方法" min-width="120" />
              <el-table-column prop="level" label="质控水平" min-width="100">
                <template #default="{ row }">{{ controlLevels[row.level] || row.level }}</template>
              </el-table-column>
              <el-table-column prop="targetValue" label="靶值" min-width="80" />
              <el-table-column prop="sd" label="标准差" min-width="80" />
              <el-table-column prop="frequency" label="质控频率" min-width="100" />
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)">{{ planStatuses[row.status] || row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="100" fixed="right">
                <template #default="{ row }">
                  <el-button type="primary" link @click="editPlan(row)">编辑</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <!-- 质控结果 -->
        <el-tab-pane name="result">
          <template #label>
            <el-icon><Document /></el-icon>
            <span>质控结果</span>
          </template>
          <div class="tab-content">
            <!-- 筛选 -->
            <el-row :gutter="12" class="mb-3">
              <el-col :span="8">
                <el-select v-model="resultFilters.qcPlanId" placeholder="选择质控计划" clearable style="width: 100%">
                  <el-option v-for="plan in planOptions" :key="plan.id" :label="plan.batchNo + ' - ' + plan.testItem" :value="plan.id" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-select v-model="resultFilters.status" placeholder="所有状态" clearable style="width: 100%">
                  <el-option v-for="(label, value) in resultStatuses" :key="value" :label="label" :value="value" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-date-picker v-model="resultFilters.date" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
              </el-col>
              <el-col :span="4">
                <el-button type="primary" @click="loadResults" style="width: 100%">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
              </el-col>
            </el-row>
            
            <!-- 表格 -->
            <el-table :data="resultList" stripe v-loading="resultLoading">
              <el-table-column prop="date" label="日期" min-width="110" />
              <el-table-column prop="testItem" label="检测项" min-width="150" />
              <el-table-column prop="batchNo" label="批号" min-width="120" />
              <el-table-column prop="result" label="结果" min-width="80" />
              <el-table-column prop="targetValue" label="靶值" min-width="80" />
              <el-table-column prop="sd" label="SD" min-width="80" />
              <el-table-column prop="cv" label="CV%" min-width="80">
                <template #default="{ row }">{{ row.cv ? row.cv + '%' : '-' }}</template>
              </el-table-column>
              <el-table-column prop="status" label="控制状态" min-width="100">
                <template #default="{ row }">
                  <span :class="getControlStatusClass(row.status)">{{ resultStatuses[row.status] || row.status }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="operator" label="操作者" min-width="100" />
            </el-table>
          </div>
        </el-tab-pane>
        
        <!-- 质控图 -->
        <el-tab-pane name="chart">
          <template #label>
            <el-icon><TrendCharts /></el-icon>
            <span>质控图</span>
          </template>
          <div class="tab-content">
            <!-- 筛选 -->
            <el-row :gutter="12" class="mb-3">
              <el-col :span="8">
                <el-select v-model="chartFilters.planId" placeholder="选择质控计划" clearable style="width: 100%">
                  <el-option v-for="plan in planOptions" :key="plan.id" :label="plan.batchNo + ' - ' + plan.testItem" :value="plan.id" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-date-picker v-model="chartFilters.startDate" type="date" placeholder="开始日期" value-format="YYYY-MM-DD" style="width: 100%" />
              </el-col>
              <el-col :span="6">
                <el-date-picker v-model="chartFilters.endDate" type="date" placeholder="结束日期" value-format="YYYY-MM-DD" style="width: 100%" />
              </el-col>
              <el-col :span="4">
                <el-button type="primary" @click="loadQCChart" style="width: 100%">
                  <el-icon><TrendCharts /></el-icon> 生成图表
                </el-button>
              </el-col>
            </el-row>
            
            <!-- 图表 -->
            <div ref="chartRef" class="chart-container"></div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    
    <!-- 新建/编辑质控计划弹窗 -->
    <el-dialog v-model="planModalVisible" :title="planForm.id ? '编辑质控计划' : '新建质控计划'" width="700px">
      <el-form ref="planFormRef" :model="planForm" :rules="planFormRules" label-width="140px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="计划编号" prop="batchNo">
              <el-input v-model="planForm.batchNo" placeholder="请输入计划编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检测项目名称" prop="testItem">
              <el-input v-model="planForm.testItem" placeholder="请输入检测项目名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="方法">
              <el-input v-model="planForm.methodology" placeholder="请输入方法" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="质控频率">
              <el-input v-model="planForm.frequency" placeholder="请输入质控频率" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="靶值">
              <el-input-number v-model="planForm.targetValue" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标准差(SD)">
              <el-input-number v-model="planForm.sd" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="planModalVisible = false">取消</el-button>
        <el-button type="primary" @click="savePlan" :loading="planSubmitLoading">保存</el-button>
      </template>
    </el-dialog>
    
    <!-- 录入质控结果弹窗 -->
    <el-dialog v-model="resultModalVisible" title="录入质控结果" width="600px">
      <el-form ref="resultFormRef" :model="resultForm" :rules="resultFormRules" label-width="100px">
        <el-form-item label="日期" prop="date">
          <el-date-picker v-model="resultForm.date" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="质控计划" prop="qcPlanId">
          <el-select v-model="resultForm.qcPlanId" placeholder="选择质控计划" style="width: 100%">
            <el-option v-for="plan in planOptions" :key="plan.id" :label="plan.batchNo + ' - ' + plan.testItem" :value="plan.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="结果值" prop="result">
          <el-input-number v-model="resultForm.result" :precision="2" :step="0.1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="操作者" prop="operator">
          <el-input v-model="resultForm.operator" placeholder="请输入操作者姓名" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="resultForm.remarks" type="textarea" :rows="3" placeholder="请输入备注（可选）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resultModalVisible = false">取消</el-button>
        <el-button type="primary" @click="submitResult" :loading="resultSubmitLoading">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  TrendCharts,
  Plus,
  List,
  Search,
  Document,
  CircleCheck,
  Warning,
  CircleClose,
  DocumentAdd,
  ArrowLeft
} from '@element-plus/icons-vue'
import { useQCManagement } from './composables/useQCManagement'

const {
  // 路由
  goBack,
  // 状态
  activeTab,
  planLoading,
  resultLoading,
  planSubmitLoading,
  // 数据
  statistics,
  planList,
  resultList,
  planOptions,
  // 筛选
  planFilters,
  resultFilters,
  chartFilters,
  // 弹窗和表单
  planModalVisible,
  planFormRef,
  chartRef,
  planForm,
  resultModalVisible,
  resultFormRef,
  resultSubmitLoading,
  resultForm,
  // 常量
  planStatuses,
  controlLevels,
  resultStatuses,
  planFormRules,
  resultFormRules,
  // 工具函数
  getStatusType,
  getControlStatusClass,
  // 操作方法
  loadPlans,
  loadResults,
  loadQCChart,
  openPlanModal,
  editPlan,
  savePlan,
  openResultModal,
  submitResult
} = useQCManagement()
</script>

<style scoped lang="scss">
.qc-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

// 页面头部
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
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  
  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
  }
  
  .el-button {
    background: white;
    border: none;
    color: var(--medical-blue);
    
    &:hover {
      background: #f0f9ff;
      color: var(--medical-blue-light);
    }
    
    &.is-plain {
      background: transparent;
      border: 1px solid white;
      color: white;
      
      &:hover {
        background: white;
        color: var(--medical-blue);
      }
    }
  }
}

// 统计卡片
.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1.25rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border-left: 4px solid transparent;
  transition: all 0.3s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  
  &.border-primary { border-left-color: var(--medical-blue); }
  &.border-success { border-left-color: #10b981; }
  &.border-warning { border-left-color: #f59e0b; }
  &.border-danger { border-left-color: #ef4444; }
  
  .stat-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #1e293b;
    line-height: 1.2;
  }
  
  .stat-icon {
    font-size: 2rem;
  }
}

// Tab样式
.qc-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }
  
  :deep(.el-tabs__content) {
    padding: 0;
  }
}

.tab-content {
  padding: 1.25rem;
  background: white;
  border-radius: 0 0 8px 8px;
}

// 图表容器
.chart-container {
  height: 400px;
  background: white;
  border-radius: 8px;
}

// 控制状态样式
.status-in-control {
  color: #10b981;
  font-weight: 600;
}

.status-warning {
  color: #f59e0b;
  font-weight: 600;
}

.status-out {
  color: #ef4444;
  font-weight: 600;
}

// 工具类
.d-flex {
  display: flex;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-center {
  align-items: center;
}

.text-muted {
  color: #6b7280;
}

.text-primary {
  color: var(--medical-blue);
}

.text-success {
  color: #10b981;
}

.text-warning {
  color: #f59e0b;
}

.text-danger {
  color: #ef4444;
}

.me-2 {
  margin-right: 0.5rem;
}

.ms-2 {
  margin-left: 0.5rem;
}

.mb-0 {
  margin-bottom: 0;
}

.mb-3 {
  margin-bottom: 0.75rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.opacity-75 {
  opacity: 0.75;
}

.p-4 {
  padding: 1.5rem;
}
</style>
