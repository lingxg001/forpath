<template>
  <div class="role-permission-management">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h3><i class="bi bi-shield-check me-2"></i>角色权限管理</h3>
        <p>系统角色与权限配置 - ISO 15189/CNAS-CL02:2023</p>
      </div>
      <div>
        <el-button type="info" plain class="me-2" @click="goToPermissionManagement">
          <i class="bi bi-shield-lock"></i> 权限管理
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddRoleModal">
          <i class="bi bi-plus-lg"></i> 新增角色
        </el-button>
      </div>
    </div>

    <!-- Content -->
    <div class="p-4">
      <!-- Statistics Cards -->
      <el-row :gutter="16" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statTotalRoles }}</div>
            <div class="stat-label">角色总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statTotalPermissions }}</div>
            <div class="stat-label">权限总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statPermissionGroups }}</div>
            <div class="stat-label">权限分组</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statRoleUsers }}</div>
            <div class="stat-label">角色成员</div>
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="16">
        <!-- Left: Role List -->
        <el-col :span="8">
          <el-card class="content-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span><i class="bi bi-person-badge me-2"></i>角色列表</span>
                <el-button type="info" text size="small" @click="loadRoles">
                  <i class="bi bi-arrow-clockwise"></i>
                </el-button>
              </div>
            </template>
            <!-- Search -->
            <div class="p-3 border-bottom">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索角色..."
                clearable
                @input="filterRoles"
              >
                <template #prefix>
                  <i class="bi bi-search"></i>
                </template>
              </el-input>
            </div>
            <!-- Role List Container -->
            <div class="role-list-container" style="max-height: 500px; overflow-y: auto;">
              <div v-if="filteredRoles.length === 0" class="text-center text-muted py-4">
                {{ roles.length === 0 ? '加载中...' : '暂无角色' }}
              </div>
              <div
                v-for="role in filteredRoles"
                :key="role.id"
                class="role-card"
                :class="{ active: currentRoleId === role.id }"
                @click="selectRole(role.id)"
              >
                <div class="d-flex justify-content-between align-items-start">
                  <div>
                    <div class="role-name">{{ role.name }}</div>
                    <div class="role-code">{{ role.code }}</div>
                  </div>
                  <el-tag v-if="role.permissions?.length" type="primary" size="small">
                    {{ role.permissions.length }} 权限
                  </el-tag>
                </div>
                <div v-if="role.description" class="role-desc">{{ role.description }}</div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- Right: Role Details -->
        <el-col :span="16">
          <!-- Empty State -->
          <el-card v-if="!currentRoleId" class="content-card" shadow="never">
            <div class="empty-state">
              <i class="bi bi-shield" style="font-size: 48px; color: #dee2e6;"></i>
              <p>请从左侧选择一个角色查看详情</p>
            </div>
          </el-card>

          <!-- Role Detail Content -->
          <template v-else>
            <!-- Role Info Card -->
            <el-card class="content-card mb-4" shadow="never">
              <template #header>
                <div class="card-header">
                  <span><i class="bi bi-info-circle me-2"></i>角色信息</span>
                  <div>
                    <el-button type="primary" plain size="small" class="me-2" @click="openEditRoleModal">
                      <i class="bi bi-pencil"></i> 编辑
                    </el-button>
                    <el-button type="danger" plain size="small" @click="deleteRole">
                      <i class="bi bi-trash"></i> 删除
                    </el-button>
                  </div>
                </div>
              </template>
              <el-row :gutter="16">
                <el-col :span="12">
                  <el-form-item label="角色名称" class="form-label text-muted small">
                    <div class="fw-bold fs-5">{{ currentRole?.name || '-' }}</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="角色代码" class="form-label text-muted small">
                    <div class="font-monospace">{{ currentRole?.code || '-' }}</div>
                  </el-form-item>
                </el-col>
                <el-col :span="24">
                  <el-form-item label="描述" class="form-label text-muted small">
                    <div>{{ currentRole?.description || '暂无描述' }}</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="创建时间" class="form-label text-muted small">
                    <div>{{ formatDateTime(currentRole?.createTime) }}</div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="更新时间" class="form-label text-muted small">
                    <div>{{ formatDateTime(currentRole?.updateTime) }}</div>
                  </el-form-item>
                </el-col>
              </el-row>
            </el-card>

            <!-- Permission Assignment -->
            <el-card class="content-card mb-4" shadow="never">
              <template #header>
                <div class="card-header">
                  <span><i class="bi bi-key me-2"></i>权限分配</span>
                  <el-button type="primary" size="small" @click="savePermissions">
                    <i class="bi bi-save"></i> 保存权限
                  </el-button>
                </div>
              </template>
              <div class="mb-3">
                <el-button size="small" @click="checkAllPermissions(true)">
                  <i class="bi bi-check-all"></i> 全选
                </el-button>
                <el-button size="small" class="mx-2" @click="checkAllPermissions(false)">
                  <i class="bi bi-x-lg"></i> 全不选
                </el-button>
                <el-button size="small" @click="expandAllGroups(true)">
                  <i class="bi bi-arrows-expand"></i> 展开全部
                </el-button>
              </div>
              <!-- Permission Tree -->
              <div class="permission-tree">
                <div v-if="permissionGroups.length === 0" class="text-center text-muted py-4">
                  加载中...
                </div>
                <div
                  v-for="(group, index) in permissionGroups"
                  :key="group.id"
                  class="permission-group"
                >
                  <div class="permission-group-header" @click="toggleGroup(index)">
                    <i
                      class="bi tree-toggle"
                      :class="collapsedGroups.has(index) ? 'bi-caret-right-fill' : 'bi-caret-down-fill'"
                    ></i>
                    <i :class="['bi', group.icon]"></i>
                    <span>{{ group.name }}</span>
                    <el-tag size="small" class="ms-2">
                      {{ getGroupCheckedCount(group) }}/{{ group.permissions.length }}
                    </el-tag>
                  </div>
                  <div
                    v-show="!collapsedGroups.has(index)"
                    class="permission-group-content"
                  >
                    <div class="permission-list">
                      <div class="permission-item border-bottom pb-2 mb-2">
                        <el-checkbox
                          :indeterminate="getGroupIndeterminate(group)"
                          :checked="getGroupAllChecked(group)"
                          @change="(val: boolean) => toggleGroupPermissions(group, val)"
                        >
                          <span class="fw-bold">全选{{ group.name }}</span>
                        </el-checkbox>
                      </div>
                      <div
                        v-for="perm in group.permissions"
                        :key="perm.id"
                        class="permission-item"
                      >
                        <el-checkbox
                          :model-value="selectedPermissions.has(perm.id)"
                          @change="(val: boolean) => togglePermission(perm.id, val)"
                        >
                          {{ perm.name }}
                          <div class="text-muted">{{ perm.description || '' }}</div>
                        </el-checkbox>
                        <el-tag size="small" type="info" class="font-monospace">
                          {{ perm.code || '' }}
                        </el-tag>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </el-card>

            <!-- Role Members -->
            <el-card class="content-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span><i class="bi bi-people me-2"></i>角色成员</span>
                </div>
              </template>
              <div v-if="roleMembers.length === 0" class="text-center text-muted py-4">
                暂无成员
              </div>
              <el-row v-else :gutter="12">
                <el-col
                  v-for="user in roleMembers"
                  :key="user.id"
                  :span="12"
                >
                  <div class="user-item">
                    <div class="user-avatar">{{ getUserInitials(user) }}</div>
                    <div class="user-info">
                      <div class="user-name">{{ user.name || user.username }}</div>
                      <div class="user-dept">{{ user.department || '暂无部门' }}</div>
                    </div>
                    <el-tag
                      :type="user.status === 'ACTIVE' ? 'success' : 'info'"
                      size="small"
                    >
                      {{ user.status === 'ACTIVE' ? '活跃' : '禁用' }}
                    </el-tag>
                  </div>
                </el-col>
              </el-row>
            </el-card>
          </template>
        </el-col>
      </el-row>
    </div>

    <!-- Add/Edit Role Dialog -->
    <el-dialog
      v-model="roleDialogVisible"
      :title="roleForm.id ? '编辑角色' : '新增角色'"
      width="500px"
    >
      <el-form
        ref="roleFormRef"
        :model="roleForm"
        :rules="roleRules"
        label-width="100px"
      >
        <el-form-item label="角色代码" prop="code">
          <el-input
            v-model="roleForm.code"
            placeholder="如：ROLE_ADMIN"
            :disabled="!!roleForm.id"
          />
          <div class="form-text">使用大写字母和下划线，如：ROLE_ADMIN</div>
        </el-form-item>
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="如：系统管理员" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="roleForm.description"
            type="textarea"
            rows="3"
            placeholder="角色描述..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRole">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

