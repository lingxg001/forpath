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
          <el-col :xs="12" :sm="12" :md="6" :lg="6">
            <div class="stat-card border-primary">
              <div class="stat-icon primary">
                <el-icon><UserFilled /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.total }}</div>
                <div class="stat-label">用户总数</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="12" :md="6" :lg="6">
            <div class="stat-card border-success">
              <div class="stat-icon success">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.active }}</div>
                <div class="stat-label">活跃用户</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="12" :md="6" :lg="6">
            <div class="stat-card border-warning">
              <div class="stat-icon warning">
                <el-icon><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.todayNew }}</div>
                <div class="stat-label">今日新增</div>
              </div>
            </div>
          </el-col>
          <el-col :xs="12" :sm="12" :md="6" :lg="6">
            <div class="stat-card border-danger">
              <div class="stat-icon danger">
                <el-icon><CircleClose /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.disabled }}</div>
                <div class="stat-label">禁用用户</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 搜索筛选区 -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16" align="middle">
          <el-col :xs="24" :sm="12" :md="6" :lg="5">
            <el-input
              v-model="filterForm.username"
              placeholder="用户名"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><User /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="6" :lg="5">
            <el-input
              v-model="filterForm.realName"
              placeholder="姓名"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Avatar /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :xs="24" :sm="12" :md="6" :lg="5">
            <el-select
              v-model="filterForm.department"
              placeholder="部门"
              clearable
              style="width: 100%"
            >
              <el-option
                v-for="dept in departmentOptions"
                :key="dept"
                :label="dept"
                :value="dept"
              />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="12" :md="6" :lg="5">
            <el-select
              v-model="filterForm.status"
              placeholder="状态"
              clearable
              style="width: 100%"
            >
              <el-option label="活跃" value="ACTIVE" />
              <el-option label="待审核" value="PENDING" />
              <el-option label="禁用" value="INACTIVE" />
              <el-option label="锁定" value="LOCKED" />
            </el-select>
          </el-col>
          <el-col :xs="24" :sm="24" :md="24" :lg="4">
            <el-button type="primary" @click="handleSearch">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilter">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 用户列表</span>
            <el-button type="info" link @click="loadData">
              <el-icon><Refresh /></el-icon> 刷新
            </el-button>
          </div>
        </template>

        <el-table
          :data="filteredUserList"
          stripe
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="username" label="用户名" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <div class="user-cell">
                <el-avatar :size="28" :icon="UserFilled" />
                <span class="username">{{ row.username }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="realName" label="姓名" min-width="100" show-overflow-tooltip />
          <el-table-column prop="department" label="部门" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag size="small" type="info" effect="plain">
                {{ row.department || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="role" label="角色" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag size="small" :type="getRoleType(row.roleCode)">
                {{ row.role }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" min-width="160" show-overflow-tooltip />
          <el-table-column label="操作" width="220" fixed="right">
            <template #default="{ row }">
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
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.size"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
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
        <el-form-item label="姓名" prop="realName">
          <el-input
            v-model="form.realName"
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
              <el-select
                v-model="form.department"
                placeholder="选择部门"
                clearable
                style="width: 100%"
              >
                <el-option
                  v-for="dept in departmentOptions"
                  :key="dept"
                  :label="dept"
                  :value="dept"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="角色" prop="roleCode">
              <el-select
                v-model="form.roleCode"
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
          <el-radio-group v-model="form.status">
            <el-radio label="ACTIVE">活跃</el-radio>
            <el-radio label="PENDING">待审核</el-radio>
            <el-radio label="INACTIVE">禁用</el-radio>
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
          />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="passwordForm.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSavePassword" :loading="savingPassword">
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
  Edit, Key, CircleCheck, CircleClose, List, Avatar,
  TrendCharts
} from '@element-plus/icons-vue'

// 类型定义
interface UserItem {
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

interface RoleOption {
  id: number
  name: string
  code: string
}

// 常量
const USE_MOCK = true

// 角色选项
const roleOptions: RoleOption[] = [
  { id: 1, name: '超级管理员', code: 'SUPER_ADMIN' },
  { id: 2, name: '科室主任', code: 'DEPT_DIRECTOR' },
  { id: 3, name: '主治医生', code: 'ATTENDING_DOCTOR' },
  { id: 4, name: '病理技师', code: 'PATHOLOGY_TECH' },
  { id: 5, name: '检验技师', code: 'LAB_TECH' },
  { id: 6, name: '质量专员', code: 'QA_SPECIALIST' },
  { id: 7, name: '普通用户', code: 'USER' }
]

// Mock用户数据
const mockUsers: UserItem[] = [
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
    createTime: '2024-03-15 16:00:00'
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
  },
  {
    id: 9,
    username: 'zhouqiang',
    realName: '周强',
    role: '病理技师',
    roleCode: 'PATHOLOGY_TECH',
    department: '病理科',
    status: 'ACTIVE',
    email: 'zhouqiang@forpep.com',
    phone: '13800138008',
    lastLoginTime: '2024-03-15 08:00:00',
    createTime: '2024-03-15 08:00:00'
  },
  {
    id: 10,
    username: 'wumin',
    realName: '吴敏',
    role: '检验技师',
    roleCode: 'LAB_TECH',
    department: '检验科',
    status: 'ACTIVE',
    email: 'wumin@forpep.com',
    phone: '13800138009',
    lastLoginTime: '2024-03-14 17:30:00',
    createTime: '2023-09-10 09:30:00'
  },
  {
    id: 11,
    username: 'zhengyang',
    realName: '郑洋',
    role: '普通用户',
    roleCode: 'USER',
    department: '信息科',
    status: 'ACTIVE',
    email: 'zhengyang@forpep.com',
    phone: '13800138010',
    lastLoginTime: '2024-03-13 14:00:00',
    createTime: '2023-10-05 11:00:00'
  },
  {
    id: 12,
    username: 'fengjie',
    realName: '冯杰',
    role: '质量专员',
    roleCode: 'QA_SPECIALIST',
    department: '质量部',
    status: 'INACTIVE',
    email: 'fengjie@forpep.com',
    phone: '13800138011',
    lastLoginTime: '2024-02-01 09:00:00',
    createTime: '2023-11-20 15:30:00'
  }
]

// 部门选项
const departmentOptions = ['病理科', '检验科', '信息科', '质量部', '行政科']

// 路由
const router = useRouter()

// 响应式数据
const loading = ref(false)
const userList = ref<UserItem[]>([])
const filterForm = reactive({
  username: '',
  realName: '',
  department: '',
  status: ''
})

// 分页
const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

// 弹窗相关
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()
const saving = ref(false)
const currentUserId = ref<number | null>(null)

const form = reactive({
  username: '',
  password: '',
  realName: '',
  email: '',
  phone: '',
  department: '',
  roleCode: '',
  status: 'ACTIVE' as UserItem['status']
})

// 表单验证规则
const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 100, message: '长度在 6 到 100 个字符', trigger: 'blur' }
  ],
  realName: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ],
  roleCode: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ]
}

