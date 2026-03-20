<template>
  <div class="permission">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h3><i class="bi bi-shield-lock me-2"></i>🔒 权限管理</h3>
        <p>系统权限配置与管理</p>
      </div>
      <div class="header-actions">
        <el-button 
          type="info" 
          plain
          @click="goBack"
        >
          <el-icon><ArrowLeft /></el-icon> 返回角色管理
        </el-button>
        <el-button 
          type="primary" 
          class="btn-action"
          @click="addPermission"
        >
          <el-icon><Plus /></el-icon> 新增权限
        </el-button>
      </div>
    </div>
    
    <!-- CNAS Clause Alert -->
    <div class="cnas-alert">
      <el-alert
        :title="cnasMessage"
        type="info"
        show-icon
        :closable="false"
      />
    </div>
    
    <!-- Content -->
    <div class="content-wrapper">
      <!-- Statistics Cards -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">权限总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statUser }}</div>
            <div class="stat-label">用户权限</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statRole }}</div>
            <div class="stat-label">角色权限</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statSystem }}</div>
            <div class="stat-label">系统权限</div>
          </div>
        </el-col>
      </el-row>
      
      <!-- Filter and Search -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-input
              v-model="searchQuery"
              placeholder="搜索权限代码或名称..."
              clearable
              @keyup.enter="applyFilters"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="6">
            <el-select v-model="typeFilter" placeholder="全部类型" clearable class="w-100">
              <el-option label="全部类型" value="" />
              <el-option label="用户权限" value="USER" />
              <el-option label="角色权限" value="ROLE" />
              <el-option label="系统权限" value="SYSTEM" />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button type="default" class="w-100" @click="applyFilters">
              <el-icon><Search /></el-icon> 查询
            </el-button>
          </el-col>
        </el-row>
      </el-card>
      
      <!-- Permission List -->
      <el-card class="list-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 权限列表</span>
          </div>
        </template>
        
        <el-table
          :data="permissionList"
          style="width: 100%"
          v-loading="loading"
          stripe
          class="table-modern"
        >
          <el-table-column prop="permissionCode" label="权限代码" min-width="180" />
          <el-table-column prop="permissionName" label="权限名称" min-width="180" />
          <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
          <el-table-column prop="createTime" label="创建时间" min-width="160" />
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="scope">
              <el-button
                link
                type="primary"
                size="small"
                @click="editPermission(scope.row)"
              >
                编辑
              </el-button>
              <el-button
                link
                type="danger"
                size="small"
                @click="deletePermission(scope.row)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        
        <!-- Empty State -->
        <el-empty v-if="!loading && permissionList.length === 0" description="暂无数据" />
      </el-card>
    </div>
    
    <!-- Permission Modal -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="权限代码" prop="permissionCode">
          <el-input v-model="formData.permissionCode" placeholder="请输入权限代码" />
        </el-form-item>
        <el-form-item label="权限名称" prop="permissionName">
          <el-input v-model="formData.permissionName" placeholder="请输入权限名称" />
        </el-form-item>
        <el-form-item label="权限类型" prop="permissionType">
          <el-select v-model="formData.permissionType" placeholder="请选择权限类型" class="w-100">
            <el-option label="用户权限" value="USER" />
            <el-option label="角色权限" value="ROLE" />
            <el-option label="系统权限" value="SYSTEM" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePermission">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Plus, List, Search } from '@element-plus/icons-vue'
// Router
const router = useRouter()

// CNAS Message
const cnasMessage = '符合 CNAS-CL02:2023 医学实验室质量和能力认可准则 第4.1.2.3条关于访问权限管理的要求'

// Statistics
const statTotal = ref('-')
const statUser = ref('-')
const statRole = ref('-')
const statSystem = ref('-')

// Search and Filter
const searchQuery = ref('')
const typeFilter = ref('')

// Loading State
const loading = ref(false)

// Permission List
interface Permission {
  id?: string
  permissionCode: string
  permissionName: string
  permissionType: string
  description: string
  createTime?: string

}
const permissionList = ref<Permission[]>([])

// Dialog
const dialogVisible = ref(false)
const dialogTitle = ref('新增权限')
const isEdit = ref(false)

// Form
const formRef = ref()
const formData = reactive<Permission>({
  permissionCode: '',
  permissionName: '',
  permissionType: 'USER',
  description: ''
})

const formRules = {
  permissionCode: [
    { required: true, message: '请输入权限代码', trigger: 'blur' }
  ],
  permissionName: [
    { required: true, message: '请输入权限名称', trigger: 'blur' }
  ],
  permissionType: [
    { required: true, message: '请选择权限类型', trigger: 'change' }
  ]
}