const router = useRouter()

// ==================== Types ====================
interface Role {
  id: number
  code: string
  name: string
  description?: string
  status?: string
  permissions?: Permission[]
  permissionIds?: number[]
  userCount?: number
  createdAt?: string
  createTime?: string
  updateTime?: string
}

interface Permission {
  id: number
  code: string
  name: string
  module?: string
  resource?: string
  description?: string
  sortOrder?: number
}

interface PermissionGroup {
  id: string
  name: string
  icon: string
  permissions: Permission[]
}

interface User {
  id: number
  username: string
  name?: string
  roleId?: number
  department?: string
  roles?: Array<{ id: number; roleName: string }>
  status?: string
}

// ==================== Mock Data ====================
const USE_MOCK = true

const mockRoles: Role[] = [
  { id: 1, code: 'ADMIN', name: '系统管理员', description: '系统最高权限', status: 'ACTIVE', permissionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], userCount: 2, createdAt: '2024-01-01' },
  { id: 2, code: 'DIRECTOR', name: '实验室主任', description: '实验室管理权限', status: 'ACTIVE', permissionIds: [3, 4, 5, 6, 7, 8], userCount: 1, createdAt: '2024-01-01' },
  { id: 3, code: 'DOCTOR', name: '医生', description: '诊断和报告权限', status: 'ACTIVE', permissionIds: [5, 6, 7], userCount: 5, createdAt: '2024-01-01' },
  { id: 4, code: 'TECHNICIAN', name: '技师', description: '检测操作权限', status: 'ACTIVE', permissionIds: [6, 7], userCount: 8, createdAt: '2024-01-01' },
  { id: 5, code: 'QC', name: '质控员', description: '质控管理权限', status: 'ACTIVE', permissionIds: [4, 6, 7, 8], userCount: 2, createdAt: '2024-01-01' }
]

