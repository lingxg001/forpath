<template>
  <div class="customer-requirement-page">
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><OfficeBuilding /></el-icon>客户需求配置</h3>
        <p>CNAS-CL02:2023 7.1 合同评审 - 客户需求管理</p>
      </div>
      <el-button type="primary" @click="openAddModal">
        <el-icon><Plus /></el-icon> 新增客户
      </el-button>
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <el-card class="stat-card border-warning">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ stats.total }}</div>
                <div class="stat-label">客户总数</div>
              </div>
              <el-icon class="stat-icon" :size="40" color="#f59e0b"><OfficeBuilding /></el-icon>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <el-card class="stat-card border-success">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ stats.active }}</div>
                <div class="stat-label">合作中</div>
              </div>
              <el-icon class="stat-icon" :size="40" color="#22c55e"><CircleCheck /></el-icon>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <el-card class="stat-card border-info">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ stats.large }}</div>
                <div class="stat-label">大客户</div>
              </div>
              <el-icon class="stat-icon" :size="40" color="#06b6d4"><Star /></el-icon>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6" :xs="24" :sm="12" :md="6">
          <el-card class="stat-card border-danger">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ stats.pending }}</div>
                <div class="stat-label">待评审</div>
              </div>
              <el-icon class="stat-icon" :size="40" color="#ef4444"><Clock /></el-icon>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 使用BaseTable -->
      <BaseTable
        :data="customerList"
        :columns="columns"
        :loading="loading"
        :searchFields="searchFields"
        :showToolbar="false"
        @search="handleSearch"
        @view="viewCustomer"
        @delete="deleteCustomer"
      >
        <!-- 自定义优先级列 -->
        <template #priority="{ row }">
          <el-tag :type="getPriorityType(row.priority)">{{ row.priority }}</el-tag>
        </template>
        
        <!-- 自定义状态列 -->
        <template #status="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
        </template>
        
        <!-- 自定义操作列 -->
        <template #actions="{ row }">
          <el-button link type="primary" @click="viewCustomer(row)">查看</el-button>
          <el-button link type="danger" @click="deleteCustomer(row)">删除</el-button>
        </template>
      </BaseTable>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" title="新增客户需求" width="700px">
      <el-form :model="form" label-width="120px" ref="formRef" :rules="rules">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="客户名称" prop="customerName">
              <el-input v-model="form.customerName" placeholder="请输入客户名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户类型" prop="customerType">
              <el-select v-model="form.customerType" placeholder="请选择" style="width: 100%">
                <el-option label="医院" value="医院" />
                <el-option label="体检中心" value="体检中心" />
                <el-option label="诊所" value="诊所" />
                <el-option label="科研机构" value="科研机构" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="规模" prop="scale">
              <el-select v-model="form.scale" placeholder="请选择" style="width: 100%">
                <el-option label="三级甲等" value="三级甲等" />
                <el-option label="三级乙等" value="三级乙等" />
                <el-option label="二级甲等" value="二级甲等" />
                <el-option label="二级乙等" value="二级乙等" />
                <el-option label="中型" value="中型" />
                <el-option label="小型" value="小型" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="优先级" prop="priority">
              <el-select v-model="form.priority" placeholder="请选择" style="width: 100%">
                <el-option label="高" value="HIGH" />
                <el-option label="中" value="MEDIUM" />
                <el-option label="低" value="LOW" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="主要需求" prop="requirements">
          <el-input
            type="textarea"
            v-model="form.requirements"
            rows="3"
            placeholder="描述客户的主要检验需求.."
          />
        </el-form-item>
        <el-form-item label="特殊要求">
          <el-input
            type="textarea"
            v-model="form.specialRequirements"
            rows="2"
            placeholder="特殊报告格式、TAT要求等.."
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="联系人">
              <el-input v-model="form.contactPerson" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="form.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCustomer">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="viewDialogVisible" title="客户详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="客户名称">{{ currentCustomer.customerName }}</el-descriptions-item>
        <el-descriptions-item label="客户类型">{{ currentCustomer.customerType }}</el-descriptions-item>
        <el-descriptions-item label="规模">{{ currentCustomer.scale }}</el-descriptions-item>
        <el-descriptions-item label="优先级">
          <el-tag :type="getPriorityType(currentCustomer.priority)">{{ currentCustomer.priority }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentCustomer.status)">{{ currentCustomer.status }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentCustomer.contactPerson || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentCustomer.contactPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="主要需求" :span="2">{{ currentCustomer.requirements }}</el-descriptions-item>
        <el-descriptions-item label="特殊要求" :span="2">{{ currentCustomer.specialRequirements || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, OfficeBuilding, CircleCheck, Star, Clock } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import request from '@/utils/request'

// 统计数据
const stats = reactive({
  total: 0,
  active: 0,
  large: 0,
  pending: 0
})

// 加载状态
const loading = ref(false)

// 客户列表
const customerList = ref<any[]>([])

// 弹窗显示状态
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)

