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
        <el-col :span="6">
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
        <el-col :span="6">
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
        <el-col :span="6">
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
        <el-col :span="6">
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

      <!-- 客户列表 -->
      <el-card>
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 客户列表</span>
            <div class="search-box">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索客户名称"
                clearable
                @keyup.enter="loadCustomers"
              >
                <template #append>
                  <el-button @click="loadCustomers">
                    <el-icon><Search /></el-icon>
                  </el-button>
                </template>
              </el-input>
            </div>
          </div>
        </template>

        <el-table :data="customerList" stripe v-loading="loading">
          <el-table-column prop="customerName" label="客户名称" min-width="150" />
          <el-table-column prop="customerType" label="客户类型" width="120" />
          <el-table-column prop="scale" label="规模" width="120" />
          <el-table-column prop="requirements" label="主要需求" min-width="200" show-overflow-tooltip />
          <el-table-column prop="priority" label="优先级" width="100">
            <template #default="{ row }">
              <el-tag :type="getPriorityType(row.priority)">{{ row.priority }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewCustomer(row)">查看</el-button>
              <el-button link type="danger" @click="deleteCustomer(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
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
import { Plus, List, Search } from '@element-plus/icons-vue'
// 统计数据
const stats = reactive({
  total: 0,
  active: 0,
  large: 0,
  pending: 0
})

// 搜索关键词
const searchKeyword = ref('')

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

// 初始化模拟数据
const initMockData = () => {
  const stored = localStorage.getItem('mockCustomers')
  if (stored) {
    return JSON.parse(stored)
  }
  const mockData = [
    { 
      id: 1, 
      customerName: 'XX医院', 
      customerType: '医院', 
      scale: '三级甲等', 
      requirements: '病理科全面质控管理，包括ISO 15189体系建立', 
      priority: 'HIGH', 
      status: '合作中', 
      contactPerson: '张主任', 
      contactPhone: '13800138001', 
      specialRequirements: '需要CNAS认可的完整流程' 
    },
    { 
      id: 2, 
      customerName: 'YY体检中心', 
      customerType: '体检中心', 
      scale: '中型', 
      requirements: '常规病理检查质控，主要关注报告时效', 
      priority: 'MEDIUM', 
      status: '合作中', 
      contactPerson: '李经理', 
      contactPhone: '13900139002', 
      specialRequirements: '要求24小时内出报告' 
    },
    { 
      id: 3, 
      customerName: 'ZZ诊所', 
      customerType: '诊所', 
      scale: '小型', 
      requirements: '基础病理服务，样本处理规范', 
      priority: 'LOW', 
      status: '待评审', 
      contactPerson: '王医生', 
      contactPhone: '13700137003', 
      specialRequirements: '无特殊要求' 
    }
  ]
  localStorage.setItem('mockCustomers', JSON.stringify(mockData))
  return mockData
}

// 加载统计数据
const loadStatistics = () => {
  const data = initMockData()
  stats.total = data.length
  stats.active = data.filter((c: any) => c.status === '合作中' || c.status === 'ACTIVE').length
  stats.large = data.filter((c: any) => c.scale === '三级甲等').length
  stats.pending = data.filter((c: any) => c.status === '待评审' || c.status === 'PENDING').length
}

// 加载客户列表
const loadCustomers = () => {
  loading.value = true
  try {
    let data = initMockData()
    if (searchKeyword.value) {
      const keyword = searchKeyword.value.toLowerCase()
      data = data.filter((c: any) => 
        c.customerName.toLowerCase().includes(keyword)
      )
    }
    customerList.value = data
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
  await formRef.value.validate((valid) => {
    if (valid) {
      const data = { ...form, id: Date.now() }
      const stored = localStorage.getItem('mockCustomers')
      const customers = stored ? JSON.parse(stored) : []
      customers.push(data)
      localStorage.setItem('mockCustomers', JSON.stringify(customers))
      
      ElMessage.success('保存成功')
      dialogVisible.value = false
      loadCustomers()
      loadStatistics()
    }
  })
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
  }).then(() => {
    const stored = localStorage.getItem('mockCustomers')
    if (stored) {
      const customers = JSON.parse(stored).filter((c: any) => c.id !== row.id)
      localStorage.setItem('mockCustomers', JSON.stringify(customers))
      ElMessage.success('删除成功')
      loadCustomers()
      loadStatistics()
    }
  })
}

onMounted(() => {
  loadStatistics()
  loadCustomers()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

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
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;

  .search-box {
    width: 300px;
  }
}

.me-2 {
  margin-right: 0.5rem;
}
</style>