const mockPermissions: Permission[] = [
  { id: 1, code: 'USER_MANAGE', name: '用户管理', module: '系统管理', description: '管理系统用户' },
  { id: 2, code: 'ROLE_MANAGE', name: '角色管理', module: '系统管理', description: '管理系统角色' },
  { id: 3, code: 'PERMISSION_MANAGE', name: '权限管理', module: '系统管理', description: '管理系统权限' },
  { id: 4, code: 'QC_MANAGE', name: '质控管理', module: '质量管理', description: '管理质控数据' },
  { id: 5, code: 'REPORT_VIEW', name: '报告查看', module: '报告管理', description: '查看检验报告' },
  { id: 6, code: 'REPORT_CREATE', name: '报告创建', module: '报告管理', description: '创建检验报告' },
  { id: 7, code: 'REPORT_EDIT', name: '报告编辑', module: '报告管理', description: '编辑检验报告' },
  { id: 8, code: 'DATA_EXPORT', name: '数据导出', module: '数据管理', description: '导出系统数据' },
  { id: 9, code: 'SYSTEM_CONFIG', name: '系统配置', module: '系统管理', description: '配置系统参数' },
  { id: 10, code: 'LOG_VIEW', name: '日志查看', module: '系统管理', description: '查看操作日志' }
]

const mockUsers: User[] = [
  { id: 1, username: 'admin', name: '系统管理员', roleId: 1, status: 'ACTIVE' },
  { id: 2, username: 'director', name: '王主任', roleId: 2, status: 'ACTIVE' },
  { id: 3, username: 'doctor1', name: '张医生', roleId: 3, status: 'ACTIVE' },
  { id: 4, username: 'doctor2', name: '李医生', roleId: 3, status: 'ACTIVE' },
  { id: 5, username: 'tech1', name: '陈技师', roleId: 4, status: 'ACTIVE' },
  { id: 6, username: 'tech2', name: '刘技师', roleId: 4, status: 'ACTIVE' },
  { id: 7, username: 'qc1', name: '赵质控', roleId: 5, status: 'ACTIVE' }
]

