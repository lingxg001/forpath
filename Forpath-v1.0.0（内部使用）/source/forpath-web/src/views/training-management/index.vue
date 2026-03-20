<template>
  <div class="training-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Collection /></el-icon> 培训管理</h3>
        <p>CNAS-CL02:2023 Clause 6.2 人员培训</p>
      </div>
      <div class="header-actions">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openTrainingModal()">
          <el-icon><Plus /></el-icon> 新建培训
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><Document /></el-icon>
            <div>
              <strong>6.2 人员培训</strong> 实验室应确保所有人员具备相应的能力，制定培训计划并保存培训记录，对培训效果进行考核评估
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Link /></el-icon>关联文件: 培训管理程序、人员能力评估程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card" style="border-left-color: #8b5cf6;">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value" style="color: #8b5cf6;">{{ statistics.totalPlans }}</div>
                <div class="stat-label">培训计划数</div>
              </div>
              <div class="stat-icon" style="background: linear-gradient(135deg, #8b5cf6, #a78bfa);">
                <el-icon><Calendar /></el-icon>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card" style="border-left-color: #10b981;">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value" style="color: #10b981;">{{ statistics.completed }}</div>
                <div class="stat-label">已完成</div>
              </div>
              <div class="stat-icon" style="background: linear-gradient(135deg, #10b981, #34d399);">
                <el-icon><CircleCheck /></el-icon>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card" style="border-left-color: #f59e0b;">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value" style="color: #f59e0b;">{{ statistics.inProgress }}</div>
                <div class="stat-label">进行中</div>
              </div>
              <div class="stat-icon" style="background: linear-gradient(135deg, #f59e0b, #fbbf24);">
                <el-icon><Timer /></el-icon>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card" style="border-left-color: #ef4444;">
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <div class="stat-value" style="color: #ef4444;">{{ statistics.pendingAssessment }}</div>
                <div class="stat-label">待考核</div>
              </div>
              <div class="stat-icon" style="background: linear-gradient(135deg, #ef4444, #f87171);">
                <el-icon><Warning /></el-icon>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签页 -->
      <el-tabs v-model="activeTab" class="nav-tabs-custom" @tab-change="handleTabChange">
        <!-- 培训计划 -->
        <el-tab-pane name="plans">
          <template #label>
            <span><el-icon><List /></el-icon> 培训计划</span>
          </template>
          
          <!-- 筛选区域 -->
          <div class="filter-section">
            <el-row :gutter="12" class="mb-3">
              <el-col :span="6">
                <el-input
                  v-model="searchForm.keyword"
                  placeholder="搜索培训主题/编号..."
                  clearable
                  @keyup.enter="searchTrainings"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.type" placeholder="培训类型" clearable @change="searchTrainings">
                  <el-option label="全部类型" value="" />
                  <el-option label="新员工培训" value="INDUCTION" />
                  <el-option label="岗位培训" value="ON_JOB" />
                  <el-option label="继续教育" value="CONTINUING_EDU" />
                  <el-option label="安全培训" value="SAFETY" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.status" placeholder="状态" clearable @change="searchTrainings">
                  <el-option label="全部状态" value="" />
                  <el-option label="计划中" value="PLANNED" />
                  <el-option label="进行中" value="IN_PROGRESS" />
                  <el-option label="已完成" value="COMPLETED" />
                  <el-option label="已取消" value="CANCELLED" />
                </el-select>
              </el-col>
              <el-col :span="6">
                <el-date-picker
                  v-model="searchForm.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                  @change="searchTrainings"
                />
              </el-col>
              <el-col :span="4" class="text-end">
                <el-button type="primary" @click="searchTrainings">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-dropdown class="ms-2">
                  <el-button type="success" plain>
                    <el-icon><Download /></el-icon> 导出
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="exportTrainings">
                        <el-icon><DocumentChecked /></el-icon> 导出培训计划
                      </el-dropdown-item>
                      <el-dropdown-item @click="exportRecords">
                        <el-icon><TrendCharts /></el-icon> 导出培训记录
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </el-col>
            </el-row>
          </div>

          <!-- 培训列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><List /></el-icon> 培训计划列表</span>
              <span class="text-muted small">共 {{ trainingList.length }} 条记录</span>
            </div>
            <el-table :data="trainingList" class="table-modern" v-loading="loading" stripe>
              <el-table-column prop="code" label="计划编号" min-width="120" />
              <el-table-column prop="name" label="培训主题" min-width="180">
                <template #default="{ row }">
                  <strong>{{ row.name }}</strong>
                </template>
              </el-table-column>
              <el-table-column prop="type" label="培训类型" min-width="120">
                <template #default="{ row }">
                  <el-tag :type="getTrainingTypeType(row.type)" size="small">
                    {{ trainingTypeLabels[row.type] || row.type }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="startDate" label="培训时间" min-width="160">
                <template #default="{ row }">
                  {{ row.startDate }} ~ {{ row.endDate }}
                </template>
              </el-table-column>
              <el-table-column prop="trainer" label="讲师" min-width="100" />
              <el-table-column prop="trainees" label="参训人员" min-width="150" show-overflow-tooltip>
                <template #default="{ row }">
                  {{ row.trainees?.join('、') || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" min-width="100" fixed="right">
                <template #default="{ row }">
                  <span :class="['status-badge', `status-${row.status.toLowerCase()}`]">
                    {{ statusLabels[row.status] }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column label="操作" min-width="220" fixed="right">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewTrainingDetail(row)">查看</el-button>
                  <el-button size="small" type="success" plain @click="openTrainingModal(row)">编辑</el-button>
                  <el-button 
                    v-if="row.status === 'IN_PROGRESS'" 
                    size="small" 
                    type="warning" 
                    plain 
                    @click="completeTraining(row)"
                  >
                    完成
                  </el-button>
                  <el-button size="small" type="danger" plain @click="deleteTraining(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 培训记录 -->
        <el-tab-pane name="records">
          <template #label>
            <span><el-icon><DocumentChecked /></el-icon> 培训记录</span>
          </template>
          <div class="filter-section">
            <el-row :gutter="12" class="mb-3">
              <el-col :span="6">
                <el-input v-model="recordSearch.keyword" placeholder="搜索参训人员/培训主题" clearable>
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="recordSearch.result" placeholder="培训结果" clearable>
                  <el-option label="全部" value="" />
                  <el-option label="通过" value="PASSED" />
                  <el-option label="未通过" value="FAILED" />
                  <el-option label="缺席" value="ABSENT" />
                </el-select>
              </el-col>
              <el-col :span="14" class="text-end">
                <el-button type="primary" plain @click="loadRecords">
                  <el-icon><RefreshRight /></el-icon> 刷新
                </el-button>
                <el-button type="primary" class="btn-action" @click="openRecordModal">
                  <el-icon><Plus /></el-icon> 录入记录
                </el-button>
              </el-col>
            </el-row>
          </div>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><DocumentChecked /></el-icon> 培训记录列表</span>
            </div>
            <el-table :data="recordList" class="table-modern" v-loading="recordLoading" stripe>
              <el-table-column prop="trainingCode" label="计划编号" min-width="120" />
              <el-table-column prop="trainingName" label="培训主题" min-width="180" />
              <el-table-column prop="trainee" label="参训人员" min-width="100" />
              <el-table-column prop="completionStatus" label="培训结果" min-width="100">
                <template #default="{ row }">
                  <el-tag :type="getResultType(row.completionStatus)" size="small">
                    {{ resultLabels[row.completionStatus] }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="score" label="考核分数" min-width="100">
                <template #default="{ row }">
                  <span v-if="row.score" :class="{ 'text-success': row.score >= 80, 'text-warning': row.score >= 60 && row.score < 80, 'text-danger': row.score < 60 }">
                    {{ row.score }}分
                  </span>
                  <span v-else class="text-muted">-</span>
                </template>
              </el-table-column>
              <el-table-column prop="trainingDate" label="培训日期" min-width="120" />
              <el-table-column prop="certificateNo" label="证书编号" min-width="150" />
              <el-table-column label="操作" min-width="150" fixed="right">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewRecordDetail(row)">查看</el-button>
                  <el-button size="small" type="danger" plain @click="deleteRecord(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 培训资料 -->
        <el-tab-pane name="materials">
          <template #label>
            <span><el-icon><Folder /></el-icon> 培训资料</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><Folder /></el-icon> 培训资料库</span>
              <el-button type="primary" plain @click="openUploadModal">
                <el-icon><Upload /></el-icon> 上传资料
              </el-button>
            </div>
            <el-row :gutter="16" class="materials-grid">
              <el-col v-for="material in materialList" :key="material.id" :xs="24" :sm="12" :md="8" :lg="6">
                <div class="material-card">
                  <div class="material-icon" :class="material.type">
                    <el-icon v-if="material.type === 'pdf'"><Document /></el-icon>
                    <el-icon v-else-if="material.type === 'video'"><VideoCamera /></el-icon>
                    <el-icon v-else-if="material.type === 'ppt'"><DataLine /></el-icon>
                    <el-icon v-else><Document /></el-icon>
                  </div>
                  <div class="material-info">
                    <h6>{{ material.name }}</h6>
                    <p class="text-muted small">{{ material.size }} · {{ material.uploadTime }}</p>
                  </div>
                  <div class="material-actions">
                    <el-button size="small" type="primary" plain circle>
                      <el-icon><View /></el-icon>
                    </el-button>
                    <el-button size="small" type="success" plain circle>
                      <el-icon><Download /></el-icon>
                    </el-button>
                    <el-button size="small" type="danger" plain circle @click="deleteMaterial(material)">
                      <el-icon><Delete /></el-icon>
                    </el-button>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑培训弹窗 -->
    <el-dialog
      v-model="trainingModal.visible"
      :title="trainingModal.isEdit ? '编辑培训计划' : '新建培训计划'"
      width="800px"
      destroy-on-close
    >
      <el-form ref="trainingFormRef" :model="trainingForm" :rules="trainingRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="培训主题" prop="name">
              <el-input v-model="trainingForm.name" placeholder="请输入培训主题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训类型" prop="type">
              <el-select v-model="trainingForm.type" placeholder="请选择培训类型" style="width: 100%">
                <el-option label="新员工培训" value="INDUCTION" />
                <el-option label="岗位培训" value="ON_JOB" />
                <el-option label="继续教育" value="CONTINUING_EDU" />
                <el-option label="安全培训" value="SAFETY" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="培训内容">
              <el-input v-model="trainingForm.content" type="textarea" :rows="3" placeholder="请输入培训内容" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker v-model="trainingForm.startDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate">
              <el-date-picker v-model="trainingForm.endDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="培训时长">
              <el-input-number v-model="trainingForm.durationHours" :min="1" :max="100" placeholder="小时" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="培训方式">
              <el-select v-model="trainingForm.method" placeholder="请选择" style="width: 100%">
                <el-option label="内部培训" value="INTERNAL" />
                <el-option label="外部培训" value="EXTERNAL" />
                <el-option label="线上培训" value="ONLINE" />
                <el-option label="混合培训" value="MIXED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="预算费用">
              <el-input-number v-model="trainingForm.budget" :precision="2" :min="0" placeholder="元" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训讲师">
              <el-input v-model="trainingForm.trainer" placeholder="请输入讲师姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训地点">
              <el-input v-model="trainingForm.location" placeholder="请输入培训地点" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="参训人员">
              <el-select
                v-model="trainingForm.trainees"
                multiple
                filterable
                allow-create
                default-first-option
                placeholder="请选择或输入参训人员"
                style="width: 100%"
              >
                <el-option
                  v-for="person in personnelList"
                  :key="person"
                  :label="person"
                  :value="person"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="附件资料">
              <el-upload
                action="#"
                :auto-upload="false"
                :on-change="handleFileChange"
                :file-list="trainingForm.attachments"
                multiple
              >
                <el-button type="primary" plain>
                  <el-icon><Upload /></el-icon> 选择文件
                </el-button>
                <template #tip>
                  <div class="el-upload__tip">支持 PDF、PPT、Word、视频等格式</div>
                </template>
              </el-upload>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="trainingForm.remarks" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="trainingModal.visible = false">取消</el-button>
        <el-button type="primary" class="btn-action" @click="saveTraining">保存</el-button>
      </template>
    </el-dialog>

    <!-- 培训详情弹窗 -->
    <el-dialog v-model="detailModal.visible" title="培训详情" width="700px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="计划编号">{{ detailModal.data.code }}</el-descriptions-item>
        <el-descriptions-item label="培训主题">{{ detailModal.data.name }}</el-descriptions-item>
        <el-descriptions-item label="培训类型">
          {{ trainingTypeLabels[detailModal.data.type] || detailModal.data.type }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <span :class="['status-badge', `status-${detailModal.data.status?.toLowerCase()}`]">
            {{ statusLabels[detailModal.data.status] }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="培训时间">{{ detailModal.data.startDate }} ~ {{ detailModal.data.endDate }}</el-descriptions-item>
        <el-descriptions-item label="培训时长">{{ detailModal.data.durationHours }} 小时</el-descriptions-item>
        <el-descriptions-item label="培训讲师">{{ detailModal.data.trainer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="培训地点">{{ detailModal.data.location || '-' }}</el-descriptions-item>
        <el-descriptions-item label="培训方式">{{ methodLabels[detailModal.data.method] || detailModal.data.method }}</el-descriptions-item>
        <el-descriptions-item label="预算费用">{{ detailModal.data.budget ? detailModal.data.budget + ' 元' : '-' }}</el-descriptions-item>
      </el-descriptions>
      <el-divider />
      <h6 class="text-primary mb-3">培训内容</h6>
      <p class="text-muted">{{ detailModal.data.content || '-' }}</p>
      <el-divider />
      <h6 class="text-primary mb-3">参训人员</h6>
      <p>{{ detailModal.data.trainees?.join('、') || '-' }}</p>
      <el-divider v-if="detailModal.data.attachments?.length" />
      <h6 v-if="detailModal.data.attachments?.length" class="text-primary mb-3">附件资料</h6>
      <div v-if="detailModal.data.attachments?.length" class="attachment-list">
        <div v-for="(file, index) in detailModal.data.attachments" :key="index" class="attachment-item">
          <el-icon><Document /></el-icon>
          <span>{{ file.name }}</span>
          <el-button type="primary" link size="small">下载</el-button>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailModal.visible = false">关闭</el-button>
        <el-button type="primary" @click="editFromDetail">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
      </template>
    </el-dialog>

    <!-- 录入培训记录弹窗 -->
    <el-dialog v-model="recordModal.visible" title="录入培训记录" width="600px" destroy-on-close>
      <el-form ref="recordFormRef" :model="recordForm" :rules="recordRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="培训计划" prop="trainingId">
              <el-select v-model="recordForm.trainingId" placeholder="请选择培训计划" style="width: 100%">
                <el-option
                  v-for="plan in completedPlans"
                  :key="plan.id"
                  :label="plan.name"
                  :value="plan.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参训人员" prop="trainee">
              <el-input v-model="recordForm.trainee" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训结果" prop="completionStatus">
              <el-select v-model="recordForm.completionStatus" placeholder="请选择" style="width: 100%">
                <el-option label="通过" value="PASSED" />
                <el-option label="未通过" value="FAILED" />
                <el-option label="缺席" value="ABSENT" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="考核分数">
              <el-input-number v-model="recordForm.score" :min="0" :max="100" placeholder="0-100" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="培训日期" prop="trainingDate">
              <el-date-picker v-model="recordForm.trainingDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="证书编号">
              <el-input v-model="recordForm.certificateNo" placeholder="如有证书请填写" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="recordForm.remarks" type="textarea" :rows="2" placeholder="其他说明信息..." />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="recordModal.visible = false">取消</el-button>
        <el-button type="primary" @click="saveRecord">保存</el-button>
      </template>
    </el-dialog>

    <!-- 完成培训弹窗 -->
    <el-dialog v-model="completeModal.visible" title="完成培训" width="500px" destroy-on-close>
      <el-form :model="completeForm" label-width="100px">
        <el-form-item label="培训主题">
          <span>{{ completeForm.trainingName }}</span>
        </el-form-item>
        <el-form-item label="实际完成日">
          <el-date-picker v-model="completeForm.actualEndDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="培训总结">
          <el-input v-model="completeForm.summary" type="textarea" :rows="3" placeholder="请输入培训总结" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="completeModal.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmComplete">确认完成</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Collection, ArrowLeft, Plus, List, Search, Download, DocumentChecked,
  RefreshRight, Calendar, CircleCheck, Timer, Warning, Document,
  Link, TrendCharts, Edit, Folder, Upload, VideoCamera, DataLine,
  View, Delete
} from '@element-plus/icons-vue'

// ==================== 常量定义 ====================
const trainingTypeLabels: Record<string, string> = {
  'INDUCTION': '新员工培训',
  'ON_JOB': '岗位培训',
  'CONTINUING_EDU': '继续教育',
  'SAFETY': '安全培训'
}

const statusLabels: Record<string, string> = {
  'PLANNED': '计划中',
  'IN_PROGRESS': '进行中',
  'COMPLETED': '已完成',
  'CANCELLED': '已取消'
}

const methodLabels: Record<string, string> = {
  'INTERNAL': '内部培训',
  'EXTERNAL': '外部培训',
  'ONLINE': '线上培训',
  'MIXED': '混合培训'
}

const resultLabels: Record<string, string> = {
  'PASSED': '通过',
  'FAILED': '未通过',
  'ABSENT': '缺席'
}

// ==================== 响应式数据 ====================
const activeTab = ref('plans')
const loading = ref(false)
const recordLoading = ref(false)

// 统计数据
const statistics = reactive({
  totalPlans: 0,
  completed: 0,
  inProgress: 0,
  pendingAssessment: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  type: '',
  status: '',
  dateRange: [] as string[]
})

const recordSearch = reactive({
  keyword: '',
  result: ''
})

// 数据列表
const trainingList = ref<any[]>([])
const recordList = ref<any[]>([])
const materialList = ref<any[]>([])
const personnelList = ref<string[]>(['张三', '李四', '王五', '赵六', '钱七', '孙八'])

// 已完成计划（用于录入记录）
const completedPlans = computed(() => {
  return trainingList.value.filter(t => t.status === 'COMPLETED' || t.status === 'IN_PROGRESS')
})

// ==================== 弹窗数据 ====================
const trainingModal = reactive({
  visible: false,
  isEdit: false,
  currentId: null as number | null
})

const trainingForm = reactive({
  name: '',
  type: '',
  content: '',
  startDate: '',
  endDate: '',
  durationHours: 8,
  method: 'INTERNAL',
  budget: 0,
  trainer: '',
  location: '',
  trainees: [] as string[],
  attachments: [] as any[],
  remarks: ''
})

const trainingFormRef = ref<FormInstance>()
const trainingRules: FormRules = {
  name: [{ required: true, message: '请输入培训主题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择培训类型', trigger: 'change' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }]
}

const detailModal = reactive({
  visible: false,
  data: {} as any
})

const recordModal = reactive({
  visible: false
})

const recordForm = reactive({
  trainingId: null as number | null,
  trainee: '',
  completionStatus: 'PASSED',
  score: null as number | null,
  trainingDate: '',
  certificateNo: '',
  remarks: ''
})

const recordFormRef = ref<FormInstance>()
const recordRules: FormRules = {
  trainingId: [{ required: true, message: '请选择培训计划', trigger: 'change' }],
  trainee: [{ required: true, message: '请输入参训人员', trigger: 'blur' }],
  completionStatus: [{ required: true, message: '请选择培训结果', trigger: 'change' }],
  trainingDate: [{ required: true, message: '请选择培训日期', trigger: 'change' }]
}

const completeModal = reactive({
  visible: false,
  trainingId: null as number | null
})

const completeForm = reactive({
  trainingName: '',
  actualEndDate: '',
  summary: ''
})

// ==================== 方法 ====================

// 获取培训类型标签样式
const getTrainingTypeType = (type: string) => {
  switch (type) {
    case 'INDUCTION': return 'success'
    case 'ON_JOB': return 'primary'
    case 'CONTINUING_EDU': return 'warning'
    case 'SAFETY': return 'danger'
    default: return 'info'
  }
}

// 获取培训结果标签样式
const getResultType = (result: string) => {
  switch (result) {
    case 'PASSED': return 'success'
    case 'FAILED': return 'danger'
    case 'ABSENT': return 'info'
    default: return 'info'
  }
}

// 加载培训列表
const loadTrainingList = () => {
  loading.value = true
  const stored = localStorage.getItem('mockTrainings')
  let list = stored ? JSON.parse(stored) : []
  
  // 搜索过滤
  if (searchForm.keyword) {
    const keyword = searchForm.keyword.toLowerCase()
    list = list.filter((t: any) => 
      t.name?.toLowerCase().includes(keyword) || 
      t.code?.toLowerCase().includes(keyword)
    )
  }
  if (searchForm.type) {
    list = list.filter((t: any) => t.type === searchForm.type)
  }
  if (searchForm.status) {
    list = list.filter((t: any) => t.status === searchForm.status)
  }
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    list = list.filter((t: any) => 
      t.startDate >= searchForm.dateRange[0] && t.endDate <= searchForm.dateRange[1]
    )
  }
  
  // 按时间倒序
  list.sort((a: any, b: any) => new Date(b.createTime).getTime() - new Date(a.createTime).getTime())
  
  trainingList.value = list
  loading.value = false
}

// 加载统计数据
const loadStatistics = () => {
  const stored = localStorage.getItem('mockTrainings')
  const list = stored ? JSON.parse(stored) : []
  
  statistics.totalPlans = list.length
  statistics.completed = list.filter((t: any) => t.status === 'COMPLETED').length
  statistics.inProgress = list.filter((t: any) => t.status === 'IN_PROGRESS').length
  statistics.pendingAssessment = list.filter((t: any) => t.status === 'IN_PROGRESS').length
}

// 加载培训记录
const loadRecords = () => {
  recordLoading.value = true
  const stored = localStorage.getItem('mockTrainingRecords')
  let list = stored ? JSON.parse(stored) : []
  
  // 搜索过滤
  if (recordSearch.keyword) {
    const keyword = recordSearch.keyword.toLowerCase()
    list = list.filter((r: any) => 
      r.trainee?.toLowerCase().includes(keyword) || 
      r.trainingName?.toLowerCase().includes(keyword)
    )
  }
  if (recordSearch.result) {
    list = list.filter((r: any) => r.completionStatus === recordSearch.result)
  }
  
  recordList.value = list
  recordLoading.value = false
}

// 加载培训资料
const loadMaterials = () => {
  const stored = localStorage.getItem('mockTrainingMaterials')
  if (stored) {
    materialList.value = JSON.parse(stored)
  } else {
    // 初始化默认资料
    materialList.value = [
      { id: 1, name: '生物安全培训手册.pdf', type: 'pdf', size: '2.5MB', uploadTime: '2024-01-10' },
      { id: 2, name: '新员工入职培训PPT.pptx', type: 'ppt', size: '15.8MB', uploadTime: '2024-01-15' },
      { id: 3, name: '质量管理体系培训视频.mp4', type: 'video', size: '256MB', uploadTime: '2024-02-01' },
      { id: 4, name: '设备操作规范.docx', type: 'doc', size: '1.2MB', uploadTime: '2024-02-20' },
      { id: 5, name: '继续教育课程大纲.pdf', type: 'pdf', size: '890KB', uploadTime: '2024-03-05' },
      { id: 6, name: '考核标准与评分细则.docx', type: 'doc', size: '456KB', uploadTime: '2024-03-10' }
    ]
    localStorage.setItem('mockTrainingMaterials', JSON.stringify(materialList.value))
  }
}

// 搜索培训
const searchTrainings = () => {
  loadTrainingList()
}

// Tab切换
const handleTabChange = (tab: string) => {
  switch (tab) {
    case 'records':
      loadRecords()
      break
    case 'materials':
      loadMaterials()
      break
  }
}

// 打开培训弹窗
const openTrainingModal = (row?: any) => {
  if (row) {
    trainingModal.isEdit = true
    trainingModal.currentId = row.id
    Object.assign(trainingForm, {
      name: row.name || '',
      type: row.type || '',
      content: row.content || '',
      startDate: row.startDate || '',
      endDate: row.endDate || '',
      durationHours: row.durationHours || 8,
      method: row.method || 'INTERNAL',
      budget: row.budget || 0,
      trainer: row.trainer || '',
      location: row.location || '',
      trainees: row.trainees || [],
      attachments: row.attachments || [],
      remarks: row.remarks || ''
    })
  } else {
    trainingModal.isEdit = false
    trainingModal.currentId = null
    Object.assign(trainingForm, {
      name: '',
      type: '',
      content: '',
      startDate: '',
      endDate: '',
      durationHours: 8,
      method: 'INTERNAL',
      budget: 0,
      trainer: '',
      location: '',
      trainees: [],
      attachments: [],
      remarks: ''
    })
  }
  trainingModal.visible = true
}

// 保存培训
const saveTraining = async () => {
  if (!trainingFormRef.value) return
  
  await trainingFormRef.value.validate((valid) => {
    if (!valid) return
    
    const stored = localStorage.getItem('mockTrainings')
    let list = stored ? JSON.parse(stored) : []
    
    if (trainingModal.isEdit && trainingModal.currentId) {
      // 更新
      const index = list.findIndex((t: any) => t.id === trainingModal.currentId)
      if (index !== -1) {
        list[index] = {
          ...list[index],
          ...trainingForm,
          id: trainingModal.currentId
        }
      }
      ElMessage.success('培训计划更新成功')
    } else {
      // 新增
      const newId = list.length > 0 ? Math.max(...list.map((t: any) => t.id)) + 1 : 1
      const year = new Date().getFullYear()
      const seq = String(list.length + 1).padStart(3, '0')
      
      list.push({
        ...trainingForm,
        id: newId,
        code: `TR-${year}-${seq}`,
        status: 'PLANNED',
        createTime: new Date().toISOString()
      })
      ElMessage.success('培训计划创建成功')
    }
    
    localStorage.setItem('mockTrainings', JSON.stringify(list))
    trainingModal.visible = false
    loadTrainingList()
    loadStatistics()
  })
}

// 查看培训详情
const viewTrainingDetail = (row: any) => {
  detailModal.data = row
  detailModal.visible = true
}

// 从详情编辑
const editFromDetail = () => {
  detailModal.visible = false
  openTrainingModal(detailModal.data)
}

// 删除培训
const deleteTraining = (row: any) => {
  ElMessageBox.confirm('确定要删除该培训计划吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const stored = localStorage.getItem('mockTrainings')
    let list = stored ? JSON.parse(stored) : []
    list = list.filter((t: any) => t.id !== row.id)
    localStorage.setItem('mockTrainings', JSON.stringify(list))
    ElMessage.success('删除成功')
    loadTrainingList()
    loadStatistics()
  }).catch(() => {})
}

// 完成培训
const completeTraining = (row: any) => {
  completeModal.trainingId = row.id
  completeForm.trainingName = row.name
  completeForm.actualEndDate = new Date().toISOString().split('T')[0]
  completeForm.summary = ''
  completeModal.visible = true
}

// 确认完成
const confirmComplete = () => {
  if (!completeModal.trainingId) return
  
  const stored = localStorage.getItem('mockTrainings')
  let list = stored ? JSON.parse(stored) : []
  const index = list.findIndex((t: any) => t.id === completeModal.trainingId)
  
  if (index !== -1) {
    list[index].status = 'COMPLETED'
    list[index].actualEndDate = completeForm.actualEndDate
    list[index].summary = completeForm.summary
    localStorage.setItem('mockTrainings', JSON.stringify(list))
    ElMessage.success('培训已完成')
    loadTrainingList()
    loadStatistics()
  }
  
  completeModal.visible = false
}

// 打开录入记录弹窗
const openRecordModal = () => {
  Object.assign(recordForm, {
    trainingId: null,
    trainee: '',
    completionStatus: 'PASSED',
    score: null,
    trainingDate: new Date().toISOString().split('T')[0],
    certificateNo: '',
    remarks: ''
  })
  recordModal.visible = true
}

// 保存记录
const saveRecord = async () => {
  if (!recordFormRef.value) return
  
  await recordFormRef.value.validate((valid) => {
    if (!valid) return
    
    const stored = localStorage.getItem('mockTrainingRecords')
    let list = stored ? JSON.parse(stored) : []
    
    const training = trainingList.value.find(t => t.id === recordForm.trainingId)
    
    list.push({
      ...recordForm,
      id: list.length + 1,
      trainingCode: training?.code || '',
      trainingName: training?.name || '',
      createTime: new Date().toISOString()
    })
    
    localStorage.setItem('mockTrainingRecords', JSON.stringify(list))
    ElMessage.success('培训记录录入成功')
    recordModal.visible = false
    loadRecords()
  })
}

// 查看记录详情
const viewRecordDetail = (row: any) => {
  ElMessageBox.alert(`
    培训计划：${row.trainingName}
    参训人员：${row.trainee}
    培训结果：${resultLabels[row.completionStatus]}
    考核分数：${row.score ? row.score + '分' : '-'}
    培训日期：${row.trainingDate}
    证书编号：${row.certificateNo || '-'}
    备注：${row.remarks || '-'}
  `, '培训记录详情')
}

// 删除记录
const deleteRecord = (row: any) => {
  ElMessageBox.confirm('确定要删除该培训记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const stored = localStorage.getItem('mockTrainingRecords')
    let list = stored ? JSON.parse(stored) : []
    list = list.filter((r: any) => r.id !== row.id)
    localStorage.setItem('mockTrainingRecords', JSON.stringify(list))
    ElMessage.success('删除成功')
    loadRecords()
  }).catch(() => {})
}

// 文件变更
const handleFileChange = (file: any) => {
  trainingForm.attachments.push({
    name: file.name,
    size: file.size,
    type: file.raw?.type || ''
  })
}

// 打开上传弹窗
const openUploadModal = () => {
  ElMessage.info('上传功能开发中')
}

// 删除资料
const deleteMaterial = (material: any) => {
  ElMessageBox.confirm('确定要删除该资料吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    materialList.value = materialList.value.filter(m => m.id !== material.id)
    localStorage.setItem('mockTrainingMaterials', JSON.stringify(materialList.value))
    ElMessage.success('删除成功')
  }).catch(() => {})
}

// 导出功能
const exportTrainings = () => {
  ElMessage.info('导出培训计划功能开发中')
}

const exportRecords = () => {
  ElMessage.info('导出培训记录功能开发中')
}

// 初始化MOCK数据
const initMockData = () => {
  const storedTrainings = localStorage.getItem('mockTrainings')
  if (!storedTrainings) {
    const defaultTrainings = [
      {
        id: 1,
        code: 'TR-2024-001',
        name: '2024年度生物安全培训',
        type: 'SAFETY',
        content: '生物安全柜操作规范、标本处理安全流程、职业暴露应急处理',
        startDate: '2024-01-15',
        endDate: '2024-01-17',
        durationHours: 16,
        method: 'INTERNAL',
        budget: 5000,
        trainer: '张主任',
        location: '会议室A',
        trainees: ['王小明', '李红梅', '陈志强', '刘小丽'],
        status: 'COMPLETED',
        attachments: [],
        remarks: '年度必修课程',
        createTime: '2024-01-01T09:00:00'
      },
      {
        id: 2,
        code: 'TR-2024-002',
        name: '新员工入职培训（第一批）',
        type: 'INDUCTION',
        content: '科室规章制度、质量管理体系、基础检验技术',
        startDate: '2024-02-01',
        endDate: '2024-02-05',
        durationHours: 40,
        method: 'INTERNAL',
        budget: 2000,
        trainer: '李副主任',
        location: '培训教室',
        trainees: ['陈志强', '刘小丽', '赵小芳'],
        status: 'COMPLETED',
        attachments: [],
        remarks: '3名新员工参加',
        createTime: '2024-01-20T10:00:00'
      },
      {
        id: 3,
        code: 'TR-2024-003',
        name: 'ISO15189质量体系培训',
        type: 'CONTINUING_EDU',
        content: 'ISO15189:2022标准解读、内审员培训、不符合项管理',
        startDate: '2024-03-10',
        endDate: '2024-03-12',
        durationHours: 24,
        method: 'EXTERNAL',
        budget: 15000,
        trainer: '王质量主管',
        location: '国际会议中心',
        trainees: ['张主任', '李副主任', '王质量主管'],
        status: 'COMPLETED',
        attachments: [],
        remarks: '含认证考试',
        createTime: '2024-02-25T14:00:00'
      },
      {
        id: 4,
        code: 'TR-2024-004',
        name: '2024年度继续教育（上半年）',
        type: 'CONTINUING_EDU',
        content: '检验医学新进展、质控数据分析、实验室信息化',
        startDate: '2024-05-15',
        endDate: '2024-05-17',
        durationHours: 20,
        method: 'ONLINE',
        budget: 3000,
        trainer: '外部专家',
        location: '线上平台',
        trainees: ['孙学习', '周进步', '吴发展'],
        status: 'IN_PROGRESS',
        attachments: [],
        remarks: '学分制培训',
        createTime: '2024-04-28T11:00:00'
      },
      {
        id: 5,
        code: 'TR-2024-005',
        name: 'PCR实验室技术培训',
        type: 'ON_JOB',
        content: 'PCR原理、实验操作、结果判读、质控要点',
        startDate: '2024-06-10',
        endDate: '2024-06-14',
        durationHours: 32,
        method: 'INTERNAL',
        budget: 6000,
        trainer: '刘技术主管',
        location: '分子实验室',
        trainees: ['赵小芳', '钱小华', '孙小明'],
        status: 'PLANNED',
        attachments: [],
        remarks: '含实操考核',
        createTime: '2024-05-20T15:00:00'
      },
      {
        id: 6,
        code: 'TR-2024-006',
        name: '设备操作规范培训',
        type: 'ON_JOB',
        content: '显微镜使用规范、切片机操作流程、染色机维护',
        startDate: '2024-07-08',
        endDate: '2024-07-09',
        durationHours: 12,
        method: 'INTERNAL',
        budget: 2000,
        trainer: '钱技师',
        location: '病理技术室',
        trainees: ['周进步', '吴发展', '郑小华'],
        status: 'PLANNED',
        attachments: [],
        remarks: '技术组培训',
        createTime: '2024-06-15T10:00:00'
      }
    ]
    localStorage.setItem('mockTrainings', JSON.stringify(defaultTrainings))
  }
  
  const storedRecords = localStorage.getItem('mockTrainingRecords')
  if (!storedRecords) {
    const defaultRecords = [
      { id: 1, trainingId: 1, trainingCode: 'TR-2024-001', trainingName: '2024年度生物安全培训', trainee: '王小明', completionStatus: 'PASSED', score: 95, certificateNo: 'CERT-2024-001-001', trainingDate: '2024-01-17', remarks: '成绩优秀', createTime: '2024-01-17T16:00:00' },
      { id: 2, trainingId: 1, trainingCode: 'TR-2024-001', trainingName: '2024年度生物安全培训', trainee: '李红梅', completionStatus: 'PASSED', score: 88, certificateNo: 'CERT-2024-001-002', trainingDate: '2024-01-17', remarks: '', createTime: '2024-01-17T16:00:00' },
      { id: 3, trainingId: 2, trainingCode: 'TR-2024-002', trainingName: '新员工入职培训（第一批）', trainee: '陈志强', completionStatus: 'PASSED', score: 92, certificateNo: 'CERT-2024-002-001', trainingDate: '2024-02-05', remarks: '表现良好', createTime: '2024-02-05T17:00:00' },
      { id: 4, trainingId: 2, trainingCode: 'TR-2024-002', trainingName: '新员工入职培训（第一批）', trainee: '刘小丽', completionStatus: 'PASSED', score: 90, certificateNo: 'CERT-2024-002-002', trainingDate: '2024-02-05', remarks: '', createTime: '2024-02-05T17:00:00' },
      { id: 5, trainingId: 3, trainingCode: 'TR-2024-003', trainingName: 'ISO15189质量体系培训', trainee: '张主任', completionStatus: 'PASSED', score: 96, certificateNo: 'ISO-CERT-2024-003-001', trainingDate: '2024-03-12', remarks: '获得内审员资格', createTime: '2024-03-12T18:00:00' },
      { id: 6, trainingId: 3, trainingCode: 'TR-2024-003', trainingName: 'ISO15189质量体系培训', trainee: '李副主任', completionStatus: 'PASSED', score: 94, certificateNo: 'ISO-CERT-2024-003-002', trainingDate: '2024-03-12', remarks: '获得内审员资格', createTime: '2024-03-12T18:00:00' }
    ]
    localStorage.setItem('mockTrainingRecords', JSON.stringify(defaultRecords))
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  initMockData()
  loadTrainingList()
  loadStatistics()
})
</script>

<style scoped lang="scss">
.training-management-page {
  min-height: 100vh;
  background: #f8fafc;

  .page-header {
    background: linear-gradient(135deg, #8b5cf6 0%, #6b46c1 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);

    .header-left {
      h3 {
        margin: 0;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.5rem;
        text-shadow: 0 1px 3px rgba(0,0,0,0.2);
      }
      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
        text-shadow: 0 1px 2px rgba(0,0,0,0.15);
      }
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }

    .btn-action {
      background: white;
      border-color: white;
      color: #6b46c1;
      &:hover {
        background: rgba(255,255,255,0.9);
        border-color: rgba(255,255,255,0.9);
      }
    }
  }

  .content-wrapper {
    padding: 1.5rem;
  }

  .alert-clause {
    margin-bottom: 1rem;
    :deep(.el-alert__title) {
      font-size: 14px;
    }
  }

  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1.25rem;
    border: 1px solid #e8ecf1;
    border-left: 4px solid;
    transition: all 0.25s ease;
    box-shadow: 0 2px 8px rgba(0,0,0,0.06);

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(139, 92, 246, 0.15);
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      line-height: 1.2;
    }

    .stat-label {
      color: #64748b;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.5rem;
    }
  }

  .filter-section {
    background: white;
    border-radius: 10px;
    padding: 16px;
    border: 1px solid #e8ecf1;
    margin-bottom: 16px;
  }

  .content-card {
    background: white;
    border-radius: 10px;
    border: 1px solid #e8ecf1;
    overflow: hidden;

    .card-header {
      padding: 16px;
      border-bottom: 1px solid #e8ecf1;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
      color: #334155;
    }
  }

  .table-modern {
    :deep(th) {
      background: #f8fafc;
      font-weight: 600;
      color: #475569;
    }
    :deep(td) {
      padding: 12px 0;
    }
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 500;

    &.status-planned {
      background: #dbeafe;
      color: #1e40af;
    }
    &.status-in_progress {
      background: #fef3c7;
      color: #92400e;
    }
    &.status-completed {
      background: #d1fae5;
      color: #065f46;
    }
    &.status-cancelled {
      background: #fee2e2;
      color: #991b1b;
    }
  }

  .materials-grid {
    padding: 16px;

    .material-card {
      background: white;
      border: 1px solid #e8ecf1;
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      transition: all 0.25s ease;

      &:hover {
        box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        transform: translateY(-2px);
      }

      .material-icon {
        width: 48px;
        height: 48px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        color: white;

        &.pdf { background: linear-gradient(135deg, #ef4444, #f87171); }
        &.ppt { background: linear-gradient(135deg, #f97316, #fb923c); }
        &.video { background: linear-gradient(135deg, #8b5cf6, #a78bfa); }
        &.doc { background: linear-gradient(135deg, #3b82f6, #60a5fa); }
      }

      .material-info {
        flex: 1;
        min-width: 0;

        h6 {
          margin: 0 0 4px 0;
          font-weight: 600;
          color: #334155;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        p {
          margin: 0;
        }
      }

      .material-actions {
        display: flex;
        gap: 4px;
      }
    }
  }

  .attachment-list {
    .attachment-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: #f8fafc;
      border-radius: 6px;
      margin-bottom: 8px;

      span {
        flex: 1;
        color: #475569;
      }
    }
  }

  .nav-tabs-custom {
    :deep(.el-tabs__header) {
      margin-bottom: 16px;
    }
    :deep(.el-tabs__item) {
      font-weight: 500;
    }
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
  .text-end {
    text-align: right;
  }
  .text-muted {
    color: #64748b;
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
  .text-primary {
    color: #8b5cf6;
  }
  .me-1 {
    margin-right: 4px;
  }
  .me-2 {
    margin-right: 8px;
  }
  .ms-1 {
    margin-left: 4px;
  }
  .ms-2 {
    margin-left: 8px;
  }
  .mb-3 {
    margin-bottom: 12px;
  }
  .mb-4 {
    margin-bottom: 16px;
  }
  .mt-1 {
    margin-top: 4px;
  }
  .mt-3 {
    margin-top: 12px;
  }
  .mx-4 {
    margin-left: 24px;
    margin-right: 24px;
  }
}
</style>
