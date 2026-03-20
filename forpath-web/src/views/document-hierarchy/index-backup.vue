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
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon>
          返回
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
            <el-link type="primary" @click="$router.push('/assessment/resource-collection')">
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
                  @select="selectNode"
                  @add-child="openAddChildModal"
                  @edit="openEditModal"
                  @delete="deleteNode"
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
                <span class="info-value">{{ levelLabels[currentNode.documentLevel] || '-' }}</span>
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
        <el-button type="primary" @click="saveNode">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import HierarchyNode from '@/views/document-hierarchy/components/HierarchyNode.vue'
import { ArrowLeft, MagicStick, Plus, User, Tools, OfficeBuilding, Connection, Expand, Fold, Refresh, FolderOpened, DocumentAdd, View } from '@element-plus/icons-vue'

const router = useRouter()

// 常量定义
const USE_MOCK = true

// 类型定义
interface HierarchyNodeData {
  id: number
  name: string
  code?: string
  documentLevel: string
  type?: string
  isoClause?: string
  isoClauseDesc?: string
  description?: string
  sortOrder?: number
  isRequired?: boolean
  dueDate?: string
  fileStatus?: string
  status?: string
  documentId?: number
  parentId?: number
  children?: HierarchyNodeData[]

}
// 状态
const hierarchyData = ref<HierarchyNodeData[]>([])
const currentNode = ref<HierarchyNodeData | null>(null)
const nodeModalVisible = ref(false)
const nodeModalTitle = ref('新增节点')
const nodeFormRef = ref()
const expandedKeys = ref<number[]>([])

// 资源统计
const personnelCount = ref(0)
const equipmentCount = ref(0)
const facilityCount = ref(0)

// 节点表单
const nodeForm = reactive({
  id: null as number | null,
  parentId: null as number | null,
  name: '',
  code: '',
  documentLevel: 'LEVEL_1',
  isoClause: '',
  isoClauseDesc: '',
  description: '',
  sortOrder: 0,
  isRequired: true,
  dueDate: ''
})

// 表单校验规则
const nodeFormRules = {
  name: [{ required: true, message: '请输入节点名称', trigger: 'blur' }],
  documentLevel: [{ required: true, message: '请选择文件层级', trigger: 'change' }]
}

// MOCK 数据存储
let mockHierarchyData = JSON.parse(localStorage.getItem('mockHierarchyData') || '[]')

// 层级标签映射
const levelLabels: Record<string, string> = {
  'LEVEL_1': '一级：质量手册',
  'LEVEL_2': '二级：程序文件',
  'LEVEL_3': '三级：作业指导书',
  'LEVEL_4': '四级：记录表单'
}

// 状态标签映射
const statusLabels: Record<string, string> = {
  'NOT_CREATED': '未创建',
  'DRAFT': '草稿',
  'REVIEWING': '审核中',
  'APPROVED': '已批准',
  'PUBLISHED': '已发布',
  'OBSOLETE': '已作废'
}

// 统计计算
const statTotal = computed(() => {
  let count = 0
  const countNodes = (nodes: HierarchyNodeData[]) => {
    nodes.forEach(node => {
      count++
      if (node.children) countNodes(node.children)
    })
  }
  countNodes(hierarchyData.value)
  return count
})

const statPublished = computed(() => {
  let count = 0
  const countNodes = (nodes: HierarchyNodeData[]) => {
    nodes.forEach(node => {
      if (node.fileStatus === 'PUBLISHED' || node.status === 'PUBLISHED') count++
      if (node.children) countNodes(node.children)
    })
  }
  countNodes(hierarchyData.value)
  return count
})

const statProcessing = computed(() => {
  let count = 0
  const countNodes = (nodes: HierarchyNodeData[]) => {
    nodes.forEach(node => {
      const status = node.fileStatus || node.status
      if (['DRAFT', 'REVIEWING', 'APPROVED'].includes(String(status || ''))) count++
      if (node.children) countNodes(node.children)
    })
  }
  countNodes(hierarchyData.value)
  return count
})

const statNotCreated = computed(() => {
  let count = 0
  const countNodes = (nodes: HierarchyNodeData[]) => {
    nodes.forEach(node => {
      const status = node.fileStatus || node.status
      if (!status || status === 'NOT_CREATED') count++
      if (node.children) countNodes(node.children)
    })
  }
  countNodes(hierarchyData.value)
  return count
})

