<template>
  <div class="method-validation-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><i class="bi bi-check2-square me-2"></i>方法学验证管理</h3>
        <p class="mb-0 opacity-75">CNAS-CL02:2023 Clause 7.3 - 检验过程和方法验证</p>
      </div>
      <div>
        <el-button class="me-2" @click="goBack">
          <i class="bi bi-arrow-left"></i> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddValidationModal">
          <i class="bi bi-plus-lg"></i> 新建验证计划
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <div class="alert-clause d-flex align-items-start">
        <i class="bi bi-bookmark-check me-2 mt-1 text-primary"></i>
        <div>
          <strong>7.3 检验过程和方法验证</strong> 实验室应验证检验程序的性能特征，包括精密度、准确度、线性、测量范围、干扰因素等，确保方法满足预期用途
          <div class="small text-muted mt-1">
            <i class="bi bi-file-text me-1"></i>关联文件: 方法验证程序、方法确认程序、方法比对程序
          </div>
        </div>
      </div>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.pending }}</div>
                <div class="stat-label">待验证</div>
              </div>
              <i class="bi bi-clock-history text-warning fs-1"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.inProgress }}</div>
                <div class="stat-label">验证中</div>
              </div>
              <i class="bi bi-hourglass-split text-info fs-1"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.completed }}</div>
                <div class="stat-label">已验证</div>
              </div>
              <i class="bi bi-check-circle text-success fs-1"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value">{{ statistics.expired }}</div>
                <div class="stat-label">验证过期</div>
              </div>
              <i class="bi bi-exclamation-triangle text-danger fs-1"></i>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签 -->
      <el-tabs v-model="activeTab" class="validation-tabs">
        <!-- 验证项目列表 -->
        <el-tab-pane name="list">
          <template #label>
            <span><i class="bi bi-list-ul me-1"></i>验证项目列表</span>
          </template>
          
          <!-- 搜索筛选 -->
          <el-row :gutter="12" class="mb-3">
            <el-col :span="6">
              <el-input
                v-model="searchForm.keyword"
                placeholder="搜索项目名称/编号..."
                clearable
                @keyup.enter="searchValidations"
              >
                <template #prefix>
                  <i class="bi bi-search"></i>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="searchValidations">
                <el-option label="全部状态" value="" />
                <el-option label="待验证" value="PENDING" />
                <el-option label="验证中" value="IN_PROGRESS" />
                <el-option label="已验证" value="COMPLETED" />
                <el-option label="已批准" value="APPROVED" />
                <el-option label="已过期" value="EXPIRED" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchForm.type" placeholder="全部类型" clearable @change="searchValidations">
                <el-option label="全部类型" value="" />
                <el-option label="精密度" value="PRECISION" />
                <el-option label="准确度" value="ACCURACY" />
                <el-option label="线性度" value="LINEARITY" />
                <el-option label="测量范围" value="RANGE" />
                <el-option label="干扰" value="INTERFERENCE" />
                <el-option label="参考区间" value="REFERENCE_RANGE" />
                <el-option label="方法比对" value="COMPARISON" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchForm.method" placeholder="全部方法" clearable @change="searchValidations">
                <el-option label="全部方法" value="" />
                <el-option label="HE染色" value="HE染色" />
                <el-option label="免疫组化" value="免疫组化" />
                <el-option label="特殊染色" value="特殊染色" />
                <el-option label="FISH" value="FISH" />
                <el-option label="PCR" value="PCR" />
                <el-option label="测序" value="测序" />
              </el-select>
            </el-col>
            <el-col :span="6" class="text-end">
              <el-dropdown class="me-2">
                <el-button>
                  <i class="bi bi-download me-1"></i>导出
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="exportValidations">
                      <i class="bi bi-file-earmark-excel me-2"></i>导出验证清单
                    </el-dropdown-item>
                    <el-dropdown-item @click="exportReport">
                      <i class="bi bi-file-earmark-pdf me-2"></i>导出验证报告
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button @click="batchImport">
                <i class="bi bi-upload me-1"></i>导入
              </el-button>
            </el-col>
          </el-row>

          <!-- 验证项目列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><i class="bi bi-list-check me-2"></i>方法验证项目清单</span>
              <span class="text-muted small">共{{ pagination.total }} 条记录</span>
            </div>
            <el-table :data="validationList" class="table-modern" v-loading="loading">
              <el-table-column prop="code" label="验证编号" min-width="120">
                <template #default="{ row }">
                  <strong>{{ row.code }}</strong>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="项目名称" min-width="180" />
              <el-table-column prop="type" label="验证类型" min-width="110">
                <template #default="{ row }">
                  <span class="validation-type-badge">{{ typeLabels[row.type] || row.type }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="method" label="检测方法" min-width="100" />
              <el-table-column prop="phase" label="验证阶段" min-width="100">
                <template #default="{ row }">
                  {{ row.phase || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="startDate" label="计划日期" min-width="100">
                <template #default="{ row }">
                  {{ formatDate(row.startDate) }}
                </template>
              </el-table-column>
              <el-table-column prop="completeDate" label="完成日期" min-width="100">
                <template #default="{ row }">
                  {{ formatDate(row.completeDate) }}
                </template>
              </el-table-column>
              <el-table-column prop="operator" label="验证中" min-width="80">
                <template #default="{ row }">
                  {{ row.operator || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <span :class="getStatusClass(row.status)">{{ statusLabels[row.status] || row.status }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="150">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="viewValidation(row.id)" title="查看">
                    <i class="bi bi-eye"></i>
                  </el-button>
                  <el-button type="success" link size="small" @click="openDataEntryModal(row.id)" title="数据录入">
                    <i class="bi bi-input-cursor"></i>
                  </el-button>
                  <el-button type="info" link size="small" @click="editValidation(row.id)" title="编辑">
                    <i class="bi bi-pencil"></i>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="card-footer d-flex justify-content-between align-items-center">
              <span class="text-muted small">显示 {{ pagination.start }} - {{ pagination.end }} 页</span>
              <el-pagination
                v-model:current-page="pagination.currentPage"
                v-model:page-size="pagination.pageSize"
                :total="pagination.total"
                layout="prev, pager, next"
                @current-change="handlePageChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 验证计划 -->
        <el-tab-pane name="plan">
          <template #label>
            <span><i class="bi bi-calendar-check me-1"></i>验证计划</span>
          </template>
          
          <el-row :gutter="12" class="mb-3">
            <el-col :span="8">
              <el-input
                v-model="planSearchForm.keyword"
                placeholder="搜索计划名称..."
                clearable
                @keyup.enter="loadValidationPlans"
              >
                <template #prefix>
                  <i class="bi bi-search"></i>
                </template>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-select v-model="planSearchForm.status" placeholder="全部状态" clearable @change="loadValidationPlans">
                <el-option label="全部状态" value="" />
                <el-option label="计划中" value="PLANNED" />
                <el-option label="进行中" value="ONGOING" />
                <el-option label="已完成" value="COMPLETED" />
              </el-select>
            </el-col>
            <el-col :span="10" class="text-end">
              <el-button class="me-2" @click="loadValidationPlans">
                <i class="bi bi-arrow-clockwise me-1"></i>刷新
              </el-button>
              <el-button type="primary" class="btn-action" @click="openPlanModal">
                <i class="bi bi-plus-lg me-1"></i>新建计划
              </el-button>
            </el-col>
          </el-row>

          <div class="content-card">
            <div class="card-header">
              <span><i class="bi bi-calendar-check me-2"></i>年度验证计划</span>
            </div>
            <el-table :data="planList" class="table-modern" v-loading="planLoading">
              <el-table-column prop="code" label="计划编号" min-width="130" />
              <el-table-column prop="name" label="计划名称" min-width="200" />
              <el-table-column label="计划周期" min-width="180">
                <template #default="{ row }">
                  {{ row.startDate }} ~ {{ row.endDate }}
                </template>
              </el-table-column>
              <el-table-column prop="totalCount" label="验证项目编号" min-width="110" />
              <el-table-column prop="completedCount" label="已完成" min-width="80" />
              <el-table-column label="进度" min-width="120">
                <template #default="{ row }">
                  <el-progress :percentage="row.progress" :stroke-width="6" />
                  <small class="text-muted">{{ row.progress }}%</small>
                </template>
              </el-table-column>
              <el-table-column prop="responsible" label="负责人" min-width="90">
                <template #default>
                  -
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <span :class="getPlanStatusClass(row.status)">{{ planStatusLabels[row.status] || row.status }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="80">
                <template #default="{ row }">
                  <el-button type="primary" link size="small" @click="viewPlanDetail(row.id)">
                    <i class="bi bi-eye"></i>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 方法比对 -->
        <el-tab-pane name="comparison">
          <template #label>
            <span><i class="bi bi-arrow-left-right me-1"></i>方法比对</span>
          </template>
          
          <el-row :gutter="12" class="mb-3">
            <el-col :span="8">
              <el-input
                v-model="comparisonSearchForm.keyword"
                placeholder="搜索比对项目..."
                clearable
              >
                <template #prefix>
                  <i class="bi bi-search"></i>
                </template>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-select v-model="comparisonSearchForm.status" placeholder="全部状态" clearable>
                <el-option label="全部状态" value="" />
                <el-option label="待比对" value="PENDING" />
                <el-option label="比对中" value="ONGOING" />
                <el-option label="已完成" value="COMPLETED" />
              </el-select>
            </el-col>
            <el-col :span="10" class="text-end">
              <el-button class="me-2" @click="loadMethodComparisons">
                <i class="bi bi-arrow-clockwise me-1"></i>刷新
              </el-button>
              <el-button type="primary" class="btn-action" @click="openComparisonModal">
                <i class="bi bi-plus-lg me-1"></i>新建方法比对
              </el-button>
            </el-col>
          </el-row>

          <div class="content-card">
            <div class="card-header">
              <span><i class="bi bi-arrow-left-right me-2"></i>方法比对项目</span>
            </div>
            <el-table :data="comparisonList" class="table-modern" v-loading="comparisonLoading">
              <el-table-column prop="code" label="比对编号" min-width="120" />
              <el-table-column prop="name" label="项目名称" min-width="160" />
              <el-table-column prop="oldMethod" label="原方法" min-width="120" />
              <el-table-column prop="newMethod" label="新方法" min-width="120" />
              <el-table-column prop="sampleCount" label="样本数" min-width="80" />
              <el-table-column prop="correlation" label="相关系数(r)" min-width="110" />
              <el-table-column prop="bias" label="偏差" min-width="80" />
              <el-table-column prop="comparisonDate" label="比对日期" min-width="100">
                <template #default="{ row }">
                  {{ row.comparisonDate || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <span :class="getComparisonStatusClass(row.status)">{{ comparisonStatusLabels[row.status] || row.status }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="100">
                <template #default="{ row: _row }">
                  <el-button type="primary" link size="small">
                    <i class="bi bi-eye"></i>
                  </el-button>
                  <el-button type="success" link size="small">
                    <i class="bi bi-download"></i>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 验证报告 -->
        <el-tab-pane name="report">
          <template #label>
            <span><i class="bi bi-file-earmark-text me-1"></i>验证报告</span>
          </template>
          
          <el-row :gutter="12" class="mb-3">
            <el-col :span="8">
              <el-input
                v-model="reportSearchForm.keyword"
                placeholder="搜索报告..."
                clearable
              >
                <template #prefix>
                  <i class="bi bi-search"></i>
                </template>
              </el-input>
            </el-col>
            <el-col :span="6">
              <el-date-picker
                v-model="reportSearchForm.month"
                type="month"
                placeholder="选择月份"
                style="width: 100%"
              />
            </el-col>
            <el-col :span="10" class="text-end">
              <el-button class="me-2" @click="loadValidationReports">
                <i class="bi bi-arrow-clockwise me-1"></i>刷新
              </el-button>
              <el-button type="primary" class="btn-action" @click="generateReport">
                <i class="bi bi-file-earmark-plus me-1"></i>生成报告
              </el-button>
            </el-col>
          </el-row>

          <div class="content-card">
            <div class="card-header">
              <span><i class="bi bi-file-earmark-text me-2"></i>验证报告列表</span>
            </div>
            <el-table :data="reportList" class="table-modern" v-loading="reportLoading">
              <el-table-column prop="code" label="报告编号" min-width="120" />
              <el-table-column prop="name" label="报告名称" min-width="180" />
              <el-table-column prop="validationProject" label="验证项目" min-width="160" />
              <el-table-column prop="generateDate" label="生成日期" min-width="100" />
              <el-table-column prop="creator" label="编制人" min-width="80" />
              <el-table-column prop="reviewer" label="审核人" min-width="80" />
              <el-table-column prop="approver" label="批准人" min-width="80">
                <template #default="{ row }">
                  {{ row.approver || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <span :class="getReportStatusClass(row.status)">{{ reportStatusLabels[row.status] || row.status }}</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="120">
                <template #default="{ row }">
                  <el-button type="primary" link size="small">
                    <i class="bi bi-eye"></i>
                  </el-button>
                  <el-button type="info" link size="small" v-if="row.status === 'PENDING'">
                    <i class="bi bi-pencil"></i>
                  </el-button>
                  <el-button type="success" link size="small" v-if="row.status === 'PENDING'">
                    <i class="bi bi-check-lg"></i>
                  </el-button>
                  <el-button type="success" link size="small" v-else>
                    <i class="bi bi-download"></i>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑验证项目弹窗 -->
    <el-dialog
      v-model="validationModalVisible"
      :title="validationModalTitle"
      width="800px"
      class="validation-dialog"
    >
      <el-form :model="validationForm" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="验证编号" required>
              <el-input v-model="validationForm.code" placeholder="如：MV-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目名称" required>
              <el-input v-model="validationForm.name" placeholder="如：HE染色精密度验证" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证类型" required>
              <el-select v-model="validationForm.type" placeholder="请选择" style="width: 100%">
                <el-option label="精密度验证" value="PRECISION" />
                <el-option label="准确度验证" value="ACCURACY" />
                <el-option label="线性验证" value="LINEARITY" />
                <el-option label="测量范围验证" value="RANGE" />
                <el-option label="干扰验证" value="INTERFERENCE" />
                <el-option label="参考区间验证" value="REFERENCE_RANGE" />
                <el-option label="方法比对" value="COMPARISON" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检测方法" required>
              <el-select v-model="validationForm.method" placeholder="请选择" style="width: 100%">
                <el-option label="HE染色" value="HE染色" />
                <el-option label="免疫组化" value="免疫组化" />
                <el-option label="特殊染色" value="特殊染色" />
                <el-option label="FISH" value="FISH" />
                <el-option label="PCR" value="PCR" />
                <el-option label="测序" value="测序" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划开始日期">
              <el-date-picker v-model="validationForm.startDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划完成日期">
              <el-date-picker v-model="validationForm.endDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证人员">
              <el-input v-model="validationForm.operator" placeholder="验证人员姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核人">
              <el-input v-model="validationForm.reviewer" placeholder="审核人员姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="验证目的">
              <el-input v-model="validationForm.purpose" type="textarea" :rows="2" placeholder="描述本次验证的目的" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="验证标准">
              <el-input v-model="validationForm.criteria" type="textarea" :rows="2" placeholder="描述验证通过的标准" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="validationForm.remarks" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="validationModalVisible = false">取消</el-button>
        <el-button type="primary" class="btn-action" @click="saveValidation">保存</el-button>
      </template>
    </el-dialog>

    <!-- 验证计划弹窗 -->
    <el-dialog
      v-model="planModalVisible"
      :title="planModalTitle"
      width="700px"
      class="validation-dialog"
    >
      <el-form :model="planForm" label-position="top">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="计划编号">
              <el-input v-model="planForm.code" placeholder="如：VP-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="计划名称" required>
              <el-input v-model="planForm.name" placeholder="请输入计划名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开始日期">
              <el-date-picker v-model="planForm.startDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期">
              <el-date-picker v-model="planForm.endDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="计划描述">
              <el-input v-model="planForm.description" type="textarea" :rows="3" placeholder="请输入计划描述" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="planModalVisible = false">取消</el-button>
        <el-button type="primary" @click="savePlan">保存</el-button>
      </template>
    </el-dialog>

    <!-- 验证数据录入弹窗 -->
    <el-dialog
      v-model="dataEntryModalVisible"
      title="验证数据录入"
      width="1000px"
      class="validation-dialog"
    >
      <el-row class="mb-3">
        <el-col :span="12">
          <h6 class="fw-bold">验证项目编号：{{ dataEntryProjectName }}</h6>
          <p class="text-muted mb-0">验证类型：{{ dataEntryType }}</p>
        </el-col>
        <el-col :span="12" class="text-end">
          <el-button size="small" @click="loadDataTemplate">
            <i class="bi bi-download me-1"></i>下载模板
          </el-button>
          <el-button size="small" type="success" class="ms-2" @click="importData">
            <i class="bi bi-upload me-1"></i>导入数据
          </el-button>
        </el-col>
      </el-row>

      <!-- 精密度数据录入 -->
      <div v-if="currentValidationType === 'PRECISION'" class="mb-4">
        <h6 class="fw-bold mb-3">精密度验证数据</h6>
        <el-table :data="precisionData" border class="data-input-table">
          <el-table-column prop="batch" label="批次" width="80" />
          <el-table-column label="水平1-1">
            <template #default="{ row }">
              <el-input v-model="row.level1_1" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column label="水平1-2">
            <template #default="{ row }">
              <el-input v-model="row.level1_2" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column label="水平1-3">
            <template #default="{ row }">
              <el-input v-model="row.level1_3" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column label="水平2-1">
            <template #default="{ row }">
              <el-input v-model="row.level2_1" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column label="水平2-2">
            <template #default="{ row }">
              <el-input v-model="row.level2_2" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column label="水平2-3">
            <template #default="{ row }">
              <el-input v-model="row.level2_3" type="number" step="0.001" />
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 线性数据录入 -->
      <div v-if="currentValidationType === 'LINEARITY'" class="mb-4">
        <h6 class="fw-bold mb-3">线性验证数据</h6>
        <el-row :gutter="16" class="mb-3">
          <el-col :span="8">
            <el-form-item label="浓度水平数">
              <el-select v-model="linearityLevelCount" @change="updateLinearityTable">
                <el-option label="5个水平" :value="5" />
                <el-option label="6个水平" :value="6" />
                <el-option label="7个水平" :value="7" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="每个水平重复次数">
              <el-select v-model="linearityReplicates">
                <el-option label="2个" :value="2" />
                <el-option label="3个" :value="3" />
                <el-option label="4个" :value="4" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-table :data="linearityData" border class="data-input-table">
          <el-table-column prop="level" label="浓度水平" width="100" />
          <el-table-column label="理论值">
            <template #default="{ row }">
              <el-input v-model="row.theoretical" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column label="实测值">
            <template #default="{ row }">
              <el-input v-model="row.actual1" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column label="实测值">
            <template #default="{ row }">
              <el-input v-model="row.actual2" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column label="实测值">
            <template #default="{ row }">
              <el-input v-model="row.actual3" type="number" step="0.001" />
            </template>
          </el-table-column>
          <el-table-column prop="mean" label="均值" width="100" align="center" />
        </el-table>
        <div class="chart-container">
          <canvas ref="linearityChartRef"></canvas>
        </div>
      </div>

      <!-- 结果判定 -->
      <div class="border-top pt-3">
        <h6 class="fw-bold mb-3">验证结果判定</h6>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="判定结果">
              <el-select v-model="validationResult.result" placeholder="请选择" style="width: 100%">
                <el-option label="通过" value="PASS" />
                <el-option label="有条件通过" value="CONDITIONAL_PASS" />
                <el-option label="不通过" value="FAIL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="完成日期">
              <el-date-picker v-model="validationResult.completeDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="结果说明">
              <el-input v-model="validationResult.description" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <el-button @click="dataEntryModalVisible = false">取消</el-button>
        <el-button @click="calculateResults">
          <i class="bi bi-calculator me-1"></i>计算结果
        </el-button>
        <el-button type="primary" class="btn-action" @click="saveValidationData">保存数据</el-button>
      </template>
    </el-dialog>

    <!-- 方法比对弹窗 -->
    <el-dialog
      v-model="comparisonModalVisible"
      title="方法比对分析"
      width="1000px"
      class="validation-dialog"
    >
      <el-form :model="comparisonForm" label-position="top">
        <el-row :gutter="16" class="mb-4">
          <el-col :span="12">
            <el-form-item label="比对编号" required>
              <el-input v-model="comparisonForm.code" placeholder="如：MC-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目名称" required>
              <el-input v-model="comparisonForm.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="原方法（参考方法）" required>
              <el-input v-model="comparisonForm.oldMethod" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新方法（待评方法）" required>
              <el-input v-model="comparisonForm.newMethod" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="比对样本数" required>
              <el-input-number v-model="comparisonForm.sampleCount" :min="5" :value="20" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="比对日期">
              <el-date-picker v-model="comparisonForm.comparisonDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 比对数据录入 -->
        <h6 class="fw-bold mb-3">比对数据录入</h6>
        <el-table :data="comparisonData" border class="data-input-table" height="300">
          <el-table-column prop="index" label="样本数" width="80" />
          <el-table-column label="原方法结果">
            <template #default="{ row }">
              <el-input v-model="row.oldValue" type="number" step="0.001" size="small" @change="calculateComparisonRow(row)" />
            </template>
          </el-table-column>
          <el-table-column label="新方法结果">
            <template #default="{ row }">
              <el-input v-model="row.newValue" type="number" step="0.001" size="small" @change="calculateComparisonRow(row)" />
            </template>
          </el-table-column>
          <el-table-column prop="diff" label="绝对偏差" align="center" />
          <el-table-column prop="bias" label="相对偏差%" align="center" />
        </el-table>

        <!-- 统计分析结果 -->
        <div class="method-comparison-card">
          <h6 class="fw-bold mb-3">统计分析结果</h6>
          <el-row>
            <el-col :span="6">
              <div class="text-center">
                <div class="text-muted small">相关系数(r)</div>
                <div class="fs-4 fw-bold text-primary">{{ comparisonStats.r }}</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="text-center">
                <div class="text-muted small">决定系数(R²)</div>
                <div class="fs-4 fw-bold text-primary">{{ comparisonStats.r2 }}</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="text-center">
                <div class="text-muted small">平均偏差</div>
                <div class="fs-4 fw-bold">{{ comparisonStats.bias }}</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="text-center">
                <div class="text-muted small">判定结果</div>
                <div class="fs-4 fw-bold" v-html="comparisonStats.result"></div>
              </div>
            </el-col>
          </el-row>
        </div>

        <div class="chart-container">
          <canvas ref="comparisonChartRef"></canvas>
        </div>

        <el-row :gutter="16" class="mt-3">
          <el-col :span="24">
            <el-form-item label="比对结论">
              <el-input v-model="comparisonForm.conclusion" type="textarea" :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="comparisonModalVisible = false">取消</el-button>
        <el-button @click="calculateComparison">
          <i class="bi bi-calculator me-1"></i>统计分析
        </el-button>
        <el-button type="primary" class="btn-action" @click="saveComparison">保存比对</el-button>
      </template>
    </el-dialog>

    <!-- 验证详情弹窗 -->
    <el-dialog
      v-model="detailModalVisible"
      title="验证项目详情"
      width="900px"
      class="validation-dialog"
    >
      <div v-if="currentValidation" class="row g-4">
        <el-row :gutter="24">
          <el-col :span="12">
            <h6 class="fw-bold text-primary mb-3">基本信息</h6>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="验证编号">{{ currentValidation.code }}</el-descriptions-item>
              <el-descriptions-item label="项目名称">{{ currentValidation.name }}</el-descriptions-item>
              <el-descriptions-item label="验证类型">{{ typeLabels[currentValidation.type] || currentValidation.type }}</el-descriptions-item>
              <el-descriptions-item label="检测方法">{{ currentValidation.method }}</el-descriptions-item>
              <el-descriptions-item label="当前状态">
                <span :class="getStatusClass(currentValidation.status)">{{ statusLabels[currentValidation.status] || currentValidation.status }}</span>
              </el-descriptions-item>
            </el-descriptions>
          </el-col>
          <el-col :span="12">
            <h6 class="fw-bold text-primary mb-3">时间安排</h6>
            <el-descriptions :column="1" border>
              <el-descriptions-item label="计划开始日期">{{ formatDate(currentValidation.startDate) }}</el-descriptions-item>
              <el-descriptions-item label="计划完成">{{ formatDate(currentValidation.endDate) }}</el-descriptions-item>
              <el-descriptions-item label="实际完成">{{ formatDate(currentValidation.completeDate) }}</el-descriptions-item>
              <el-descriptions-item label="验证中">{{ currentValidation.operator || '-' }}</el-descriptions-item>
              <el-descriptions-item label="审核人">{{ currentValidation.reviewer || '-' }}</el-descriptions-item>
            </el-descriptions>
          </el-col>
        </el-row>
        <el-col :span="24">
          <h6 class="fw-bold text-primary mb-3">验证信息</h6>
          <div class="mb-3">
            <label class="text-muted small">验证目的</label>
            <p>{{ currentValidation.purpose || '-' }}</p>
          </div>
          <div class="mb-3">
            <label class="text-muted small">验证标准</label>
            <p>{{ currentValidation.criteria || '-' }}</p>
          </div>
          <div class="mb-3">
            <label class="text-muted small">结果说明</label>
            <p>{{ currentValidation.resultDesc || '-' }}</p>
          </div>
          <div>
            <label class="text-muted small">备注</label>
            <p>{{ currentValidation.remarks || '-' }}</p>
          </div>
        </el-col>
      </div>
      <template #footer>
        <el-button @click="detailModalVisible = false">关闭</el-button>
        <el-button type="primary" @click="editCurrentValidation">
          <i class="bi bi-pencil me-1"></i>编辑
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
// Chart.js removed - using ECharts instead

const router = useRouter()

// Tab状态
const activeTab = ref('list')

// 统计卡片数据
const statistics = reactive({
  pending: 0,
  inProgress: 0,
  completed: 0,
  expired: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  type: '',
  method: ''
})

const planSearchForm = reactive({
  keyword: '',
  status: ''
})

const comparisonSearchForm = reactive({
  keyword: '',
  status: ''
})

const reportSearchForm = reactive({
  keyword: '',
  month: ''
})

// 分页
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
  start: 0,
  end: 0
})

// 状态标签映射
const statusLabels: Record<string, string> = {
  'PENDING': '待验证',
  'IN_PROGRESS': '验证中',
  'COMPLETED': '已完成',
  'APPROVED': '已批准',
  'EXPIRED': '已过期'
}

const typeLabels: Record<string, string> = {
  'PRECISION': '精密度验证',
  'ACCURACY': '准确度验证',
  'LINEARITY': '线性验证',
  'RANGE': '测量范围',
  'INTERFERENCE': '干扰',
  'REFERENCE_RANGE': '参考区间验证',
  'COMPARISON': '方法比对'
}

const planStatusLabels: Record<string, string> = {
  'PLANNED': '计划中',
  'ONGOING': '进行中',
  'COMPLETED': '已完成'
}

const comparisonStatusLabels: Record<string, string> = {
  'PENDING': '待比对',
  'ONGOING': '比对中',
  'COMPLETED': '已完成'
}

const reportStatusLabels: Record<string, string> = {
  'PENDING': '待审核',
  'REVIEWED': '已审核',
  'APPROVED': '已批准',
  'REJECTED': '已驳回'
}

// 获取状态样式类
const getStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    'PENDING': 'status-badge status-PENDING',
    'IN_PROGRESS': 'status-badge status-IN_PROGRESS',
    'COMPLETED': 'status-badge status-COMPLETED',
    'APPROVED': 'status-badge status-APPROVED',
    'EXPIRED': 'status-badge status-EXPIRED'
  }
  return classMap[status] || 'status-badge'
}

const getPlanStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    'PLANNED': 'status-badge status-PENDING',
    'ONGOING': 'status-badge status-IN_PROGRESS',
    'COMPLETED': 'status-badge status-COMPLETED'
  }
  return classMap[status] || 'status-badge'
}

const getComparisonStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    'PENDING': 'status-badge status-PENDING',
    'ONGOING': 'status-badge status-IN_PROGRESS',
    'COMPLETED': 'status-badge status-COMPLETED'
  }
  return classMap[status] || 'status-badge'
}

const getReportStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    'PENDING': 'status-badge status-PENDING',
    'REVIEWED': 'status-badge status-IN_PROGRESS',
    'APPROVED': 'status-badge status-APPROVED',
    'REJECTED': 'status-badge status-EXPIRED'
  }
  return classMap[status] || 'status-badge'
}

// 列表数据
const loading = ref(false)
const planLoading = ref(false)
const comparisonLoading = ref(false)
const reportLoading = ref(false)

const validationList = ref<any[]>([])
const planList = ref<any[]>([])
const comparisonList = ref<any[]>([])
const reportList = ref<any[]>([])

// 类型定义
interface ValidationItem {
  id: number
  code: string
  name: string
  type: string
  method: string
  phase?: string
  startDate?: string
  completeDate?: string | null
  operator?: string
  reviewer?: string
  purpose?: string
  criteria?: string
  remarks?: string
  status: string
}

interface ValidationPlanItem {
  id: number
  code: string
  name: string
  startDate?: string
  endDate?: string
  totalCount?: number
  completedCount?: number
  progress?: number
  status: string
  description?: string
}

// Mock数据
const mockValidationData: ValidationItem[] = [
  { id: 1, code: 'MV-2026-001', name: 'HE染色精密度验证', type: 'PRECISION', method: 'HE染色', phase: '批内精密度', startDate: '2026-02-01', completeDate: null, operator: '张三', status: 'IN_PROGRESS' },
  { id: 2, code: 'MV-2026-002', name: '免疫组化ER线性验证', type: 'LINEARITY', method: '免疫组化', phase: '数据收集', startDate: '2026-02-05', completeDate: null, operator: '李四', status: 'PENDING' },
  { id: 3, code: 'MV-2026-003', name: 'FISH检测准确度验证', type: 'ACCURACY', method: 'FISH', phase: '已完成', startDate: '2026-01-15', completeDate: '2026-01-25', operator: '王五', status: 'COMPLETED' },
  { id: 4, code: 'MV-2026-004', name: 'PCR方法比对', type: 'COMPARISON', method: 'PCR', phase: '数据分析', startDate: '2026-01-20', completeDate: null, operator: '赵六', status: 'IN_PROGRESS' },
  { id: 5, code: 'MV-2025-012', name: '特殊染色干扰验证', type: 'INTERFERENCE', method: '特殊染色', phase: '已完成', startDate: '2025-12-01', completeDate: '2025-12-20', operator: '钱七', status: 'EXPIRED' }
]

let mockValidationPlans: ValidationPlanItem[] = [
  { id: 1, code: 'VP-2026-001', name: '2026年度常规方法验证计划', startDate: '2026-01-01', endDate: '2026-12-31', totalCount: 15, completedCount: 8, progress: 53, status: 'ONGOING' },
  { id: 2, code: 'VP-2026-002', name: 'Q1季度特殊染色验证计划', startDate: '2026-01-01', endDate: '2026-03-31', totalCount: 5, completedCount: 5, progress: 100, status: 'COMPLETED' }
]

// 弹窗状态
const validationModalVisible = ref(false)
const validationModalTitle = ref('新建验证项目')
const validationForm = reactive({
  id: null as number | null,
  code: '',
  name: '',
  type: '',
  method: '',
  startDate: '',
  endDate: '',
  operator: '',
  reviewer: '',
  purpose: '',
  criteria: '',
  remarks: '',
  status: 'PENDING'
})

const planModalVisible = ref(false)
const planModalTitle = ref('新建验证计划')
const planForm = reactive({
  id: null as number | null,
  code: '',
  name: '',
  startDate: '',
  endDate: '',
  description: ''
})

const dataEntryModalVisible = ref(false)
const dataEntryProjectName = ref('-')
const dataEntryType = ref('-')
const currentValidationType = ref('')
const currentValidationId = ref<number | null>(null)

const precisionData = ref([
  { batch: 1, level1_1: '', level1_2: '', level1_3: '', level2_1: '', level2_2: '', level2_3: '' },
  { batch: 2, level1_1: '', level1_2: '', level1_3: '', level2_1: '', level2_2: '', level2_3: '' },
  { batch: 3, level1_1: '', level1_2: '', level1_3: '', level2_1: '', level2_2: '', level2_3: '' }
])

const linearityLevelCount = ref(5)
const linearityReplicates = ref(3)
const linearityData = ref<any[]>([])
const linearityChartRef = ref<HTMLDivElement | null>(null)
// linearityChart removed - not used

const validationResult = reactive({
  result: '',
  completeDate: '',
  description: ''
})

const comparisonModalVisible = ref(false)
const comparisonForm = reactive({
  code: '',
  name: '',
  oldMethod: '',
  newMethod: '',
  sampleCount: 20,
  comparisonDate: '',
  conclusion: ''
})

const comparisonData = ref<any[]>([])
const comparisonStats = reactive({
  r: '-',
  r2: '-',
  bias: '-',
  result: '-'
})
const comparisonChartRef = ref<HTMLDivElement | null>(null)
// comparisonChart removed - not used

const detailModalVisible = ref(false)
const currentValidation = ref<any>(null)

// 初始化
onMounted(() => {
  loadStatistics()
  loadValidationList()
  loadValidationPlans()
  loadMethodComparisons()
  loadValidationReports()
  initComparisonDataTable()
  updateLinearityTable()
})

// 加载统计
const loadStatistics = () => {
  const stats = {
    pending: mockValidationData.filter((d: any) => d.status === 'PENDING').length,
    inProgress: mockValidationData.filter((d: any) => d.status === 'IN_PROGRESS').length,
    completed: mockValidationData.filter((d: any) => d.status === 'COMPLETED').length,
    expired: mockValidationData.filter((d: any) => d.status === 'EXPIRED').length
  }
  statistics.pending = stats.pending
  statistics.inProgress = stats.inProgress
  statistics.completed = stats.completed
  statistics.expired = stats.expired
}

// 加载验证列表
const loadValidationList = () => {
  loading.value = true
  const keyword = searchForm.keyword.toLowerCase()
  const status = searchForm.status
  const type = searchForm.type
  const method = searchForm.method

  let filteredData = [...mockValidationData]

  if (keyword) {
    filteredData = filteredData.filter((item: any) =>
      item.name.toLowerCase().includes(keyword) ||
      item.code.toLowerCase().includes(keyword)
    )
  }

  if (status) {
    filteredData = filteredData.filter((item: any) => item.status === status)
  }

  if (type) {
    filteredData = filteredData.filter((item: any) => item.type === type)
  }

  if (method) {
    filteredData = filteredData.filter((item: any) => item.method === method)
  }

  validationList.value = filteredData
  pagination.total = filteredData.length
  pagination.start = filteredData.length > 0 ? 1 : 0
  pagination.end = filteredData.length
  loading.value = false
}

// 搜索验证
const searchValidations = () => {
  pagination.currentPage = 1
  loadValidationList()
}

// 分页变化
const handlePageChange = () => {
  loadValidationList()
}

// 打开新增验证弹窗
const openAddValidationModal = () => {
  validationForm.id = null
  validationForm.code = ''
  validationForm.name = ''
  validationForm.type = ''
  validationForm.method = ''
  validationForm.startDate = ''
  validationForm.endDate = ''
  validationForm.operator = ''
  validationForm.reviewer = ''
  validationForm.purpose = ''
  validationForm.criteria = ''
  validationForm.remarks = ''
  validationModalTitle.value = '新建验证项目'
  validationModalVisible.value = true
}

// 保存验证
const saveValidation = () => {
  if (!validationForm.code || !validationForm.name || !validationForm.type || !validationForm.method) {
    ElMessage.warning('请填写必填项')
    return
  }

  if (validationForm.id) {
    // 编辑模式
    const index = mockValidationData.findIndex((item) => item.id === validationForm.id)
    if (index > -1) {
      mockValidationData[index] = { ...mockValidationData[index], ...validationForm } as ValidationItem
    }
  } else {
    // 新建模式
    const newId = mockValidationData.length + 1
    mockValidationData.push({
      id: newId,
      code: validationForm.code,
      name: validationForm.name,
      type: validationForm.type,
      method: validationForm.method,
      phase: '待开始',
      startDate: validationForm.startDate,
      completeDate: null,
      operator: validationForm.operator,
      reviewer: validationForm.reviewer,
      purpose: validationForm.purpose,
      criteria: validationForm.criteria,
      remarks: validationForm.remarks,
      status: 'PENDING'
    })
  }

  validationModalVisible.value = false
  loadValidationList()
  loadStatistics()
  ElMessage.success('保存成功')
}

// 查看验证详情
const viewValidation = (id: number) => {
  const data = mockValidationData.find((item) => item.id === id)
  if (data) {
    currentValidation.value = data
    currentValidationId.value = id
    detailModalVisible.value = true
  }
}

// 编辑验证
const editValidation = (id: number) => {
  const data = mockValidationData.find((item) => item.id === id)
  if (data) {
    validationForm.id = data.id
    validationForm.code = data.code || ''
    validationForm.name = data.name || ''
    validationForm.type = data.type || ''
    validationForm.method = data.method || ''
    validationForm.startDate = data.startDate || ''
    validationForm.endDate = data.completeDate || ''
    validationForm.operator = data.operator || ''
    validationForm.reviewer = data.reviewer || ''
    validationForm.purpose = data.purpose || ''
    validationForm.criteria = data.criteria || ''
    validationForm.remarks = data.remarks || ''
    validationModalTitle.value = '编辑验证项目'
    validationModalVisible.value = true
  }
}

// 编辑当前验证
const editCurrentValidation = () => {
  detailModalVisible.value = false
  if (currentValidationId.value) {
    editValidation(currentValidationId.value)
  }
}

// 打开数据录入弹窗
const openDataEntryModal = (id: number) => {
  currentValidationId.value = id
  const data = mockValidationData.find((item: any) => item.id === id)
  if (data) {
    dataEntryProjectName.value = data.name
    dataEntryType.value = typeLabels[data.type] || data.type
    currentValidationType.value = data.type
    dataEntryModalVisible.value = true
  }
}

// 计算验证结果
const calculateResults = () => {
  ElMessage.info('计算功能已触发，实际计算逻辑根据验证类型实现')
}

// 保存验证数据
const saveValidationData = () => {
  ElMessage.success('验证数据保存成功')
  dataEntryModalVisible.value = false
}

// 更新线性表格
const updateLinearityTable = () => {
  const data = []
  for (let i = 1; i <= linearityLevelCount.value; i++) {
    data.push({
      level: `水平${i}`,
      theoretical: '',
      actual1: '',
      actual2: '',
      actual3: '',
      mean: '-'
    })
  }
  linearityData.value = data
}

// 初始化比对数据表格
const initComparisonDataTable = () => {
  const data = []
  for (let i = 1; i <= 20; i++) {
    data.push({
      index: i,
      oldValue: '',
      newValue: '',
      diff: '-',
      bias: '-'
    })
  }
  comparisonData.value = data
}

// 计算方法比对行
const calculateComparisonRow = (row: any) => {
  const oldVal = parseFloat(row.oldValue)
  const newVal = parseFloat(row.newValue)
  if (!isNaN(oldVal) && !isNaN(newVal)) {
    const diff = newVal - oldVal
    const bias = oldVal !== 0 ? (diff / oldVal * 100).toFixed(2) : '-'
    row.diff = diff.toFixed(3)
    row.bias = bias + '%'
  }
}

// 打开方法比对弹窗
const openComparisonModal = () => {
  comparisonForm.code = ''
  comparisonForm.name = ''
  comparisonForm.oldMethod = ''
  comparisonForm.newMethod = ''
  comparisonForm.sampleCount = 20
  comparisonForm.comparisonDate = ''
  comparisonForm.conclusion = ''
  comparisonStats.r = '-'
  comparisonStats.r2 = '-'
  comparisonStats.bias = '-'
  comparisonStats.result = '-'
  initComparisonDataTable()
  comparisonModalVisible.value = true
}

// 计算方法比对统计
const calculateComparison = () => {
  const sampleCount = comparisonForm.sampleCount || 20
  const oldValues: number[] = []
  const newValues: number[] = []

  for (let i = 0; i < sampleCount; i++) {
    const row = comparisonData.value[i]
    const oldVal = parseFloat(row.oldValue)
    const newVal = parseFloat(row.newValue)
    if (!isNaN(oldVal) && !isNaN(newVal)) {
      oldValues.push(oldVal)
      newValues.push(newVal)
    }
  }

  if (oldValues.length < 2) {
    ElMessage.warning('请输入至少3组有效数据')
    return
  }

  // 计算相关系数
  const r = calculateCorrelation(oldValues, newValues)
  const r2 = r * r

  // 计算平均偏差
  let totalBias = 0
  let count = 0
  for (let i = 0; i < oldValues.length; i++) {
    if (oldValues[i] !== 0) {
      totalBias += Math.abs((newValues[i] - oldValues[i]) / oldValues[i] * 100)
      count++
    }
  }
  const avgBias = count > 0 ? (totalBias / count).toFixed(2) : '-'

  // 判定结果
  const result = r >= 0.975 ? '<span class="text-success">通过</span>' : '<span class="text-danger">不通过</span>'

  comparisonStats.r = r.toFixed(4)
  comparisonStats.r2 = r2.toFixed(4)
  comparisonStats.bias = avgBias + '%'
  comparisonStats.result = result

  // 绘制图表
  nextTick(() => {
    drawComparisonChart(oldValues, newValues)
  })
}

// 计算相关系数
const calculateCorrelation = (x: number[], y: number[]) => {
  const n = x.length
  const sumX = x.reduce((a, b) => a + b, 0)
  const sumY = y.reduce((a, b) => a + b, 0)
  const sumXY = x.reduce((total, xi, i) => total + xi * y[i], 0)
  const sumX2 = x.reduce((total, xi) => total + xi * xi, 0)
  const sumY2 = y.reduce((total, yi) => total + yi * yi, 0)

  const numerator = n * sumXY - sumX * sumY
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY))

  return denominator === 0 ? 0 : numerator / denominator
}