// 重置密码弹窗
const passwordDialogVisible = ref(false)
const passwordFormRef = ref<FormInstance>()
const savingPassword = ref(false)
const passwordForm = reactive({
  userId: null as number | null,
  newPassword: '',
  confirmPassword: ''
})

const passwordRules: FormRules = {
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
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

// 计算属性 - 统计数据
const statistics = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return {
    total: userList.value.length,
    active: userList.value.filter(u => u.status === 'ACTIVE').length,
    todayNew: userList.value.filter(u => u.createTime.startsWith(today.replace(/-/g, '-'))).length,
    disabled: userList.value.filter(u => u.status === 'INACTIVE' || u.status === 'LOCKED').length
  }
})

// 计算属性 - 过滤后的用户列表（前端分页）
const filteredUserList = computed(() => {
  let result = [...userList.value]

  if (filterForm.username) {
    result = result.filter(u => u.username.toLowerCase().includes(filterForm.username.toLowerCase()))
  }
  if (filterForm.realName) {
    result = result.filter(u => u.realName.includes(filterForm.realName))
  }
  if (filterForm.department) {
    result = result.filter(u => u.department === filterForm.department)
  }
  if (filterForm.status) {
    result = result.filter(u => u.status === filterForm.status)
  }

  pagination.total = result.length

  // 分页
  const start = (pagination.page - 1) * pagination.size
  const end = start + pagination.size
  return result.slice(start, end)
})