const requiredCompleted = computed(() => {
  let count = 0
  const countNodes = (nodes: HierarchyNodeData[]) => {
    nodes.forEach(node => {
      if ((node.documentLevel === 'LEVEL_1' || node.documentLevel === 'LEVEL_2') &&
          (node.fileStatus === 'PUBLISHED' || node.status === 'PUBLISHED')) {
        count++
      }
      if (node.children) countNodes(node.children)
    })
  }
  countNodes(hierarchyData.value)
  return count
})

const requiredTotal = computed(() => {
  let count = 0
  const countNodes = (nodes: HierarchyNodeData[]) => {
    nodes.forEach(node => {
      if (node.documentLevel === 'LEVEL_1' || node.documentLevel === 'LEVEL_2') {
        count++
      }
      if (node.children) countNodes(node.children)
    })
  }
  countNodes(hierarchyData.value)
  return count
})

const completionRate = computed(() => {
  return requiredTotal.value > 0 ? Math.round((requiredCompleted.value / requiredTotal.value) * 100) : 0
})

// 方法
const getStatusLabel = (status?: string) => {
  return statusLabels[status || 'NOT_CREATED'] || '未创建'
}

const getStatusType = (status?: string) => {
  const typeMap: Record<string, any> = {
    'NOT_CREATED': 'info',
    'DRAFT': 'warning',
    'REVIEWING': 'primary',
    'APPROVED': 'success',
    'PUBLISHED': 'success',
    'OBSOLETE': 'danger'
  }
  return typeMap[status || 'NOT_CREATED'] || 'info'
}

const formatDate = (date?: string) => {
  if (!date) return '未设置'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 检查数据是否有效
const isDataValid = (data: HierarchyNodeData[]) => {
  if (!data || data.length === 0) return false
  const invalidNames = ['上海', '测试', '因为', 'test', '测试']
  for (const node of data) {
    if (invalidNames.some(n => node.name && node.name.includes(n))) {
      return false
    }
    if (node.children && !isDataValid(node.children)) {
      return false
    }
  }
  return true
}

// 初始化 MOCK 数据
const initMockData = () => {
  const savedVersion = localStorage.getItem('mockHierarchyDataVersion')
  const currentVersion = 'v2'

  if (savedVersion !== currentVersion || !isDataValid(mockHierarchyData)) {
    mockHierarchyData = [
      {
        id: 1,
        name: '质量手册',
        code: 'QM',
        documentLevel: 'LEVEL_1',
        type: 'LEVEL_1',
        isoClause: '4.0',
        status: 'DRAFT',
        children: [
          { id: 11, name: '质量方针和目标', code: '4.1', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '4.1', parentId: 1, status: 'DRAFT' },
          { id: 12, name: '质量管理体系文件', code: '4.3', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '4.3', parentId: 1, status: 'DRAFT' }
        ]
      },
      {
        id: 2,
        name: '程序文件',
        code: 'PF',
        documentLevel: 'LEVEL_2',
        type: 'LEVEL_2',
        isoClause: '7.0',
        status: 'DRAFT',
        children: [
          { id: 21, name: '人员管理程序', code: '7.2', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '7.2', parentId: 2, status: 'DRAFT' },
          { id: 22, name: '设备管理程序', code: '7.4', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '7.4', parentId: 2, status: 'DRAFT' }
        ]
      }
    ]
    localStorage.setItem('mockHierarchyData', JSON.stringify(mockHierarchyData))
    localStorage.setItem('mockHierarchyDataVersion', currentVersion)
  }
}

// 查找节点
const findNodeById = (nodes: HierarchyNodeData[], id: number): HierarchyNodeData | null => {
  for (const node of nodes) {
    if (node.id == id) return node
    if (node.children) {
      const found = findNodeById(node.children, id)
      if (found) return found
    }
  }
  return null
}

// 递归删除节点
const removeNodeById = (nodes: HierarchyNodeData[], id: number): HierarchyNodeData[] => {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id == id) {
      nodes.splice(i, 1)
      return nodes
    }
    if (nodes[i].children) {
      const childNodes = nodes[i].children || []
      nodes[i].children = removeNodeById(childNodes, id)
    }
  }
  return nodes
}

// 加载文件体系
const loadHierarchy = async () => {
  try {
    if (USE_MOCK) {
      initMockData()
      hierarchyData.value = mockHierarchyData
      return
    }
    
    const response = await fetch('/api/document-hierarchy/tree', {
      method: 'GET',
      credentials: 'include'
    })
    if (response.ok) {
      const data = await response.json()
      hierarchyData.value = data
    }
  } catch (error) {
    console.error('加载文件体系失败:', error)
    hierarchyData.value = []
  }
}