// 绘制比对图表 - simplified without Chart.js
const drawComparisonChart = (_x: number[], _y: number[]) => {
  // Chart implementation removed - using placeholder
  ElMessage.info('图表功能需要配置 Chart.js 或使用 ECharts 实现')
}

// 保存方法比对
const saveComparison = () => {
  ElMessage.success('方法比对保存成功')
  comparisonModalVisible.value = false
}

// 加载验证计划
const loadValidationPlans = () => {
  planLoading.value = true
  const statusFilter = planSearchForm.status
  const keyword = planSearchForm.keyword.toLowerCase()

  let filteredPlans = [...mockValidationPlans]

  if (statusFilter) {
    filteredPlans = filteredPlans.filter((plan: any) => plan.status === statusFilter)
  }

  if (keyword) {
    filteredPlans = filteredPlans.filter((plan: any) =>
      plan.name.toLowerCase().includes(keyword) ||
      plan.code.toLowerCase().includes(keyword)
    )
  }

  planList.value = filteredPlans
  planLoading.value = false
}

// 查看计划详情
const viewPlanDetail = (id: number) => {
  const plan = mockValidationPlans.find((p: any) => p.id === id)
  if (plan) {
    ElMessageBox.alert(`计划详情:\n编号: ${plan.code}\n名称: ${plan.name}\n进度: ${plan.progress}%`, '计划详情')
  }
}