// Mock Data
const mockData: Permission[] = [
  {
    id: '1',
    permissionCode: 'USER:CREATE',
    permissionName: '创建用户',
    permissionType: 'USER',
    description: '允许创建新用户账号',
    createTime: '2024-01-15 10:30:00'
  },
  {
    id: '2',
    permissionCode: 'USER:EDIT',
    permissionName: '编辑用户',
    permissionType: 'USER',
    description: '允许编辑用户信息',
    createTime: '2024-01-15 10:35:00'
  },
  {
    id: '3',
    permissionCode: 'ROLE:ASSIGN',
    permissionName: '分配角色',
    permissionType: 'ROLE',
    description: '允许为用户分配角色',
    createTime: '2024-01-16 09:00:00'
  },
  {
    id: '4',
    permissionCode: 'SYSTEM:CONFIG',
    permissionName: '系统配置',
    permissionType: 'SYSTEM',
    description: '允许修改系统配置参数',
    createTime: '2024-01-17 14:20:00'
  }
]

// Methods
const loadData = () => {
  loading.value = true
  // Simulate API call
  setTimeout(() => {
    permissionList.value = mockData
    updateStatistics()
    loading.value = false
  }, 500)
}

const updateStatistics = () => {
  statTotal.value = String(permissionList.value.length)
  statUser.value = String(permissionList.value.filter(p => p.permissionType === 'USER').length)
  statRole.value = String(permissionList.value.filter(p => p.permissionType === 'ROLE').length)
  statSystem.value = String(permissionList.value.filter(p => p.permissionType === 'SYSTEM').length)
}

const goBack = () => {
  router.push('/role-permission')
}

const addPermission = () => {
  isEdit.value = false
  dialogTitle.value = '新增权限'
  formData.permissionCode = ''
  formData.permissionName = ''
  formData.permissionType = 'USER'
  formData.description = ''
  dialogVisible.value = true
}

const editPermission = (row: Permission) => {
  isEdit.value = true
  dialogTitle.value = '编辑权限'
  formData.permissionCode = row.permissionCode
  formData.permissionName = row.permissionName
  formData.permissionType = row.permissionType
  formData.description = row.description
  dialogVisible.value = true
}

const deletePermission = (row: Permission) => {
  ElMessageBox.confirm(
    `确定要删除权限 "${row.permissionName}" 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    permissionList.value = permissionList.value.filter(p => p.permissionCode !== row.permissionCode)
    updateStatistics()
    ElMessage.success('删除成功')
  }).catch(() => {
    // Cancel
  })
}

const savePermission = () => {
  formRef.value.validate((valid: boolean) => {
    if (valid) {
      if (isEdit.value) {
        // Edit existing permission
        const index = permissionList.value.findIndex(p => p.permissionCode === formData.permissionCode)
        if (index !== -1) {
          permissionList.value[index] = { ...formData, createTime: permissionList.value[index].createTime }
        }
        ElMessage.success('修改成功')
      } else {
        // Add new permission
        const newPermission: Permission = {
          ...formData,
          id: String(Date.now()),
          createTime: new Date().toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }).replace(/\//g, '-')
        }
        permissionList.value.push(newPermission)
        ElMessage.success('新增成功')
      }
      updateStatistics()
      dialogVisible.value = false
    }
  })
}

const applyFilters = () => {
  loading.value = true
  setTimeout(() => {
    let filtered = [...mockData]
    
    // Search filter
    if (searchQuery.value) {
      const query = searchQuery.value.toLowerCase()
      filtered = filtered.filter(p => 
        p.permissionCode.toLowerCase().includes(query) ||
        p.permissionName.toLowerCase().includes(query)
      )
    }
    
    // Type filter
    if (typeFilter.value) {
      filtered = filtered.filter(p => p.permissionType === typeFilter.value)
    }
    
    permissionList.value = filtered
    updateStatistics()
    loading.value = false
  }, 300)
}

// Initialize
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.permission {
  min-height: 100vh;
  background-color: $cc-bg;
}

// Page Header
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    
    font-size: 1.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;
  }
}

// CNAS Alert
.cnas-alert {
  padding: 1rem 2rem 0;
}

// Content Wrapper
.content-wrapper {
  padding: 1.5rem 2rem;
}

// Stat Cards
.stat-cards {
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

// Filter Card
.filter-card {
  margin-bottom: 1.5rem;

  :deep(.el-card__body) {
    padding: 1.25rem;
  }
}

// List Card
.list-card {
  :deep(.el-card__header) {
    background: #f8f9fa;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e9ecef;
    font-weight: 600;
    color: #495057;
  }

  :deep(.el-card__body) {
    padding: 0;
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

// Table Modern
.table-modern {
  :deep(th) {
    background: #f8f9fa !important;
    font-weight: 600;
    color: #495057;
    border-bottom: 2px solid #dee2e6 !important;
    padding: 1rem !important;
  }

  :deep(td) {
    padding: 1rem !important;
    vertical-align: middle;
    border-bottom: 1px solid #e9ecef;
  }

  :deep(tr:hover) {
    background: #f8f9fa;
  }
}

// Button Action (in header)
.btn-action {
  background: rgba(255, 255, 255, 0.2) !important;
  border: 1px solid rgba(255, 255, 255, 0.3) !important;
  color: white !important;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3) !important;
    color: white !important;
    transform: translateY(-1px);
  }
}

// Width utilities
.w-100 {
  width: 100%;
}

// Icon spacing
.me-2 {
  margin-right: 0.5rem;
}
</style>
