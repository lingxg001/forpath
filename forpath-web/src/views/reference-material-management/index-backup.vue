<template>
  <div class="reference-material-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><Box /></el-icon>参考物质管理</h3>
        <p>CNAS-CL02:2023 Clause 6.5 计量溯源</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-primary-custom" @click="showAddModal">
          <el-icon><Plus /></el-icon> 新增参考物质
        </el-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statTotal }}</div>
                <div class="stat-label">参考物质总数</div>
              </div>
              <el-icon class="stat-icon bg-primary"><Box /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statActive }}</div>
                <div class="stat-label">在用</div>
              </div>
              <el-icon class="stat-icon bg-success"><Check /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statExpiring }}</div>
                <div class="stat-label">即将过期</div>
              </div>
              <el-icon class="stat-icon bg-warning"><Clock /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statExpired }}</div>
                <div class="stat-label">已过期</div>
              </div>
              <el-icon class="stat-icon bg-danger"><Warning /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16" align="middle">
          <el-col :span="6">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索编号/名称/检测项"
              clearable
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.type" placeholder="所有类型" clearable style="width: 100%">
              <el-option label="标准物质" value="STANDARD" />
              <el-option label="质控品" value="QC" />
              <el-option label="校准品" value="CALIBRATION" />
              <el-option label="参考物质" value="REFERENCE" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="所有状态" clearable style="width: 100%">
              <el-option label="在用" value="ACTIVE" />
              <el-option label="停用" value="INACTIVE" />
              <el-option label="即将过期" value="EXPIRING_SOON" />
              <el-option label="已过期" value="EXPIRED" />
            </el-select>
          </el-col>
          <el-col :span="10">
            <el-button type="primary" @click="loadMaterials">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilters">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="table-header">
            <span><el-icon><List /></el-icon> 参考物质列表</span>
            <el-button size="small" @click="loadMaterials">
              <el-icon><RefreshRight /></el-icon> 刷新
            </el-button>
          </div>
        </template>

        <el-table
          :data="materialList"
          v-loading="loading"
          stripe
          class="material-table"
        >
          <el-table-column prop="code" label="编号" min-width="120" />
          <el-table-column prop="name" label="名称" min-width="150" />
          <el-table-column prop="type" label="类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getTypeTagType(row.type)" size="small">
                {{ getTypeText(row.type) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="testItems" label="检测项目" min-width="150" />
          <el-table-column prop="assignedValue" label="赋值" width="120">
            <template #default="{ row }">
              <span class="assigned-value">{{ row.assignedValue }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="uncertainty" label="不确定度" width="120">
            <template #default="{ row }">
              <span class="uncertainty-value">{{ row.uncertainty }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="expiryDate" label="有效期" width="120">
            <template #default="{ row }">
              <span :class="getExpiryClass(row.expiryDate)">{{ row.expiryDate }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusTagType(row.status)" size="small" effect="light">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewMaterial(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button link type="primary" @click="editMaterial(row)">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="编号" prop="code">
              <el-input v-model="formData.code" placeholder="如：RM-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="名称" prop="name">
              <el-input v-model="formData.name" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="类型" prop="type">
              <el-select v-model="formData.type" placeholder="请选择" style="width: 100%">
                <el-option label="标准物质" value="STANDARD" />
                <el-option label="质控品" value="QC" />
                <el-option label="校准品" value="CALIBRATION" />
                <el-option label="参考物质" value="REFERENCE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌/供应商">
              <el-input v-model="formData.supplier" placeholder="如：伯乐、朗道等" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="批号">
              <el-input v-model="formData.batchNumber" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格">
              <el-input v-model="formData.specification" placeholder="如：10mL×6" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="检测项目" prop="testItems">
          <el-input v-model="formData.testItems" placeholder="如：ALT、AST、TP" />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="赋值" prop="assignedValue">
              <el-input v-model="formData.assignedValue" placeholder="如：45.2 U/L" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="不确定度" prop="uncertainty">
              <el-input v-model="formData.uncertainty" placeholder="如：±1.5 U/L 或 3.2%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="有效期" prop="expiryDate">
              <el-date-picker
                v-model="formData.expiryDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option label="在用" value="ACTIVE" />
                <el-option label="停用" value="INACTIVE" />
                <el-option label="即将过期" value="EXPIRING_SOON" />
                <el-option label="已过期" value="EXPIRED" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="存放位置">
              <el-input v-model="formData.storageLocation" placeholder="如：2-8°C冰箱 A3" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="溯源证书编号">
              <el-input v-model="formData.traceabilityCertNo" placeholder="如有" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="溯源信息">
          <el-input
            v-model="formData.traceabilityInfo"
            type="textarea"
            :rows="2"
            placeholder="溯源至国家标准或国际参考物质的说明"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input v-model="formData.remarks" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveMaterial" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="参考物质详情"
      width="700px"
    >
      <el-descriptions :column="2" border v-if="currentMaterial">
        <el-descriptions-item label="编号">{{ currentMaterial.code }}</el-descriptions-item>
        <el-descriptions-item label="名称">{{ currentMaterial.name }}</el-descriptions-item>
        <el-descriptions-item label="类型">
          <el-tag :type="getTypeTagType(currentMaterial.type)" size="small">
            {{ getTypeText(currentMaterial.type) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentMaterial.status)" size="small">
            {{ getStatusText(currentMaterial.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="品牌/供应商">{{ currentMaterial.supplier || '-' }}</el-descriptions-item>
        <el-descriptions-item label="批号">{{ currentMaterial.batchNumber || '-' }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ currentMaterial.specification || '-' }}</el-descriptions-item>
        <el-descriptions-item label="存放位置">{{ currentMaterial.storageLocation || '-' }}</el-descriptions-item>
        <el-descriptions-item label="检测项目" :span="2">{{ currentMaterial.testItems }}</el-descriptions-item>
        <el-descriptions-item label="赋值">
          <span class="assigned-value">{{ currentMaterial.assignedValue }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="不确定度">
          <span class="uncertainty-value">{{ currentMaterial.uncertainty }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="有效期">
          <span :class="getExpiryClass(currentMaterial.expiryDate)">{{ currentMaterial.expiryDate }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="溯源证书编号">{{ currentMaterial.traceabilityCertNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="溯源信息" :span="2">{{ currentMaterial.traceabilityInfo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentMaterial.remarks || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Box, ArrowLeft, Plus, Search, RefreshRight, List,
  Check, Clock, Warning, View, Edit
} from '@element-plus/icons-vue'

const router = useRouter()

// ========== 类型定义 ==========
interface ReferenceMaterial {
  id?: number
  code: string
  name: string
  type: string
  supplier?: string
  batchNumber?: string
  specification?: string
  testItems: string
  assignedValue: string
  uncertainty: string
  expiryDate: string
  status: string
  storageLocation?: string
  traceabilityCertNo?: string
  traceabilityInfo?: string
  remarks?: string
}

// ========== 响应式数据 ==========
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const dialogTitle = ref('新增参考物质')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const materialList = ref<ReferenceMaterial[]>([])
const currentMaterial = ref<ReferenceMaterial | null>(null)
const formRef = ref<FormInstance>()

// 搜索表单
const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

// 表单数据
const formData = reactive<ReferenceMaterial>({
  code: '',
  name: '',
  type: '',
  supplier: '',
  batchNumber: '',
  specification: '',
  testItems: '',
  assignedValue: '',
  uncertainty: '',
  expiryDate: '',
  status: 'ACTIVE',
  storageLocation: '',
  traceabilityCertNo: '',
  traceabilityInfo: '',
  remarks: ''
})

// 表单验证规则
const formRules: FormRules = {
  code: [{ required: true, message: '请输入编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  testItems: [{ required: true, message: '请输入检测项目', trigger: 'blur' }],
  assignedValue: [{ required: true, message: '请输入赋值', trigger: 'blur' }],
  uncertainty: [{ required: true, message: '请输入不确定度', trigger: 'blur' }],
  expiryDate: [{ required: true, message: '请选择有效期', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// Mock数据
const USE_MOCK = true
let mockMaterials: ReferenceMaterial[] = []

// ========== 计算属性 ==========
const statTotal = computed(() => materialList.value.length)
const statActive = computed(() => materialList.value.filter(m => m.status === 'ACTIVE').length)
const statExpiring = computed(() => materialList.value.filter(m => m.status === 'EXPIRING_SOON').length)
const statExpired = computed(() => materialList.value.filter(m => m.status === 'EXPIRED').length)

// ========== 方法 ==========
const initMockData = () => {
  const saved = localStorage.getItem('mockReferenceMaterials')
  if (saved) {
    mockMaterials = JSON.parse(saved)
  } else {
    mockMaterials = [
      {
        id: 1,
        code: 'RM-2024-001',
        name: '伯乐质控血清水平1',
        type: 'QC',
        supplier: '伯乐',
        batchNumber: 'LOT202401',
        specification: '10mL×6',
        testItems: 'ALT, AST, TP, ALB',
        assignedValue: '45.2 U/L',
        uncertainty: '±1.5 U/L',
        expiryDate: '2025-06-30',
        status: 'ACTIVE',
        storageLocation: '2-8°C冰箱 A3',
        traceabilityCertNo: 'NIM-RM-2024-001'
      },
      {
        id: 2,
        code: 'RM-2024-002',
        name: '朗道校准品',
        type: 'CALIBRATION',
        supplier: '朗道',
        batchNumber: 'LOT202402',
        testItems: 'GLU, CHOL, TG',
        assignedValue: '5.2 mmol/L',
        uncertainty: '±0.15 mmol/L',
        expiryDate: '2024-12-31',
        status: 'EXPIRING_SOON',
        storageLocation: '-20°C冰箱 B1'
      },
      {
        id: 3,
        code: 'RM-2023-015',
        name: '标准物质CRP',
        type: 'STANDARD',
        supplier: '国家标准物质中心',
        batchNumber: 'GBW202301',
        testItems: 'CRP',
        assignedValue: '10.5 mg/L',
        uncertainty: '±0.3 mg/L',
        expiryDate: '2024-03-15',
        status: 'EXPIRED',
        storageLocation: '2-8°C冰箱 A1'
      }
    ]
    localStorage.setItem('mockReferenceMaterials', JSON.stringify(mockMaterials))
  }
}

const loadMaterials = async () => {
  loading.value = true
  try {
    if (USE_MOCK) {
      let filtered = [...mockMaterials]

      if (searchForm.keyword) {
        const keyword = searchForm.keyword.toLowerCase()
        filtered = filtered.filter(m =>
          m.code.toLowerCase().includes(keyword) ||
          m.name.toLowerCase().includes(keyword) ||
          m.testItems.toLowerCase().includes(keyword)
        )
      }

      if (searchForm.type) {
        filtered = filtered.filter(m => m.type === searchForm.type)
      }

      if (searchForm.status) {
        filtered = filtered.filter(m => m.status === searchForm.status)
      }

      materialList.value = filtered
      total.value = filtered.length
      loading.value = false
      return
    }

    // 真实API调用
    const response = await fetch('/api/reference-materials', {
      credentials: 'include'
    })
    const data = await response.json()
    if (data.code === 0) {
      materialList.value = data.data
      total.value = data.total
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

const resetFilters = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  loadMaterials()
}

const showAddModal = () => {
  dialogTitle.value = '新增参考物质'
  Object.assign(formData, {
    id: undefined,
    code: '',
    name: '',
    type: '',
    supplier: '',
    batchNumber: '',
    specification: '',
    testItems: '',
    assignedValue: '',
    uncertainty: '',
    expiryDate: '',
    status: 'ACTIVE',
    storageLocation: '',
    traceabilityCertNo: '',
    traceabilityInfo: '',
    remarks: ''
  })
  dialogVisible.value = true
}

const editMaterial = (row: ReferenceMaterial) => {
  dialogTitle.value = '编辑参考物质'
  Object.assign(formData, row)
  dialogVisible.value = true
}

const viewMaterial = (row: ReferenceMaterial) => {
  currentMaterial.value = row
  detailVisible.value = true
}

const saveMaterial = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    if (USE_MOCK) {
      if (formData.id) {
        const index = mockMaterials.findIndex(m => m.id === formData.id)
        if (index !== -1) {
          mockMaterials[index] = { ...formData }
        }
      } else {
        const newId = Date.now()
        mockMaterials.push({ ...formData, id: newId })
      }
      localStorage.setItem('mockReferenceMaterials', JSON.stringify(mockMaterials))
      ElMessage.success(formData.id ? '更新成功' : '新增成功')
      dialogVisible.value = false
      loadMaterials()
      return
    }

    // 真实API调用
    const url = formData.id ? `/api/reference-materials/${formData.id}` : '/api/reference-materials'
    const method = formData.id ? 'PUT' : 'POST'
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(formData)
    })
    const data = await response.json()
    if (data.code === 0) {
      ElMessage.success(formData.id ? '更新成功' : '新增成功')
      dialogVisible.value = false
      loadMaterials()
    } else {
      ElMessage.error(data.message || '保存失败')
    }
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadMaterials()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadMaterials()
}

const goBack = () => {
  router.back()
}

// 类型文本映射
const getTypeText = (type: string) => {
  const map: Record<string, string> = {
    STANDARD: '标准物质',
    QC: '质控品',
    CALIBRATION: '校准品',
    REFERENCE: '参考物质'
  }
  return map[type] || type
}

const getTypeTagType = (type: string) => {
  const map: Record<string, any> = {
    STANDARD: 'success',
    QC: 'primary',
    CALIBRATION: 'warning',
    REFERENCE: 'info'
  }
  return map[type] || ''
}

// 状态文本映射
const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    ACTIVE: '在用',
    INACTIVE: '停用',
    EXPIRING_SOON: '即将过期',
    EXPIRED: '已过期'
  }
  return map[status] || status
}

const getStatusTagType = (status: string) => {
  const map: Record<string, any> = {
    ACTIVE: 'success',
    INACTIVE: 'info',
    EXPIRING_SOON: 'warning',
    EXPIRED: 'danger'
  }
  return map[status] || ''
}

// 有效期样式
const getExpiryClass = (expiryDate: string) => {
  if (!expiryDate) return ''
  const expiry = new Date(expiryDate)
  const now = new Date()
  const warningDate = new Date()
  warningDate.setDate(warningDate.getDate() + 90)

  if (expiry < now) return 'expiry-expired'
  if (expiry < warningDate) return 'expiry-warning'
  return 'expiry-ok'
}

// ========== 生命周期 ==========
onMounted(() => {
  initMockData()
  loadMaterials()
})
</script>

<style scoped lang="scss">
// 紫色主题配色（与Tomcat一致）
$primary-color: #667eea;
$primary-dark: #6b46c1;
$primary-light: #ede9fe;
$bg-color: #f8fafc;

.reference-material-page {
  min-height: 100vh;
  background: $bg-color;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 1.5rem;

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

    .btn-outline-light {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.5);
      color: white;

      &:hover {
        background: rgba(255, 255, 255, 0.9);
        color: $primary-dark;
      }
    }

    .btn-primary-custom {
      background: white;
      border-color: white;
      color: $primary-dark;

      &:hover {
        background: rgba(255, 255, 255, 0.9);
      }
    }
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem;
}

// 统计卡片
.stat-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border-left: 4px solid $primary-color;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);

  &.border-success {
    border-left-color: #22c55e;
  }

  &.border-warning {
    border-left-color: #f59e0b;
  }

  &.border-danger {
    border-left-color: #ef4444;
  }

  .stat-content {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .stat-info {
      .stat-value {
        font-size: 2rem;
        font-weight: 700;
        color: #1e293b;
        margin-bottom: 0.25rem;
      }

      .stat-label {
        color: #6c757d;
        font-size: 0.875rem;
      }
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;

      &.bg-primary {
        background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
        color: white;
      }

      &.bg-success {
        background: #22c55e;
        color: white;
      }

      &.bg-warning {
        background: #f59e0b;
        color: white;
      }

      &.bg-danger {
        background: #ef4444;
        color: white;
      }
    }
  }
}

// 筛选卡片
.filter-card {
  margin-bottom: 1.5rem;
  background: white;
  border-radius: 12px;

  :deep(.el-card__body) {
    padding: 1rem;
  }
}

// 表格卡片
.table-card {
  background: white;
  border-radius: 12px;

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    background: #f8f9fa;
    border-bottom: 1px solid #e9ecef;
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: #495057;

    .el-icon {
      margin-right: 8px;
    }
  }
}

// 表格样式
.material-table {
  :deep(thead th) {
    background: #f8f9fa;
    font-weight: 600;
    color: #495057;
    border-bottom: 2px solid #dee2e6;
  }

  :deep(tbody td) {
    padding: 0.75rem 1rem;
  }

  .assigned-value {
    font-family: 'Consolas', monospace;
    font-weight: 600;
  }

  .uncertainty-value {
    font-family: 'Consolas', monospace;
    color: #0369a1;
    font-weight: 500;
  }

  .expiry-expired {
    color: #dc2626;
    font-weight: 600;
  }

  .expiry-warning {
    color: #d97706;
    font-weight: 600;
  }

  .expiry-ok {
    color: #16a34a;
  }
}

// 分页
.pagination-wrapper {
  padding-top: 1rem;
  display: flex;
  justify-content: flex-end;
}

// Element Plus 样式覆盖
:deep(.el-dialog__header) {
  border-bottom: 1px solid #e9ecef;
  margin-right: 0;
  padding: 1rem 1.25rem;

  .el-dialog__title {
    font-weight: 600;
  }
}

:deep(.el-dialog__footer) {
  border-top: 1px solid #e9ecef;
  padding: 1rem 1.25rem;
}
</style>
