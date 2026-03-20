<template>
  <div class="user-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><i class="bi bi-person-gear me-2"></i>用户管理</h3>
        <p>系统用户账号与权限管理</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-refresh" @click="refreshUsers">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button class="btn-action" type="primary" @click="addUser">
          <el-icon><Plus /></el-icon> 新增用户
        </el-button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="content-area">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">用户总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statActive }}</div>
            <div class="stat-label">活跃用户</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statPending }}</div>
            <div class="stat-label">待审核</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statDisabled }}</div>
            <div class="stat-label">已禁用</div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选搜索 -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16">
          <el-col :span="8">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索用户名、姓名..."
              clearable
              @keyup.enter="applyFilters"
            />
          </el-col>
          <el-col :span="6">
            <el-select v-model="deptFilter" placeholder="全部部门" clearable style="width: 100%">
              <el-option label="全部部门" value="" />
              <el-option
                v-for="dept in departmentOptions"
                :key="dept"
                :label="dept"
                :value="dept"
              />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 100%">
              <el-option label="全部状态" value="" />
              <el-option label="活跃" value="ACTIVE" />
              <el-option label="待审核" value="PENDING" />
              <el-option label="已禁用" value="DISABLED" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" style="width: 100%" @click="applyFilters">
              <el-icon><Search /></el-icon> 查询
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 用户列表 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <span><el-icon><List /></el-icon> 用户列表</span>
        </template>
        <el-table
          :data="userList"
          style="width: 100%"
          v-loading="loading"
          empty-text="暂无数据"
        >
          <el-table-column prop="username" label="用户名" min-width="120">
            <template #default="{ row }">
              <span class="fw-medium">{{ row.username }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="realName" label="姓名" min-width="100" />
          <el-table-column prop="department" label="部门" min-width="120">
            <template #default="{ row }">
              <el-tag v-if="row.department" type="info" effect="light">{{ row.department }}</el-tag>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="role" label="角色" min-width="120">
            <template #default="{ row }">
              <el-tag type="primary" effect="light">{{ row.role || '用户' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="lastLoginTime" label="最后登录" min-width="160">
            <template #default="{ row }">
              <small class="text-muted">{{ row.lastLoginTime || '-' }}</small>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="150" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                plain
                @click="editUser(row.id)"
              >
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button
                type="danger"
                size="small"
                plain
                @click="deleteUser(row.id)"
              >
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 用户模态框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userFormRules"
        label-width="80px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input
            v-model="userForm.username"
            placeholder="请输入用户名"
            :disabled="isEditMode"
          />
        </el-form-item>
        <el-form-item v-if="!isEditMode" label="密码" prop="password">
          <el-input
            v-model="userForm.password"
            type="password"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="userForm.realName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="userForm.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="部门">
          <el-input v-model="userForm.department" placeholder="请输入部门" />
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="userForm.phone" placeholder="请输入电话" />
        </el-form-item>
        <el-form-item label="角色" prop="roleCode">
          <el-select v-model="userForm.roleCode" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="role in roleOptions"
              :key="role.code"
              :label="role.name"
              :value="role.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="userForm.status" style="width: 100%">
            <el-option label="活跃" value="ACTIVE" />
            <el-option label="禁用" value="INACTIVE" />
            <el-option label="锁定" value="LOCKED" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveUserForm">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, List, Search, Edit, Delete } from '@element-plus/icons-vue'
// ==================== 类型定义 ====================
interface User {
  id: number
  username: string
  realName: string
  role: string
  roleCode: string
  department: string
  status: 'ACTIVE' | 'PENDING' | 'INACTIVE' | 'LOCKED'
  email: string
  phone: string
  lastLoginTime: string
  createTime: string

}
interface Role {
  id: number
  name: string
  code: string
  description: string
}

interface UserForm {
  username: string
  password: string
  realName: string
  email: string
  department: string
  phone: string
  roleCode: string
  status: 'ACTIVE' | 'INACTIVE' | 'LOCKED'
}

// ==================== MOCK 数据 ====================
const mockRoles: Role[] = [
  { id: 1, name: '超级管理员', code: 'SUPER_ADMIN', description: '系统最高权限' },
  { id: 2, name: '科室主任', code: 'DEPT_DIRECTOR', description: '科室管理权限' },
  { id: 3, name: '主治医生', code: 'ATTENDING_DOCTOR', description: '诊断审核权限' },
  { id: 4, name: '病理技师', code: 'PATHOLOGY_TECH', description: '样本处理权限' },
  { id: 5, name: '检验技师', code: 'LAB_TECH', description: '检验操作权限' },
  { id: 6, name: '质量专员', code: 'QA_SPECIALIST', description: '质量管理权限' },
  { id: 7, name: '普通用户', code: 'USER', description: '基础查看权限' }
]

const defaultMockUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    realName: '系统管理员',
    role: '超级管理员',
    roleCode: 'SUPER_ADMIN',
    department: '信息科',
    status: 'ACTIVE',
    email: 'admin@forpep.com',
    phone: '13800138000',
    lastLoginTime: '2024-03-15 09:30:00',
    createTime: '2023-01-01 00:00:00'
  },
  {
    id: 2,
    username: 'zhangming',
    realName: '张明',
    role: '科室主任',
    roleCode: 'DEPT_DIRECTOR',
    department: '病理科',
    status: 'ACTIVE',
    email: 'zhangming@forpep.com',
    phone: '13800138001',
    lastLoginTime: '2024-03-14 16:45:00',
    createTime: '2023-02-15 10:30:00'
  },
  {
    id: 3,
    username: 'lihua',
    realName: '李华',
    role: '主治医生',
    roleCode: 'ATTENDING_DOCTOR',
    department: '病理科',
    status: 'ACTIVE',
    email: 'lihua@forpep.com',
    phone: '13800138002',
    lastLoginTime: '2024-03-13 11:20:00',
    createTime: '2023-03-10 09:00:00'
  },
  {
    id: 4,
    username: 'wangfang',
    realName: '王芳',
    role: '病理技师',
    roleCode: 'PATHOLOGY_TECH',
    department: '病理科',
    status: 'ACTIVE',
    email: 'wangfang@forpep.com',
    phone: '13800138003',
    lastLoginTime: '2024-03-12 14:30:00',
    createTime: '2023-04-20 11:00:00'
  },
  {
    id: 5,
    username: 'chenwei',
    realName: '陈伟',
    role: '检验技师',
    roleCode: 'LAB_TECH',
    department: '检验科',
    status: 'INACTIVE',
    email: 'chenwei@forpep.com',
    phone: '13800138004',
    lastLoginTime: '2024-02-28 10:15:00',
    createTime: '2023-05-05 08:30:00'
  },
  {
    id: 6,
    username: 'liuying',
    realName: '刘颖',
    role: '质量专员',
    roleCode: 'QA_SPECIALIST',
    department: '质量部',
    status: 'ACTIVE',
    email: 'liuying@forpep.com',
    phone: '13800138005',
    lastLoginTime: '2024-03-14 09:00:00',
    createTime: '2023-06-12 14:00:00'
  },
  {
    id: 7,
    username: 'zhaojun',
    realName: '赵军',
    role: '主治医生',
    roleCode: 'ATTENDING_DOCTOR',
    department: '病理科',
    status: 'PENDING',
    email: 'zhaojun@forpep.com',
    phone: '13800138006',
    lastLoginTime: '-',
    createTime: '2024-03-01 16:00:00'
  },
  {
    id: 8,
    username: 'sunli',
    realName: '孙丽',
    role: '普通用户',
    roleCode: 'USER',
    department: '检验科',
    status: 'LOCKED',
    email: 'sunli@forpep.com',
    phone: '13800138007',
    lastLoginTime: '2024-01-15 11:30:00',
    createTime: '2023-08-20 10:00:00'
  }
]

// ==================== 响应式数据 ====================
const loading = ref(false)
const userList = ref<User[]>([])
const allUsers = ref<User[]>([])
const searchKeyword = ref('')
const deptFilter = ref('')
const statusFilter = ref('')
const departmentOptions = ref<string[]>([])
const roleOptions = ref<Role[]>(mockRoles)

// 统计数据
const statTotal = computed(() => allUsers.value.length)
const statActive = computed(() => allUsers.value.filter(u => u.status === 'ACTIVE').length)
const statPending = computed(() => allUsers.value.filter(u => u.status === 'PENDING').length)
const statDisabled = computed(() => allUsers.value.filter(u => u.status === 'INACTIVE' || u.status === 'LOCKED').length)

// 模态框
const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const isEditMode = ref(false)
const currentEditId = ref<number | null>(null)
const userFormRef = ref()

const userForm = reactive<UserForm>({
  username: '',
  password: '',
  realName: '',
  email: '',
  department: '',
  phone: '',
  roleCode: '',
  status: 'ACTIVE'
})

const userFormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  roleCode: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

// ==================== 方法 ====================

// 初始化数据
const initMockData = () => {
  const storedUsers = localStorage.getItem('mockUsers')
  if (storedUsers) {
    allUsers.value = JSON.parse(storedUsers)
  } else {
    allUsers.value = [...defaultMockUsers]
    localStorage.setItem('mockUsers', JSON.stringify(allUsers.value))
  }
}

// 加载部门选项
const loadDepartmentOptions = () => {
  const departments = [...new Set(allUsers.value.map(u => u.department).filter((d): d is string => !!d))]
  departmentOptions.value = departments
}

// 加载用户数据
const loadUserData = () => {
  loading.value = true
  
  let result = [...allUsers.value]
  
  // 搜索筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(u =>
      u.username.toLowerCase().includes(keyword) ||
      u.realName.toLowerCase().includes(keyword) ||
      (u.email && u.email.toLowerCase().includes(keyword))
    )
  }
  
  // 部门筛选
  if (deptFilter.value) {
    result = result.filter(u => u.department === deptFilter.value)
  }
  
  // 状态筛选
  if (statusFilter.value) {
    result = result.filter(u => u.status === statusFilter.value)
  }
  
  userList.value = result
  loading.value = false
}