// 选择节点
const selectNode = async (nodeId: number) => {
  try {
    if (USE_MOCK) {
      const node = findNodeById(mockHierarchyData, nodeId)
      if (node) {
        currentNode.value = { ...node }
      }
      return
    }
    
    const response = await fetch(`/api/document-hierarchy/${nodeId}`, { credentials: 'include' })
    if (response.ok) {
      currentNode.value = await response.json()
    }
  } catch (error) {
    console.error('加载节点详情失败:', error)
  }
}

// 加载资源汇总
const loadResourceSummary = async () => {
  try {
    if (USE_MOCK) {
      const personnel = JSON.parse(localStorage.getItem('mockPersonnel') || '[]')
      const equipment = JSON.parse(localStorage.getItem('mockEquipment') || '[]')
      const facilities = JSON.parse(localStorage.getItem('mockFacilities') || '[]')
      
      personnelCount.value = personnel.length
      equipmentCount.value = equipment.length
      facilityCount.value = facilities.length
      return
    }
    
    const [personnelRes, equipmentRes, facilityRes] = await Promise.all([
      fetch('/api/personnel', { credentials: 'include' }).catch(() => null),
      fetch('/api/equipment', { credentials: 'include' }).catch(() => null),
      fetch('/api/facilities', { credentials: 'include' }).catch(() => null)
    ])
    
    if (personnelRes && personnelRes.ok) {
      const personnel = await personnelRes.json()
      personnelCount.value = personnel.length
    }
    if (equipmentRes && equipmentRes.ok) {
      const equipment = await equipmentRes.json()
      equipmentCount.value = equipment.length
    }
    if (facilityRes && facilityRes.ok) {
      const facilities = await facilityRes.json()
      facilityCount.value = facilities.length
    }
  } catch (error) {
    console.log('资源数据加载失败:', error)
  }
}

// 初始化标准体系
const initializeStandardHierarchy = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要初始化标准文件体系吗？这将创建CNAS-CL02:2023要求的文件结构。',
      '确认初始化',
      { type: 'warning' }
    )
    
    if (USE_MOCK) {
      const baseId = Date.now()
      mockHierarchyData = [
        {
          id: baseId,
          name: '质量手册',
          code: 'QM-01',
          documentLevel: 'LEVEL_1',
          type: 'LEVEL_1',
          isoClause: '4.0',
          status: 'DRAFT',
          children: [
            { id: baseId + 1, name: '质量方针和目标', code: '4.1', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '4.1', status: 'DRAFT' },
            { id: baseId + 2, name: '质量管理体系文件', code: '4.3', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '4.3', status: 'DRAFT' }
          ]
        },
        {
          id: baseId + 3,
          name: '程序文件',
          code: 'PF',
          documentLevel: 'LEVEL_2',
          type: 'LEVEL_2',
          isoClause: '7.0',
          status: 'DRAFT',
          children: [
            { id: baseId + 4, name: '人员管理程序', code: '7.2', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '7.2', status: 'DRAFT' },
            { id: baseId + 5, name: '设备管理程序', code: '7.4', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '7.4', status: 'DRAFT' }
          ]
        }
      ]
      localStorage.setItem('mockHierarchyData', JSON.stringify(mockHierarchyData))
      hierarchyData.value = mockHierarchyData
      ElMessage.success('初始化完成！')
      return
    }
    
    const response = await fetch('/api/document-hierarchy/initialize', {
      method: 'POST',
      credentials: 'include'
    })
    if (response.ok) {
      ElMessage.success('初始化完成！页面将刷新...')
      window.location.reload()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('初始化失败:', error)
      ElMessage.error('初始化失败')
    }
  }
}

// 打开添加根节点模态框
const openAddRootModal = () => {
  nodeForm.id = null
  nodeForm.parentId = null
  nodeForm.name = ''
  nodeForm.code = ''
  nodeForm.documentLevel = 'LEVEL_1'
  nodeForm.isoClause = ''
  nodeForm.isoClauseDesc = ''
  nodeForm.description = ''
  nodeForm.sortOrder = 0
  nodeForm.isRequired = true
  nodeForm.dueDate = ''
  nodeModalTitle.value = '新增根节点'
  nodeModalVisible.value = true
}

// 打开添加子节点模态框
const openAddChildModal = (parentId: number) => {
  nodeForm.id = null
  nodeForm.parentId = parentId
  nodeForm.name = ''
  nodeForm.code = ''
  nodeForm.documentLevel = 'LEVEL_1'
  nodeForm.isoClause = ''
  nodeForm.isoClauseDesc = ''
  nodeForm.description = ''
  nodeForm.sortOrder = 0
  nodeForm.isRequired = true
  nodeForm.dueDate = ''
  nodeModalTitle.value = '新增子节点'
  nodeModalVisible.value = true
}

