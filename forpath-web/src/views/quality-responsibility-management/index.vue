<template>
  <div class="quality-responsibility-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><DocumentChecked /></el-icon>质量职责管理</h3>
        <p>CNAS-CL02:2023 Clause 5.3 - 质量职责分配与管理</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()" class="btn-outline-light">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button class="btn-outline-info" @click="showMatrixDialog">
          <el-icon><Grid /></el-icon> 职责矩阵
        </el-button>
        <el-button type="primary" @click="showResponsibilityModal" class="btn-primary-custom">
          <el-icon><Plus /></el-icon> 新增职责
        </el-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="4">
          <div class="stat-card border-primary" @click="filterByType('')">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">总职责数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-info" @click="filterByType('MANAGEMENT')">
            <div class="stat-value">{{ statManagement }}</div>
            <div class="stat-label">管理职责</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-success" @click="filterByType('TECHNICAL')">
            <div class="stat-value">{{ statTechnical }}</div>
            <div class="stat-label">技术职责</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-warning" @click="filterByType('QUALITY')">
            <div class="stat-value">{{ statQuality }}</div>
            <div class="stat-label">质量职责</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-danger" @click="filterByType('SAFETY')">
            <div class="stat-value">{{ statSafety }}</div>
            <div class="stat-label">安全职责</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-primary" @click="filterByStatus('PENDING')">
            <div class="stat-value">{{ statUncovered }}</div>
            <div class="stat-label">待分配</div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <div class="filter-bar">
        <el-row :gutter="16" align="middle">
          <el-col :span="6">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索职责名称/描述..."
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="4">
            <el-select v-model="filterType" placeholder="职责类型" clearable style="width: 100%">
              <el-option label="管理职责" value="MANAGEMENT" />
              <el-option label="技术职责" value="TECHNICAL" />
              <el-option label="质量职责" value="QUALITY" />
              <el-option label="安全职责" value="SAFETY" />
              <el-option label="行政职责" value="ADMIN" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="filterDepartment" placeholder="所属部门" clearable style="width: 100%">
              <el-option
                v-for="dept in departmentOptions"
                :key="dept.id"
                :label="dept.name"
                :value="dept.id"
              />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="filterStatus" placeholder="状态" clearable style="width: 100%">
              <el-option label="生效中" value="ACTIVE" />
              <el-option label="已停用" value="INACTIVE" />
              <el-option label="待分配" value="PENDING" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" @click="loadResponsibilities">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilters">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </div>

      <!-- 职责卡片列表 -->
      <div class="responsibility-cards">
        <el-row :gutter="16">
          <el-col 
            :span="8" 
            v-for="item in responsibilityList" 
            :key="item.id"
            class="card-col"
          >
            <el-card 
              class="responsibility-card" 
              :class="'type-' + item.responsibilityType"
              shadow="hover"
            >
              <div class="card-content">
                <div class="card-header-row">
                  <h5 class="responsibility-name">{{ item.responsibilityName }}</h5>
                  <el-tag :type="getTypeTagType(item.responsibilityType)" size="small">
                    {{ getTypeText(item.responsibilityType) }}
                  </el-tag>
                </div>
                <p class="responsibility-desc">{{ item.description || '暂无描述' }}</p>
                <div class="responsibility-meta">
                  <span v-if="item.departmentName">
                    <el-icon><OfficeBuilding /></el-icon> {{ item.departmentName }}
                  </span>
                  <span v-if="item.personnelName">
                    <el-icon><User /></el-icon> {{ item.personnelName }}
                  </span>
                </div>
                <div class="responsibility-kpi" v-if="item.kpiList?.length">
                  <el-tag 
                    v-for="(kpi, idx) in item.kpiList.slice(0, 3)" 
                    :key="idx"
                    class="kpi-tag"
                    size="small"
                    effect="plain"
                  >
                    {{ kpi }}
                  </el-tag>
                  <span v-if="item.kpiList.length > 3" class="more-kpi">+{{ item.kpiList.length - 3 }}</span>
                </div>
                <div class="card-footer-row">
                  <el-tag :type="getStatusType(item.status)" size="small">
                    {{ getStatusText(item.status) }}
                  </el-tag>
                  <div class="card-actions">
                    <el-button size="small" type="primary" class="btn-view" @click="viewResponsibility(item)">
                      <el-icon><View /></el-icon> 查看
                    </el-button>
                    <el-button size="small" type="primary" class="btn-edit" @click="editResponsibility(item)">
                      <el-icon><Edit /></el-icon> 编辑
                    </el-button>
                    <el-button size="small" type="danger" class="btn-delete" @click="deleteResponsibility(item)">
                      <el-icon><Delete /></el-icon> 删除
                    </el-button>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        <el-empty v-if="!responsibilityList.length" description="暂无职责数据" />
      </div>
    </div>

    <!-- 新增/编辑职责对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form 
        ref="formRef"
        :model="formData"
        label-position="top"
        :rules="formRules"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="职责名称" prop="responsibilityName">
              <el-input v-model="formData.responsibilityName" placeholder="如：质量负责人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="职责类型" prop="responsibilityType">
              <el-select v-model="formData.responsibilityType" style="width: 100%">
                <el-option label="管理职责" value="MANAGEMENT" />
                <el-option label="技术职责" value="TECHNICAL" />
                <el-option label="质量职责" value="QUALITY" />
                <el-option label="安全职责" value="SAFETY" />
                <el-option label="行政职责" value="ADMIN" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="职责描述">
          <el-input 
            v-model="formData.description" 
            type="textarea" 
            :rows="3" 
            placeholder="详细描述该职责的工作内容" 
          />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="负责部门">
              <el-select v-model="formData.departmentId" clearable style="width: 100%">
                <el-option
                  v-for="dept in departmentOptions"
                  :key="dept.id"
                  :label="dept.name"
                  :value="dept.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-select v-model="formData.personnelId" clearable style="width: 100%">
                <el-option
                  v-for="p in personnelOptions"
                  :key="p.id"
                  :label="p.name"
                  :value="p.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设立依据">
              <el-input v-model="formData.basis" placeholder="如：CNAS-CL02:2023 5.3" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="执行频率">
              <el-select v-model="formData.executionFrequency" style="width: 100%">
                <el-option label="每日" value="DAILY" />
                <el-option label="每周" value="WEEKLY" />
                <el-option label="每月" value="MONTHLY" />
                <el-option label="每季度" value="QUARTERLY" />
                <el-option label="每年" value="ANNUALLY" />
                <el-option label="持续" value="CONTINUOUS" />
                <el-option label="按需" value="AS_NEEDED" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="KPI指标">
          <div class="kpi-input-wrapper">
            <el-input 
              v-model="kpiInput" 
              placeholder="输入KPI指标后按回车"
              @keyup.enter="addKpi"
            >
              <template #append>
                <el-button @click="addKpi">添加</el-button>
              </template>
            </el-input>
          </div>
          <div class="kpi-tags">
            <el-tag
              v-for="(kpi, index) in formData.kpiList"
              :key="index"
              closable
              @close="removeKpi(index)"
              class="kpi-tag-item"
            >
              {{ kpi }}
            </el-tag>
          </div>
        </el-form-item>

        <el-form-item label="相关标准条款">
          <el-input v-model="formData.relatedClauses" placeholder="如：5.3.1, 5.3.2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveResponsibility" :loading="saving">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 职责矩阵对话框 -->
    <el-dialog
      v-model="matrixVisible"
      title="职责分配矩阵 (RACI)"
      width="900px"
    >
      <el-table :data="matrixData" border size="small">
        <el-table-column prop="responsibility" label="职责\角色" width="200" fixed />
        <el-table-column prop="director" label="实验室主任" align="center">
          <template #default="{ row }">
            <span :class="'raci-' + row.director">{{ row.director.toUpperCase() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="quality" label="质量负责人" align="center">
          <template #default="{ row }">
            <span :class="'raci-' + row.quality">{{ row.quality.toUpperCase() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="technical" label="技术负责人" align="center">
          <template #default="{ row }">
            <span :class="'raci-' + row.technical">{{ row.technical.toUpperCase() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="department" label="各部门负责人" align="center">
          <template #default="{ row }">
            <span :class="'raci-' + row.department">{{ row.department.toUpperCase() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="inspector" label="检验人员" align="center">
          <template #default="{ row }">
            <span :class="'raci-' + row.inspector">{{ row.inspector.toUpperCase() }}</span>
          </template>
        </el-table-column>
      </el-table>
      <div class="raci-legend">
        <el-text type="info">
          <strong>R</strong>=负责执行 <strong>A</strong>=最终负责 <strong>C</strong>=需咨询 <strong>I</strong>=需知会
        </el-text>
      </div>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="detailVisible"
      title="职责详情"
      width="600px"
    >
      <el-descriptions :column="2" border v-if="currentDetail">
        <el-descriptions-item label="职责名称" :span="2">
          <strong>{{ currentDetail.responsibilityName }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="职责类型">
          <el-tag :type="getTypeTagType(currentDetail.responsibilityType)">
            {{ getTypeText(currentDetail.responsibilityType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentDetail.status)">
            {{ getStatusText(currentDetail.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="负责部门">
          {{ currentDetail.departmentName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="负责人">
          {{ currentDetail.personnelName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="设立依据" :span="2">
          {{ currentDetail.basis || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="执行频率">
          {{ getFrequencyText(currentDetail.executionFrequency) }}
        </el-descriptions-item>
        <el-descriptions-item label="相关条款">
          {{ currentDetail.relatedClauses || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="职责描述" :span="2">
          {{ currentDetail.description || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="KPI指标" :span="2" v-if="currentDetail.kpiList?.length">
          <el-tag 
            v-for="(kpi, idx) in currentDetail.kpiList" 
            :key="idx"
            class="kpi-tag-item"
            size="small"
          >
            {{ kpi }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  ArrowLeft, Plus, Grid, Search, RefreshRight,
  View, Edit, Delete, Check, OfficeBuilding, User
} from '@element-plus/icons-vue'

// ========== 类型定义 ==========
interface Responsibility {
  id?: number
  responsibilityName: string
  responsibilityType: string
  description?: string
  departmentId?: number
  departmentName?: string
  personnelId?: number
  personnelName?: string
  basis?: string
  executionFrequency?: string
  kpiList?: string[]
  relatedClauses?: string
  status?: string
  createTime?: string
}

interface MatrixRow {
  responsibility: string
  director: string
  quality: string
  technical: string
  department: string
  inspector: string
}

// ========== 响应式数据 ==========
const searchKeyword = ref('')
const filterType = ref('')
const filterDepartment = ref('')
const filterStatus = ref('')

const responsibilityList = ref<Responsibility[]>([])
const departmentOptions = ref<{ id: number; name: string }[]>([])
const personnelOptions = ref<{ id: number; name: string }[]>([])

const dialogVisible = ref(false)
const dialogTitle = ref('新增质量职责')
const detailVisible = ref(false)
const matrixVisible = ref(false)
const saving = ref(false)
const formRef = ref<FormInstance>()

const kpiInput = ref('')
const currentDetail = ref<Responsibility | null>(null)

const formData = reactive<Responsibility>({
  responsibilityName: '',
  responsibilityType: 'MANAGEMENT',
  description: '',
  departmentId: undefined,
  personnelId: undefined,
  basis: '',
  executionFrequency: 'CONTINUOUS',
  kpiList: [],
  relatedClauses: ''
})

const formRules: FormRules = {
  responsibilityName: [{ required: true, message: '请输入职责名称', trigger: 'blur' }],
  responsibilityType: [{ required: true, message: '请选择职责类型', trigger: 'change' }]
}

// RACI矩阵数据
const matrixData = ref<MatrixRow[]>([
  { responsibility: '质量方针制定', director: 'a', quality: 'r', technical: 'c', department: 'i', inspector: 'i' },
  { responsibility: '方法验证审批', director: 'c', quality: 'c', technical: 'a', department: 'i', inspector: 'r' },
  { responsibility: '内部审核', director: 'c', quality: 'a', technical: 'c', department: 'r', inspector: 'i' },
  { responsibility: '设备校准管理', director: 'i', quality: 'c', technical: 'a', department: 'r', inspector: 'i' },
  { responsibility: '不符合工作处理', director: 'c', quality: 'a', technical: 'c', department: 'r', inspector: 'c' },
  { responsibility: '投诉调查处理', director: 'c', quality: 'r', technical: 'c', department: 'i', inspector: 'i' }
])

// ========== 计算属性 ==========
const statTotal = computed(() => responsibilityList.value.length)
const statManagement = computed(() => responsibilityList.value.filter(r => r.responsibilityType === 'MANAGEMENT').length)
const statTechnical = computed(() => responsibilityList.value.filter(r => r.responsibilityType === 'TECHNICAL').length)
const statQuality = computed(() => responsibilityList.value.filter(r => r.responsibilityType === 'QUALITY').length)
const statSafety = computed(() => responsibilityList.value.filter(r => r.responsibilityType === 'SAFETY').length)
const statUncovered = computed(() => responsibilityList.value.filter(r => r.status === 'PENDING').length)

// ========== 方法 ==========
const getTypeText = (type?: string) => {
  if (!type) return '-'
  const map: Record<string, string> = {
    MANAGEMENT: '管理职责',
    TECHNICAL: '技术职责',
    QUALITY: '质量职责',
    SAFETY: '安全职责',
    ADMIN: '行政职责'
  }
  return map[type] || type
}

const getTypeTagType = (type?: string) => {
  if (!type) return ''
  const map: Record<string, any> = {
    MANAGEMENT: 'primary',
    TECHNICAL: 'success',
    QUALITY: 'warning',
    SAFETY: 'danger',
    ADMIN: 'info'
  }
  return map[type] || ''
}

const getStatusText = (status?: string) => {
  if (!status) return '-'
  const map: Record<string, string> = {
    ACTIVE: '生效中',
    INACTIVE: '已停用',
    PENDING: '待分配'
  }
  return map[status] || status
}

const getStatusType = (status?: string) => {
  if (!status) return ''
  const map: Record<string, any> = {
    ACTIVE: 'success',
    INACTIVE: 'info',
    PENDING: 'warning'
  }
  return map[status] || ''
}

const getFrequencyText = (freq?: string) => {
  if (!freq) return '-'
  const map: Record<string, string> = {
    DAILY: '每日',
    WEEKLY: '每周',
    MONTHLY: '每月',
    QUARTERLY: '每季度',
    ANNUALLY: '每年',
    CONTINUOUS: '持续',
    AS_NEEDED: '按需'
  }
  return map[freq] || freq
}

const loadResponsibilities = () => {
  // 模拟数据
  responsibilityList.value = [
    {
      id: 1,
      responsibilityName: '质量负责人',
      responsibilityType: 'QUALITY',
      description: '负责实验室质量管理体系的建立、实施和持续改进',
      departmentId: 1,
      departmentName: '质量管理部',
      personnelId: 1,
      personnelName: '张三',
      basis: 'CNAS-CL02:2023 5.3',
      executionFrequency: 'CONTINUOUS',
      kpiList: ['体系运行有效性', '不符合项关闭率', '内审完成率'],
      relatedClauses: '5.3.1, 5.3.2',
      status: 'ACTIVE'
    },
    {
      id: 2,
      responsibilityName: '技术负责人',
      responsibilityType: 'TECHNICAL',
      description: '负责实验室技术工作的整体管理，确保技术能力满足要求',
      departmentId: 2,
      departmentName: '检验科',
      personnelId: 2,
      personnelName: '李四',
      basis: 'CNAS-CL02:2023 5.3',
      executionFrequency: 'CONTINUOUS',
      kpiList: ['方法验证完成率', '设备完好率', '技术人员培训率'],
      relatedClauses: '5.3.3',
      status: 'ACTIVE'
    },
    {
      id: 3,
      responsibilityName: '安全管理员',
      responsibilityType: 'SAFETY',
      description: '负责实验室安全管理和生物安全监督',
      departmentId: 3,
      departmentName: '实验室',
      executionFrequency: 'DAILY',
      kpiList: ['安全事故零发生', '安全培训覆盖率'],
      status: 'PENDING'
    },
    {
      id: 4,
      responsibilityName: '设备管理员',
      responsibilityType: 'MANAGEMENT',
      description: '负责设备台账管理和校准计划执行',
      departmentId: 2,
      departmentName: '检验科',
      personnelId: 3,
      personnelName: '王五',
      executionFrequency: 'MONTHLY',
      kpiList: ['设备校准及时率', '设备完好率'],
      status: 'ACTIVE'
    }
  ]
}

const loadDepartments = () => {
  departmentOptions.value = [
    { id: 1, name: '质量管理部' },
    { id: 2, name: '检验科' },
    { id: 3, name: '实验室' },
    { id: 4, name: '行政部' }
  ]
}

const loadPersonnel = () => {
  personnelOptions.value = [
    { id: 1, name: '张三' },
    { id: 2, name: '李四' },
    { id: 3, name: '王五' },
    { id: 4, name: '赵六' }
  ]
}

const resetFilters = () => {
  searchKeyword.value = ''
  filterType.value = ''
  filterDepartment.value = ''
  filterStatus.value = ''
  loadResponsibilities()
}

const filterByType = (type: string) => {
  filterType.value = type
  loadResponsibilities()
}

const filterByStatus = (status: string) => {
  filterStatus.value = status
  loadResponsibilities()
}

const showResponsibilityModal = () => {
  dialogTitle.value = '新增质量职责'
  formData.id = undefined
  formData.responsibilityName = ''
  formData.responsibilityType = 'MANAGEMENT'
  formData.description = ''
  formData.departmentId = undefined
  formData.personnelId = undefined
  formData.basis = ''
  formData.executionFrequency = 'CONTINUOUS'
  formData.kpiList = []
  formData.relatedClauses = ''
  kpiInput.value = ''
  dialogVisible.value = true
}

const editResponsibility = (item: Responsibility) => {
  dialogTitle.value = '编辑质量职责'
  Object.assign(formData, item)
  kpiInput.value = ''
  dialogVisible.value = true
}

const viewResponsibility = (item: Responsibility) => {
  currentDetail.value = item
  detailVisible.value = true
}

const deleteResponsibility = (item: Responsibility) => {
  ElMessageBox.confirm(
    `确定要删除职责"${item.responsibilityName}"吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = responsibilityList.value.findIndex(r => r.id === item.id)
    if (index > -1) {
      responsibilityList.value.splice(index, 1)
      ElMessage.success('删除成功')
      updateStats()
    }
  }).catch(() => {})
}

const showMatrixDialog = () => {
  matrixVisible.value = true
}

const addKpi = () => {
  if (!kpiInput.value.trim()) return
  if (!formData.kpiList) formData.kpiList = []
  if (!formData.kpiList.includes(kpiInput.value.trim())) {
    formData.kpiList.push(kpiInput.value.trim())
  }
  kpiInput.value = ''
}

const removeKpi = (index: number) => {
  formData.kpiList?.splice(index, 1)
}

const saveResponsibility = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) {
      saving.value = true
      setTimeout(() => {
        ElMessage.success(formData.id ? '更新成功' : '新增成功')
        saving.value = false
        dialogVisible.value = false
        loadResponsibilities()
      }, 500)
    }
  })
}

// ========== 生命周期 ==========
onMounted(() => {
  loadResponsibilities()
  loadDepartments()
  loadPersonnel()
})
</script>

<style scoped lang="scss">
// 明亮医疗科技风格配色
$primary: #0077b6;
$primary-light: #00b4d8;
$primary-accent: #48cae4;
$bg-color: #f0f5f9;

.quality-responsibility-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);

  .page-header {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 50%, #48cae4 100%);
    border-bottom: none;
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4px 20px rgba(0, 119, 182, 0.3);
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -10%;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);
      border-radius: 50%;
      pointer-events: none;
    }

    .header-left {
      position: relative;
      z-index: 1;

      h3 {
        margin: 0;
        font-weight: 600;
        font-size: 1.6rem;
        display: flex;
        align-items: center;
        gap: 10px;
        text-shadow: 0 2px 4px rgba(0,0,0,0.1);
      }

      p {
        margin: 0.5rem 0 0 0;
        opacity: 0.95;
        font-size: 0.95rem;
        font-weight: 400;
        letter-spacing: 0.3px;
      }
    }

    .header-icon {
      font-size: 1.6rem;
      filter: drop-shadow(0 2px 2px rgba(0,0,0,0.1));
    }
  }

  .btn-outline-light {
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.9);
    color: #0077b6;
    font-weight: 500;

    &:hover {
      background: white;
      color: #005a8c;
      border-color: white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
  }

  .btn-outline-info {
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.9);
    color: #0077b6;
    font-weight: 500;

    &:hover {
      background: white;
      color: #005a8c;
      border-color: white;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
  }

  .btn-primary-custom {
    background: #004d7a;
    color: white;
    border: 1px solid #004d7a;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);

    &:hover {
      background: #003d5c;
      border-color: #003d5c;
      transform: translateY(-2px);
      box-shadow: 0 6px 16px rgba(0,0,0,0.25);
    }
  }

  .content-wrapper {
    padding: 1.5rem;
    max-width: 1600px;
    margin: 0 auto;
  }

  .stat-row {
    margin-bottom: 1.5rem;
  }

  .stat-card {
    background: white;
    border-radius: 16px;
    padding: 1.5rem;
    border: 1px solid rgba(0, 119, 182, 0.08);
    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.06);
    transition: all 0.3s ease;
    cursor: pointer;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: linear-gradient(90deg, #0077b6 0%, #00b4d8 100%);
    }

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 119, 182, 0.12);
      border-color: rgba(0, 119, 182, 0.15);
    }

    &.border-info::before {
      background: linear-gradient(90deg, #00b4d8 0%, #48cae4 100%);
    }

    &.border-success::before {
      background: linear-gradient(90deg, #00b894 0%, #00d4aa 100%);
    }

    &.border-warning::before {
      background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
    }

    &.border-danger::before {
      background: linear-gradient(90deg, #ef4444 0%, #f87171 100%);
    }
  }

  .stat-value {
    font-size: 2.2rem;
    font-weight: 700;
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .stat-label {
    color: #64748b;
    font-size: 0.9rem;
    margin-top: 0.5rem;
    font-weight: 500;
  }

  .filter-bar {
    background: white;
    padding: 1.25rem;
    border-radius: 16px;
    margin-bottom: 1.5rem;
    border: 1px solid rgba(0, 119, 182, 0.08);
    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.04);
  }

  .responsibility-cards {
    .card-col {
      margin-bottom: 1rem;
    }

    .responsibility-card {
      border-radius: 16px;
      border: 1px solid rgba(0, 119, 182, 0.08);
      box-shadow: 0 4px 12px rgba(0, 119, 182, 0.05);
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 119, 182, 0.12);
        border-color: rgba(0, 119, 182, 0.15);
      }

      :deep(.el-card__header) {
        background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
        border-bottom: 1px solid rgba(0, 119, 182, 0.1);
        border-radius: 16px 16px 0 0;
      }

      &.type-MANAGEMENT { border-left: 4px solid #0077b6; }
      &.type-TECHNICAL { border-left: 4px solid #00b894; }
      &.type-QUALITY { border-left: 4px solid #f59e0b; }
      &.type-SAFETY { border-left: 4px solid #ef4444; }
      &.type-ADMIN { border-left: 4px solid #64748b; }

      .card-content {
        .card-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;

          .responsibility-name {
            margin: 0;
            font-size: 1.1rem;
            font-weight: 600;
          }
        }

        .responsibility-desc {
          color: #666;
          font-size: 0.875rem;
          margin-bottom: 0.75rem;
          min-height: 2.5rem;
        }

        .responsibility-meta {
          display: flex;
          gap: 1rem;
          margin-bottom: 0.75rem;
          font-size: 0.8rem;
          color: #666;

          span {
            display: flex;
            align-items: center;
            gap: 0.25rem;
          }
        }

        .responsibility-kpi {
          margin-bottom: 0.75rem;

          .kpi-tag {
            margin: 2px;
          }

          .more-kpi {
            font-size: 0.75rem;
            color: #999;
          }
        }

        .card-footer-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 0.75rem;
          border-top: 1px solid #e9ecef;

          .card-actions {
            display: flex;
            gap: 0.5rem;

            // 查看按钮 - 蓝色实体按钮
            .btn-view {
              background: #ffffff !important;
              border: 1px solid #0077b6 !important;
              color: #0077b6 !important;
              font-weight: 500;
              
              &:hover {
                background: #e6f4f9 !important;
              }
            }

            // 编辑按钮 - 深蓝实体按钮
            .btn-edit {
              background: #0077b6 !important;
              border: 1px solid #0077b6 !important;
              color: #ffffff !important;
              font-weight: 500;
              
              &:hover {
                background: #005a8c !important;
                border-color: #005a8c !important;
              }
            }

            // 删除按钮 - 红色实体按钮
            .btn-delete {
              background: #dc3545 !important;
              border: 1px solid #dc3545 !important;
              color: #ffffff !important;
              font-weight: 500;
              
              &:hover {
                background: #c82333 !important;
                border-color: #c82333 !important;
              }
            }
          }
        }
      }
    }
  }

  .kpi-input-wrapper {
    margin-bottom: 0.5rem;
  }

  .kpi-tags {
    .kpi-tag-item {
      margin: 4px;
    }
  }

  .raci-legend {
    margin-top: 1rem;
    text-align: center;
  }

  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    color: white;
    padding: 16px 20px;
    margin-right: 0;

    .el-dialog__title {
      color: white;
      font-weight: 600;
    }
  }

  :deep(.el-dialog__headerbtn) {
    top: 16px;
    right: 16px;
    width: 32px;
    height: 32px;
    
    .el-dialog__close {
      color: white;
      font-size: 18px;
      font-weight: bold;
      
      &:hover {
        color: #f0f0f0;
        transform: scale(1.1);
      }
    }
  }

  :deep(.el-button--primary) {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    border: none;
    box-shadow: 0 2px 8px rgba(0, 119, 182, 0.3);

    &:hover {
      background: linear-gradient(135deg, #005a8d 0%, #0077b6 100%);
      box-shadow: 0 4px 12px rgba(0, 119, 182, 0.4);
    }
  }

  :deep(.raci-r) {
    color: #0077b6;
    font-weight: bold;
  }

  :deep(.raci-a) {
    color: #ef4444;
    font-weight: bold;
  }

  :deep(.raci-c) {
    color: #f59e0b;
    font-weight: bold;
  }

  :deep(.raci-i) {
    color: #64748b;
    font-weight: bold;
  }
}
</style>