// ==================== State ====================
const roles = ref<Role[]>([])
const permissions = ref<Permission[]>([])
const permissionGroups = ref<PermissionGroup[]>([])
const users = ref<User[]>([])
const currentRoleId = ref<number | null>(null)
const selectedPermissions = ref<Set<number>>(new Set())
const collapsedGroups = ref<Set<number>>(new Set())
const searchKeyword = ref('')

// Form
const roleDialogVisible = ref(false)
const roleFormRef = ref<FormInstance>()
const roleForm = reactive<{
  id?: number
  code: string
  name: string
  description: string
}>({
  code: '',
  name: '',
  description: ''
})

const roleRules: FormRules = {
  code: [
    { required: true, message: '请输入角色代码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '请使用大写字母和下划线', trigger: 'blur' }
  ],
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }]
}

// ==================== Computed ====================
const filteredRoles = computed(() => {
  if (!searchKeyword.value.trim()) return roles.value
  const keyword = searchKeyword.value.toLowerCase().trim()
  return roles.value.filter(role =>
    (role.name?.toLowerCase().includes(keyword)) ||
    (role.code?.toLowerCase().includes(keyword)) ||
    (role.description?.toLowerCase().includes(keyword))
  )
})

const currentRole = computed(() => {
  return roles.value.find(r => r.id === currentRoleId.value)
})

const roleMembers = computed(() => {
  if (!currentRoleId.value) return []
  return users.value.filter(user =>
    user.roles?.some(r => r.id === currentRoleId.value)
  )
})

// Statistics
const statTotalRoles = computed(() => roles.value.length)
const statTotalPermissions = computed(() => permissions.value.length)
const statPermissionGroups = computed(() => permissionGroups.value.length)
const statRoleUsers = computed(() => roleMembers.value.length)

// ==================== Methods ====================
// Navigation
const goToPermissionManagement = () => {
  router.push('/permission')
}