// 打开编辑模态框
const openEditModal = (nodeId: number) => {
  const node = findNodeById(mockHierarchyData, nodeId)
  if (!node) return
  
  nodeForm.id = node.id
  nodeForm.parentId = node.parentId || null
  nodeForm.name = node.name
  nodeForm.code = node.code || ''
  nodeForm.documentLevel = node.documentLevel
  nodeForm.isoClause = node.isoClause || ''
  nodeForm.isoClauseDesc = node.isoClauseDesc || ''
  nodeForm.description = node.description || ''
  nodeForm.sortOrder = node.sortOrder || 0
  nodeForm.isRequired = node.isRequired || false
  nodeForm.dueDate = node.dueDate ? node.dueDate.split('T')[0] : ''
  nodeModalTitle.value = '编辑节点'
  nodeModalVisible.value = true
}

// 保存节点
const saveNode = async () => {
  const valid = await nodeFormRef.value?.validate().catch(() => false)
  if (!valid) return
  
  const data = {
    name: nodeForm.name,
    code: nodeForm.code,
    documentLevel: nodeForm.documentLevel,
    type: nodeForm.documentLevel,
    isoClause: nodeForm.isoClause,
    isoClauseDesc: nodeForm.isoClauseDesc,
    description: nodeForm.description,
    sortOrder: nodeForm.sortOrder,
    isRequired: nodeForm.isRequired,
    dueDate: nodeForm.dueDate ? new Date(nodeForm.dueDate).toISOString() : null
  }
  
  try {
    if (USE_MOCK) {
      if (nodeForm.id) {
        // 更新节点
        const node = findNodeById(mockHierarchyData, nodeForm.id)
        if (node) {
          Object.assign(node, data)
        }
      } else {
        // 新增节点
        const newId = Date.now()
        const newNode: HierarchyNodeData = { 
          id: newId, 
          name: data.name,
          code: data.code,
          documentLevel: data.documentLevel,
          type: data.type,
          isoClause: data.isoClause,
          isoClauseDesc: data.isoClauseDesc,
          description: data.description,
          sortOrder: data.sortOrder,
          isRequired: data.isRequired,
          dueDate: data.dueDate || undefined,
          children: [], 
          status: 'DRAFT' 
        }
        if (nodeForm.parentId) {
          const parent = findNodeById(mockHierarchyData, nodeForm.parentId)
          if (parent) {
            if (!parent.children) parent.children = []
            parent.children.push(newNode)
          } else {
            mockHierarchyData.push(newNode)
          }
        } else {
          mockHierarchyData.push(newNode)
        }
      }
      localStorage.setItem('mockHierarchyData', JSON.stringify(mockHierarchyData))
      hierarchyData.value = [...mockHierarchyData]
      nodeModalVisible.value = false
      ElMessage.success(nodeForm.id ? '节点更新成功' : '节点创建成功')
      return
    }
    
    // 实际API调用
    let response
    if (nodeForm.id) {
      response = await fetch(`/api/document-hierarchy/${nodeForm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      })
    } else {
      response = await fetch(`/api/document-hierarchy?parentId=${nodeForm.parentId || ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      })
    }
    
    if (response.ok) {
      nodeModalVisible.value = false
      loadHierarchy()
    } else {
      const error = await response.text()
      ElMessage.error('保存失败: ' + error)
    }
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 删除节点
const deleteNode = async (nodeId: number) => {
  try {
    await ElMessageBox.confirm('确定要删除该节点吗？删除后不可恢复。', '确认删除', { type: 'warning' })
    
    if (USE_MOCK) {
      mockHierarchyData = removeNodeById(mockHierarchyData, nodeId)
      localStorage.setItem('mockHierarchyData', JSON.stringify(mockHierarchyData))
      hierarchyData.value = [...mockHierarchyData]
      if (currentNode.value?.id === nodeId) {
        currentNode.value = null
      }
      ElMessage.success('节点删除成功')
      return
    }
    
    const response = await fetch(`/api/document-hierarchy/${nodeId}`, {
      method: 'DELETE',
      credentials: 'include'
    })
    
    if (response.ok) {
      loadHierarchy()
      if (currentNode.value?.id === nodeId) {
        currentNode.value = null
      }
    } else {
      const error = await response.json()
      ElMessage.error('删除失败: ' + error.error)
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

// 展开/折叠功能
const expandAll = () => {
  const collectIds = (nodes: HierarchyNodeData[]): number[] => {
    let ids: number[] = []
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        ids.push(node.id)
        ids = ids.concat(collectIds(node.children))
      }
    })
    return ids
  }
  expandedKeys.value = collectIds(hierarchyData.value)
}

const collapseAll = () => {
  expandedKeys.value = []
}

// 创建文件
const createDocument = (nodeId: number) => {
  router.push(`/document/editor?nodeId=${nodeId}`)
}

// 查看文件
const viewDocument = (documentId: number) => {
  router.push(`/document/view?id=${documentId}`)
}

onMounted(() => {
  loadHierarchy()
  loadResourceSummary()
})
</script>

<style lang="scss" scoped>
// 紫色主题配色（参考Tomcat）
$primary-color: #667eea;
$primary-dark: #6b46c1;
$primary-light: #ede9fe;
$accent-color: #667eea;
$bg-color: #f8fafc;

.document-hierarchy-page {
  min-height: 100vh;
  background: $bg-color;
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    color: white;
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    color: white;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }

  .header-actions {
    display: flex;
    gap: 8px;

    .el-button {
      &:not(.el-button--primary) {
        background: transparent;
        border-color: rgba(255, 255, 255, 0.5);
        color: white;

        &:hover {
          background: white;
          border-color: white;
          color: $primary-dark;
        }
      }
    }
  }
}

// 内容区域
.content-area {
  padding: 1.5rem;
}

// 统计卡片行
.statistics-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(102, 126, 234, 0.1);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 5px;

  &.text-primary {
    color: #409eff;
  }

  &.text-success {
    color: #67c23a;
  }

  &.text-warning {
    color: #e6a23c;
  }

  &.text-secondary {
    color: #909399;
  }
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;

  .fw-bold {
    font-weight: 600;
  }
}