// 打开计划弹窗
const openPlanModal = () => {
  planForm.id = null
  planForm.code = ''
  planForm.name = ''
  planForm.startDate = ''
  planForm.endDate = ''
  planForm.description = ''
  planModalTitle.value = '新建验证计划'
  planModalVisible.value = true
}

// 保存计划
const savePlan = () => {
  if (!planForm.name) {
    ElMessage.warning('请输入计划名称')
    return
  }

  if (planForm.id) {
    const index = mockValidationPlans.findIndex((p) => p.id === planForm.id)
    if (index > -1) {
      mockValidationPlans[index] = { ...mockValidationPlans[index], ...planForm } as ValidationPlanItem
    }
  } else {
    const newId = mockValidationPlans.length + 1
    mockValidationPlans.push({
      id: newId,
      code: planForm.code || `VP-2026-${String(newId).padStart(3, '0')}`,
      name: planForm.name,
      startDate: planForm.startDate,
      endDate: planForm.endDate,
      description: planForm.description,
      totalCount: 0,
      completedCount: 0,
      progress: 0,
      status: 'PLANNED'
    })
  }

  planModalVisible.value = false
  loadValidationPlans()
  ElMessage.success('保存成功')
}

// 加载方法比对列表
const loadMethodComparisons = () => {
  comparisonLoading.value = true
  comparisonList.value = [
    { id: 1, code: 'MC-2026-001', name: 'HE染色新旧方法比对', oldMethod: '手工染色', newMethod: '自动染色机', sampleCount: 30, correlation: '0.9876', bias: '2.35%', comparisonDate: '2026-01-15', status: 'COMPLETED' },
    { id: 2, code: 'MC-2026-002', name: 'PCR扩增仪比对', oldMethod: '旧扩增仪', newMethod: '新扩增仪', sampleCount: 25, correlation: '-', bias: '-', comparisonDate: '-', status: 'ONGOING' }
  ]
  comparisonLoading.value = false
}