// Format date time
const formatDateTime = (date?: string | number | Date) => {
  if (!date) return '-'
  const d = new Date(date)
  if (isNaN(d.getTime())) return '-'
  return d.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Get user initials
const getUserInitials = (user: User) => {
  return (user.name || user.username || '?').charAt(0).toUpperCase()
}

// Load roles
const loadRoles = async () => {
  if (USE_MOCK) {
    roles.value = mockRoles.map(r => ({ ...r, permissions: r.permissionIds?.map(pid =>
      mockPermissions.find(p => p.id === pid)
    ).filter(Boolean) as Permission[] }))
    return
  }
  
  try {
    const response = await fetch('http://localhost:8082/api/roles/all', {
      credentials: 'include'
    })
    if (response.ok) {
      const result = await response.json()
      if (result.success) {
        roles.value = result.data || []
      }
    } else {
      roles.value = mockRoles
    }
  } catch (error) {
    console.log('API不可用，使用模拟数据')
    roles.value = mockRoles
  }
}

// Filter roles
const filterRoles = () => {
  // Computed automatically handles filtering
}

// Select role
const selectRole = (roleId: number) => {
  currentRoleId.value = roleId
  const role = roles.value.find(r => r.id === roleId)
  if (role) {
    showRoleDetail(role)
  }
}

// Show role detail
const showRoleDetail = (role: Role) => {
  selectedPermissions.value = new Set((role.permissions || []).map(p => p.id))
}

// Open add role modal
const openAddRoleModal = () => {
  roleForm.id = undefined
  roleForm.code = ''
  roleForm.name = ''
  roleForm.description = ''
  roleDialogVisible.value = true
}

// Open edit role modal
const openEditRoleModal = () => {
  if (!currentRoleId.value) {
    ElMessage.warning('请先选择一个角色')
    return
  }
  const role = roles.value.find(r => r.id === currentRoleId.value)
  if (!role) return
  
  roleForm.id = role.id
  roleForm.code = role.code || ''
  roleForm.name = role.name || ''
  roleForm.description = role.description || ''
  roleDialogVisible.value = true
}

// Save role
const saveRole = async () => {
  if (!roleFormRef.value) return
  
  await roleFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    const data = {
      code: roleForm.code.trim(),
      name: roleForm.name.trim(),
      description: roleForm.description.trim()
    }
    
    try {
      let response
      if (roleForm.id) {
        response = await fetch(`/api/roles/${roleForm.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data)
        })
      } else {
        response = await fetch('http://localhost:8082/api/roles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data)
        })
      }
      
      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          ElMessage.success(roleForm.id ? '角色更新成功' : '角色创建成功')
          roleDialogVisible.value = false
          await loadRoles()
          if (roleForm.id && currentRoleId.value === roleForm.id) {
            selectRole(currentRoleId.value)
          }
        } else {
          ElMessage.error(result.message || '保存失败')
        }
      } else {
        ElMessage.success(roleForm.id ? '角色更新成功（模拟）' : '角色创建成功（模拟）')
        roleDialogVisible.value = false
        await loadRoles()
      }
    } catch (error) {
      ElMessage.success(roleForm.id ? '角色更新成功（模拟）' : '角色创建成功（模拟）')
      roleDialogVisible.value = false
      await loadRoles()
    }
  })
}

// Delete role
const deleteRole = async () => {
  if (!currentRoleId.value) {
    ElMessage.warning('请先选择一个角色')
    return
  }
  
  const role = roles.value.find(r => r.id === currentRoleId.value)
  if (!role) return
  
  try {
    await ElMessageBox.confirm(
      `确定要删除角色"${role.name}" 吗？\n\n注意：如果该角色已分配给用户，删除可能会失败。`,
      '确认删除',
      { type: 'warning' }
    )
    
    try {
      const response = await fetch(`/api/roles/${currentRoleId.value}`, {
        method: 'DELETE',
        credentials: 'include'
      })
      
      if (response.ok) {
        const result = await response.json()
        if (result.success) {
          ElMessage.success('角色删除成功')
        } else {
          ElMessage.error(result.message || '删除失败')
        }
      } else {
        ElMessage.success('角色删除成功（模拟）')
      }
    } catch (error) {
      ElMessage.success('角色删除成功（模拟）')
    }
    
    currentRoleId.value = null
    await loadRoles()
  } catch {
    // User cancelled
  }
}

// ==================== Permission Management ====================
// Load permissions
const loadPermissions = async () => {
  if (USE_MOCK) {
    permissions.value = mockPermissions.map(p => ({ ...p, resource: p.module }))
    organizePermissionGroups()
    return
  }
  
  try {
    const response = await fetch('http://localhost:8082/api/permissions/all', {
      credentials: 'include'
    })
    const result = await response.json()
    if (result.success) {
      permissions.value = result.data || []
      organizePermissionGroups()
    }
  } catch (error) {
    permissions.value = mockPermissions.map(p => ({ ...p, resource: p.module }))
    organizePermissionGroups()
  }
}

// Organize permissions into groups
const organizePermissionGroups = () => {
  const groups: Record<string, PermissionGroup> = {}
  
  permissions.value.forEach(perm => {
    const resource = perm.resource || '其他'
    if (!groups[resource]) {
      groups[resource] = {
        id: resource,
        name: getResourceName(resource),
        icon: getResourceIcon(resource),
        permissions: []
      }
    }
    groups[resource].permissions.push(perm)
  })
  
  Object.values(groups).forEach(group => {
    group.permissions.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
  })
  
  permissionGroups.value = Object.values(groups)
}

// Get resource name
const getResourceName = (resource: string): string => {
  const names: Record<string, string> = {
    'user': '用户管理',
    'role': '角色权限',
    'department': '部门管理',
    'personnel': '人员管理',
    'document': '文件管理',
    'sop': 'SOP管理',
    'equipment': '设备管理',
    'reagent': '试剂管理',
    'qc': '质控管理',
    'eqa': '室间质评',
    'complaint': '投诉处理',
    'nonconformity': '不符合管理',
    'internal_audit': '内部审核',
    'management_review': '管理评审',
    'risk': '风险管理',
    'continuous_improvement': '持续改进',
    'report': '报表统计',
    'system': '系统设置',
    'template': '模板管理'
  }
  return names[resource] || resource
}

// Get resource icon
const getResourceIcon = (resource: string): string => {
  const icons: Record<string, string> = {
    'user': 'bi-person',
    'role': 'bi-shield',
    'department': 'bi-building',
    'personnel': 'bi-people',
    'document': 'bi-file-text',
    'sop': 'bi-journal-text',
    'equipment': 'bi-tools',
    'reagent': 'bi-droplet',
    'qc': 'bi-check-circle',
    'eqa': 'bi-award',
    'complaint': 'bi-chat-dots',
    'nonconformity': 'bi-exclamation-triangle',
    'internal_audit': 'bi-search',
    'management_review': 'bi-clipboard-check',
    'risk': 'bi-exclamation-diamond',
    'continuous_improvement': 'bi-graph-up',
    'report': 'bi-bar-chart',
    'system': 'bi-gear',
    'template': 'bi-file-earmark'
  }
  return icons[resource] || 'bi-shield'
}

// Toggle group expand/collapse
const toggleGroup = (index: number) => {
  if (collapsedGroups.value.has(index)) {
    collapsedGroups.value.delete(index)
  } else {
    collapsedGroups.value.add(index)
  }
}

// Get group checked count
const getGroupCheckedCount = (group: PermissionGroup): number => {
  return group.permissions.filter(p => selectedPermissions.value.has(p.id)).length
}

// Get group all checked
const getGroupAllChecked = (group: PermissionGroup): boolean => {
  return group.permissions.length > 0 &&
    group.permissions.every(p => selectedPermissions.value.has(p.id))
}

// Get group indeterminate
const getGroupIndeterminate = (group: PermissionGroup): boolean => {
  const checkedCount = getGroupCheckedCount(group)
  return checkedCount > 0 && checkedCount < group.permissions.length
}

// Toggle group permissions
const toggleGroupPermissions = (group: PermissionGroup, checked: boolean) => {
  group.permissions.forEach(perm => {
    if (checked) {
      selectedPermissions.value.add(perm.id)
    } else {
      selectedPermissions.value.delete(perm.id)
    }
  })
}

// Toggle single permission
const togglePermission = (permId: number, checked: boolean) => {
  if (checked) {
    selectedPermissions.value.add(permId)
  } else {
    selectedPermissions.value.delete(permId)
  }
}

// Check all permissions
const checkAllPermissions = (checked: boolean) => {
  if (checked) {
    permissions.value.forEach(p => selectedPermissions.value.add(p.id))
  } else {
    selectedPermissions.value.clear()
  }
}

// Expand all groups
const expandAllGroups = (expand: boolean) => {
  if (expand) {
    collapsedGroups.value.clear()
  } else {
    permissionGroups.value.forEach((_, index) => {
      collapsedGroups.value.add(index)
    })
  }
}

// Save permissions
const savePermissions = async () => {
  if (!currentRoleId.value) {
    ElMessage.warning('请先选择一个角色')
    return
  }
  
  const permissionIds = Array.from(selectedPermissions.value)
  
  try {
    const response = await fetch(`/api/roles/${currentRoleId.value}/permissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(permissionIds)
    })
    
    if (response.ok) {
      const result = await response.json()
      if (result.success) {
        ElMessage.success('权限保存成功')
        const role = roles.value.find(r => r.id === currentRoleId.value)
        if (role) {
          role.permissions = permissionIds.map(id =>
            permissions.value.find(p => p.id === id)
          ).filter(Boolean) as Permission[]
        }
        await loadRoles()
      } else {
        ElMessage.error(result.message || '保存失败')
      }
    } else {
      ElMessage.success('权限保存成功（模拟）')
      const role = roles.value.find(r => r.id === currentRoleId.value)
      if (role) {
        role.permissions = permissionIds.map(id =>
          permissions.value.find(p => p.id === id)
        ).filter(Boolean) as Permission[]
      }
      await loadRoles()
    }
  } catch (error) {
    ElMessage.success('权限保存成功（模拟）')
    const role = roles.value.find(r => r.id === currentRoleId.value)
    if (role) {
      role.permissions = permissionIds.map(id =>
        permissions.value.find(p => p.id === id)
      ).filter(Boolean) as Permission[]
    }
    await loadRoles()
  }
}

// ==================== User Management ====================
// Load users
const loadUsers = async () => {
  if (USE_MOCK) {
    users.value = mockUsers.map(u => ({
      ...u,
      department: '默认部门',
      roles: u.roleId ? [{ id: u.roleId, roleName: mockRoles.find(r => r.id === u.roleId)?.name || '' }] : []
    }))
    return
  }
  
  try {
    const response = await fetch('http://localhost:8082/api/users/all', {
      credentials: 'include'
    })
    if (response.ok) {
      const result = await response.json()
      if (result.success) {
        users.value = result.data || []
      }
    } else {
      users.value = mockUsers.map(u => ({
        ...u,
        department: '默认部门',
        roles: u.roleId ? [{ id: u.roleId, roleName: mockRoles.find(r => r.id === u.roleId)?.name || '' }] : []
      }))
    }
  } catch (error) {
    users.value = mockUsers.map(u => ({
      ...u,
      department: '默认部门',
      roles: u.roleId ? [{ id: u.roleId, roleName: mockRoles.find(r => r.id === u.roleId)?.name || '' }] : []
    }))
  }
}

// ==================== Lifecycle ====================
onMounted(async () => {
  await Promise.all([
    loadRoles(),
    loadPermissions(),
    loadUsers()
  ])
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.role-permission-management {
  min-height: 100vh;
  background: $cc-bg;
}

/* Page Header */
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
    
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    
  }
}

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

/* Statistics Cards */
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

/* Content Card */
.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  overflow: hidden;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
  }
}