.progress-footer {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

// 资源提示条
.resource-alert {
  margin-bottom: 1.5rem;

  .resource-content {
    .hint-text {
      margin: 8px 0;
      font-size: 13px;
      color: #606266;
    }
  }

  .resource-badges {
    display: flex;
    gap: 16px;
    align-items: center;
    flex-wrap: wrap;
    margin-top: 8px;
    font-size: 13px;

    span {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .el-icon {
      font-size: 14px;
      color: #606266;
    }
  }
}

// 主体内容
.main-content {
  .hierarchy-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 500;

      .el-icon {
        margin-right: 6px;
      }

      .header-buttons {
        display: flex;
        gap: 8px;
      }
    }
  }
}

// 层级树
.hierarchy-tree {
  min-height: 400px;
}

.empty-state {
  text-align: center;
  padding: 48px 0;
  color: #909399;

  p {
    margin-top: 16px;
  }
}

// 详情面板
.detail-panel {
  background: white;
  border-radius: 10px;
  border: 1px solid #e0e6ed;
  padding: 20px;
  min-height: 400px;

  &.empty {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .detail-section {
    margin-bottom: 20px;

    &:not(:last-child) {
      border-bottom: 1px solid #f0f0f0;
      padding-bottom: 16px;
    }

    h6 {
      font-weight: 600;
      color: #546e7a;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid #f0f0f0;
      font-size: 14px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;

      h5 {
        margin: 0;
        font-size: 16px;
      }
    }
  }

  .info-row {
    display: flex;
    margin-bottom: 10px;

    .info-label {
      width: 100px;
      color: #78909c;
      font-size: 13px;
    }

    .info-value {
      flex: 1;
      font-weight: 500;
      font-size: 13px;
    }
  }

  .description-text {
    color: #909399;
    font-size: 13px;
    line-height: 1.6;
    margin: 0;
  }

  .text-danger {
    color: #f56c6c;
  }

  .detail-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 20px;

    .el-button {
      justify-content: center;
    }
  }
}

// ISO条款徽章
.iso-clause-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 500;
}

// 覆盖Element Plus主色调
:deep(.el-button--primary) {
  --el-button-bg-color: #667eea;
  --el-button-border-color: #667eea;
  --el-button-hover-bg-color: #6b46c1;
  --el-button-hover-border-color: #6b46c1;
}

:deep(.el-button--primary.is-plain) {
  --el-button-text-color: #667eea;
  --el-button-bg-color: #ede9fe;
  --el-button-border-color: #667eea;
  --el-button-hover-text-color: #ffffff;
  --el-button-hover-bg-color: #667eea;
  --el-button-hover-border-color: #667eea;
}

// 卡片样式
:deep(.el-card) {
  background: white;
  border-radius: 12px;
}

.me-2 {
  margin-right: 8px;
}
</style>
