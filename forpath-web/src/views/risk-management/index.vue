<template>
  <div class="risk-management">
    <!-- 渐变标题栏 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-title">
          <el-icon size="24"><WarnTriangleFilled /></el-icon>
          <div>
            <h2>风险管理</h2>
            <p class="subtitle">CNAS-CL02:2023 第8.5条 应对风险和机遇的措施</p>
          </div>
        </div>
        <div class="header-actions">
          <el-button type="info" plain @click="$router.back()">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
          <el-button type="primary" class="btn-action" @click="openAddModal()">
            <el-icon><Plus /></el-icon> 新增风险
          </el-button>
        </div>
      </div>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <div class="stats-row">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-icon" style="background: linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%);">
            <el-icon size="24"><Document /></el-icon>
          </div>
          <div class="stats-value">{{ stats.total }}</div>
          <div class="stats-label">风险总数</div>
        </el-card>
        <el-card class="stats-card" shadow="hover">
          <div class="stats-icon" style="background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);">
            <el-icon size="24"><WarningFilled /></el-icon>
          </div>
          <div class="stats-value" style="color: #ef4444;">{{ stats.high }}</div>
          <div class="stats-label">高/极高风险</div>
        </el-card>
        <el-card class="stats-card" shadow="hover">
          <div class="stats-icon" style="background: linear-gradient(135deg, #f59e0b 0%, #eab308 100%);">
            <el-icon size="24"><Bell /></el-icon>
          </div>
          <div class="stats-value" style="color: #f59e0b;">{{ stats.medium }}</div>
          <div class="stats-label">中风险</div>
        </el-card>
        <el-card class="stats-card" shadow="hover">
          <div class="stats-icon" style="background: linear-gradient(135deg, #10b981 0%, #22c55e 100%);">
            <el-icon size="24"><CircleCheck /></el-icon>
          </div>
          <div class="stats-value" style="color: #10b981;">{{ stats.low }}</div>
          <div class="stats-label">低风险</div>
        </el-card>
      </div>

      <!-- 风险登记表 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="card-header">
            <div class="header-left">
              <el-icon><List /></el-icon>
              <span>风险登记表</span>
            </div>
            <div class="header-right">
              <el-radio-group v-model="filterStatus" size="small" @change="handleFilterChange">
                <el-radio-button label="ALL">全部</el-radio-button>
                <el-radio-button label="IDENTIFIED">已识别</el-radio-button>
                <el-radio-button label="ASSESSED">已评估</el-radio-button>
                <el-radio-button label="MITIGATING">应对中</el-radio-button>
                <el-radio-button label="MONITORED">监控中</el-radio-button>
                <el-radio-button label="CLOSED">已关闭</el-radio-button>
              </el-radio-group>
            </div>
          </div>
        </template>

        <el-table 
          :data="filteredRisks" 
          class="risk-table"
          v-loading="loading"
          stripe
        >
          <el-table-column prop="riskNo" label="风险编号" min-width="120">
            <template #default="scope">
              <code class="risk-code">{{ scope.row.riskNo || scope.row.code }}</code>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="风险描述" min-width="280" show-overflow-tooltip />
          <el-table-column prop="probability" label="可能性" width="80" align="center" />
          <el-table-column prop="severity" label="严重性" width="80" align="center">
            <template #default="scope">
              {{ scope.row.severity || scope.row.impact }}
            </template>
          </el-table-column>
          <el-table-column prop="level" label="风险等级" width="100" align="center">
            <template #default="scope">
              <el-tag 
                :type="getLevelType(scope.row.level)" 
                effect="dark"
                size="small"
                class="level-tag"
              >
                {{ scope.row.levelDescription || getLevelDescription(scope.row.level) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="mitigation" label="应对措施" min-width="200" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="90" align="center">
            <template #default="scope">
              <el-tag 
                :type="getStatusType(scope.row.status)"
                size="small"
                class="status-tag"
              >
                {{ scope.row.statusDescription || getStatusDescription(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="130" align="center" fixed="right">
            <template #default="scope">
              <el-button 
                type="primary" 
                link 
                size="small"
                @click="viewRisk(scope.row.id)"
                title="查看"
              >
                <el-icon><View /></el-icon>
              </el-button>
              <el-button 
                type="success" 
                link 
                size="small"
                @click="editRisk(scope.row.id)"
                title="编辑"
              >
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button 
                type="danger" 
                link 
                size="small"
                @click="deleteRisk(scope.row.id)"
                title="删除"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="table-footer">
          <span class="text-muted">共 {{ filteredRisks.length }} 条风险记录</span>
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑风险对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑风险' : '新增风险'"
      width="700px"
      destroy-on-close
      class="risk-dialog"
    >
      <el-form 
        ref="formRef" 
        :model="form" 
        :rules="rules"
        label-width="100px"
        class="risk-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="风险编号" prop="riskNo">
              <el-input v-model="form.riskNo" placeholder="如：RISK-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="风险类别">
              <el-select v-model="form.category" placeholder="请选择" style="width: 100%">
                <el-option label="设备风险" value="设备风险" />
                <el-option label="人员风险" value="人员风险" />
                <el-option label="环境风险" value="环境风险" />
                <el-option label="合规风险" value="合规风险" />
                <el-option label="质量风险" value="质量风险" />
                <el-option label="供应链风险" value="供应链风险" />
                <el-option label="信息风险" value="信息风险" />
                <el-option label="其他风险" value="其他风险" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="风险等级">
              <el-select v-model="form.level" placeholder="请选择" style="width: 100%">
                <el-option label="低风险" value="LOW" />
                <el-option label="中风险" value="MEDIUM" />
                <el-option label="高风险" value="HIGH" />
                <el-option label="极高风险" value="CRITICAL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-input v-model="form.owner" placeholder="输入负责人姓名" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="风险描述" prop="description">
          <el-input 
            v-model="form.description" 
            type="textarea" 
            :rows="3"
            placeholder="详细描述风险内容" 
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="可能性">
              <el-select v-model="form.probability" placeholder="请选择" style="width: 100%">
                <el-option label="很低" value="很低" />
                <el-option label="低" value="低" />
                <el-option label="中" value="中" />
                <el-option label="高" value="高" />
                <el-option label="很高" value="很高" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="严重性/影响">
              <el-select v-model="form.severity" placeholder="请选择" style="width: 100%">
                <el-option label="低" value="低" />
                <el-option label="中" value="中" />
                <el-option label="高" value="高" />
                <el-option label="严重" value="严重" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="应对措施">
          <el-input 
            v-model="form.mitigation" 
            type="textarea" 
            :rows="2"
            placeholder="输入风险应对措施" 
          />
        </el-form-item>

        <el-form-item label="状态">
          <el-select v-model="form.status" placeholder="请选择" style="width: 100%">
            <el-option label="已识别" value="IDENTIFIED" />
            <el-option label="已评估" value="ASSESSED" />
            <el-option label="应对中" value="MITIGATING" />
            <el-option label="监控中" value="MONITORED" />
            <el-option label="已关闭" value="CLOSED" />
          </el-select>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRisk" :loading="saving">
          {{ isEdit ? '更新' : '保存' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看风险详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="风险详情"
      width="600px"
      class="view-dialog"
    >
      <el-descriptions :column="2" border v-if="currentRisk">
        <el-descriptions-item label="风险编号" :span="2">
          <code>{{ currentRisk.riskNo || currentRisk.code }}</code>
        </el-descriptions-item>
        <el-descriptions-item label="风险类别">{{ currentRisk.category || '未分类' }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ currentRisk.owner || '未分配' }}</el-descriptions-item>
        <el-descriptions-item label="可能性">{{ currentRisk.probability || '-' }}</el-descriptions-item>
        <el-descriptions-item label="严重性">{{ currentRisk.severity || currentRisk.impact || '-' }}</el-descriptions-item>
        <el-descriptions-item label="风险等级">
          <el-tag :type="getLevelType(currentRisk.level)" effect="dark" size="small">
            {{ currentRisk.levelDescription || getLevelDescription(currentRisk.level) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentRisk.status)" size="small">
            {{ currentRisk.statusDescription || getStatusDescription(currentRisk.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(currentRisk.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ formatDate(currentRisk.updateTime) }}</el-descriptions-item>
        <el-descriptions-item label="风险描述" :span="2">{{ currentRisk.description }}</el-descriptions-item>
        <el-descriptions-item label="应对措施" :span="2">{{ currentRisk.mitigation || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  WarnTriangleFilled,
  ArrowLeft,
  Plus,
  Document,
  WarningFilled,
  Bell,
  CircleCheck,
  List,
  View,
  Edit,
  Delete
} from '@element-plus/icons-vue'

// 类型定义
interface Risk {
  id: number
  riskNo: string
  code: string
  description: string
  category: string
  probability: string
  impact: string
  severity: string
  level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
  levelDescription: string
  status: 'IDENTIFIED' | 'ASSESSED' | 'MITIGATING' | 'MONITORED' | 'CLOSED'
  statusDescription: string
  mitigation: string
  owner: string
  createTime: string
  updateTime: string
}

// 状态
const loading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const filterStatus = ref('ALL')
const currentRisk = ref<Risk | null>(null)
const formRef = ref()

const form = ref<Partial<Risk>>({
  riskNo: '',
  code: '',
  description: '',
  category: '设备风险',
  probability: '中',
  severity: '中',
  impact: '中',
  level: 'MEDIUM',
  status: 'IDENTIFIED',
  mitigation: '',
  owner: ''
})

const rules = {
  riskNo: [{ required: true, message: '请输入风险编号', trigger: 'blur' }],
  description: [{ required: true, message: '请输入风险描述', trigger: 'blur' }]
}

// 统计数据
const stats = ref({
  total: 0,
  high: 0,
  medium: 0,
  low: 0
})

// Mock 数据 - 完全按照Tomcat版本
const mockRisks = ref<Risk[]>([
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
])

// 过滤后的风险列表
const filteredRisks = computed(() => {
  if (filterStatus.value === 'ALL') {
    return mockRisks.value
  }
  return mockRisks.value.filter(r => r.status === filterStatus.value)
})

// 获取风险等级描述
const getLevelDescription = (level: string): string => {
  const map: Record<string, string> = {
    'CRITICAL': '极高风险',
    'HIGH': '高风险',
    'MEDIUM': '中风险',
    'LOW': '低风险'
  }
  return map[level] || level
}

// 获取状态描述
const getStatusDescription = (status: string): string => {
  const map: Record<string, string> = {
    'IDENTIFIED': '已识别',
    'ASSESSED': '已评估',
    'MITIGATING': '应对中',
    'MONITORED': '监控中',
    'CLOSED': '已关闭'
  }
  return map[status] || status
}

// 获取等级标签类型
const getLevelType = (level: string): string => {
  switch (level) {
    case 'CRITICAL': return 'danger'
    case 'HIGH': return 'warning'
    case 'MEDIUM': return 'info'
    case 'LOW': return 'success'
    default: return 'info'
  }
}

// 获取状态标签类型
const getStatusType = (status: string): string => {
  switch (status) {
    case 'IDENTIFIED': return 'info'
    case 'ASSESSED': return 'primary'
    case 'MITIGATING': return 'warning'
    case 'MONITORED': return 'info'
    case 'CLOSED': return 'success'
    default: return 'info'
  }
}

// 格式化日期
const formatDate = (dateStr: string): string => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

// 更新统计数据
const updateStats = () => {
  stats.value = {
    total: mockRisks.value.length,
    high: mockRisks.value.filter(r => r.level === 'HIGH' || r.level === 'CRITICAL').length,
    medium: mockRisks.value.filter(r => r.level === 'MEDIUM').length,
    low: mockRisks.value.filter(r => r.level === 'LOW').length
  }
}

// 筛选变化
const handleFilterChange = () => {
  // 筛选逻辑已在computed中处理
}

// 打开新增/编辑模态框
const openAddModal = (id?: number) => {
  isEdit.value = !!id
  if (id) {
    const risk = mockRisks.value.find(r => r.id === id)
    if (risk) {
      form.value = { ...risk }
    }
  } else {
    // 生成新的风险编号
    const maxId = Math.max(...mockRisks.value.map(r => r.id), 0)
    const newRiskNo = `RISK-2026-${String(maxId + 1).padStart(3, '0')}`
    form.value = {
      riskNo: newRiskNo,
      code: newRiskNo,
      description: '',
      category: '设备风险',
      probability: '中',
      severity: '中',
      impact: '中',
      level: 'MEDIUM',
      status: 'IDENTIFIED',
      mitigation: '',
      owner: ''
    }
  }
  dialogVisible.value = true
}

// 编辑风险
const editRisk = (id: number) => {
  openAddModal(id)
}

// 保存风险
const saveRisk = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  
  setTimeout(() => {
    const riskData = {
      ...form.value,
      levelDescription: getLevelDescription(form.value.level || 'MEDIUM'),
      statusDescription: getStatusDescription(form.value.status || 'IDENTIFIED'),
      impact: form.value.severity,
      updateTime: new Date().toISOString()
    }

    if (isEdit.value && form.value.id) {
      // 编辑
      const index = mockRisks.value.findIndex(r => r.id === form.value.id)
      if (index > -1) {
        mockRisks.value[index] = { ...mockRisks.value[index], ...riskData }
      }
      ElMessage.success('风险更新成功')
    } else {
      // 新增
      const newId = Math.max(...mockRisks.value.map(r => r.id), 0) + 1
      mockRisks.value.push({
        ...riskData,
        id: newId,
        createTime: new Date().toISOString()
      } as Risk)
      ElMessage.success('风险创建成功')
    }

    updateStats()
    dialogVisible.value = false
    saving.value = false
  }, 300)
}

// 查看风险
const viewRisk = (id: number) => {
  const risk = mockRisks.value.find(r => r.id === id)
  if (risk) {
    currentRisk.value = risk
    viewDialogVisible.value = true
  }
}

// 删除风险
const deleteRisk = (id: number) => {
  ElMessageBox.confirm('确定要删除这个风险吗？', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockRisks.value.findIndex(r => r.id === id)
    if (index > -1) {
      mockRisks.value.splice(index, 1)
      updateStats()
      ElMessage.success('删除成功')
    }
  }).catch(() => {})
}

onMounted(() => {
  updateStats()
})
</script>

<style scoped>
.risk-management {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #dbeafe 100%);
}

/* 渐变标题栏 - 新亮医疗科技风格 */
.page-header {
  background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 50%, #14b8a6 100%);
  padding: 24px 32px;
  color: white;
  box-shadow: 0 4px 20px rgba(6, 182, 212, 0.3);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-title h2 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 600;
}

.subtitle {
  margin: 4px 0 0 0;
  opacity: 0.9;
  font-size: 0.9rem;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn-action {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);
}

.btn-action:hover {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.5);
}

/* 页面内容区 */
.page-content {
  padding: 24px 32px;
  max-width: 1400px;
  margin: 0 auto;
}

/* 统计卡片行 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stats-card {
  border-radius: 16px;
  border: none;
  transition: all 0.3s ease;
  background: white;
}

.stats-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.1);
}

.stats-card :deep(.el-card__body) {
  padding: 20px;
}

.stats-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-bottom: 16px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.stats-value {
  font-size: 2.25rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
  line-height: 1;
}

.stats-label {
  font-size: 0.9rem;
  color: #64748b;
  font-weight: 500;
}

/* 表格卡片 */
.table-card {
  border-radius: 16px;
  border: none;
  background: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.table-card :deep(.el-card__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f1f5f9;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 1rem;
  color: #1e293b;
}

.risk-table {
  --el-table-header-bg-color: #f8fafc;
  --el-table-header-text-color: #475569;
}

.risk-table :deep(th) {
  font-weight: 600;
}

.risk-code {
  background: #f1f5f9;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.85rem;
  color: #475569;
}

.level-tag, .status-tag {
  font-weight: 500;
  padding: 4px 10px;
}

.table-footer {
  padding: 16px 20px;
  border-top: 1px solid #f1f5f9;
  color: #64748b;
  font-size: 0.85rem;
}

/* 对话框样式 */
.risk-dialog :deep(.el-dialog__header) {
  background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
  padding: 16px 20px;
  margin: 0;
  border-radius: 8px 8px 0 0;
}

.risk-dialog :deep(.el-dialog__title) {
  color: white;
  font-weight: 600;
}

.risk-dialog :deep(.el-dialog__headerbtn .el-dialog__close) {
  color: white;
}

.risk-form {
  padding: 10px 0;
}

.view-dialog :deep(.el-dialog__header) {
  background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);
  border-radius: 8px 8px 0 0;
}

.view-dialog :deep(.el-dialog__title) {
  color: white;
  font-weight: 600;
}

.view-dialog :deep(.el-dialog__headerbtn .el-dialog__close) {
  color: white;
}

@media (max-width: 1200px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-row {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .page-content {
    padding: 16px;
  }
}
</style>
