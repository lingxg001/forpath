<template>
  <div class="user-management-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><User /></el-icon>用户管理</h3>
        <p>系统用户账号管理</p>
      </div>
      <div class="header-right">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon> 新增用户
        </el-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 统计卡片 -->
      <div class="statistics-cards">
        <el-row :gutter="16">
          <el-col :xs="12" :sm="12" :md="6" :lg="6" v-for="stat in statisticsList" :key="stat.key">
            <div class="stat-card" :class="stat.cardClass">
              <div class="stat-icon" :class="stat.iconClass">
                <el-icon><component :is="stat.icon" /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics[stat.key] }}</div>
                <div class="stat-label">{{ stat.label }}</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 使用BaseTable -->
      <BaseTable
        :data="filteredUserList"
        :columns="columns"
        :loading="loading"
        :searchFields="searchFields"
        :total="pagination.total"
        :currentPage="pagination.page"
        :pageSize="pagination.size"
        @search="handleSearch"
        @edit="handleEdit"
        @pageChange="handlePageChange"
        @sizeChange="handleSizeChange"
      >
        <!-- 自定义操作列 -->
        <template #actions="{ row }">
          <el-button type="primary" link size="small" @click="handleEdit(row)">
            <el-icon><Edit /></el-icon> 编辑
          </el-button>
          <el-button type="warning" link size="small" @click="handleResetPassword(row)">
            <el-icon><Key /></el-icon> 重置密码
          </el-button>
          <el-button
            v-if="row.status === 'ACTIVE'"
            type="danger"
            link
            size="small"
            @click="handleToggleStatus(row, 'INACTIVE')"
          >
            <el-icon><CircleClose /></el-icon> 禁用
          </el-button>
          <el-button
            v-else
            type="success"
            link
            size="small"
            @click="handleToggleStatus(row, 'ACTIVE')"
          >
            <el-icon><CircleCheck /></el-icon> 启用
          </el-button>
        </template>
      </BaseTable>
    </div>

    <!-- 新增/编辑用户弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="550px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="user-form"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入用户名"
            :disabled="isEdit"
            maxlength="50"
          />
        </el-form-item>
        <el-form-item v-if="!isEdit" label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
            maxlength="100"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input
            v-model="form.name"
            placeholder="请输入姓名"
            maxlength="50"
          />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input
            v-model="form.email"
            placeholder="请输入邮箱"
            maxlength="100"
          />
        </el-form-item>
        <el-form-item label="电话">
          <el-input
            v-model="form.phone"
            placeholder="请输入电话"
            maxlength="20"
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="部门">
              <el-input
                v-model="form.department"
                placeholder="请输入部门"
                maxlength="50"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色" prop="role">
              <el-select
                v-model="form.role"
                placeholder="选择角色"
                style="width: 100%"
              >
                <el-option
                  v-for="role in roleOptions"
                  :key="role.code"
                  :label="role.name"
                  :value="role.code"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态">
          <el-radio-group v-model="form.isActive">
            <el-radio :label="true">活跃</el-radio>
            <el-radio :label="false">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">
          保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 重置密码弹窗 -->
    <el-dialog
      v-model="passwordDialogVisible"
      title="重置密码"
      width="400px"
    >
      <el-form
        ref="passwordFormRef"
        :model="passwordForm"
        :rules="passwordRules"
        label-width="100px"
      >
        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="passwordForm.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
            maxlength="100"
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
            maxlength="100"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePassword" :loading="resettingPassword">
          确认重置
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  User, UserFilled, ArrowLeft, Plus, Search, Refresh,
  Edit, Key, CircleClose, CircleCheck, TrendCharts, List
} from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import { UserAPI } from '@/api/user'

const router = useRouter()

// 统计数据配置
const statisticsList = [
  { key: 'total', label: '用户总数', cardClass: 'border-primary', iconClass: 'primary', icon: 'UserFilled' },
  { key: 'active', label: '活跃用户', cardClass: 'border-success', iconClass: 'success', icon: 'CircleCheck' },
  { key: 'todayNew', label: '今日新增', cardClass: 'border-warning', iconClass: 'warning', icon: 'TrendCharts' },
  { key: 'disabled', label: '禁用用户', cardClass: 'border-danger', iconClass: 'danger', icon: 'CircleClose' }
]