// 状态相关方法
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    ACTIVE: 'success',
    PENDING: 'warning',
    INACTIVE: 'danger',
    LOCKED: 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    ACTIVE: '活跃',
    PENDING: '待审核',
    INACTIVE: '禁用',
    LOCKED: '锁定'
  }
  return map[status] || status
}

const getRoleType = (roleCode: string) => {
  const map: Record<string, string> = {
    SUPER_ADMIN: 'danger',
    DEPT_DIRECTOR: 'warning',
    ATTENDING_DOCTOR: 'success',
    PATHOLOGY_TECH: 'primary',
    LAB_TECH: 'primary',
    QA_SPECIALIST: 'info',
    USER: ''
  }
  return map[roleCode] || ''
}

// 加载数据
const loadData = async () => {
  loading.value = true
  try {
    if (USE_MOCK) {
      // 模拟API延迟
      await new Promise(resolve => setTimeout(resolve, 300))
      userList.value = [...mockUsers]
      pagination.total = mockUsers.length
    } else {
      // 实际API调用
      const params = new URLSearchParams({
        page: String(pagination.page),
        size: String(pagination.size)
      })
      const response = await fetch(`http://localhost:8082/api/users?${params}`, {
        credentials: 'include'
      })
      const result = await response.json()
      if (result.success) {
        userList.value = result.data.list || []
        pagination.total = result.data.total || 0
      }
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadData()
}

// 重置筛选
const resetFilter = () => {
  filterForm.username = ''
  filterForm.realName = ''
  filterForm.department = ''
  filterForm.status = ''
  pagination.page = 1
  loadData()
}

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.page = 1
}

const handlePageChange = (page: number) => {
  pagination.page = page
}

// 打开新增弹窗
const openAddDialog = () => {
  isEdit.value = false
  currentUserId.value = null
  Object.assign(form, {
    username: '',
    password: '',
    realName: '',
    email: '',
    phone: '',
    department: '',
    roleCode: '',
    status: 'ACTIVE'
  })
  dialogVisible.value = true
}

// 编辑用户
const handleEdit = (row: UserItem) => {
  isEdit.value = true
  currentUserId.value = row.id
  Object.assign(form, {
    username: row.username,
    realName: row.realName,
    email: row.email,
    phone: row.phone,
    department: row.department,
    roleCode: row.roleCode,
    status: row.status
  })
  dialogVisible.value = true
}

// 保存用户
const handleSave = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    saving.value = true
    try {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 300))

        if (isEdit.value && currentUserId.value) {
          // 编辑
          const index = userList.value.findIndex(u => u.id === currentUserId.value)
          if (index !== -1) {
            const role = roleOptions.find(r => r.code === form.roleCode)
            userList.value[index] = {
              ...userList.value[index],
              realName: form.realName,
              email: form.email,
              phone: form.phone,
              department: form.department,
              role: role?.name || '',
              roleCode: form.roleCode,
              status: form.status
            }
          }
          ElMessage.success('用户更新成功')
        } else {
          // 新增
          const role = roleOptions.find(r => r.code === form.roleCode)
          const newId = Math.max(...userList.value.map(u => u.id), 0) + 1
          userList.value.unshift({
            id: newId,
            username: form.username,
            realName: form.realName,
            role: role?.name || '',
            roleCode: form.roleCode,
            department: form.department,
            status: form.status,
            email: form.email,
            phone: form.phone,
            lastLoginTime: '-',
            createTime: new Date().toISOString().replace('T', ' ').substring(0, 19)
          })
          ElMessage.success('用户创建成功')
        }
        dialogVisible.value = false
      } else {
        // 实际API调用
        const url = isEdit.value
          ? `http://localhost:8082/api/users/${currentUserId.value}`
          : 'http://localhost:8082/api/users'
        const method = isEdit.value ? 'PUT' : 'POST'

        const response = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(form)
        })

        const result = await response.json()
        if (result.success) {
          ElMessage.success(isEdit.value ? '用户更新成功' : '用户创建成功')
          dialogVisible.value = false
          loadData()
        } else {
          ElMessage.error(result.message || '保存失败')
        }
      }
    } catch (error) {
      ElMessage.error('操作失败')
    } finally {
      saving.value = false
    }
  })
}