// 加载验证报告
const loadValidationReports = () => {
  reportLoading.value = true
  reportList.value = [
    { id: 1, code: 'MVR-2026-001', name: 'HE染色精密度验证报告', validationProject: 'HE染色精密度验证', generateDate: '2026-01-25', creator: '张三', reviewer: '李四', approver: '王主任', status: 'APPROVED' },
    { id: 2, code: 'MVR-2026-002', name: 'FISH检测准确度验证报告', validationProject: 'FISH检测准确度验证', generateDate: '2026-01-28', creator: '王五', reviewer: '赵六', approver: '', status: 'PENDING' }
  ]
  reportLoading.value = false
}

// 导出功能
const exportValidations = () => {
  ElMessage.info('导出验证清单功能')
}

const exportReport = () => {
  ElMessage.info('导出验证报告功能')
}

const batchImport = () => {
  ElMessage.info('批量导入功能')
}

const generateReport = () => {
  ElMessage.info('生成报告功能')
}

const loadDataTemplate = () => {
  ElMessage.info('下载数据模板')
}

const importData = () => {
  ElMessage.info('导入数据功能')
}

// 工具函数
const formatDate = (date: string | null) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const goBack = () => {
  router.back()
}
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$sky-primary: #667eea;
$sky-dark: #6b46c1;
$sky-light: #7dd3fc;
$sky-bg: #f8fafc;