// 表格列配置
const columns = [
  {
    prop: 'username',
    label: '用户名',
    minWidth: 120
  },
  { prop: 'name', label: '姓名', minWidth: 100 },
  {
    prop: 'department',
    label: '部门',
    minWidth: 120,
    tag: { type: 'info' }
  },
  {
    prop: 'role',
    label: '角色',
    minWidth: 120,
    slot: 'role'
  },
  {
    prop: 'status',
    label: '状态',
    width: 90,
    align: 'center',
    slot: 'status'
  },
  { prop: 'createdAt', label: '创建时间', minWidth: 160 }
]

// 搜索字段配置
const searchFields = [
  { type: 'input', prop: 'username', placeholder: '用户名', span: 5 },
  { type: 'input', prop: 'name', placeholder: '姓名', span: 5 },
  {
    type: 'select',
    prop: 'department',
    placeholder: '部门',
    span: 5,
    options: []
  },
  {
    type: 'select',
    prop: 'status',
    placeholder: '状态',
    span: 4,
    options: [
      { label: '活跃', value: 'active' },
      { label: '禁用', value: 'inactive' }
    ]
  }
]

// 统计数据
const statistics = reactive({
  total: 0,
  active: 0,
  todayNew: 0,
  disabled: 0
})

// 搜索表单
const filterForm = reactive({
  username: '',
  name: '',
  department: '',
  status: ''
})

// 表格数据
const loading = ref(false)
const userList = ref<any[]>([])

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 角色选项
const roleOptions = ref([
  { code: 'admin', name: '系统管理员' },
  { code: 'manager', name: '部门经理' },
  { code: 'staff', name: '普通员工' },
  { code: 'viewer', name: '只读用户' }
])

// 筛选后的用户列表
const filteredUserList = computed(() => {
  return userList.value
})

// 弹窗控制
const dialogVisible = ref(false)
const isEdit = ref(false)
const saving = ref(false)
const formRef = ref<FormInstance>()

// 表单数据
const form = reactive({
  id: null as string | null,
  username: '',
  password: '',
  name: '',
  email: '',
  phone: '',
  department: '',
  role: '',
  isActive: true
})

// 表单校验规则
const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

// 重置密码弹窗
const passwordDialogVisible = ref(false)
const resettingPassword = ref(false)
const passwordFormRef = ref<FormInstance>()
const currentUser = ref<any>(null)

const passwordForm = reactive({
  newPassword: '',
  confirmPassword: ''
})

const passwordRules: FormRules = {
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 获取角色类型
const getRoleType = (roleCode: string) => {
  const typeMap: Record<string, string> = {
    'admin': 'danger',
    'manager': 'warning',
    'staff': 'success',
    'viewer': 'info'
  }
  return typeMap[roleCode] || 'info'
}

// 获取状态类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    'active': 'success',
    'inactive': 'info'
  }
  return typeMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    'active': '活跃',
    'inactive': '禁用'
  }
  return textMap[status] || status
}

// 后端数据转换为前端格式
const convertApiToFrontend = (apiData: any) => {
  return {
    id: apiData.id,
    username: apiData.username,
    name: apiData.name,
    department: apiData.department || '-',
    role: apiData.role || '-',
    roleCode: apiData.role,
    status: apiData.isActive ? 'active' : 'inactive',
    isActive: apiData.isActive,
    email: apiData.email,
    phone: apiData.phone,
    createdAt: apiData.createdAt ? new Date(apiData.createdAt).toLocaleString('zh-CN') : '-'
  }
}

