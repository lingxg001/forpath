<template>
  <div class="document-hierarchy-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div>
        <h3>
          <el-icon class="me-2"><FolderOpened /></el-icon>
          文件体系构建器
        </h3>
        <p>CNAS-CL02:2023 Clause 4.3 - 建立和维护文件化的质量管理体系</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.push('/iso15189-wizard')">
          <el-icon><ArrowLeft /></el-icon>
          返回向导
        </el-button>
        <el-button @click="initializeStandardHierarchy">
          <el-icon><MagicStick /></el-icon>
          初始化标准体系
        </el-button>
        <el-button type="primary" @click="openAddRootModal">
          <el-icon><Plus /></el-icon>
          新增根节点
        </el-button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="content-area">
      <!-- 统计卡片行 -->
      <el-row :gutter="16" class="statistics-row">
        <el-col :span="4">
          <div class="stat-card border-primary">
            <div class="stat-value text-primary">{{ statTotal }}</div>
            <div class="stat-label">总节点数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-success">
            <div class="stat-value text-success">{{ statPublished }}</div>
            <div class="stat-label">已发布</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-warning">
            <div class="stat-value text-warning">{{ statProcessing }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-secondary">
            <div class="stat-value text-secondary">{{ statNotCreated }}</div>
            <div class="stat-label">未创建</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card">
            <div class="progress-header">
              <span class="stat-label">体系完成度</span>
              <span class="fw-bold">{{ completionRate }}%</span>
            </div>
            <el-progress :percentage="completionRate" :show-text="false" :stroke-width="6" status="success" />
            <div class="progress-footer">
              必须文件: {{ requiredCompleted }} / {{ requiredTotal }}
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- CNAS条款提示条 -->
      <el-alert type="info" :closable="false" class="resource-alert">
        <template #title>
          <strong>💡 体系文件编写提示</strong>
        </template>
        <div class="resource-content">
          <p class="hint-text">体系文件应与实际资源相匹配。建议先完成资源信息收集，再根据实际人员、设备、场地情况编写相应文件。</p>
          <div class="resource-badges">
            <span id="resource-personnel">
              <el-icon><User /></el-icon>
              人员:
              <el-tag :type="personnelCount > 0 ? 'success' : 'warning'" size="small">
                {{ personnelCount > 0 ? personnelCount + ' 条记录' : '未收集' }}
              </el-tag>
            </span>
            <span id="resource-equipment">
              <el-icon><Tools /></el-icon>
              设备:
              <el-tag :type="equipmentCount > 0 ? 'success' : 'warning'" size="small">
                {{ equipmentCount > 0 ? equipmentCount + ' 条记录' : '未收集' }}
              </el-tag>
            </span>
            <span id="resource-facility">
              <el-icon><OfficeBuilding /></el-icon>
              场地:
              <el-tag :type="facilityCount > 0 ? 'success' : 'warning'" size="small">
                {{ facilityCount > 0 ? facilityCount + ' 条记录' : '未收集' }}
              </el-tag>
            </span>
            <el-link type="primary" @click="$router.push('/assessment-resource-collection')">
              前往收集资源信息 →
            </el-link>
          </div>
        </div>
      </el-alert>

      <!-- 主体内容 -->
      <el-row :gutter="20" class="main-content">
        <!-- 文件体系树 -->
        <el-col :span="14">
          <el-card class="hierarchy-card">
            <template #header>
              <div class="card-header">
                <span>
                  <el-icon><Connection /></el-icon>
                  文件体系结构
                </span>
                <div class="header-buttons">
                  <el-button size="small" @click="expandAll">
                    <el-icon><Expand /></el-icon>
                    展开
                  </el-button>
                  <el-button size="small" @click="collapseAll">
                    <el-icon><Fold /></el-icon>
                    折叠
                  </el-button>
                  <el-button size="small" type="primary" plain @click="loadHierarchy">
                    <el-icon><Refresh /></el-icon>
                    刷新
                  </el-button>
                </div>
              </div>
            </template>
            <div class="hierarchy-tree">
              <div v-if="hierarchyData.length === 0" class="empty-state">
                <el-icon :size="48" color="#dcdfe6"><FolderOpened /></el-icon>
                <p>点击"初始化标准体系"开始构建文件体系</p>
              </div>
              <div v-else>
                <HierarchyNode
                  v-for="node in hierarchyData"
                  :key="node.id"
                  :node="node"
                  :active-id="currentNode?.id"
                  :expanded-keys="expandedKeys"
                  @select="selectNode"
                  @add-child="openAddChildModal"
                  @edit="openEditModal"
                  @delete="handleDeleteNode"
                />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 详情面板 -->
        <el-col :span="10">
          <div class="detail-panel" v-if="currentNode">
            <div class="detail-section">
              <div class="section-header">
                <h5>{{ currentNode.name }}</h5>
                <span class="iso-clause-badge">{{ currentNode.isoClause || '未关联条款' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">文件层级</span>
                <span class="info-value">{{ LEVEL_LABELS[currentNode.documentLevel] || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">节点编码</span>
                <span class="info-value">{{ currentNode.code || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">当前状态</span>
                <span class="info-value">
                  <el-tag :type="getStatusType(currentNode.fileStatus)" size="small">
                    {{ getStatusLabel(currentNode.fileStatus) }}
                  </el-tag>
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h6>CNAS-CL02:2023 条款信息</h6>
              <div class="info-row">
                <span class="info-label">关联条款</span>
                <span class="info-value">{{ currentNode.isoClause || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">条款描述</span>
                <span class="info-value">{{ currentNode.isoClauseDesc || '-' }}</span>
              </div>
            </div>

            <div class="detail-section">
              <h6>描述说明</h6>
              <p class="description-text">{{ currentNode.description || '暂无描述' }}</p>
            </div>

            <div class="detail-section">
              <h6>文件信息</h6>
              <div class="info-row">
                <span class="info-label">必须文件</span>
                <span class="info-value">
                  <span v-if="currentNode.isRequired" class="text-danger">是</span>
                  <span v-else>否</span>
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">预计完成</span>
                <span class="info-value">{{ formatDate(currentNode.dueDate) }}</span>
              </div>
            </div>

            <div class="detail-actions">
              <template v-if="currentNode.fileStatus === 'NOT_CREATED'">
                <el-button type="primary" @click="createDocument(currentNode.id)">
                  <el-icon><DocumentAdd /></el-icon>
                  创建文件
                </el-button>
              </template>
              <template v-else>
                <el-button @click="viewDocument(currentNode.documentId || currentNode.id)">
                  <el-icon><View /></el-icon>
                  查看文件
                </el-button>
              </template>
              <el-button @click="openAddChildModal(currentNode.id)">
                <el-icon><Plus /></el-icon>
                添加子节点
              </el-button>
            </div>
          </div>
          <div v-else class="detail-panel empty">
            <div class="empty-state">
              <el-icon :size="48" color="#e0e6ed"><Document /></el-icon>
              <p>选择一个节点查看详情</p>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 新增/编辑节点对话框 -->
    <el-dialog
      v-model="nodeModalVisible"
      :title="nodeModalTitle"
      width="700px"
      destroy-on-close
    >
      <el-form :model="nodeForm" label-width="120px" :rules="nodeFormRules" ref="nodeFormRef">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="节点名称" prop="name">
              <el-input v-model="nodeForm.name" placeholder="请输入节点名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="节点编码">
              <el-input v-model="nodeForm.code" placeholder="如：4.3, 7.2" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="文件层级" prop="documentLevel">
              <el-select v-model="nodeForm.documentLevel" placeholder="选择文件层级" style="width: 100%">
                <el-option label="一级：质量手册" value="LEVEL_1" />
                <el-option label="二级：程序文件" value="LEVEL_2" />
                <el-option label="三级：作业指导书" value="LEVEL_3" />
                <el-option label="四级：记录表单" value="LEVEL_4" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="CNAS条款">
              <el-input v-model="nodeForm.isoClause" placeholder="如：4.3, 7.2.1" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="条款描述">
          <el-input v-model="nodeForm.isoClauseDesc" placeholder="条款简要描述" />
        </el-form-item>
        <el-form-item label="描述说明">
          <el-input v-model="nodeForm.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="排序号">
              <el-input-number v-model="nodeForm.sortOrder" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预计完成日期">
              <el-date-picker
                v-model="nodeForm.dueDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item>
          <el-checkbox v-model="nodeForm.isRequired">ISO要求必须建立的文件</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="nodeModalVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveNode">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import HierarchyNode from './components/HierarchyNode.vue'
import {
  ArrowLeft, MagicStick, Plus, User, Tools, OfficeBuilding,
  Connection, Expand, Fold, Refresh, FolderOpened, DocumentAdd, View, Document
} from '@element-plus/icons-vue'

// Composables
import { 
  useMockData, 
  useStatistics, 
  useResourceSummary, 
  useHierarchyTree, 
  useNodeForm 
} from './composables'

// Utils
import { LEVEL_LABELS, getStatusLabel, getStatusType, formatDate, findNodeById } from './utils'

const router = useRouter()

// ===== Mock 数据管理 =====
const { getMockData, setMockData, initMockData } = useMockData()

// ===== 树形结构管理（必须在统计之前初始化）=====
const tree = useHierarchyTree(getMockData(), setMockData)
const { 
  hierarchyData, 
  currentNode, 
  expandedKeys,
  loadHierarchy,
  selectNode,
  initializeStandardHierarchy,
  saveNode,
  deleteNode,
  expandAll,
  collapseAll
} = tree

// ===== 统计计算 =====
const { 
  statTotal, 
  statPublished, 
  statProcessing, 
  statNotCreated, 
  requiredCompleted, 
  requiredTotal, 
  completionRate 
} = useStatistics(hierarchyData)

// ===== 资源汇总 =====
const { 
  personnelCount, 
  equipmentCount, 
  facilityCount, 
  loadResourceSummary 
} = useResourceSummary()

// ===== 节点表单管理 =====
const form = useNodeForm()
const {
  nodeModalVisible,
  nodeModalTitle,
  nodeFormRef,
  nodeForm,
  nodeFormRules,
  openAddRootModal,
  openAddChildModal,
  fillForm,
  closeModal,
  validateForm
} = form

// 打开编辑对话框
const openEditModal = (nodeId: number) => {
  const node = findNodeById(getMockData(), nodeId)
  if (!node) return
  
  fillForm({
    id: node.id,
    parentId: node.parentId,
    name: node.name,
    code: node.code,
    documentLevel: node.documentLevel,
    isoClause: node.isoClause,
    isoClauseDesc: node.isoClauseDesc,
    description: node.description,
    sortOrder: node.sortOrder,
    isRequired: node.isRequired,
    dueDate: node.dueDate
  })
  nodeModalTitle.value = '编辑节点'
  nodeModalVisible.value = true
}

// 保存节点
const handleSaveNode = async () => {
  const valid = await validateForm()
  if (!valid) return
  
  const success = await saveNode(nodeForm)
  if (success) {
    closeModal()
    ElMessage.success(nodeForm.id ? '节点更新成功' : '节点创建成功')
  }
}

// 删除节点
const handleDeleteNode = async (nodeId: number) => {
  await deleteNode(nodeId)
}

// 创建文件
const createDocument = (nodeId: number) => {
  router.push(`/document/editor?nodeId=${nodeId}`)
}

// 查看文件
const viewDocument = (documentId: number) => {
  router.push(`/document/view?id=${documentId}`)
}

const loadData = async () => {
  try {
    const res: any = await request.get('/internal/page-data/document-hierarchy')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      setMockData(res.data)
    } else {
      await initMockData()
    }
  } catch (e) {
    await initMockData()
  }
  loadHierarchy()
}

// 初始化
onMounted(() => {
  loadData()
  loadResourceSummary()
})
</script>

<style lang="scss" scoped>
// 新科技风格配色 - 医疗蓝主题
$primary-color: var(--medical-blue);
$secondary-color: var(--medical-blue-light);
$success-color: #00b894;
$warning-color: #f59e0b;
$danger-color: #ef4444;

// 文字配色体系
$text-primary: #0f172a;
$text-secondary: #334155;
$text-body: #475569;
$text-muted: #64748b;
$text-hint: #94a3b8;

// 背景和边框
$bg-color: #f0f5f9;
$card-bg: #ffffff;
$card-border: rgba(var(--medical-blue-rgb), 0.08);

.document-hierarchy-page {
  min-height: 100vh;
  background: $bg-color;
}

// 页面头部 - 新科技风格医疗蓝
.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  color: white;
  padding: 1.75rem 2.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.25);

  h3 {
    margin: 0;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    color: white;
    font-size: 1.5rem;
    letter-spacing: -0.01em;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  p {
    margin: 0.5rem 0 0 0;
    color: rgba(255, 255, 255, 0.92);
    font-size: 0.95rem;
    font-weight: 400;
    max-width: 600px;
  }
}

.header-actions {
  display: flex;
  gap: 0.75rem;

  .el-button {
    border-radius: 8px;
    font-weight: 500;
    transition: all 0.2s ease;
    border: none;

    &:not(.el-button--primary) {
      background: rgba(255, 255, 255, 0.15);
      color: white;

      &:hover {
        background: rgba(255, 255, 255, 0.25);
        transform: translateY(-1px);
      }
    }

    &.el-button--primary {
      background: white;
      color: $primary-color;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

      &:hover {
        background: rgba(255, 255, 255, 0.95);
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }
    }
  }
}

// 内容区域
.content-area {
  padding: 1.5rem 2rem;
  max-width: 1600px;
  margin: 0 auto;
}

// 统计卡片
.statistics-row {
  margin-bottom: 1rem;
}

.stat-card {
  background: $card-bg;
  border-radius: 12px;
  padding: 1rem 1.25rem;
  box-shadow: 0 1px 3px rgba(var(--medical-blue-rgb), 0.06);
  border: 1px solid $card-border;
  height: 100%;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.1);
  }

  &.border-primary {
    border-left: 3px solid $primary-color;
  }
  &.border-success {
    border-left: 3px solid $success-color;
  }
  &.border-warning {
    border-left: 3px solid $warning-color;
  }
  &.border-secondary {
    border-left: 3px solid $text-muted;
  }

  .stat-value {
    font-size: 1.75rem;
    font-weight: 700;
    margin-bottom: 0.25rem;
    line-height: 1.2;

    &.text-primary { color: $primary-color; }
    &.text-success { color: $success-color; }
    &.text-warning { color: $warning-color; }
    &.text-secondary { color: $text-muted; }
  }

  .stat-label {
    font-size: 0.8rem;
    color: $text-muted;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }

  .progress-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
  }

  .progress-footer {
    margin-top: 0.5rem;
    font-size: 0.8rem;
    color: $text-muted;
  }

  :deep(.el-progress-bar__outer) {
    background-color: rgba(var(--medical-blue-rgb), 0.08);
    border-radius: 3px;
  }

  :deep(.el-progress-bar__inner) {
    border-radius: 3px;
  }
}

// 资源提示条
.resource-alert {
  margin-bottom: 1rem;
  border-radius: 10px;
  border: 1px solid rgba(var(--medical-blue-rgb), 0.1);

  :deep(.el-alert__title) {
    font-size: 0.95rem;
    font-weight: 600;
    color: $text-primary;
  }

  :deep(.el-alert__description) {
    margin-top: 0.5rem;
  }

  .resource-content {
    .hint-text {
      margin: 0 0 0.75rem 0;
      color: $text-body;
      font-size: 0.9rem;
      line-height: 1.5;
    }
  }

  .resource-badges {
    display: flex;
    align-items: center;
    gap: 1.25rem;
    flex-wrap: wrap;
    font-size: 0.85rem;

    > span {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      color: $text-secondary;

      .el-icon {
        color: $primary-color;
        font-size: 0.95rem;
      }
    }

    .el-link {
      font-size: 0.85rem;
      font-weight: 500;
    }
  }
}

// 主体内容
.main-content {
  min-height: 600px;
}

// 层级卡片
.hierarchy-card {
  height: 100%;
  border-radius: 12px;
  border: 1px solid $card-border;
  box-shadow: 0 1px 3px rgba(var(--medical-blue-rgb), 0.06);

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.08);
    background: rgba(var(--medical-blue-rgb), 0.02);
  }

  :deep(.el-card__body) {
    padding: 1rem;
    min-height: 500px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: $text-primary;

    span {
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .el-icon {
        color: $primary-color;
      }
    }
  }

  .header-buttons {
    display: flex;
    gap: 0.5rem;

    .el-button {
      border-radius: 6px;
    }
  }
}

.hierarchy-tree {
  .empty-state {
    text-align: center;
    padding: 4rem 2rem;
    color: $text-hint;

    p {
      margin-top: 1rem;
      font-size: 0.95rem;
    }
  }
}

// 详情面板
.detail-panel {
  background: $card-bg;
  border-radius: 12px;
  padding: 1.25rem;
  height: 100%;
  border: 1px solid $card-border;
  box-shadow: 0 1px 3px rgba(var(--medical-blue-rgb), 0.06);

  &.empty {
    display: flex;
    align-items: center;
    justify-content: center;

    .empty-state {
      text-align: center;
      color: $text-hint;

      p {
        margin-top: 1rem;
        font-size: 0.95rem;
      }
    }
  }
}

.detail-section {
  margin-bottom: 1.5rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.08);

  &:last-of-type {
    border-bottom: none;
    margin-bottom: 0;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.75rem;

    h5 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 600;
      color: $text-primary;
    }
  }

  h6 {
    margin: 0 0 0.75rem 0;
    font-size: 0.85rem;
    font-weight: 600;
    color: $text-secondary;
    text-transform: uppercase;
    letter-spacing: 0.02em;
  }

  .info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0;
    border-bottom: 1px solid rgba(0, 0, 0, 0.03);

    &:last-child {
      border-bottom: none;
    }

    .info-label {
      font-size: 0.85rem;
      color: $text-muted;
      font-weight: 500;
    }

    .info-value {
      font-size: 0.9rem;
      color: $text-secondary;
      font-weight: 500;

      .text-danger {
        color: $danger-color;
        font-weight: 600;
      }
    }
  }

  .description-text {
    margin: 0;
    color: $text-body;
    font-size: 0.9rem;
    line-height: 1.6;
    padding: 0.5rem;
    background: rgba(var(--medical-blue-rgb), 0.03);
    border-radius: 6px;
  }
}

.detail-actions {
  display: flex;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid rgba(var(--medical-blue-rgb), 0.08);

  .el-button {
    flex: 1;
    border-radius: 8px;
    font-weight: 500;
  }
}

// ISO 条款徽章
.iso-clause-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  background: rgba(var(--medical-blue-rgb), 0.1);
  color: $primary-color;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

// 响应式调整
@media (max-width: 1200px) {
  .main-content {
    .el-col {
      margin-bottom: 1rem;

      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1.25rem;

    .header-actions {
      width: 100%;
      flex-wrap: wrap;
    }
  }

  .content-area {
    padding: 1rem;
  }

  .statistics-row {
    .el-col {
      margin-bottom: 0.75rem;
    }
  }

  .resource-badges {
    flex-direction: column;
    align-items: flex-start !important;
    gap: 0.75rem !important;
  }
}
</style>
