<template>
  <div class="risk-management-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><WarningFilled /></el-icon>
          风险管理
        </h3>
        <p>CNAS-CL02:2023 Clause 8.5 - 风险和机遇的管理</p>
      </div>
      <div class="header-actions">
        <el-button plain @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增风险
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      type="info"
      :closable="false"
      class="cnas-alert"
    >
      <template #title>
        <el-icon><InfoFilled /></el-icon>
        <span>CNAS-CL02:2023 条款 8.5 要求：实验室应识别可能影响质量管理体系的风险和机遇，制定应对措施并定期评审有效性。</span>
      </template>
    </el-alert>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-card-primary" @click="filterByLevel('')">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statTotal }}</div>
                <div class="stat-label">已识别风险</div>
              </div>
              <el-icon class="stat-icon"><DocumentChecked /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-card-danger" @click="filterByLevel('HIGH')">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statHigh }}</div>
                <div class="stat-label">高风险项</div>
              </div>
              <el-icon class="stat-icon"><WarningFilled /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-card-warning" @click="filterByLevel('MEDIUM')">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statMedium }}</div>
                <div class="stat-label">中风险项</div>
              </div>
              <el-icon class="stat-icon"><Warning /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-card-success" @click="filterByLevel('LOW')">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statLow }}</div>
                <div class="stat-label">低风险项</div>
              </div>
              <el-icon class="stat-icon"><CircleCheck /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 风险矩阵 -->
      <el-card class="risk-matrix-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span>
              <el-icon><Grid /></el-icon>
              风险矩阵评估
            </span>
            <el-tag type="info" size="small">可能性 × 严重性 = 风险等级</el-tag>
          </div>
        </template>
        <div class="risk-matrix">
          <div class="matrix-header">
            <div class="matrix-corner"></div>
            <div class="matrix-col-header" v-for="prob in probabilityLevels" :key="prob.value">
              {{ prob.label }}
            </div>
          </div>
          <div class="matrix-row" v-for="sev in severityLevels" :key="sev.value">
            <div class="matrix-row-header">{{ sev.label }}</div>
            <div 
              class="matrix-cell" 
              v-for="prob in probabilityLevels" 
              :key="prob.value"
              :class="getMatrixCellClass(prob.value, sev.value)"
            >
              {{ getRiskLevelText(prob.value, sev.value) }}
            </div>
          </div>
        </div>
        <div class="matrix-legend">
          <div class="legend-item">
            <div class="legend-color bg-danger"></div>
            <span>极高风险 (Critical)</span>
          </div>
          <div class="legend-item">
            <div class="legend-color bg-warning"></div>
            <span>高风险 (High)</span>
          </div>
          <div class="legend-item">
            <div class="legend-color bg-info"></div>
            <span>中风险 (Medium)</span>
          </div>
          <div class="legend-item">
            <div class="legend-color bg-success"></div>
            <span>低风险 (Low)</span>
          </div>
        </div>
      </el-card>

      <!-- 风险登记列表 -->
      <el-card class="risk-list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="header-title">
              <el-icon><List /></el-icon>
              <span>风险登记列表</span>
              <el-tag type="info" size="small" class="count-tag">{{ filteredRiskList.length }} 条</el-tag>
            </div>
            <div class="header-actions">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索风险编号或描述"
                clearable
                style="width: 220px"
                @keyup.enter="loadRisks"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
              <el-select v-model="filterCategory" placeholder="风险类别" clearable style="width: 130px">
                <el-option 
                  v-for="cat in categoryOptions" 
                  :key="cat.value" 
                  :label="cat.label" 
                  :value="cat.value" 
                />
              </el-select>
              <el-select v-model="filterStatus" placeholder="状态" clearable style="width: 120px">
                <el-option 
                  v-for="status in statusOptions" 
                  :key="status.value" 
                  :label="status.label" 
                  :value="status.value" 
                />
              </el-select>
              <el-button type="primary" @click="loadRisks">
                <el-icon><Search /></el-icon> 查询
              </el-button>
              <el-button @click="resetFilters">
                <el-icon><RefreshRight /></el-icon> 重置
              </el-button>
            </div>
          </div>
        </template>

        <el-table
          v-loading="loading"
          :data="filteredRiskList"
          style="width: 100%"
          class="risk-table"
          empty-text="暂无风险记录"
          stripe
        >
          <el-table-column prop="riskNo" label="风险编号" min-width="130">
            <template #default="scope">
              <code class="risk-code">{{ scope.row.riskNo || scope.row.code }}</code>
            </template>
          </el-table-column>
          <el-table-column prop="category" label="类别" width="100">
            <template #default="scope">
              <el-tag size="small" :type="getCategoryType(scope.row.category)">
                {{ scope.row.category || '其他' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="风险描述" min-width="220" show-overflow-tooltip />
          <el-table-column prop="probability" label="可能性" width="90" align="center">
            <template #default="scope">
              <el-tag :type="getProbabilityType(scope.row.probability)" size="small">
                {{ scope.row.probability }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="severity" label="严重性" width="90" align="center">
            <template #default="scope">
              <el-tag :type="getSeverityType(scope.row.severity || scope.row.impact)" size="small">
                {{ scope.row.severity || scope.row.impact }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="level" label="风险等级" width="100" align="center">
            <template #default="scope">
              <el-tag :type="getRiskLevelType(scope.row.level)" effect="dark" size="small">
                {{ scope.row.levelDescription || getLevelDescription(scope.row.level) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="mitigation" label="应对措施" min-width="200" show-overflow-tooltip>
            <template #default="scope">
              {{ scope.row.mitigation || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="owner" label="负责人" width="100">
            <template #default="scope">
              {{ scope.row.owner || '未分配' }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)" size="small">
                {{ scope.row.statusDescription || getStatusDescription(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button-group>
                <el-button
                  size="small"
                  type="primary"
                  plain
                  @click="viewRisk(scope.row)"
                  title="查看"
                >
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button
                  size="small"
                  type="success"
                  plain
                  @click="editRisk(scope.row)"
                  title="编辑"
                >
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button
                  size="small"
                  type="danger"
                  plain
                  @click="deleteRisk(scope.row)"
                  title="删除"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-button-group>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/编辑风险弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        class="risk-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="风险编号" prop="riskNo">
              <el-input v-model="form.riskNo" placeholder="如：RISK-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="风险类别" prop="category">
              <el-select v-model="form.category" placeholder="请选择类别" style="width: 100%">
                <el-option 
                  v-for="cat in categoryOptions" 
                  :key="cat.value" 
                  :label="cat.label" 
                  :value="cat.value" 
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="风险描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请详细描述风险的具体内容..."
          />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="可能性" prop="probability">
              <el-select v-model="form.probability" placeholder="请选择" style="width: 100%">
                <el-option label="很高" value="很高" />
                <el-option label="高" value="高" />
                <el-option label="中" value="中" />
                <el-option label="低" value="低" />
                <el-option label="很低" value="很低" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="严重性" prop="severity">
              <el-select v-model="form.severity" placeholder="请选择" style="width: 100%">
                <el-option label="严重" value="严重" />
                <el-option label="高" value="高" />
                <el-option label="中" value="中" />
                <el-option label="低" value="低" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="风险等级" prop="level">
              <el-select v-model="form.level" placeholder="自动计算或手动选择" style="width: 100%">
                <el-option label="极高风险" value="CRITICAL" />
                <el-option label="高风险" value="HIGH" />
                <el-option label="中风险" value="MEDIUM" />
                <el-option label="低风险" value="LOW" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="应对措施" prop="mitigation">
          <el-input
            v-model="form.mitigation"
            type="textarea"
            :rows="3"
            placeholder="请描述具体的应对措施和行动计划..."
          />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="负责人" prop="owner">
              <el-input v-model="form.owner" placeholder="请输入负责人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="当前状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
                <el-option 
                  v-for="status in statusOptions" 
                  :key="status.value" 
                  :label="status.label" 
                  :value="status.value" 
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRisk" :loading="saveLoading">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="风险详情"
      width="600px"
    >
      <el-descriptions :column="1" border v-if="currentRow">
        <el-descriptions-item label="风险编号">
          <code>{{ currentRow.riskNo || currentRow.code }}</code>
        </el-descriptions-item>
        <el-descriptions-item label="风险类别">
          <el-tag size="small" :type="getCategoryType(currentRow.category)">
            {{ currentRow.category || '其他' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="风险描述">
          <div class="detail-content">{{ currentRow.description }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="可能性">
          <el-tag :type="getProbabilityType(currentRow.probability)" size="small">
            {{ currentRow.probability }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="严重性/影响">
          <el-tag :type="getSeverityType(currentRow.severity || currentRow.impact)" size="small">
            {{ currentRow.severity || currentRow.impact }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="风险等级">
          <el-tag :type="getRiskLevelType(currentRow.level)" effect="dark" size="small">
            {{ currentRow.levelDescription || getLevelDescription(currentRow.level) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="应对措施">
          <div class="detail-content">{{ currentRow.mitigation || '暂无应对措施' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="负责人">
          {{ currentRow.owner || '未分配' }}
        </el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="getStatusType(currentRow.status)" size="small">
            {{ currentRow.statusDescription || getStatusDescription(currentRow.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ currentRow.createTime ? formatDateTime(currentRow.createTime) : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="更新时间">
          {{ currentRow.updateTime ? formatDateTime(currentRow.updateTime) : '-' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="editFromView">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  WarningFilled, ArrowLeft, Plus, List, View, Edit, Delete,
  InfoFilled, DocumentChecked, Warning, CircleCheck, Grid,
  Search, RefreshRight, Check
} from '@element-plus/icons-vue'

const router = useRouter()

// ============ 类型定义 ============
interface RiskItem {
  id: number
  riskNo?: string
  code?: string
  description: string
  category?: string
  probability: string
  severity?: string
  impact?: string
  level: string
  levelDescription?: string
  status: string
  statusDescription?: string
  mitigation?: string
  owner?: string
  createTime?: string
  updateTime?: string
}

interface RiskForm {
  id?: number
  riskNo: string
  description: string
  category: string
  probability: string
  severity: string
  level: string
  mitigation: string
  owner: string
  status: string
}

// ============ MOCK配置 ============
const USE_MOCK = true
const MOCK_STORAGE_KEY = 'mockRisks'
const MOCK_VERSION_KEY = 'mockRisksVersion'
const MOCK_DATA_VERSION = '1.0.0'

// ============ 选项数据 ============
const categoryOptions = [
  { value: '设备风险', label: '设备风险' },
  { value: '人员风险', label: '人员风险' },
  { value: '环境风险', label: '环境风险' },
  { value: '合规风险', label: '合规风险' },
  { value: '质量风险', label: '质量风险' },
  { value: '供应链风险', label: '供应链风险' },
  { value: '信息风险', label: '信息风险' },
  { value: '其他风险', label: '其他风险' }
]

const statusOptions = [
  { value: 'IDENTIFIED', label: '已识别' },
  { value: 'ASSESSED', label: '已评估' },
  { value: 'MITIGATING', label: '应对中' },
  { value: 'MONITORED', label: '监控中' },
  { value: 'CLOSED', label: '已关闭' }
]

const probabilityLevels = [
  { value: '很高', label: '很高' },
  { value: '高', label: '高' },
  { value: '中', label: '中' },
  { value: '低', label: '低' },
  { value: '很低', label: '很低' }
]

const severityLevels = [
  { value: '严重', label: '严重' },
  { value: '高', label: '高' },
  { value: '中', label: '中' },
  { value: '低', label: '低' }
]

// ============ 响应式数据 ============
const loading = ref(false)
const saveLoading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增风险')
const isEdit = ref(false)
const formRef = ref()

// 搜索和筛选
const searchKeyword = ref('')
const filterCategory = ref('')
const filterStatus = ref('')
const filterLevel = ref('')

// 统计数据
const statTotal = ref(0)
const statHigh = ref(0)
const statMedium = ref(0)
const statLow = ref(0)

// 数据列表
const riskList = ref<RiskItem[]>([])
const currentRow = ref<RiskItem | null>(null)

// 表单数据
const form = reactive<RiskForm>({
  riskNo: '',
  description: '',
  category: '',
  probability: '中',
  severity: '中',
  level: 'MEDIUM',
  mitigation: '',
  owner: '',
  status: 'IDENTIFIED'
})

// 表单验证规则
const formRules = {
  riskNo: [{ required: true, message: '请输入风险编号', trigger: 'blur' }],
  description: [{ required: true, message: '请输入风险描述', trigger: 'blur' }],
  category: [{ required: true, message: '请选择风险类别', trigger: 'change' }],
  probability: [{ required: true, message: '请选择可能性', trigger: 'change' }],
  severity: [{ required: true, message: '请选择严重性', trigger: 'change' }],
  level: [{ required: true, message: '请选择风险等级', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// ============ 计算属性 ============
const filteredRiskList = computed(() => {
  let result = riskList.value

  // 关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(item => 
      (item.riskNo || item.code || '').toLowerCase().includes(keyword) ||
      (item.description || '').toLowerCase().includes(keyword)
    )
  }

  // 类别筛选
  if (filterCategory.value) {
    result = result.filter(item => item.category === filterCategory.value)
  }

  // 状态筛选
  if (filterStatus.value) {
    result = result.filter(item => item.status === filterStatus.value)
  }

  // 等级筛选（从统计卡片点击）
  if (filterLevel.value) {
    result = result.filter(item => item.level === filterLevel.value)
  }

  return result
})

// ============ 方法 ============

// 返回上一页
const goBack = () => {
  router.back()
}

// 获取风险等级描述
const getLevelDescription = (level?: string): string => {
  const map: Record<string, string> = {
    'CRITICAL': '极高风险',
    'HIGH': '高风险',
    'MEDIUM': '中风险',
    'LOW': '低风险'
  }
  return map[level || ''] || level || '未知'
}

// 获取状态描述
const getStatusDescription = (status?: string): string => {
  const map: Record<string, string> = {
    'IDENTIFIED': '已识别',
    'ASSESSED': '已评估',
    'MITIGATING': '应对中',
    'MONITORED': '监控中',
    'CLOSED': '已关闭'
  }
  return map[status || ''] || status || '未知'
}

// 获取类别标签类型
const getCategoryType = (category?: string): string => {
  const map: Record<string, string> = {
    '设备风险': 'primary',
    '人员风险': 'success',
    '环境风险': 'info',
    '合规风险': 'warning',
    '质量风险': 'danger',
    '供应链风险': 'primary',
    '信息风险': 'info',
    '其他风险': ''
  }
  return map[category || ''] || ''
}

// 获取可能性标签类型
const getProbabilityType = (probability?: string): string => {
  const map: Record<string, string> = {
    '很高': 'danger',
    '高': 'warning',
    '中': 'info',
    '低': 'success',
    '很低': 'success'
  }
  return map[probability || ''] || 'info'
}

// 获取严重性标签类型
const getSeverityType = (severity?: string): string => {
  const map: Record<string, string> = {
    '严重': 'danger',
    '高': 'warning',
    '中': 'info',
    '低': 'success'
  }
  return map[severity || ''] || 'info'
}

// 获取风险等级标签类型
const getRiskLevelType = (level?: string): string => {
  const map: Record<string, string> = {
    'CRITICAL': 'danger',
    'HIGH': 'warning',
    'MEDIUM': 'info',
    'LOW': 'success'
  }
  return map[level || ''] || 'info'
}

// 获取状态标签类型
const getStatusType = (status?: string): string => {
  const map: Record<string, string> = {
    'IDENTIFIED': 'info',
    'ASSESSED': 'primary',
    'MITIGATING': 'warning',
    'MONITORED': 'primary',
    'CLOSED': 'success'
  }
  return map[status || ''] || 'info'
}

// 风险矩阵单元格样式
const getMatrixCellClass = (probability: string, severity: string): string => {
  const level = calculateRiskLevel(probability, severity)
  const map: Record<string, string> = {
    'CRITICAL': 'matrix-critical',
    'HIGH': 'matrix-high',
    'MEDIUM': 'matrix-medium',
    'LOW': 'matrix-low'
  }
  return map[level] || ''
}

// 风险矩阵文本
const getRiskLevelText = (probability: string, severity: string): string => {
  const level = calculateRiskLevel(probability, severity)
  const map: Record<string, string> = {
    'CRITICAL': '极高',
    'HIGH': '高',
    'MEDIUM': '中',
    'LOW': '低'
  }
  return map[level] || level
}

// 计算风险等级
const calculateRiskLevel = (probability: string, severity: string): string => {
  const probMap: Record<string, number> = { '很高': 5, '高': 4, '中': 3, '低': 2, '很低': 1 }
  const sevMap: Record<string, number> = { '严重': 4, '高': 3, '中': 2, '低': 1 }
  
  const probScore = probMap[probability] || 3
  const sevScore = sevMap[severity] || 2
  const score = probScore * sevScore
  
  if (score >= 12) return 'CRITICAL'
  if (score >= 8) return 'HIGH'
  if (score >= 4) return 'MEDIUM'
  return 'LOW'
}

// 格式化日期时间
const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

// ============ 数据操作 ============

// 初始化MOCK数据
const initMockData = () => {
  // 检查版本
  const savedVersion = localStorage.getItem(MOCK_VERSION_KEY)
  if (savedVersion !== MOCK_DATA_VERSION) {
    localStorage.removeItem(MOCK_STORAGE_KEY)
    localStorage.setItem(MOCK_VERSION_KEY, MOCK_DATA_VERSION)
  }

  // 尝试从localStorage加载
  const saved = localStorage.getItem(MOCK_STORAGE_KEY)
  if (saved) {
    try {
      riskList.value = JSON.parse(saved)
      updateStats()
      return
    } catch (e) {
      console.warn('[MOCK] localStorage数据解析失败')
    }
  }

  // 默认数据
  riskList.value = [
    {
      id: 1,
      riskNo: 'RISK-2026-001',
      code: 'RISK-2026-001',
      description: '显微镜设备可能发生故障导致检验延误，影响日常检测工作进度',
      category: '设备风险',
      probability: '中',
      impact: '高',
      severity: '高',
      level: 'HIGH',
      levelDescription: '高风险',
      status: 'IDENTIFIED',
      statusDescription: '已识别',
      mitigation: '定期维护设备，建立备用设备机制，与设备供应商签订快速响应维修协议',
      owner: '设备管理员',
      createTime: '2026-01-15T09:30:00',
      updateTime: '2026-01-15T09:30:00'
    },
    {
      id: 2,
      riskNo: 'RISK-2026-002',
      code: 'RISK-2026-002',
      description: '新员工培训不足可能影响检验质量，导致检测结果偏差',
      category: '人员风险',
      probability: '高',
      impact: '中',
      severity: '中',
      level: 'HIGH',
      levelDescription: '高风险',
      status: 'MITIGATING',
      statusDescription: '应对中',
      mitigation: '加强岗前培训，建立导师带徒制度，定期进行能力验证',
      owner: '质量负责人',
      createTime: '2026-01-18T14:20:00',
      updateTime: '2026-02-01T10:15:00'
    },
    {
      id: 3,
      riskNo: 'RISK-2026-003',
      code: 'RISK-2026-003',
      description: 'CNAS认证标准发生变更可能影响实验室资质，需要重新评估认证范围',
      category: '合规风险',
      probability: '低',
      impact: '严重',
      severity: '严重',
      level: 'HIGH',
      levelDescription: '高风险',
      status: 'MONITORED',
      statusDescription: '监控中',
      mitigation: '持续关注CNAS标准动态，参加相关培训，提前准备变更应对',
      owner: '质量经理',
      createTime: '2026-01-20T11:00:00',
      updateTime: '2026-02-10T16:45:00'
    },
    {
      id: 4,
      riskNo: 'RISK-2026-004',
      code: 'RISK-2026-004',
      description: '实验室空调系统故障可能影响样品储存条件，导致样品失效',
      category: '环境风险',
      probability: '低',
      impact: '高',
      severity: '高',
      level: 'MEDIUM',
      levelDescription: '中风险',
      status: 'ASSESSED',
      statusDescription: '已评估',
      mitigation: '安装备用空调系统，配置温湿度监控报警，建立样品转移预案',
      owner: '设施管理员',
      createTime: '2026-01-25T08:30:00',
      updateTime: '2026-02-05T09:20:00'
    },
    {
      id: 5,
      riskNo: 'RISK-2026-005',
      code: 'RISK-2026-005',
      description: '试剂耗材供应商交货延迟可能导致检测工作中断',
      category: '供应链风险',
      probability: '中',
      impact: '中',
      severity: '中',
      level: 'MEDIUM',
      levelDescription: '中风险',
      status: 'MITIGATING',
      statusDescription: '应对中',
      mitigation: '建立安全库存，开发备选供应商，签订长期供货协议',
      owner: '采购主管',
      createTime: '2026-02-01T10:00:00',
      updateTime: '2026-02-15T14:30:00'
    },
    {
      id: 6,
      riskNo: 'RISK-2026-006',
      code: 'RISK-2026-006',
      description: '实验室信息系统故障可能导致数据丢失或无法追溯',
      category: '信息风险',
      probability: '低',
      impact: '严重',
      severity: '严重',
      level: 'HIGH',
      levelDescription: '高风险',
      status: 'IDENTIFIED',
      statusDescription: '已识别',
      mitigation: '定期数据备份，建立灾备系统，实施数据冗余存储',
      owner: 'IT管理员',
      createTime: '2026-02-05T13:45:00',
      updateTime: '2026-02-05T13:45:00'
    },
    {
      id: 7,
      riskNo: 'RISK-2026-007',
      code: 'RISK-2026-007',
      description: '关键岗位人员离职可能导致技术能力和经验流失',
      category: '人员风险',
      probability: '中',
      impact: '高',
      severity: '高',
      level: 'MEDIUM',
      levelDescription: '中风险',
      status: 'MONITORED',
      statusDescription: '监控中',
      mitigation: '建立人才梯队，实施知识管理，完善激励保留机制',
      owner: '人力资源部',
      createTime: '2026-02-10T09:15:00',
      updateTime: '2026-02-20T11:30:00'
    },
    {
      id: 8,
      riskNo: 'RISK-2026-008',
      code: 'RISK-2026-008',
      description: '外部比对试验结果不满意可能影响实验室信誉',
      category: '质量风险',
      probability: '低',
      impact: '中',
      severity: '中',
      level: 'LOW',
      levelDescription: '低风险',
      status: 'CLOSED',
      statusDescription: '已关闭',
      mitigation: '加强内部质控，分析不满意原因，采取纠正措施',
      owner: '技术负责人',
      createTime: '2026-02-12T15:30:00',
      updateTime: '2026-02-28T10:00:00'
    }
  ]

  saveMockData()
  updateStats()
}

// 保存MOCK数据
const saveMockData = () => {
  try {
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(riskList.value))
  } catch (e) {
    console.warn('[MOCK] localStorage保存失败:', e)
  }
}

// 更新统计数据
const updateStats = () => {
  statTotal.value = riskList.value.length
  statHigh.value = riskList.value.filter(r => r.level === 'HIGH' || r.level === 'CRITICAL').length
  statMedium.value = riskList.value.filter(r => r.level === 'MEDIUM').length
  statLow.value = riskList.value.filter(r => r.level === 'LOW').length
}

// 加载风险列表
const loadRisks = () => {
  loading.value = true
  
  if (USE_MOCK) {
    // 从localStorage重新加载以确保数据同步
    const saved = localStorage.getItem(MOCK_STORAGE_KEY)
    if (saved) {
      try {
        riskList.value = JSON.parse(saved)
        updateStats()
      } catch (e) {
        console.warn('[MOCK] 加载失败')
      }
    }
    loading.value = false
    return
  }

  // 实际API调用
  // fetch('/api/risks')...
}

// 按等级筛选
const filterByLevel = (level: string) => {
  filterLevel.value = level
}

// 重置筛选
const resetFilters = () => {
  searchKeyword.value = ''
  filterCategory.value = ''
  filterStatus.value = ''
  filterLevel.value = ''
}

// 打开新增弹窗
const openAddModal = () => {
  isEdit.value = false
  dialogTitle.value = '新增风险'
  resetForm()
  dialogVisible.value = true
}

// 查看风险
const viewRisk = (row: RiskItem) => {
  currentRow.value = row
  viewDialogVisible.value = true
}

// 编辑风险
const editRisk = (row: RiskItem) => {
  isEdit.value = true
  dialogTitle.value = '编辑风险'
  currentRow.value = row
  
  // 填充表单
  form.id = row.id
  form.riskNo = row.riskNo || row.code || ''
  form.description = row.description
  form.category = row.category || '其他风险'
  form.probability = row.probability
  form.severity = row.severity || row.impact || '中'
  form.level = row.level
  form.mitigation = row.mitigation || ''
  form.owner = row.owner || ''
  form.status = row.status
  
  dialogVisible.value = true
}

// 从查看弹窗进入编辑
const editFromView = () => {
  viewDialogVisible.value = false
  if (currentRow.value) {
    editRisk(currentRow.value)
  }
}

// 删除风险
const deleteRisk = (row: RiskItem) => {
  ElMessageBox.confirm(
    `确定要删除风险 "${row.riskNo || row.code}" 吗？此操作不可恢复。`,
    '确认删除',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = riskList.value.findIndex(r => r.id === row.id)
    if (index > -1) {
      riskList.value.splice(index, 1)
      saveMockData()
      updateStats()
      ElMessage.success('删除成功')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 保存风险
const saveRisk = async () => {
  if (!formRef.value) return

  await formRef.value.validate((valid: boolean) => {
    if (!valid) return

    saveLoading.value = true

    setTimeout(() => {
      if (isEdit.value && form.id) {
        // 编辑
        const index = riskList.value.findIndex(r => r.id === form.id)
        if (index > -1) {
          riskList.value[index] = {
            ...riskList.value[index],
            riskNo: form.riskNo,
            code: form.riskNo,
            description: form.description,
            category: form.category,
            probability: form.probability,
            severity: form.severity,
            impact: form.severity,
            level: form.level,
            levelDescription: getLevelDescription(form.level),
            mitigation: form.mitigation,
            owner: form.owner,
            status: form.status,
            statusDescription: getStatusDescription(form.status),
            updateTime: new Date().toISOString()
          }
          ElMessage.success('风险更新成功')
        }
      } else {
        // 新增
        const newId = Math.max(...riskList.value.map(r => r.id), 0) + 1
        const newRisk: RiskItem = {
          id: newId,
          riskNo: form.riskNo,
          code: form.riskNo,
          description: form.description,
          category: form.category,
          probability: form.probability,
          severity: form.severity,
          impact: form.severity,
          level: form.level,
          levelDescription: getLevelDescription(form.level),
          status: form.status,
          statusDescription: getStatusDescription(form.status),
          mitigation: form.mitigation,
          owner: form.owner,
          createTime: new Date().toISOString(),
          updateTime: new Date().toISOString()
        }
        riskList.value.push(newRisk)
        ElMessage.success('风险创建成功')
      }

      saveMockData()
      updateStats()
      dialogVisible.value = false
      saveLoading.value = false
    }, 300)
  })
}

// 重置表单
const resetForm = () => {
  form.id = undefined
  form.riskNo = 'RISK-2026-' + String(riskList.value.length + 1).padStart(3, '0')
  form.description = ''
  form.category = '设备风险'
  form.probability = '中'
  form.severity = '中'
  form.level = 'MEDIUM'
  form.mitigation = ''
  form.owner = ''
  form.status = 'IDENTIFIED'
  
  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// ============ 生命周期 ============
onMounted(() => {
  initMockData()
})
</script>

<style scoped lang="scss">
// 主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$bg-color: #f8fafc;

.risk-management-page {
  min-height: 100vh;
  background-color: $bg-color;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 8px;

      .header-icon {
        font-size: 1.5rem;
      }
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 12px;

    .el-button {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .el-button--primary {
      background-color: white;
      border-color: white;
      color: #6b46c1;

      &:hover {
        background-color: #f0f9ff;
        border-color: #f0f9ff;
      }
    }

    .el-button.is-plain {
      color: white;
      border-color: rgba(255, 255, 255, 0.5);
      background: transparent;

      &:hover {
        background-color: rgba(255, 255, 255, 0.1);
        border-color: white;
      }
    }
  }
}

// CNAS条款提示条
.cnas-alert {
  margin: 1rem 2rem 0 2rem;
  border-radius: 8px;

  :deep(.el-alert__title) {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
  }
}

// 页面内容
.page-content {
  padding: 1.5rem 2rem;
}

// 统计卡片
.stats-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  cursor: pointer;

  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(102, 126, 234, 0.15);
    transform: translateY(-2px);
  }

  .stat-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .stat-info {
    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: $primary-color;
    }

    .stat-label {
      color: #6b7280;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }
  }

  .stat-icon {
    font-size: 2.5rem;
    opacity: 0.6;
  }

  &-primary {
    border-left: 4px solid #667eea;
    .stat-icon { color: #667eea; }
  }

  &-danger {
    border-left: 4px solid #ef4444;
    .stat-value { color: #ef4444; }
    .stat-icon { color: #ef4444; }
  }

  &-warning {
    border-left: 4px solid #f59e0b;
    .stat-value { color: #f59e0b; }
    .stat-icon { color: #f59e0b; }
  }

  &-success {
    border-left: 4px solid #22c55e;
    .stat-value { color: #22c55e; }
    .stat-icon { color: #22c55e; }
  }
}

// 风险矩阵
.risk-matrix-card {
  margin-bottom: 1.5rem;
  border-radius: 12px;

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e8ecf1;
    background: #fafafa;
    border-radius: 12px 12px 0 0;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: #1f2937;

    .el-icon {
      color: #667eea;
      margin-right: 0.5rem;
    }
  }
}

.risk-matrix {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 1rem;

  .matrix-header {
    display: flex;
    gap: 4px;

    .matrix-corner {
      width: 80px;
    }

    .matrix-col-header {
      flex: 1;
      text-align: center;
      padding: 8px;
      font-weight: 600;
      color: #4b5563;
      font-size: 0.875rem;
    }
  }

  .matrix-row {
    display: flex;
    gap: 4px;

    .matrix-row-header {
      width: 80px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      color: #4b5563;
      font-size: 0.875rem;
    }

    .matrix-cell {
      flex: 1;
      padding: 16px 8px;
      text-align: center;
      border-radius: 6px;
      font-weight: 600;
      font-size: 0.875rem;
      color: white;
      transition: transform 0.2s;

      &:hover {
        transform: scale(1.05);
      }
    }
  }
}

.matrix-cell {
  &.matrix-critical {
    background: linear-gradient(135deg, #dc2626, #b91c1c);
  }

  &.matrix-high {
    background: linear-gradient(135deg, #f59e0b, #d97706);
  }

  &.matrix-medium {
    background: linear-gradient(135deg, #3b82f6, #2563eb);
  }

  &.matrix-low {
    background: linear-gradient(135deg, #22c55e, #16a34a);
  }
}

.matrix-legend {
  display: flex;
  justify-content: center;
  gap: 2rem;
  flex-wrap: wrap;

  .legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.875rem;
    color: #4b5563;

    .legend-color {
      width: 20px;
      height: 20px;
      border-radius: 4px;

      &.bg-danger {
        background: linear-gradient(135deg, #dc2626, #b91c1c);
      }

      &.bg-warning {
        background: linear-gradient(135deg, #f59e0b, #d97706);
      }

      &.bg-info {
        background: linear-gradient(135deg, #3b82f6, #2563eb);
      }

      &.bg-success {
        background: linear-gradient(135deg, #22c55e, #16a34a);
      }
    }
  }
}

// 风险列表卡片
.risk-list-card {
  border-radius: 12px;

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e8ecf1;
    background: #fafafa;
    border-radius: 12px 12px 0 0;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;

    .header-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #1f2937;

      .el-icon {
        color: #667eea;
      }

      .count-tag {
        margin-left: 8px;
      }
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
  }
}

// 风险表格
.risk-table {
  :deep(th.el-table__cell) {
    background-color: #f9fafb;
    font-weight: 600;
    color: #374151;
  }

  .risk-code {
    font-family: 'Consolas', 'Monaco', monospace;
    background: #f3f4f6;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 0.875rem;
  }
}

// 表单样式
.risk-form {
  :deep(.el-form-item__label) {
    font-weight: 500;
  }
}

// 详情弹窗样式
.detail-content {
  line-height: 1.6;
  color: #4b5563;
  white-space: pre-wrap;
}

// 响应式调整
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;

    .header-actions {
      width: 100%;
    }
  }

  .cnas-alert {
    margin: 0.75rem 1rem 0 1rem;
  }

  .page-content {
    padding: 1rem;
  }

  .stat-card {
    margin-bottom: 1rem;
  }

  .risk-matrix {
    .matrix-header .matrix-col-header,
    .matrix-row .matrix-row-header {
      font-size: 0.75rem;
    }

    .matrix-cell {
      padding: 12px 4px;
      font-size: 0.75rem;
    }
  }

  .risk-list-card {
    .card-header {
      flex-direction: column;
      align-items: flex-start;

      .header-actions {
        width: 100%;

        .el-input,
        .el-select {
          width: 100% !important;
        }
      }
    }
  }
}
</style>