// 表单引用
const formRef = ref<FormInstance>()

// 当前查看的客户
const currentCustomer = ref<any>({})

// 表格列配置
const columns = [
  { prop: 'customerName', label: '客户名称', minWidth: 150 },
  { prop: 'customerType', label: '客户类型', width: 120 },
  { prop: 'scale', label: '规模', width: 120 },
  { prop: 'requirements', label: '主要需求', minWidth: 200, showOverflowTooltip: true },
  { prop: 'priority', label: '优先级', width: 100, slot: 'priority' },
  { prop: 'status', label: '状态', width: 100, slot: 'status' }
]

// 搜索字段配置
const searchFields = [
  { type: 'input' as const, prop: 'searchKeyword', placeholder: '搜索客户名称', span: 6 }
]

// 表单数据
const form = reactive({
  customerName: '',
  customerType: '',
  scale: '',
  priority: '',
  requirements: '',
  specialRequirements: '',
  contactPerson: '',
  contactPhone: '',
  status: 'ACTIVE'
})

// 表单验证规则
const rules: FormRules = {
  customerName: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
  customerType: [{ required: true, message: '请选择客户类型', trigger: 'change' }],
  scale: [{ required: true, message: '请选择规模', trigger: 'change' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  requirements: [{ required: true, message: '请输入主要需求', trigger: 'blur' }]
}

// 获取优先级标签类型
const getPriorityType = (priority: string) => {
  const map: Record<string, string> = {
    'HIGH': 'danger',
    'MEDIUM': 'warning',
    'LOW': 'info',
    '高': 'danger',
    '中': 'warning',
    '低': 'info'
  }
  return map[priority] || 'info'
}

// 获取状态标签类型
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    'ACTIVE': 'success',
    'PENDING': 'warning',
    'INACTIVE': 'info',
    '合作中': 'success',
    '待评审': 'warning',
    '已停用': 'info'
  }
  return map[status] || 'info'
}

// API 基础路径
const API_BASE = '/internal/customer-requirements'

// 获取客户需求列表
const getCustomerList = async (keyword?: string) => {
  try {
    const res: any = await request.get(API_BASE, { params: { keyword, size: 999 } })
    if (res.code === 200 && res.data?.list) {
      return res.data.list.map((item: any) => ({
        id: item.id,
        customerName: item.customerName || '',
        customerType: mapCustomerTypeToFrontend(item.contractType),
        scale: item.scale || '',
        requirements: item.testRequirements || '',
        priority: mapPriorityToFrontend(item.priority),
        status: mapStatusToFrontend(item.status),
        contactPerson: item.contactPerson || '',
        contactPhone: item.contactPhone || '',
        specialRequirements: item.remarks || ''
      }))
    }
    return []
  } catch (error) {
    ElMessage.error('获取客户列表失败')
    return []
  }
}

// 获取统计数据
const getStatistics = async () => {
  try {
    const res: any = await request.get(`${API_BASE}/statistics`)
    if (res.code === 200 && res.data) {
      return {
        total: res.data.total || 0,
        active: res.data.active || 0,
        large: res.data.large || 0,
        pending: res.data.pending || 0
      }
    }
    return { total: 0, active: 0, large: 0, pending: 0 }
  } catch (error) {
    return { total: 0, active: 0, large: 0, pending: 0 }
  }
}

