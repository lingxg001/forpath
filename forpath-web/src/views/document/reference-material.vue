<template>
  <div class="reference-material-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><i class="el-icon-box"></i> 参考物质管理</h3>
        <p class="sub-title">CNAS-CL02:2023 Clause 6.5 计量溯源</p>
      </div>
      <el-button type="primary" @click="openAddModal">
        <i class="el-icon-plus"></i> 新增参考物质
      </el-button>
    </div>

    <!-- 内容区域 -->
    <div class="content-area">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6">
          <div class="stat-card stat-card-primary">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.total }}</div>
                <div class="stat-label">参考物质总数</div>
              </div>
              <i class="el-icon-box stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-success">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.active }}</div>
                <div class="stat-label">在用</div>
              </div>
              <i class="el-icon-check stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-warning">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.expiringSoon }}</div>
                <div class="stat-label">即将过期</div>
              </div>
              <i class="el-icon-time stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-danger">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.expired }}</div>
                <div class="stat-label">已过期</div>
              </div>
              <i class="el-icon-warning stat-icon"></i>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16" align="middle">
          <el-col :span="6">
            <el-input
              v-model="filters.keyword"
              placeholder="搜索编号/名称/检测项"
              clearable
              @keyup.enter="loadReferenceMaterials"
            />
          </el-col>
          <el-col :span="4">
            <el-select v-model="filters.type" placeholder="所有类型" clearable>
              <el-option
                v-for="(label, value) in materialTypes"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="filters.status" placeholder="所有状态" clearable>
              <el-option
                v-for="(label, value) in materialStatuses"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" @click="loadReferenceMaterials">
              <i class="el-icon-search"></i> 查询
            </el-button>
            <el-button @click="resetFilters">
              <i class="el-icon-circle-close"></i> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 参考物质列表 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span><i class="el-icon-list"></i> 参考物质列表</span>
            <el-button type="text" @click="loadReferenceMaterials">
              <i class="el-icon-refresh"></i> 刷新
            </el-button>
          </div>
        </template>

        <el-table
          :data="materialList"
          v-loading="loading"
          stripe
          style="width: 100%"
        >
          <el-table-column prop="materialCode" label="编号" min-width="120">
            <template #default="{ row }">
              <code class="code-text">{{ row.materialCode }}</code>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="名称" min-width="150">
            <template #default="{ row }">
              <strong>{{ row.name }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" min-width="100">
            <template #default="{ row }">
              {{ materialTypes[row.type] || row.type }}
            </template>
          </el-table-column>
          <el-table-column prop="testItems" label="检测项目" min-width="120">
            <template #default="{ row }">
              {{ row.testItems || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="assignedValue" label="赋值" min-width="100">
            <template #default="{ row }">
              <span class="assigned-value">{{ row.assignedValue || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="uncertainty" label="不确定度" min-width="120">
            <template #default="{ row }">
              <span class="uncertainty-value">{{ row.uncertainty || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="expiryDate" label="有效期" min-width="140">
            <template #default="{ row }">
              <span v-if="row.expiryDate">
                {{ row.expiryDate }}
                <el-tag
                  v-if="getDaysUntilExpiry(row.expiryDate) < 0"
                  type="danger"
                  size="mini"
                >
                  已过期{{ Math.abs(getDaysUntilExpiry(row.expiryDate)) }}天
                </el-tag>
                <el-tag
                  v-else-if="getDaysUntilExpiry(row.expiryDate) <= 30"
                  type="warning"
                  size="mini"
                >
                  剩{{ getDaysUntilExpiry(row.expiryDate) }}天
                </el-tag>
              </span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="90">
            <template #default="{ row }">
              <span :class="['status-badge', `status-${row.status?.toLowerCase().replace('_', '-')}`]">
                {{ materialStatuses[row.status] || row.status }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="120">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="mini"
                plain
                @click="editMaterial(row)"
              >
                <i class="el-icon-edit"></i>
              </el-button>
              <el-button
                type="danger"
                size="mini"
                plain
                @click="deleteMaterial(row)"
              >
                <i class="el-icon-delete"></i>
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.size"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑参考物质弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="material-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="编号" prop="materialCode">
              <el-input
                v-model="formData.materialCode"
                placeholder="如：RM-2024-001"
              />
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
                <el-option
                  v-for="(label, value) in materialTypes"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌/供应商">
              <el-input
                v-model="formData.supplier"
                placeholder="如：伯乐、朗道等"
              />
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
              <el-input
                v-model="formData.specification"
                placeholder="如：10mL×6"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="检测项目" prop="testItems">
          <el-input
            v-model="formData.testItems"
            placeholder="如：ALT、AST、TP"
          />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="赋值" prop="assignedValue">
              <el-input
                v-model="formData.assignedValue"
                placeholder="如：45.2 U/L"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="不确定度" prop="uncertainty">
              <el-input
                v-model="formData.uncertainty"
                placeholder="如：±1.5 U/L 或 3.2%"
              />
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
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="(label, value) in materialStatuses"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="存放位置">
              <el-input
                v-model="formData.storageLocation"
                placeholder="如：2-8°C冰箱 A3"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="溯源证书编号">
              <el-input
                v-model="formData.traceabilityCertNo"
                placeholder="如有"
              />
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
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveMaterial">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 类型定义
interface ReferenceMaterial {
  id?: number
  materialCode: string
  name: string
  type: string
  supplier?: string
  batchNumber?: string
  specification?: string
  testItems?: string
  assignedValue?: string
  uncertainty?: string
  expiryDate?: string
  status: string
  storageLocation?: string
  traceabilityCertNo?: string
  traceabilityInfo?: string
  remarks?: string
}

interface Statistics {
  total: number
  active: number
  expiringSoon: number
  expired: number
}

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增参考物质')
const formRef = ref<any>(null)

const materialList = ref<ReferenceMaterial[]>([])
const currentMaterialId = ref<number | null>(null)

const statistics = reactive<Statistics>({
  total: 0,
  active: 0,
  expiringSoon: 0,
  expired: 0
})

const filters = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 枚举值
const materialTypes: Record<string, string> = {
  'STANDARD_SLIDE': '标准片',
  'CONTROL_MATERIAL': '质控品',
  'STANDARD_SUBSTANCE': '标准物质',
  'REFERENCE_MATERIAL': '参考物质',
  'QC_SAMPLE': '质控样本'
}

const materialStatuses: Record<string, string> = {
  'ACTIVE': '在用',
  'INACTIVE': '停用',
  'EXPIRING_SOON': '即将过期',
  'EXPIRED': '已过期'
}

// 表单数据
const formData = reactive<ReferenceMaterial>({
  materialCode: '',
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
const formRules = {
  materialCode: [{ required: true, message: '请输入编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  testItems: [{ required: true, message: '请输入检测项目', trigger: 'blur' }],
  assignedValue: [{ required: true, message: '请输入赋值', trigger: 'blur' }],
  uncertainty: [{ required: true, message: '请输入不确定度', trigger: 'blur' }],
  expiryDate: [{ required: true, message: '请选择有效期', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 计算剩余天数
const getDaysUntilExpiry = (expiryDate: string): number => {
  const expiry = new Date(expiryDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  expiry.setHours(0, 0, 0, 0)
  return Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

// 加载参考物质列表
const loadReferenceMaterials = async () => {
  loading.value = true
  try {
    // TODO: 替换为实际API调用
    // const params = {
    //   page: pagination.page - 1,
    //   size: pagination.size,
    //   keyword: filters.keyword,
    //   type: filters.type,
    //   status: filters.status
    // }
    // const res = await fetch('/api/reference-materials?' + new URLSearchParams(params))
    // const result = await res.json()
    
    // 模拟数据
    const mockData: ReferenceMaterial[] = [
      { 
        id: 1, 
        materialCode: 'RM-2025-001', 
        name: 'HE染色标准片', 
        type: 'STANDARD_SLIDE', 
        testItems: '染色质量控制', 
        assignedValue: '合格', 
        uncertainty: '±2%', 
        expiryDate: '2026-03-15', 
        status: 'ACTIVE', 
        batchNumber: '202503A', 
        supplier: 'XX生物技术公司' 
      },
      { 
        id: 2, 
        materialCode: 'RM-2025-002', 
        name: '免疫组化阳性对照', 
        type: 'CONTROL_MATERIAL', 
        testItems: '免疫组化染色', 
        assignedValue: '阳性', 
        uncertainty: '±5%', 
        expiryDate: '2025-08-20', 
        status: 'ACTIVE', 
        batchNumber: 'ICH-2408', 
        supplier: 'ABC生物' 
      },
      { 
        id: 3, 
        materialCode: 'RM-2024-015', 
        name: '特殊染色标准品', 
        type: 'STANDARD_SUBSTANCE', 
        testItems: 'PAS染色', 
        assignedValue: '阳性', 
        uncertainty: '±3%', 
        expiryDate: '2025-04-10', 
        status: 'EXPIRING_SOON', 
        batchNumber: 'SS-2024-15', 
        supplier: '标准物质中心' 
      }
    ]
    
    materialList.value = mockData
    pagination.total = mockData.length
  } catch (error) {
    ElMessage.error('加载参考物质列表失败')
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStatistics = () => {
  // TODO: 替换为实际API调用
  // const res = await fetch('/api/reference-materials/statistics')
  // const result = await res.json()
  
  // 模拟统计数据
  statistics.total = 3
  statistics.active = 2
  statistics.expiringSoon = 1
  statistics.expired = 0
}

// 重置筛选条件
const resetFilters = () => {
  filters.keyword = ''
  filters.type = ''
  filters.status = ''
  pagination.page = 1
  loadReferenceMaterials()
}

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.size = size
  loadReferenceMaterials()
}

const handlePageChange = (page: number) => {
  pagination.page = page
  loadReferenceMaterials()
}

// 打开新增弹窗
const openAddModal = () => {
  currentMaterialId.value = null
  dialogTitle.value = '新增参考物质'
  resetForm()
  dialogVisible.value = true
}

// 打开编辑弹窗
const editMaterial = (row: ReferenceMaterial) => {
  currentMaterialId.value = row.id || null
  dialogTitle.value = '编辑参考物质'
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    materialCode: '',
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
}

// 保存参考物质
const saveMaterial = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  try {
    // TODO: 替换为实际API调用
    // const url = currentMaterialId.value 
    //   ? `/api/reference-materials/${currentMaterialId.value}`
    //   : '/api/reference-materials'
    // const method = currentMaterialId.value ? 'PUT' : 'POST'
    // await fetch(url, {
    //   method,
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(formData)
    // })
    
    ElMessage.success(currentMaterialId.value ? '更新成功' : '保存成功')
    dialogVisible.value = false
    loadReferenceMaterials()
    loadStatistics()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

// 删除参考物质
const deleteMaterial = async (_row: ReferenceMaterial) => {
  try {
    await ElMessageBox.confirm('确定要删除该参考物质吗？', '确认删除', {
      type: 'warning'
    })
    
    // TODO: 替换为实际API调用
    // await fetch(`/api/reference-materials/${row.id}`, { method: 'DELETE' })
    
    ElMessage.success('删除成功')
    loadReferenceMaterials()
    loadStatistics()
  } catch (error) {
    // 用户取消删除
  }
}

// 初始化
onMounted(() => {
  loadReferenceMaterials()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #0ea5e9;
$primary-dark: #0284c7;
$bg-color: #f8fafc;

.reference-material-page {
  min-height: 100vh;
  background-color: $bg-color;
}

// 页面头部 - 天蓝色渐变背景
.page-header {
  background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 600;
    color: white;

    i {
      margin-right: 0.5rem;
      color: white;
    }
  }

  .sub-title {
    margin: 0.25rem 0 0 0;
    opacity: 0.75;
    font-size: 0.875rem;
    color: white;
  }
}

// 按钮颜色覆盖
:deep(.el-button--primary) {
  background-color: #0ea5e9;
  border-color: #0ea5e9;
  
  &:hover,
  &:focus {
    background-color: #0284c7;
    border-color: #0284c7;
  }
}

:deep(.el-button--primary.is-plain) {
  color: #0ea5e9;
  border-color: #0ea5e9;
  background-color: transparent;
  
  &:hover,
  &:focus {
    color: white;
    background-color: #0ea5e9;
    border-color: #0ea5e9;
  }
}

:deep(.el-button--text) {
  color: #0ea5e9;
  
  &:hover,
  &:focus {
    color: #0284c7;
  }
}

:deep(.el-pagination.is-background .el-pager li:not(.disabled).active) {
  background-color: #0ea5e9;
}

:deep(.el-pagination.is-background .el-pager li:not(.disabled):hover) {
  color: #0ea5e9;
}

// 内容区域
.content-area {
  padding: 1.5rem;
}

// 统计卡片 - 白色背景，圆角12px
.stat-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #0ea5e9;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  color: #64748b;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.stat-icon {
  font-size: 2.5rem;
  opacity: 0.3;
}

// 筛选卡片 - 白色背景，圆角12px
.filter-card {
  margin-bottom: 1.5rem;
  background: white;
  border-radius: 12px;
  
  :deep(.el-card__body) {
    background: white;
  }
}

// 表格卡片 - 白色背景，圆角12px
.table-card {
  background: white;
  border-radius: 12px;
  
  :deep(.el-card__header) {
    background: white;
    border-radius: 12px 12px 0 0;
  }
  
  :deep(.el-card__body) {
    background: white;
    border-radius: 0 0 12px 12px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;

    i {
      margin-right: 0.5rem;
    }
  }
}

// 代码文本
.code-text {
  font-family: 'Consolas', 'Monaco', monospace;
  background-color: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 0.875rem;
}

// 赋值样式
.assigned-value {
  font-family: 'Consolas', 'Monaco', monospace;
  font-weight: 600;
}

// 不确定度样式
.uncertainty-value {
  font-family: 'Consolas', 'Monaco', monospace;
  color: #0369a1;
  font-weight: 500;
}

// 状态徽章
.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 500;

  &.status-active {
    background-color: #d1fae5;
    color: #065f46;
  }

  &.status-expired {
    background-color: #fee2e2;
    color: #991b1b;
  }

  &.status-expiring-soon {
    background-color: #fef3c7;
    color: #b45309;
  }

  &.status-inactive {
    background-color: #e2e8f0;
    color: #475569;
  }
}

// 分页
.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e4e7ed;
}

// 表单样式
.material-form {
  .el-select {
    width: 100%;
  }
}

// 响应式调整
@media (max-width: 1200px) {
  .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #5a67d8;
}

  .stat-icon {
    font-size: 2rem;
  }
}
</style>
