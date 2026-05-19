<template>
  <div class="eqa-page">
    <!-- 动态背景 -->
    <div class="bg-animation">
      <div class="bg-gradient"></div>
      <div class="bg-grid"></div>
    </div>

    <!-- 页面头部 -->
    <header class="page-header">
      <div class="header-content">
        <div class="header-left">
          <el-button class="back-btn" @click="goBack" text type="primary">
            <el-icon><Back /></el-icon>
            <span>返回</span>
          </el-button>
          <div class="logo-badge">
            <el-icon><FirstAidKit /></el-icon>
          </div>
          <div class="header-text">
            <h1>病理科室间质评管理</h1>
            <p class="subtitle">EQA External Quality Assessment | CAP/CCPI/国家卫健委质评项目跟踪</p>
          </div>
        </div>
        <div class="header-actions">
          <div class="time-display">
            <el-icon><Timer /></el-icon>
            <span>{{ currentTime }}</span>
          </div>
          <el-button class="action-btn" type="primary" @click="openDialog()">
            <el-icon><Plus /></el-icon>
            <span>新增质评</span>
          </el-button>
        </div>
      </div>
    </header>

    <!-- 统计卡片 -->
    <section class="stats-section">
      <div class="stat-card primary">
        <div class="stat-glow"></div>
        <div class="stat-icon">
          <el-icon><DocumentChecked /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.total }}</div>
          <div class="stat-label">质评项目总数</div>
          <div class="stat-trend">
            <span class="live-dot"></span>
            实时监控
          </div>
        </div>
      </div>

      <div class="stat-card success">
        <div class="stat-glow"></div>
        <div class="stat-icon">
          <el-icon><CircleCheck /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.passed }}</div>
          <div class="stat-label">合格项目</div>
          <div class="stat-status">通过率 {{ stats.passRate }}%</div>
        </div>
      </div>

      <div class="stat-card warning">
        <div class="stat-glow"></div>
        <div class="stat-icon">
          <el-icon><Timer /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.pending }}</div>
          <div class="stat-label">进行中</div>
          <div class="stat-alert">需关注</div>
        </div>
      </div>

      <div class="stat-card danger">
        <div class="stat-glow"></div>
        <div class="stat-icon">
          <el-icon><Warning /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.failed }}</div>
          <div class="stat-label">不合格</div>
          <div class="stat-alert">需改进</div>
        </div>
      </div>
    </section>

    <!-- 搜索筛选区 -->
    <section class="filter-section">
      <div class="filter-card">
        <div class="filter-row">
          <div class="filter-item">
            <span class="filter-label">质评年度</span>
            <el-select v-model="filter.year" placeholder="选择年度" clearable>
              <el-option v-for="year in years" :key="year" :label="year + '年'" :value="year" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">质评机构</span>
            <el-select v-model="filter.organization" placeholder="选择机构" clearable>
              <el-option v-for="org in organizations" :key="org.value" :label="org.label" :value="org.value" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">项目类型</span>
            <el-select v-model="filter.projectType" placeholder="选择类型" clearable>
              <el-option v-for="type in projectTypes" :key="type.value" :label="type.label" :value="type.value" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">状态</span>
            <el-select v-model="filter.status" placeholder="选择状态" clearable>
              <el-option label="合格" value="passed" />
              <el-option label="不合格" value="failed" />
              <el-option label="进行中" value="pending" />
            </el-select>
          </div>
          <div class="filter-actions">
            <el-button type="primary" @click="searchData">
              <el-icon><Search /></el-icon>
              查询
            </el-button>
            <el-button @click="resetFilter">
              <el-icon><Refresh /></el-icon>
              重置
            </el-button>
          </div>
        </div>
      </div>
    </section>

    <!-- 数据表格 -->
    <section class="table-section">
      <div class="table-card">
        <div class="table-header">
          <div class="table-title">
            <el-icon><List /></el-icon>
            <span>质评项目列表</span>
          </div>
          <div class="table-actions">
            <el-button type="success" size="small" @click="exportData">
              <el-icon><Download /></el-icon>
              导出
            </el-button>
          </div>
        </div>
        <el-table :data="filteredList" stripe style="width: 100%" v-loading="loading">
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column prop="year" label="年度" width="80" align="center" />
          <el-table-column prop="batch" label="批次" width="80" align="center" />
          <el-table-column prop="organization" label="质评机构" min-width="160">
            <template #default="{ row }">
              <div class="org-cell">
                <el-tag :type="getOrgType(row.organization)" size="small" effect="plain">
                  {{ getOrgShortName(row.organization) }}
                </el-tag>
                <span class="org-name">{{ row.organization }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="projectType" label="项目类型" width="130">
            <template #default="{ row }">
              <div class="type-cell">
                <el-icon :class="getTypeIconClass(row.projectType)">
                  <component :is="getTypeIcon(row.projectType)" />
                </el-icon>
                <span>{{ row.projectType }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="projectName" label="项目名称" min-width="200" show-overflow-tooltip />
          <el-table-column prop="sampleCount" label="样本数" width="80" align="center" />
          <el-table-column prop="result" label="结果" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="getResultType(row.result)" size="small" effect="dark">
                {{ row.result }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="score" label="得分" width="90" align="center">
            <template #default="{ row }">
              <span class="score-cell" :class="getScoreClass(row.score)">{{ row.score }}分</span>
            </template>
          </el-table-column>
          <el-table-column prop="accuracy" label="符合率" width="90" align="center">
            <template #default="{ row }">
              <span class="accuracy-cell">{{ row.accuracy }}%</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="{ row }">
              <div class="status-cell">
                <span class="status-dot" :class="row.status"></span>
                <span>{{ getStatusText(row.status) }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="reportDate" label="报告日期" width="110" align="center" />
          <el-table-column label="操作" width="150" fixed="right" align="center">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="viewDetail(row)">
                <el-icon><View /></el-icon>
                查看
              </el-button>
              <el-button link type="primary" size="small" @click="openDialog(row)">
                <el-icon><Edit /></el-icon>
                编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="page.current"
            v-model:page-size="page.size"
            :total="page.total"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </section>

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="质评项目详情"
      width="600px"
      class="eqa-dialog detail-dialog"
    >
      <div class="detail-content" v-if="detailData.id">
        <div class="detail-header">
          <div class="detail-title">
            <span class="detail-id">{{ detailData.projectName }}</span>
            <el-tag :type="getResultType(detailData.result)" size="small" effect="dark">{{ detailData.result }}</el-tag>
          </div>
          <div class="detail-subtitle">{{ detailData.organization }} · {{ detailData.year }}年第{{ detailData.batch }}次</div>
        </div>
        
        <div class="detail-grid">
          <div class="detail-item">
            <div class="detail-label">项目类型</div>
            <div class="detail-value">
              <el-icon :class="getTypeIconClass(detailData.projectType)">
                <component :is="getTypeIcon(detailData.projectType)" />
              </el-icon>
              <span>{{ detailData.projectType }}</span>
            </div>
          </div>
          <div class="detail-item">
            <div class="detail-label">样本数量</div>
            <div class="detail-value">{{ detailData.sampleCount }} 个</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">质评得分</div>
            <div class="detail-value score" :class="getScoreClass(detailData.score)">{{ detailData.score }}分</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">诊断符合率</div>
            <div class="detail-value accuracy">{{ detailData.accuracy }}%</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">报告日期</div>
            <div class="detail-value">{{ detailData.reportDate }}</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">状态</div>
            <div class="detail-value">
              <span class="status-dot" :class="detailData.status"></span>
              <span>{{ getStatusText(detailData.status) }}</span>
            </div>
          </div>
        </div>
        
        <div class="detail-section" v-if="detailData.remark">
          <div class="detail-section-title">备注</div>
          <div class="detail-remark">{{ detailData.remark }}</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button type="primary" @click="openDialog(detailData); detailVisible = false;">编辑</el-button>
      </template>
    </el-dialog>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
      class="eqa-dialog"
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="质评年度" prop="year">
              <el-select v-model="form.year" placeholder="选择年度" style="width: 100%">
                <el-option v-for="year in years" :key="year" :label="year + '年'" :value="year" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="批次" prop="batch">
              <el-select v-model="form.batch" placeholder="选择批次" style="width: 100%">
                <el-option label="第一次" value="1" />
                <el-option label="第二次" value="2" />
                <el-option label="第三次" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="质评机构" prop="organization">
          <el-select v-model="form.organization" placeholder="选择质评机构" style="width: 100%">
            <el-option-group label="国内机构">
              <el-option label="国家卫健委临检中心" value="国家卫健委临检中心" />
              <el-option label="省级临检中心" value="省级临检中心" />
              <el-option label="市级临检中心" value="市级临检中心" />
            </el-option-group>
            <el-option-group label="国际机构">
              <el-option label="CAP(美国病理学会)" value="CAP(美国病理学会)" />
              <el-option label="CCPI(中国病理装备协会)" value="CCPI(中国病理装备协会)" />
              <el-option label="NORDIQC" value="NORDIQC" />
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目类型" prop="projectType">
              <el-select v-model="form.projectType" placeholder="选择类型" style="width: 100%">
                <el-option label="常规HE切片" value="常规HE切片" />
                <el-option label="免疫组化(IHC)" value="免疫组化(IHC)" />
                <el-option label="细胞学诊断" value="细胞学诊断" />
                <el-option label="分子病理(FISH)" value="分子病理(FISH)" />
                <el-option label="分子病理(PCR)" value="分子病理(PCR)" />
                <el-option label="特殊染色" value="特殊染色" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样本数量" prop="sampleCount">
              <el-input-number v-model="form.sampleCount" :min="1" :max="50" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="项目名称" prop="projectName">
          <el-input v-model="form.projectName" placeholder="请输入项目名称" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="质评结果" prop="result">
              <el-radio-group v-model="form.result">
                <el-radio-button label="合格" />
                <el-radio-button label="不合格" />
                <el-radio-button label="待定" />
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="得分" prop="score">
              <el-input-number v-model="form.score" :min="0" :max="100" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="诊断符合率" prop="accuracy">
              <el-input-number v-model="form.accuracy" :min="0" :max="100" :precision="1" style="width: 100%">
                <template #suffix>%</template>
              </el-input-number>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报告日期" prop="reportDate">
              <el-date-picker v-model="form.reportDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {
  FirstAidKit, Timer, Plus, DocumentChecked, CircleCheck,
  Warning, Search, Refresh, List, Download, View, Edit,
  Monitor, Crop, DataAnalysis, MagicStick, Grid, Back
} from '@element-plus/icons-vue'
import { useEqa } from './composables/useEqa'
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
  router.back()
}

const {
  currentTime,
  stats,
  filter,
  loading,
  page,
  filteredList,
  detailVisible,
  detailData,
  dialogVisible,
  dialogTitle,
  formRef,
  form,
  years,
  organizations,
  projectTypes,
  formRules,
  getOrgType,
  getOrgShortName,
  getTypeIcon,
  getTypeIconClass,
  getScoreClass,
  getResultType,
  getStatusText,
  viewDetail,
  openDialog,
  searchData,
  resetFilter,
  handleSizeChange,
  handleCurrentChange,
  handleSubmit,
  exportData
} = useEqa()
</script>
<style scoped lang="scss">
$primary: var(--medical-blue);
$primary-dark: var(--medical-blue-light);
$success: #22c55e;
$warning: #f59e0b;
$danger: #ef4444;
$info: #06b6d4;

.eqa-page {
  min-height: 100vh;
  position: relative;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
  overflow-x: hidden;
  padding-bottom: 2rem;
}

// 动态背景
.bg-animation {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
}

.bg-gradient {
  position: absolute;
  top: -50%;
  left: -50%;
  right: -50%;
  bottom: -50%;
  background: radial-gradient(ellipse at 30% 20%, rgba(var(--medical-blue-rgb), 0.12) 0%, transparent 50%),
              radial-gradient(ellipse at 70% 80%, rgba(var(--medical-blue-light-rgb), 0.08) 0%, transparent 50%);
  animation: bgRotate 30s linear infinite;
}

.bg-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

@keyframes bgRotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

// 页面头部
.page-header {
  position: relative;
  z-index: 1;
  padding: 1.5rem 2rem;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.25);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1600px;
  margin: 0 auto;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
  
  .back-btn {
    color: rgba(255, 255, 255, 0.9);
    font-size: 14px;
    padding: 6px 12px;
    border-radius: 6px;
    background: rgba(255, 255, 255, 0.15);
    border: 1px solid rgba(255, 255, 255, 0.2);
    transition: all 0.3s ease;
    
    &:hover {
      background: rgba(255, 255, 255, 0.25);
      color: #fff;
      transform: translateX(-2px);
    }
  }
}

.logo-badge {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4);
}