// 获取状态类型
const getStatusType = (status: string): string => {
  const types: Record<string, string> = {
    'ACTIVE': 'success',
    'PENDING': 'warning',
    'INACTIVE': 'danger',
    'LOCKED': 'info'
  }
  return types[status] || 'info'
}

// 获取状态文本
const getStatusText = (status: string): string => {
  const texts: Record<string, string> = {
    'ACTIVE': '活跃',
    'PENDING': '待审核',
    'INACTIVE': '禁用',
    'LOCKED': '锁定'
  }
  return texts[status] || status
}

// 刷新用户
const refreshUsers = () => {
  loadUserData()
  ElMessage.success('刷新成功')
}

// 新增用户
const addUser = () => {
  isEditMode.value = false
  currentEditId.value = null
  dialogTitle.value = '新增用户'
  
  // 重置表单
  Object.assign(userForm, {
    username: '',
    password: '',
    realName: '',
    email: '',
    department: '',
    phone: '',
    roleCode: '',
    status: 'ACTIVE'
  })
  
  dialogVisible.value = true
}

// 编辑用户
const editUser = (id: number) => {
  const user = allUsers.value.find(u => u.id == id)
  if (!user) {
    ElMessage.error('用户不存在')
    return
  }
  
  isEditMode.value = true
  currentEditId.value = id
  dialogTitle.value = '编辑用户'
  
  Object.assign(userForm, {
    username: user.username,
    password: '',
    realName: user.realName,
    email: user.email || '',
    department: user.department || '',
    phone: user.phone || '',
    roleCode: user.roleCode || '',
    status: user.status || 'ACTIVE'
  })
  
  dialogVisible.value = true
}