.card-header {
  background: #f8f9fa;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e9ecef;
  font-weight: 600;
  color: #495057;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Role List */
.role-permission-management-list-container {
  padding: 0;
}

.role-permission-management-card {
  border: 1px solid #e8ecf1;
  border-radius: 12px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.25s ease;
  margin: 0.75rem;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  &.active {
    border-color: #5a67d8;
    background: #f3f4ff;
  }

  .role-permission-management-name {
    font-weight: 600;
    color: #333;
    margin-bottom: 0.25rem;
  }

  .role-permission-management-code {
    font-size: 0.8rem;
    color: #666;
    font-family: monospace;
  }

  .role-permission-management-desc {
    font-size: 0.85rem;
    color: #666;
    margin-top: 0.5rem;
  }
}

/* Permission Group */
.permission-group {
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 1rem;
  overflow: hidden;
}

.permission-group-header {
  background: #f8f9fa;
  padding: 0.75rem 1rem;
  font-weight: 600;
  color: #495057;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: background 0.2s;

  &:hover {
    background: #e9ecef;
  }
}

.tree-toggle {
  transition: transform 0.2s;
}

.permission-list {
  padding: 0.5rem 1rem;
}

.permission-item {
  padding: 0.5rem 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #f8f9fa;
  }

  :deep(.el-checkbox) {
    flex: 1;
  }

  .text-muted {
    font-size: 0.8rem;
    color: #6c757d;
  }
}