// 切换状态
const handleToggleStatus = async (row: UserItem, newStatus: UserItem['status']) => {
  const actionText = newStatus === 'ACTIVE' ? '启用' : '禁用'
  try {
    await ElMessageBox.confirm(
      `确定要${actionText}用户 "${row.realName}" 吗？`,
      '确认操作',
      { type: 'warning' }
    )

    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 200))
      const index = userList.value.findIndex(u => u.id === row.id)
      if (index !== -1) {
        userList.value[index].status = newStatus
      }
      ElMessage.success(`${actionText}成功`)
    } else {
      const response = await fetch(`http://localhost:8082/api/users/${row.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus })
      })

      const result = await response.json()
      if (result.success) {
        ElMessage.success(`${actionText}成功`)
        loadData()
      } else {
        ElMessage.error(result.message || '操作失败')
      }
    }
  } catch {
    // 用户取消
  }
}

// 重置密码
const handleResetPassword = (row: UserItem) => {
  passwordForm.userId = row.id
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
  passwordDialogVisible.value = true
}

const handleSavePassword = async () => {
  if (!passwordFormRef.value) return

  await passwordFormRef.value.validate(async (valid) => {
    if (!valid) return

    savingPassword.value = true
    try {
      if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 200))
        ElMessage.success('密码重置成功')
        passwordDialogVisible.value = false
      } else {
        const response = await fetch(`http://localhost:8082/api/users/${passwordForm.userId}/password`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ newPassword: passwordForm.newPassword })
        })

        const result = await response.json()
        if (result.success) {
          ElMessage.success('密码重置成功')
          passwordDialogVisible.value = false
        } else {
          ElMessage.error(result.message || '重置失败')
        }
      }
    } catch (error) {
      ElMessage.error('操作失败')
    } finally {
      savingPassword.value = false
    }
  })
}

// 生命周期
onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
.user-management-page {
  min-height: 100vh;
  background: #f5f7fa;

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
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      }

      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
      }
    }

    .header-right {
      display: flex;
      gap: 10px;
    }
  }

  // 主内容区
  .main-content {
    padding: 1.5rem;

    // 统计卡片
    .statistics-cards {
      margin-bottom: 1.5rem;

      .stat-card {
        background: white;
        border-radius: 8px;
        padding: 1.25rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        border-left: 4px solid;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        transition: all 0.3s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        &.border-primary {
          border-left-color: #5a67d8;
        }

        &.border-success {
          border-left-color: #10b981;
        }

        &.border-warning {
          border-left-color: #f59e0b;
        }

        &.border-danger {
          border-left-color: #ef4444;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;

          &.primary {
            background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
            color: white;
          }

          &.success {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
          }

          &.warning {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            color: white;
          }

          &.danger {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            color: white;
          }
        }

        .stat-info {
          flex: 1;

          .stat-value {
            font-size: 1.75rem;
            font-weight: 700;
            color: #1f2937;
            line-height: 1.2;
          }

          .stat-label {
            color: #6b7280;
            font-size: 0.875rem;
            margin-top: 0.25rem;
          }
        }
      }
    }

    // 筛选卡片
    .filter-card {
      margin-bottom: 1.5rem;
      border-radius: 8px;

      :deep(.el-card__body) {
        padding: 1.25rem;
      }
    }

    // 表格卡片
    .table-card {
      border-radius: 8px;

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        span {
          display: flex;
          align-items: center;
          gap: 6px;
          font-weight: 600;
          color: #374151;
        }
      }

      .user-cell {
        display: flex;
        align-items: center;
        gap: 8px;

        .username {
          font-weight: 500;
        }
      }

      .pagination-wrapper {
        display: flex;
        justify-content: flex-end;
        margin-top: 1.5rem;
        padding-top: 1rem;
        border-top: 1px solid #e5e7eb;
      }
    }
  }

  // 用户表单
  .user-form {
    :deep(.el-form-item) {
      margin-bottom: 1.25rem;
    }
  }
}

// 响应式调整
@media (max-width: 768px) {
  .user-management-page {
    .page-header {
      flex-direction: column;
      gap: 1rem;
      text-align: center;

      .header-right {
        width: 100%;
        justify-content: center;
      }
    }

    .main-content {
      padding: 1rem;

      .statistics-cards {
        .el-col {
          margin-bottom: 1rem;
        }
      }
    }
  }
}
</style>