// 删除用户
const deleteUser = async (id: number) => {
  const user = allUsers.value.find(u => u.id == id)
  if (!user) return
  
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${user.realName}" (${user.username}) 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const index = allUsers.value.findIndex(u => u.id == id)
    if (index > -1) {
      allUsers.value.splice(index, 1)
      localStorage.setItem('mockUsers', JSON.stringify(allUsers.value))
      loadUserData()
      loadDepartmentOptions()
      ElMessage.success('用户已删除')
    }
  } catch {
    // 用户取消删除
  }
}

// 保存用户表单
const saveUserForm = async () => {
  const valid = await userFormRef.value?.validate().catch(() => false)
  if (!valid) return
  
  if (isEditMode.value && currentEditId.value) {
    // 编辑模式
    const index = allUsers.value.findIndex(u => u.id === currentEditId.value)
    if (index > -1) {
      const roleInfo = mockRoles.find(r => r.code === userForm.roleCode) || mockRoles[6]
      
      allUsers.value[index] = {
        ...allUsers.value[index],
        realName: userForm.realName,
        role: roleInfo.name,
        roleCode: roleInfo.code,
        department: userForm.department,
        status: userForm.status,
        email: userForm.email,
        phone: userForm.phone
      }
      
      localStorage.setItem('mockUsers', JSON.stringify(allUsers.value))
      loadUserData()
      loadDepartmentOptions()
      dialogVisible.value = false
      ElMessage.success('用户已更新')
    }
  } else {
    // 新增模式
    // 检查用户名是否已存在
    if (allUsers.value.some(u => u.username === userForm.username)) {
      ElMessage.error('用户名已存在')
      return
    }
    
    const newId = Math.max(...allUsers.value.map(u => u.id), 0) + 1
    const roleInfo = mockRoles.find(r => r.code === userForm.roleCode) || mockRoles[6]
    
    const newUser: User = {
      id: newId,
      username: userForm.username,
      realName: userForm.realName,
      role: roleInfo.name,
      roleCode: roleInfo.code,
      department: userForm.department || '',
      status: userForm.status || 'ACTIVE',
      email: userForm.email || '',
      phone: userForm.phone || '',
      lastLoginTime: '-',
      createTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
    }
    
    allUsers.value.push(newUser)
    localStorage.setItem('mockUsers', JSON.stringify(allUsers.value))
    loadUserData()
    loadDepartmentOptions()
    dialogVisible.value = false
    ElMessage.success('用户已创建')
  }
}