.header-text h1 {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  margin: 0 0 0.25rem;
}

.subtitle {
  font-size: 0.875rem;
  color: rgba(255,255,255,0.85);
  margin: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.time-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(255,255,255,0.9);
  font-size: 0.875rem;
  padding: 0.5rem 1rem;
  background: rgba(255,255,255,0.15);
  border-radius: 8px;
  border: 1px solid rgba(255,255,255,0.2);
}

.action-btn {
  background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
  border: none;
  color: white;
  
  &:hover {
    opacity: 0.9;
    color: white;
  }
}

// 统计卡片区域
.stats-section {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  padding: 0 2rem;
  max-width: 1600px;
  margin-left: auto;
  margin-right: auto;
}

.stat-card {
  position: relative;
  background: white;
  border: 1px solid #e2e8f0;
  border-left: 4px solid transparent;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
  
  .stat-icon {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    color: white;
    flex-shrink: 0;
  }
  
  .stat-info {
    flex: 1;
  }
  
  .stat-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #1e293b;
    line-height: 1;
    margin-bottom: 0.25rem;
  }
  
  .stat-label {
    font-size: 0.875rem;
    color: #64748b;
    margin-bottom: 0.5rem;
  }
  
  .stat-trend {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    font-size: 0.75rem;
    color: #6b7280;
    
    .live-dot {
      width: 6px;
      height: 6px;
      background: #22c55e;
      border-radius: 50%;
      animation: pulse-dot 2s ease-in-out infinite;
      box-shadow: 0 0 8px rgba(34, 197, 94, 0.6);
    }
  }
  
  .stat-status {
    font-size: 0.75rem;
    color: $success;
    background: rgba(34, 197, 94, 0.1);
    padding: 2px 10px;
    border-radius: 4px;
    display: inline-block;
  }
  
  .stat-alert {
    font-size: 0.75rem;
    color: $danger;
    background: rgba(239, 68, 68, 0.1);
    padding: 2px 10px;
    border-radius: 4px;
    display: inline-block;
  }
  
  &.primary {
    border-left-color: $primary;
    .stat-icon { background: linear-gradient(135deg, $primary 0%, $primary-dark 100%); }
    .stat-value { color: $primary; }
  }
  
  &.success {
    border-left-color: $success;
    .stat-icon { background: linear-gradient(135deg, $success 0%, #16a34a 100%); }
    .stat-value { color: $success; }
  }
  
  &.warning {
    border-left-color: $warning;
    .stat-icon { background: linear-gradient(135deg, $warning 0%, #d97706 100%); }
    .stat-value { color: $warning; }
  }
  
  &.danger {
    border-left-color: $danger;
    .stat-icon { background: linear-gradient(135deg, $danger 0%, #dc2626 100%); }
    .stat-value { color: $danger; }
  }
}

@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}

// 筛选区
.filter-section {
  padding: 0 2rem;
  max-width: 1600px;
  margin: 0 auto 1.5rem;
}

.filter-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.25rem;
  box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.06);
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  .filter-label {
    color: #475569;
    font-size: 0.875rem;
    white-space: nowrap;
  }
}

.filter-actions {
  margin-left: auto;
  display: flex;
  gap: 0.5rem;
}

// 表格区
.table-section {
  padding: 0 2rem;
  max-width: 1600px;
  margin: 0 auto;
}

.table-card {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.06);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.table-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
  
  .el-icon {
    color: $primary;
  }
}

// 表格样式
:deep(.el-table) {
  background: white;
  
  .el-table__header-wrapper {
    th {
      background: #f8fafc !important;
      color: #1e293b !important;
      font-weight: 600;
      border-bottom: 1px solid #e2e8f0;
    }
  }
  
  .el-table__body-wrapper {
    tr {
      background: white;
      
      td {
        background: white;
        color: #334155;
        border-bottom: 1px solid #f1f5f9;
      }
      
      &:hover td {
        background: #f0f9ff !important;
      }
    }
  }
  
  &.el-table--striped {
    .el-table__body tr.el-table__row--striped td {
      background: #f8fafc;
    }
  }
}

.org-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  .org-name {
    color: #334155;
  }
}

