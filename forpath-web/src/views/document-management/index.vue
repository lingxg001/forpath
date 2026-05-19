<template>
  <div class="document-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><Document /></el-icon> 文件管理</h3>
        <p>CNAS-CL02:2023 Clause 7.5 文件控制</p>
      </div>
      <div>
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增文件
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><Collection /></el-icon>
            <div>
              <strong>7.5 文件控制</strong> 实验室应控制管理体系要求的文件，包括定期评审和更新
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 文件控制程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statistics.total }}</div>
            <div class="stat-label">文件总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.active }}</div>
            <div class="stat-label">现行有效</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.obsolete }}</div>
            <div class="stat-label">作废保留</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statistics.draft }}</div>
            <div class="stat-label">草稿</div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签页 -->
      <el-tabs v-model="activeTab" class="nav-tabs-custom" type="border-card">
        <!-- 文件列表 -->
        <el-tab-pane name="documentList">
          <template #label>
            <span><el-icon><Folder /></el-icon> 文件清单</span>
          </template>
          
          <!-- 搜索筛选 -->
          <div class="filter-section mb-3">
            <el-row :gutter="12">
              <el-col :span="6">
                <el-input v-model="searchForm.keyword" placeholder="搜索文件编号/名称..." clearable @keyup.enter="searchData">
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.type" placeholder="全部类型" clearable @change="searchData">
                  <el-option label="全部类型" value="" />
                  <el-option label="质量手册" value="QUALITY_MANUAL" />
                  <el-option label="程序文件" value="PROCEDURE" />
                  <el-option label="作业指导书" value="WORK_INSTRUCTION" />
                  <el-option label="记录表单" value="RECORD_FORM" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="searchData">
                  <el-option label="全部状态" value="" />
                  <el-option label="草稿" value="DRAFT" />
                  <el-option label="审核中" value="REVIEWING" />
                  <el-option label="已批准" value="APPROVED" />
                  <el-option label="已发布" value="PUBLISHED" />
                  <el-option label="已作废" value="OBSOLETE" />
                </el-select>
              </el-col>
              <el-col :span="6" class="text-end">
                <el-button type="primary" plain @click="searchData">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button type="success" plain @click="exportData">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 文件列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><List /></el-icon> 文件列表</span>
              <span class="text-muted small">共 {{ pagination.total }} 条记录</span>
            </div>
            <el-table :data="documentList" class="table-modern" v-loading="loading" stripe>
              <el-table-column prop="code" label="文件编号" width="130">
                <template #default="{ row }">
                  <span class="fw-medium text-primary">{{ row.code }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="文件名称" min-width="160" show-overflow-tooltip>
                <template #default="{ row }">
                  <div class="d-flex align-items-center">
                    <el-icon class="me-2" :size="18" :color="getFileIconColor(row.type)">
                      <Document />
                    </el-icon>
                    <span class="fw-medium">{{ row.name }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="version" label="版本" width="70" align="center">
                <template #default="{ row }">
                  <el-tag size="small" type="info">v{{ row.version }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="effectiveDate" label="生效日期" width="100" />
              <el-table-column prop="status" label="状态" width="90" align="center">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
                    {{ getStatusLabel(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="creator" label="编制人" width="90" />
              <el-table-column label="操作" fixed="right" width="260">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewDocument(row)">
                    <el-icon><View /></el-icon> 查看
                  </el-button>
                  <el-button size="small" type="success" plain @click="editDocument(row)">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button size="small" type="warning" plain @click="viewVersionHistory(row)">
                    <el-icon><Timer /></el-icon> 版本
                  </el-button>
                  <el-button size="small" type="danger" plain @click="deleteDocument(row)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="card-footer">
              <el-pagination
                v-model:current-page="pagination.current"
                v-model:page-size="pagination.size"
                :total="pagination.total"
                layout="prev, pager, next, sizes, total"
                :page-sizes="[10, 20, 50]"
                @current-change="handlePageChange"
                @size-change="handleSizeChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 审批流程 -->
        <el-tab-pane name="workflow">
          <template #label>
            <span><el-icon><VideoPlay /></el-icon> 审批流程</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><VideoPlay /></el-icon> 文件审批流程</span>
            </div>
            <div class="workflow-flow p-4">
              <el-steps :active="activeWorkflowStep" finish-status="success" process-status="process">
                <el-step title="起草" description="文件起草编制">
                  <template #icon>
                    <el-icon><EditPen /></el-icon>
                  </template>
                </el-step>
                <el-step title="审核" description="技术/质量审核">
                  <template #icon>
                    <el-icon><View /></el-icon>
                  </template>
                </el-step>
                <el-step title="批准" description="管理层批准">
                  <template #icon>
                    <el-icon><CircleCheck /></el-icon>
                  </template>
                </el-step>
                <el-step title="发布" description="正式发布生效">
                  <template #icon>
                    <el-icon><Promotion /></el-icon>
                  </template>
                </el-step>
                <el-step title="培训" description="相关人员培训">
                  <template #icon>
                    <el-icon><User /></el-icon>
                  </template>
                </el-step>
              </el-steps>
              
              <div class="workflow-detail mt-4">
                <el-card v-for="(step, index) in workflowSteps" :key="index" class="workflow-card mb-3" :class="{ 'active': activeWorkflowStep === index }">
                  <template #header>
                    <div class="d-flex justify-content-between align-items-center">
                      <span class="fw-medium">
                        <el-icon class="me-2"><component :is="step.icon" /></el-icon>
                        {{ step.title }}
                      </span>
                      <el-tag :type="step.statusType" size="small" effect="dark">{{ step.status }}</el-tag>
                    </div>
                  </template>
                  <div class="workflow-info">
                    <p class="mb-2"><strong>负责人：</strong>{{ step.assignee }}</p>
                    <p class="mb-2"><strong>完成时间：</strong>{{ step.completedAt || '待完成' }}</p>
                    <p class="mb-0"><strong>备注：</strong>{{ step.remark || '无' }}</p>
                  </div>
                </el-card>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 文件类型分布 -->
        <el-tab-pane name="distribution">
          <template #label>
            <span><el-icon><PieChart /></el-icon> 类型分布</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><PieChart /></el-icon> 文件类型分布</span>
            </div>
            <div class="p-4">
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-card class="type-card mb-3" shadow="hover">
                    <div class="d-flex align-items-center">
                      <div class="type-icon bg-primary">
                        <el-icon><Notebook /></el-icon>
                      </div>
                      <div class="ms-3">
                        <div class="type-count">{{ typeCount.qualityManual }}</div>
                        <div class="type-label">质量手册</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="12">
                  <el-card class="type-card mb-3" shadow="hover">
                    <div class="d-flex align-items-center">
                      <div class="type-icon bg-success">
                        <el-icon><DocumentCopy /></el-icon>
                      </div>
                      <div class="ms-3">
                        <div class="type-count">{{ typeCount.procedure }}</div>
                        <div class="type-label">程序文件</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="12">
                  <el-card class="type-card mb-3" shadow="hover">
                    <div class="d-flex align-items-center">
                      <div class="type-icon bg-warning">
                        <el-icon><Reading /></el-icon>
                      </div>
                      <div class="ms-3">
                        <div class="type-count">{{ typeCount.workInstruction }}</div>
                        <div class="type-label">作业指导书</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
                <el-col :span="12">
                  <el-card class="type-card mb-3" shadow="hover">
                    <div class="d-flex align-items-center">
                      <div class="type-icon bg-info">
                        <el-icon><Grid /></el-icon>
                      </div>
                      <div class="ms-3">
                        <div class="type-count">{{ typeCount.recordForm }}</div>
                        <div class="type-label">记录表单</div>
                      </div>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑文件弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件编号" prop="code">
              <el-input v-model="formData.code" placeholder="例如：QM-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="文件名称" prop="name">
              <el-input v-model="formData.name" placeholder="输入文件名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="文件类型" prop="type">
              <el-select v-model="formData.type" placeholder="选择类型" style="width: 100%">
                <el-option label="质量手册" value="QUALITY_MANUAL" />
                <el-option label="程序文件" value="PROCEDURE" />
                <el-option label="作业指导书" value="WORK_INSTRUCTION" />
                <el-option label="记录表单" value="RECORD_FORM" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="formData.version" placeholder="例如：1.0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formData.status" placeholder="选择状态" style="width: 100%">
                <el-option label="草稿" value="DRAFT" />
                <el-option label="审核中" value="REVIEWING" />
                <el-option label="已批准" value="APPROVED" />
                <el-option label="已发布" value="PUBLISHED" />
                <el-option label="已作废" value="OBSOLETE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="生效日期" prop="effectiveDate">
              <el-date-picker
                v-model="formData.effectiveDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="编制人" prop="creator">
              <el-select v-model="formData.creator" placeholder="选择编制人" style="width: 100%">
                <el-option v-for="person in personnelList" :key="person.id" :label="person.name" :value="person.name" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核人" prop="reviewer">
              <el-select v-model="formData.reviewer" placeholder="选择审核人" style="width: 100%">
                <el-option v-for="person in personnelList" :key="person.id" :label="person.name" :value="person.name" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="文件摘要" prop="summary">
          <el-input
            v-model="formData.summary"
            type="textarea"
            :rows="3"
            placeholder="输入文件摘要说明"
          />
        </el-form-item>
        <el-form-item label="附件上传">
          <el-upload
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            :file-list="fileList"
            drag
          >
            <el-icon class="el-icon--upload"><Upload /></el-icon>
            <div class="el-upload__text">
              拖拽文件到此处或 <em>点击上传</em>
            </div>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDocument">保存</el-button>
      </template>
    </el-dialog>

    <!-- 文件详情弹窗 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="文件详情"
      width="800px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="currentDocument">
        <el-descriptions-item label="文件编号">{{ currentDocument.code }}</el-descriptions-item>
        <el-descriptions-item label="文件名称">{{ currentDocument.name }}</el-descriptions-item>
        <el-descriptions-item label="文件类型">
          <el-tag>{{ getTypeLabel(currentDocument.type) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="版本号">{{ currentDocument.version }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentDocument.status)" effect="dark">
            {{ getStatusLabel(currentDocument.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="生效日期">{{ currentDocument.effectiveDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="编制人">{{ currentDocument.creator }}</el-descriptions-item>
        <el-descriptions-item label="审核人">{{ currentDocument.reviewer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ currentDocument.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ currentDocument.updateTime }}</el-descriptions-item>
        <el-descriptions-item label="文件摘要" :span="2">{{ currentDocument.summary || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="downloadDocument" v-if="currentDocument">
          <el-icon><Download /></el-icon> 下载文件
        </el-button>
      </template>
    </el-dialog>

    <!-- 版本历史弹窗 -->
    <el-dialog
      v-model="versionDialogVisible"
      title="版本历史"
      width="700px"
      destroy-on-close
    >
      <el-timeline v-if="currentDocument">
        <el-timeline-item
          v-for="(version, index) in versionHistory"
          :key="index"
          :type="index === 0 ? 'primary' : ''"
          :color="index === 0 ? 'var(--medical-blue)' : ''"
          :timestamp="version.updateTime"
          placement="top"
        >
          <el-card>
            <h4 class="mb-2">版本 {{ version.version }}</h4>
            <p class="text-muted mb-1"><strong>变更说明：</strong>{{ version.changeDesc }}</p>
            <p class="text-muted mb-1"><strong>修改人：</strong>{{ version.modifier }}</p>
            <p class="text-muted mb-0"><strong>状态：</strong>
              <el-tag :type="getStatusType(version.status)" size="small">
                {{ getStatusLabel(version.status) }}
              </el-tag>
            </p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import {
  Document, ArrowLeft, Plus, Collection, Folder, List,
  Search, Download, View, Edit, Delete, Timer, VideoPlay,
  PieChart, Notebook, DocumentCopy, Reading, Grid,
  EditPen, CircleCheck, Promotion, User, Upload
} from '@element-plus/icons-vue'
import { useDocumentManagement } from './composables/useDocumentManagement'
import request from '@/utils/request'

const {
  activeTab,
  loading,
  statistics,
  typeCount,
  searchForm,
  pagination,
  documentList,
  dialogVisible,
  dialogTitle,
  detailDialogVisible,
  versionDialogVisible,
  currentDocument,
  formRef,
  formData,
  formRules,
  fileList,
  versionHistory,
  activeWorkflowStep,
  workflowSteps,
  personnelList,
  getStatusType,
  getStatusLabel,
  getTypeLabel,
  getFileIconColor,
  initMockData,
  searchData,
  handlePageChange,
  handleSizeChange,
  openAddModal,
  editDocument,
  viewDocument,
  viewVersionHistory,
  saveDocument,
  deleteDocument,
  downloadDocument,
  exportData,
  handleFileChange
} = useDocumentManagement(saveToBackend)

const loadData = async () => {
  try {
    const res: any = await request.get('/internal/page-data/document-management')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      documentList.value = res.data
    } else {
      initMockData()
    }
  } catch (e) {
    initMockData()
  }
}

async function saveToBackend() {
  try {
    await request.post('/internal/page-data/document-management', documentList.value)
  } catch (e) {
    console.error('保存数据失败', e)
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.document-management {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);

  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

    h3 {
      margin: 0;
      font-weight: 600;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
      text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
    }
  }

  .alert-clause {
    background-color: #e6f7ff;
    border: 1px solid #91d5ff;

    :deep(.el-alert__title) {
      color: #096dd9;
      font-size: 14px;
    }
  }

  .stat-card {
    background: white;
    border-radius: 8px;
    padding: 1.25rem;
    border-left: 4px solid;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: transform 0.2s, box-shadow 0.2s;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    &.border-primary {
      border-left-color: var(--medical-blue);
      .stat-value {
        background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
    }

    &.border-success {
      border-left-color: #52c41a;
      .stat-value {
        color: #52c41a;
      }
    }

    &.border-warning {
      border-left-color: #faad14;
      .stat-value {
        color: #faad14;
      }
    }

    &.border-info {
      border-left-color: #13c2c2;
      .stat-value {
        color: #13c2c2;
      }
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }

    .stat-label {
      color: #6c757d;
      font-size: 0.875rem;
    }
  }

  .content-card {
    background: white;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    overflow: hidden;

    .card-header {
      padding: 1rem 1.25rem;
      background: linear-gradient(135deg, #f0f5f9 0%, #e8f4f8 100%);
      border-bottom: 2px solid var(--medical-blue);
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: space-between;

      .el-icon {
        margin-right: 0.5rem;
        color: var(--medical-blue);
      }
    }

    .card-footer {
      padding: 1rem 1.25rem;
      border-top: 1px solid #e9ecef;
      display: flex;
      justify-content: flex-end;
    }
  }

  .table-modern {
    width: 100%;

    :deep(.el-table__header) {
      th {
        background-color: #f8f9fa;
        font-weight: 600;
        color: #495057;
      }
    }

    :deep(.el-table__row) {
      transition: background-color 0.2s;

      &:hover {
        background-color: #f8f9fa;
      }
    }

    :deep(.cell) {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .filter-section {
    background: white;
    padding: 1rem;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  }

  .workflow-flow {
    .workflow-card {
      transition: all 0.3s;

      &.active {
        border-color: var(--medical-blue);
        box-shadow: 0 0 0 2px rgba(90, 103, 216, 0.2);
      }

      :deep(.el-card__header) {
        padding: 12px 20px;
        background-color: #f8f9fa;
      }
    }

    .workflow-info {
      p {
        color: #6c757d;
      }
    }
  }

  .type-card {
    :deep(.el-card__body) {
      padding: 1.25rem;
    }

    .type-icon {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      color: white;

      &.bg-primary {
        background: linear-gradient(135deg, var(--medical-blue), var(--medical-blue-light));
      }

      &.bg-success {
        background: linear-gradient(135deg, #52c41a, #389e0d);
      }

      &.bg-warning {
        background: linear-gradient(135deg, #faad14, #d48806);
      }

      &.bg-info {
        background: linear-gradient(135deg, #13c2c2, #08979c);
      }
    }

    .type-count {
      font-size: 1.5rem;
      font-weight: 700;
      color: #2d3748;
      line-height: 1.2;
    }

    .type-label {
      color: #6c757d;
      font-size: 0.875rem;
      margin-top: 4px;
    }
  }

  :deep(.nav-tabs-custom) {
    .el-tabs__header {
      margin-bottom: 1rem;
    }

    .el-tabs__item {
      font-weight: 500;

      &.is-active {
        color: var(--medical-blue);
      }
    }

    .el-tabs__active-bar {
      background-color: var(--medical-blue);
    }
  }
}

// 工具类
.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

.mb-3 {
  margin-bottom: 1rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

.p-4 {
  padding: 1.5rem;
}

.ms-3 {
  margin-left: 1rem;
}

.me-1 {
  margin-right: 0.25rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.fw-medium {
  font-weight: 500;
}

.text-primary {
  color: var(--medical-blue);
}

.text-muted {
  color: #6c757d;
}

.text-end {
  text-align: right;
}

.d-flex {
  display: flex;
}

.align-items-center {
  align-items: center;
}

.align-items-start {
  align-items: flex-start;
}

.justify-content-between {
  justify-content: space-between;
}

.small {
  font-size: 0.875rem;
}

.bg-primary {
  background-color: var(--medical-blue);
}

.bg-success {
  background-color: #52c41a;
}

.bg-warning {
  background-color: #faad14;
}

.bg-info {
  background-color: #13c2c2;
}
</style>