// 应用筛选
const applyFilters = () => {
  loadUserData()
}

// ==================== 生命周期 ====================
onMounted(() => {
  initMockData()
  loadDepartmentOptions()
  loadUserData()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$bg-color: #f8fafc;

.user-management {
  min-height: 100vh;
  background-color: $bg-color;
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    font-size: 1.5rem;
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn-refresh {
  background: rgba(255,255,255,0.2);
  border: 1px solid rgba(255,255,255,0.3);
  color: white;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255,255,255,0.3);
    color: white;
    transform: translateY(-1px);
  }
}

.btn-action {
  background: #667eea;
  border: 1px solid #667eea;
  color: white;
  transition: all 0.3s ease;

  &:hover {
    background: #6b46c1;
    border-color: #6b46c1;
    color: white;
    transform: translateY(-1px);
  }
}

// 内容区域
.content-area {
  padding: 1.5rem;
}

// 统计卡片
.stat-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #333;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

// 筛选卡片
.filter-card {
  margin-bottom: 1.5rem;
  border-radius: 12px;
  background: white;

  :deep(.el-card__body) {
    padding: 1.25rem;
  }
}

// 表格卡片
.table-card {
  border-radius: 12px;
  background: white;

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

// 表格样式
:deep(.el-table) {
  .el-table__header-wrapper {
    th {
      background: #f8f9fa;
      font-weight: 600;
      color: #495057;
      padding: 1rem;
    }
  }

  .el-table__row {
    td {
      padding: 1rem;
      vertical-align: middle;
    }

    &:hover {
      background: #f8f9fa;
    }
  }
}

.fw-medium {
  font-weight: 500;
}

.text-muted {
  color: #6c757d;
}

// 对话框样式
:deep(.el-dialog) {
  .el-dialog__header {
    border-bottom: 1px solid #e9ecef;
    margin-right: 0;
    padding: 1rem 1.25rem;
  }

  .el-dialog__body {
    padding: 1.25rem;
  }

  .el-dialog__footer {
    border-top: 1px solid #e9ecef;
    padding: 1rem 1.25rem;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

// Element Plus 按钮颜色覆盖
:deep(.el-button--primary) {
  background-color: #667eea;
  border-color: #667eea;

  &:hover {
    background-color: #6b46c1;
    border-color: #6b46c1;
  }
}

:deep(.el-button--primary.is-plain) {
  background-color: transparent;
  border-color: #667eea;
  color: #667eea;

  &:hover {
    background-color: #667eea;
    border-color: #667eea;
    color: white;
  }
}

:deep(.el-button--danger.is-plain) {
  &:hover {
    background-color: #f56c6c;
    border-color: #f56c6c;
    color: white;
  }
}

// 表单输入框焦点颜色
:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #667eea inset;
}

:deep(.el-select .el-input.is-focus .el-input__wrapper) {
  box-shadow: 0 0 0 1px #667eea inset;
}
</style>