// 创建客户
const createCustomer = async (data: any) => {
  const backendData = {
    customerName: data.customerName,
    contractType: mapCustomerTypeToBackend(data.customerType),
    scale: data.scale,
    testRequirements: data.requirements,
    priority: mapPriorityToBackend(data.priority),
    status: mapStatusToBackend(data.status || 'ACTIVE'),
    contactPerson: data.contactPerson,
    contactPhone: data.contactPhone,
    remarks: data.specialRequirements
  }
  return request.post(API_BASE, backendData)
}

// 删除客户
const removeCustomer = async (id: string) => {
  return request.delete(`${API_BASE}/${id}`)
}

// 数据映射函数
function mapCustomerTypeToFrontend(type: string): string {
  const map: Record<string, string> = {
    'routine': '医院',
    'special': '体检中心',
    'referral': '诊所',
    'research': '科研机构'
  }
  return map[type] || type || '其他'
}

function mapCustomerTypeToBackend(type: string): string {
  const map: Record<string, string> = {
    '医院': 'routine',
    '体检中心': 'special',
    '诊所': 'referral',
    '科研机构': 'research',
    '其他': 'routine'
  }
  return map[type] || 'routine'
}

function mapPriorityToFrontend(priority: string): string {
  const map: Record<string, string> = {
    'high': 'HIGH',
    'medium': 'MEDIUM',
    'low': 'LOW'
  }
  return map[priority?.toLowerCase()] || 'MEDIUM'
}

function mapPriorityToBackend(priority: string): string {
  const map: Record<string, string> = {
    'HIGH': 'high',
    'MEDIUM': 'medium',
    'LOW': 'low'
  }
  return map[priority] || 'medium'
}

function mapStatusToFrontend(status: string): string {
  const map: Record<string, string> = {
    'active': '合作中',
    'pending': '待评审',
    'inactive': '已停用'
  }
  return map[status?.toLowerCase()] || status
}

function mapStatusToBackend(status: string): string {
  const map: Record<string, string> = {
    'ACTIVE': 'active',
    '合作中': 'active',
    'PENDING': 'pending',
    '待评审': 'pending',
    'INACTIVE': 'inactive',
    '已停用': 'inactive'
  }
  return map[status] || 'active'
}

// 加载统计数据
const loadStatistics = async () => {
  const data = await getStatistics()
  stats.total = data.total
  stats.active = data.active
  stats.large = data.large
  stats.pending = data.pending
}

// 搜索处理
const handleSearch = async (searchForm: any) => {
  loading.value = true
  try {
    const keyword = searchForm?.searchKeyword || ''
    customerList.value = await getCustomerList(keyword)
  } finally {
    loading.value = false
  }
}

// 打开新增弹窗
const openAddModal = () => {
  form.customerName = ''
  form.customerType = ''
  form.scale = ''
  form.priority = ''
  form.requirements = ''
  form.specialRequirements = ''
  form.contactPerson = ''
  form.contactPhone = ''
  form.status = 'ACTIVE'
  dialogVisible.value = true
}

// 保存客户
const saveCustomer = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (valid) {
    try {
      const res: any = await createCustomer(form)
      if (res.code === 200) {
        ElMessage.success('保存成功')
        dialogVisible.value = false
        handleSearch({})
        loadStatistics()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
    }
  }
}

// 查看客户详情
const viewCustomer = (row: any) => {
  currentCustomer.value = row
  viewDialogVisible.value = true
}

// 删除客户
const deleteCustomer = (row: any) => {
  ElMessageBox.confirm('确定要删除该客户吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res: any = await removeCustomer(row.id)
      if (res.code === 200) {
        ElMessage.success('删除成功')
        handleSearch({})
        loadStatistics()
      } else {
        ElMessage.error(res.message || '删除失败')
      }
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

onMounted(() => {
  loadStatistics()
  handleSearch({})
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-accent: #00a651;

.customer-requirement-page {
  min-height: 100vh;
  background: #f8fafc;
}

.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.9;
  }
}

.content-wrapper {
  padding: 1.5rem;
}

.stats-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  
  :deep(.el-card__body) {
    padding: 1.5rem;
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
  color: $cc-primary;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.me-2 {
  margin-right: 0.5rem;
}

// 边框颜色
.border-warning {
  border-left: 4px solid #f59e0b;
}
.border-success {
  border-left: 4px solid #22c55e;
}
.border-info {
  border-left: 4px solid #06b6d4;
}
.border-danger {
  border-left: 4px solid #ef4444;
}
</style>