// 搜索处理
const handleSearch = (searchForm: any) => {
  filterForm.username = searchForm.username || ''
  filterForm.name = searchForm.name || ''
  filterForm.department = searchForm.department || ''
  filterForm.status = searchForm.status || ''
  pagination.page = 1
  loadData()
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.page,
      size: pagination.size
    }
    if (filterForm.username) params.keyword = filterForm.username
    if (filterForm.department) params.department = filterForm.department
    if (filterForm.status) params.status = filterForm.status
    
    const res: any = await UserAPI.getList(params)
    if (res && res.code === 200) {
      userList.value = (res.data.list || []).map(convertApiToFrontend)
      pagination.total = res.data.total
      
      // 更新统计
      statistics.total = res.data.total
      const allRes: any = await UserAPI.getList({ size: PAGE_SIZE_ALL })
      if (allRes && allRes.code === 200) {
        const allUsers = allRes.data.list || []
        statistics.active = allUsers.filter((u: any) => u.isActive).length
        statistics.disabled = allUsers.filter((u: any) => !u.isActive).length
        
        // 计算今日新增
        const today = new Date().toDateString()
        statistics.todayNew = allUsers.filter((u: any) => {
          if (!u.createdAt) return false
          return new Date(u.createdAt).toDateString() === today
        }).length
      }
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 分页变化
const handlePageChange = (page: number) => {
  pagination.page = page
  loadData()
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.page = 1
  loadData()
}

// 新增用户
const openAddDialog = () => {
  isEdit.value = false
  Object.assign(form, {
    id: null,
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    department: '',
    role: '',
    isActive: true
  })
  dialogVisible.value = true
}

// 编辑用户
const handleEdit = (row: any) => {
  isEdit.value = true
  Object.assign(form, {
    id: row.id,
    username: row.username,
    name: row.name,
    email: row.email,
    phone: row.phone,
    department: row.department,
    role: row.roleCode,
    isActive: row.isActive
  })
  dialogVisible.value = true
}

// 保存用户
const handleSave = async () => {
  if (!formRef.value) return
  
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  
  saving.value = true
  try {
    const userData = {
      username: form.username,
      name: form.name,
      email: form.email,
      phone: form.phone,
      department: form.department,
      role: form.role,
      ...(form.password && { password: form.password })
    }
    
    if (isEdit.value && form.id) {
      const res: any = await UserAPI.update(form.id, userData)
      if (res && res.code === 200) {
        ElMessage.success('更新成功')
        dialogVisible.value = false
        loadData()
      } else {
        ElMessage.error('更新失败：' + (res?.message || '未知错误'))
      }
    } else {
      if (!form.password) {
        ElMessage.error('请输入密码')
        saving.value = false
        return
      }
      const res: any = await UserAPI.create({ ...userData, password: form.password })
      if (res && res.code === 200) {
        ElMessage.success('添加成功')
        dialogVisible.value = false
        loadData()
      } else {
        ElMessage.error('添加失败：' + (res?.message || '未知错误'))
      }
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('操作失败：' + (error?.message || '未知错误'))
  } finally {
    saving.value = false
  }
}

// 切换状态
const handleToggleStatus = (row: any, status: string) => {
  const action = status === 'active' ? '启用' : '禁用'
  ElMessageBox.confirm(`确定${action}用户 ${row.name} 吗？`, '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      const res: any = await UserAPI.update(row.id, { isActive: status === 'active' })
      if (res && res.code === 200) {
        ElMessage.success(`${action}成功`)
        loadData()
      } else {
        ElMessage.error(`${action}失败`)
      }
    } catch (error) {
      ElMessage.error('操作失败')
    }
  })
}

// 重置密码
const handleResetPassword = (row: any) => {
  currentUser.value = row
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordDialogVisible.value = true
}

// 保存密码
const handleSavePassword = async () => {
  if (!passwordFormRef.value) return
  
  const valid = await passwordFormRef.value.validate().catch(() => false)
  if (!valid) return
  
  resettingPassword.value = true
  try {
    const res: any = await UserAPI.resetPassword(currentUser.value.id, passwordForm.newPassword)
    if (res && res.code === 200) {
      ElMessage.success('密码重置成功')
      passwordDialogVisible.value = false
    } else {
      ElMessage.error('密码重置失败：' + (res?.message || '未知错误'))
    }
  } catch (error) {
    console.error('密码重置失败:', error)
    ElMessage.error('密码重置失败：' + (error?.message || '未知错误'))
  } finally {
    resettingPassword.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.user-management-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);

  .page-header {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
    color: white;
    padding: 1.75rem 2.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.15);

    .header-left {
      h3 {
        margin: 0;
        font-size: 1.5rem;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      p {
        margin: 0.25rem 0 0;
        opacity: 0.9;
        font-size: 0.875rem;
      }
    }

    .header-right {
      display: flex;
      gap: 0.75rem;
    }
  }

  .main-content {
    padding: 1.5rem;
  }

  .statistics-cards {
    margin-bottom: 1.5rem;

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
      border-left: 4px solid;

      &.border-primary { border-left-color: var(--medical-blue); }
      &.border-success { border-left-color: #10b981; }
      &.border-warning { border-left-color: #f59e0b; }
      &.border-danger { border-left-color: #ef4444; }

      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;

        &.primary { background: #e0f2fe; color: var(--medical-blue); }
        &.success { background: #d1fae5; color: #10b981; }
        &.warning { background: #fef3c7; color: #f59e0b; }
        &.danger { background: #fee2e2; color: #ef4444; }
      }

      .stat-info {
        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
          line-height: 1;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #64748b;
          margin-top: 0.25rem;
        }
      }
    }
  }
}

.user-form {
  :deep(.el-form-item__label) {
    font-weight: 500;
  }
}
</style>