.type-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  
  .el-icon {
    font-size: 1.1rem;
    
    &.type-he { color: #0ea5e9; }
    &.type-ihc { color: #8b5cf6; }
    &.type-cyto { color: #ec4899; }
    &.type-molecular { color: #06b6d4; }
  }
}

.score-cell {
  font-weight: 600;
  
  &.score-excellent { color: #22c55e; }
  &.score-good { color: #0ea5e9; }
  &.score-pass { color: #f59e0b; }
  &.score-fail { color: #ef4444; }
}

.accuracy-cell {
  color: #22c55e;
  font-weight: 500;
}

.status-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  
  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    
    &.completed { background: #22c55e; }
    &.pending { background: #f59e0b; }
    &.failed { background: #ef4444; }
  }
}

.pagination-wrapper {
  padding: 1rem;
  display: flex;
  justify-content: flex-end;
  border-top: 1px solid rgba(255,255,255,0.1);
}

// 详情内容样式
.detail-content {
  .detail-header {
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #e2e8f0;
    
    .detail-title {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.5rem;
      
      .detail-id {
        font-size: 1.25rem;
        font-weight: 600;
        color: #1e293b;
      }
    }
    
    .detail-subtitle {
      font-size: 0.875rem;
      color: #64748b;
    }
  }
  
  .detail-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
    margin-bottom: 1.5rem;
  }
  
  .detail-item {
    background: #f8fafc;
    border-radius: 8px;
    padding: 1rem;
    
    .detail-label {
      font-size: 0.75rem;
      color: #64748b;
      margin-bottom: 0.5rem;
    }
    
    .detail-value {
      font-size: 1rem;
      color: #1e293b;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      
      .el-icon {
        font-size: 1.1rem;
        color: $primary;
      }
      
      &.score {
        font-size: 1.5rem;
        font-weight: 700;
        
        &.score-excellent { color: #22c55e; }
        &.score-good { color: #0ea5e9; }
        &.score-pass { color: #f59e0b; }
        &.score-fail { color: #ef4444; }
      }
      
      &.accuracy {
        color: #22c55e;
        font-size: 1.5rem;
        font-weight: 700;
      }
      
      .status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        
        &.completed { background: #22c55e; }
        &.pending { background: #f59e0b; }
        &.failed { background: #ef4444; }
      }
    }
  }
  
  .detail-section {
    background: #f8fafc;
    border-radius: 8px;
    padding: 1rem;
    
    .detail-section-title {
      font-size: 0.875rem;
      color: #64748b;
      margin-bottom: 0.5rem;
    }
    
    .detail-remark {
      color: #1e293b;
      line-height: 1.6;
    }
  }
}

// 响应式
@media (max-width: 1200px) {
  .stats-section {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-actions {
    margin-left: 0;
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-section {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>

<!-- 全局样式覆盖 Element Plus 对话框 - 使用 CSS 变量 -->
<style>
/* EQA 对话框整体 */
.eqa-dialog {
  border-radius: 16px !important;
  overflow: hidden !important;
  /* 定义浅色医疗蓝主题 CSS 变量 */
  --eqa-input-bg: #ffffff;
  --eqa-input-border: #e2e8f0;
  --eqa-input-text: #1e293b;
  --eqa-input-placeholder: #94a3b8;
}

/* 对话框头部 */
.eqa-dialog .el-dialog__header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%) !important;
  padding: 1.25rem 1.5rem !important;
  margin-right: 0 !important;
  border-bottom: none !important;
}

.eqa-dialog .el-dialog__title {
  color: white !important;
  font-weight: 600 !important;
  font-size: 1.1rem !important;
}

.eqa-dialog .el-dialog__headerbtn {
  top: 1.25rem !important;
}

.eqa-dialog .el-dialog__headerbtn .el-dialog__close {
  color: rgba(255,255,255,0.9) !important;
}

.eqa-dialog .el-dialog__headerbtn .el-dialog__close:hover {
  color: white !important;
}

/* 日期选择器 */
.eqa-dialog .el-date-editor {
  --el-input-bg-color: #ffffff !important;
  --el-input-text-color: #1e293b !important;
}

.eqa-dialog .el-date-editor.el-input__wrapper,
.eqa-dialog .el-date-editor .el-input__wrapper {
  background-color: #ffffff !important;
  box-shadow: 0 0 0 1px #e2e8f0 inset !important;
}

.eqa-dialog .el-date-editor .el-input__inner {
  color: #1e293b !important;
}

.eqa-dialog .el-date-editor.el-input__wrapper:hover,
.eqa-dialog .el-date-editor .el-input__wrapper:hover {
  box-shadow: 0 0 0 1px var(--medical-blue-light) inset !important;
}

.eqa-dialog .el-date-editor.is-active.el-input__wrapper,
.eqa-dialog .el-date-editor.is-active .el-input__wrapper {
  box-shadow: 0 0 0 1px var(--medical-blue) inset !important;
}

/* 强制覆盖日期选择器内部 */
.eqa-dialog .el-date-editor .el-input {
  --el-input-bg-color: #ffffff !important;
}

.eqa-dialog .el-date-editor .el-input__inner {
  background-color: #ffffff !important;
  color: #1e293b !important;
}

/* 对话框内容区域 */
.eqa-dialog .el-dialog__body {
  background: linear-gradient(180deg, #f8fafc 0%, #f0f9ff 100%) !important;
  padding: 2rem !important;
}

/* 表单标签 */
.eqa-dialog .el-form-item__label {
  color: #334155 !important;
}

/* ===== 覆盖 Element Plus CSS 变量 ===== */
/* 输入框变量 - 这是关键！Element Plus 使用 CSS 变量控制样式 */
.eqa-dialog {
  --el-input-bg-color: #ffffff !important;
  --el-input-text-color: #1e293b !important;
  --el-input-border-color: #e2e8f0 !important;
  --el-input-hover-border-color: var(--medical-blue-light) !important;
  --el-input-focus-border-color: var(--medical-blue) !important;
  --el-input-placeholder-color: #94a3b8 !important;
  --el-fill-color-blank: #ffffff !important;
}

/* 选择器额外变量 */
.eqa-dialog .el-select {
  --el-select-input-focus-border-color: var(--medical-blue) !important;
  --el-fill-color-blank: #ffffff !important;
}

/* 直接覆盖选择器输入框 */
.eqa-dialog .el-select .el-input__wrapper {
  background-color: #ffffff !important;
  box-shadow: 0 0 0 1px #e2e8f0 inset !important;
}

.eqa-dialog .el-select:hover .el-input__wrapper {
  box-shadow: 0 0 0 1px var(--medical-blue-light) inset !important;
}

.eqa-dialog .el-select .el-input.is-focus .el-input__wrapper {
  box-shadow: 0 0 0 1px var(--medical-blue) inset !important;
}

/* 确保输入框背景色 */
.eqa-dialog .el-input__wrapper {
  background-color: var(--el-input-bg-color) !important;
}

.eqa-dialog .el-input__inner {
  color: var(--el-input-text-color) !important;
}

/* 文本域 */
.eqa-dialog .el-textarea__inner {
  background-color: var(--el-input-bg-color) !important;
  color: var(--el-input-text-color) !important;
}

/* 数字输入框整体 */
.eqa-dialog .el-input-number {
  --el-input-bg-color: #ffffff !important;
  --el-input-text-color: #1e293b !important;
}

.eqa-dialog .el-input-number .el-input__wrapper {
  background-color: #ffffff !important;
  box-shadow: 0 0 0 1px #e2e8f0 inset !important;
}

.eqa-dialog .el-input-number .el-input__inner {
  color: #1e293b !important;
}

/* 数字输入框按钮 */
.eqa-dialog .el-input-number__decrease,
.eqa-dialog .el-input-number__increase {
  background: #f1f5f9 !important;
  border-color: #e2e8f0 !important;
  color: #475569 !important;
}

.eqa-dialog .el-input-number__decrease:hover,
.eqa-dialog .el-input-number__increase:hover {
  background: #e2e8f0 !important;
  color: var(--medical-blue) !important;
}

/* 单选按钮组 */
.eqa-dialog .el-radio-button__inner {
  background: #f8fafc !important;
  border-color: #e2e8f0 !important;
  color: #475569 !important;
}

.eqa-dialog .el-radio-button.is-active .el-radio-button__inner {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%) !important;
  border-color: var(--medical-blue) !important;
  color: white !important;
  box-shadow: none !important;
}

/* 下拉菜单 - 渲染在 body 上 */
.el-popper.is-light,
.el-popper.is-pure {
  background: #ffffff !important;
  border: 1px solid #e2e8f0 !important;
}

.el-popper.is-light .el-select-dropdown__item,
.el-popper.is-pure .el-select-dropdown__item {
  color: #334155 !important;
}

.el-popper.is-light .el-select-dropdown__item:hover,
.el-popper.is-pure .el-select-dropdown__item:hover,
.el-popper.is-light .el-select-dropdown__item.hover,
.el-popper.is-pure .el-select-dropdown__item.hover {
  background: rgba(var(--medical-blue-rgb), 0.1) !important;
}

.el-popper.is-light .el-select-dropdown__item.selected,
.el-popper.is-pure .el-select-dropdown__item.selected {
  background: rgba(var(--medical-blue-rgb), 0.15) !important;
  color: var(--medical-blue) !important;
}

.el-popper.is-light .el-select-group__title,
.el-popper.is-pure .el-select-group__title {
  color: var(--medical-blue) !important;
  background: #f8fafc !important;
}

/* 下拉框箭头 */
.el-popper.is-light .el-popper__arrow::before,
.el-popper.is-pure .el-popper__arrow::before {
  background: #ffffff !important;
  border-color: #e2e8f0 !important;
}

/* 对话框底部 */
.eqa-dialog .el-dialog__footer {
  background: linear-gradient(180deg, #f8fafc 0%, #f0f9ff 100%) !important;
  border-top: 1px solid #e2e8f0 !important;
}

/* 按钮 */
.eqa-dialog .el-button:not(.el-button--primary) {
  background: #f8fafc !important;
  border-color: #e2e8f0 !important;
  color: #475569 !important;
}

.eqa-dialog .el-button--primary {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%) !important;
  border-color: transparent !important;
  color: white !important;
}
</style>