/* User Item */
.user-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  margin-bottom: 0.5rem;
  background: white;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin-right: 0.75rem;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 500;
  color: #333;
}

.user-dept {
  font-size: 0.8rem;
  color: #666;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #666;
}

/* Form Label */
.form-label {
  margin-bottom: 0.25rem;
  
  &.text-muted {
    color: #6c757d;
  }
  
  &.small {
    font-size: 0.875rem;
  }
}

.fw-bold {
  font-weight: 600;
}

.fs-5 {
  font-size: 1.25rem;
}

.font-monospace {
  font-family: SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
}

/* Bootstrap Icons compatibility */
.bi {
  display: inline-block;
  font-family: 'bootstrap-icons' !important;
  font-style: normal;
  font-weight: normal !important;
  font-variant: normal;
  text-transform: none;
  line-height: 1;
  vertical-align: -0.125em;
}

/* Utility classes */
.p-4 {
  padding: 1.5rem;
}

.p-3 {
  padding: 1rem;
}

.py-4 {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.ms-2 {
  margin-left: 0.5rem;
}

.mx-2 {
  margin-left: 0.5rem;
  margin-right: 0.5rem;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.mb-3 {
  margin-bottom: 1rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

.border-bottom {
  border-bottom: 1px solid #e9ecef;
}

.border-bottom.pb-2 {
  padding-bottom: 0.5rem;
}

.text-center {
  text-align: center;
}

.text-muted {
  color: #6c757d;
}

.d-flex {
  display: flex;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-start {
  align-items: flex-start;
}

.align-items-center {
  align-items: center;
}

/* Form text */
.form-text {
  font-size: 0.875rem;
  color: #6c757d;
  margin-top: 0.25rem;
}
</style>