.method-validation-container {
  background: #f8fafc;
  min-height: 100vh;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(14, 165, 233, 0.3);
  transition: all 0.25s ease;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.2);
    transform: translateY(-2px);
  }

  h3 {
    margin: 0;
    font-weight: 600;
    
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
  }
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $sky-primary;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.alert-clause {
  background: #ede9fe;
  border: 1px solid #c4b5fd;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  margin: 1rem 0;
}

.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  overflow: hidden;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $sky-primary;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
  }
}

.card-header {
  background: #f8fafc;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  font-weight: 600;
  color: #1e293b;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid #e2e8f0;
  background: #f8fafc;
}

.table-modern {
  :deep(th) {
    background: #f8fafc !important;
    color: #475569;
    font-weight: 600;
    font-size: 0.875rem;
    padding: 1rem;
    border-bottom: 2px solid #e2e8f0;
  }

  :deep(td) {
    padding: 1rem;
    vertical-align: middle;
    color: #334155;
    border-bottom: 1px solid #f1f5f9;
  }
}

.status-badge {
  padding: 0.35rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;
}

.status-PENDING { background: #fef3c7; color: #92400e; }
.status-IN_PROGRESS { background: #dbeafe; color: #1e40af; }
.status-COMPLETED { background: #d1fae5; color: #065f46; }
.status-EXPIRED { background: #fee2e2; color: #991b1b; }
.status-APPROVED { background: #c7d2fe; color: #3730a3; }

.validation-type-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  background: #ede9fe;
  color: #5b21b6;
  font-weight: 500;
}

.btn-action {
  background: #667eea;
  border: none;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    background: #6b46c1;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);
    color: white;
  }
}

.validation-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 1rem;
  }

  :deep(.el-tabs__item) {
    font-weight: 500;
    color: #64748b;
    padding: 0.75rem 1.25rem;

    &.is-active {
      color: #667eea;
    }
  }

  :deep(.el-tabs__active-bar) {
    background-color: #667eea;
    height: 2px;
  }
}

.validation-dialog {
  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
    color: white;
    margin-right: 0;
    padding: 1rem 1.5rem;

    .el-dialog__title {
      color: white;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }
}

.data-input-table {
  :deep(th) {
    background: #f8fafc;
    font-size: 0.75rem;
    text-align: center;
    padding: 0.5rem;
  }

  :deep(td) {
    padding: 0.25rem;

    .el-input__inner {
      text-align: center;
      font-size: 0.875rem;
    }
  }
}

.chart-container {
  position: relative;
  height: 300px;
  margin-top: 1rem;
}

.method-comparison-card {
  background: #f8fafc;
  border-radius: 8px;
  padding: 1rem;
  margin: 1rem 0;
}

.fw-bold {
  font-weight: 600;
}

.fs-4 {
  font-size: 1.5rem;
}

.fs-1 {
  font-size: 2.5rem;
}

.text-primary {
  color: #667eea;
}

.text-success {
  color: #22c55e;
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

.border-top {
  border-top: 1px solid #e2e8f0;
}

.pt-3 {
  padding-top: 1rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-3 {
  margin-top: 1rem;
}

.mb-0 {
  margin-bottom: 0;
}

.mb-3 {
  margin-bottom: 1rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

.me-1 {
  margin-right: 0.25rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.ms-2 {
  margin-left: 0.5rem;
}

.p-4 {
  padding: 1.5rem;
}

.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.d-flex {
  display: flex;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-center {
  align-items: center;
}

.align-items-start {
  align-items: flex-start;
}

.text-center {
  text-align: center;
}

.text-end {
  text-align: right;
}

.small {
  font-size: 0.875rem;
}

.opacity-75 {
  opacity: 0.75;
}

:deep(.el-button--primary) {
  background: #667eea;
  border: none;

  &:hover {
    background: #6b46c1;
  }
}
</style>
