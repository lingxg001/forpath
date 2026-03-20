<template>
  <div class="role-permission-management-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon><Lock /></el-icon>
          角色权限管理
        </h3>
        <p>系统角色与权限配置 - ISO 15189/CNAS-CL02:2023</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.push('/permission-management')">
          <el-icon><Lock /></el-icon> 权限管理
        </el-button>
        <el-button class="btn-action" type="primary" @click="openAddRoleDialog">
          <el-icon><Plus /></el-icon> 新增角色
        </el-button>
      </div>
    </div>

    <!-- Content -->
    <div class="content-wrapper">
      <!-- Statistics Cards -->
      <el-row :gutter="16" class="stat-row">
        <el-col :xs="12" :sm="12" :md="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ roles.length }}</div>
            <div class="stat-label">角色总数</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ totalPermissions }}</div>
            <div class="stat-label">权限总数</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ permissionGroups.length }}</div>
            <div class="stat-label">权限分组</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ currentRoleMembers.length }}</div>
            <div class="stat-label">角色成员</div>
          </div>
        </el-col>
      </el-row>

      <!-- Two Column Layout -->
      <el-row :gutter="16" class="main-content">
        <!-- Left: Role List -->
        <el-col :xs="24" :sm="24" :md="8">
          <el-card class="role-list-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <span>
                  <el-icon><UserFilled /></el-icon>
                  角色列表
                </span>
                <el-button link @click="loadRoles">
                  <el-icon><Refresh /></el-icon>
                </el-button>
              </div>
            </template>

            <!-- Search -->
            <div class="search-box">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索角色..."
                clearable
                :prefix-icon="Search"
              />
            </div>

            <!-- Role List -->
            <div class="role-list">
              <div
                v-for="role in filteredRoles"
                :key="role.id"
                class="role-card"
                :class="{ active: currentRoleId === role.id }"
                @click="selectRole(role.id)"
              >
                <div class="role-card-header">
                  <div>
                    <div class="role-name">{{ role.name }}</div>
                    <div class="role-code">{{ role.code }}</div>
                  </div>
                  <el-tag v-if="role.permissionCount" size="small" type="primary">
                    {{ role.permissionCount }} 权限
                  </el-tag>
                </div>
                <div v-if="role.description" class="role-desc">{{ role.description }}</div>
              </div>

              <el-empty v-if="filteredRoles.length === 0" description="暂无角色" />
            </div>
          </el-card>
        </el-col>

        <!-- Right: Role Details -->
        <el-col :xs="24" :sm="24" :md="16">
          <!-- Empty State -->
          <el-card v-if="!currentRoleId" class="empty-card" shadow="hover">
            <el-empty description="请从左侧选择一个角色查看详情">
              <template #image>
                <el-icon :size="48" class="empty-icon"><Lock /></el-icon>
              </template>
            </el-empty>
          </el-card>

          <!-- Role Detail Content -->
          <template v-else>
            <!-- Role Info Card -->
            <el-card class="info-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>
                    <el-icon><InfoFilled /></el-icon>
                    角色信息
                  </span>
                  <div class="header-actions">
                    <el-button type="primary" link @click="openEditRoleDialog">
                      <el-icon><Edit /></el-icon> 编辑
                    </el-button>
                    <el-button type="danger" link @click="deleteRole">
                      <el-icon><Delete /></el-icon> 删除
                    </el-button>
                  </div>
                </div>
              </template>

              <el-descriptions :column="2" border>
                <el-descriptions-item label="角色名称">
                  <span class="fw-bold">{{ currentRole?.name || '-' }}</span>
                </el-descriptions-item>
                <el-descriptions-item label="角色代码">
                  <el-tag size="small">{{ currentRole?.code || '-' }}</el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="描述" :span="2">
                  {{ currentRole?.description || '暂无描述' }}
                </el-descriptions-item>
                <el-descriptions-item label="创建时间">
                  {{ formatDate(currentRole?.createdAt) }}
                </el-descriptions-item>
                <el-descriptions-item label="更新时间">
                  {{ formatDate(currentRole?.updatedAt) }}
                </el-descriptions-item>
              </el-descriptions>
            </el-card>

            <!-- Permission Assignment -->
            <el-card class="permission-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>
                    <el-icon><Key /></el-icon>
                    权限分配
                  </span>
                  <el-button type="primary" @click="savePermissions">
                    <el-icon><CircleCheck /></el-icon> 保存权限
                  </el-button>
                </div>
              </template>

              <!-- Permission Actions -->
              <div class="permission-actions">
                <el-button size="small" @click="checkAllPermissions(true)">
                  <el-icon><Check /></el-icon> 全选
                </el-button>
                <el-button size="small" @click="checkAllPermissions(false)">
                  <el-icon><Close /></el-icon> 全不选
                </el-button>
                <el-button size="small" @click="expandAllGroups(!allExpanded)">
                  <el-icon><Expand /></el-icon>
                  {{ allExpanded ? '收起全部' : '展开全部' }}
                </el-button>
              </div>

              <!-- Permission Tree -->
              <div class="permission-tree">
                <el-collapse v-model="expandedGroups">
                  <el-collapse-item
                    v-for="group in permissionGroups"
                    :key="group.id"
                    :name="group.id"
                  >
                    <template #title>
                      <div class="group-title">
                        <el-checkbox
                          :model-value="isGroupChecked(group)"
                          :indeterminate="isGroupIndeterminate(group)"
                          @click.stop
                          @change="(val: boolean) => toggleGroupPermissions(group, val)"
                        >
                          <span class="group-name">
                            <el-icon>
                              <component :is="group.icon" />
                            </el-icon>
                            {{ group.name }}
                          </span>
                          <el-tag size="small" type="info" class="group-count">
                            {{ getGroupCheckedCount(group) }}/{{ group.permissions.length }}
                          </el-tag>
                        </el-checkbox>
                      </div>
                    </template>

                    <div class="permission-list">
                      <div
                        v-for="perm in group.permissions"
                        :key="perm.id"
                        class="permission-item"
                      >
                        <el-checkbox
                          :model-value="selectedPermissions.has(perm.id)"
                          @change="(val: boolean) => togglePermission(perm.id, val)"
                        >
                          <div class="permission-info">
                            <span class="permission-name">{{ perm.name }}</span>
                            <span class="permission-desc">{{ perm.description }}</span>
                          </div>
                        </el-checkbox>
                        <el-tag size="small" type="info" effect="plain">
                          {{ perm.code }}
                        </el-tag>
                      </div>
                    </div>
                  </el-collapse-item>
                </el-collapse>

                <el-empty v-if="permissionGroups.length === 0" description="暂无权限" />
              </div>
            </el-card>

            <!-- Role Members -->
            <el-card class="members-card" shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>
                    <el-icon><User /></el-icon>
                    角色成员
                  </span>
                </div>
              </template>

              <div v-if="currentRoleMembers.length > 0" class="members-list">
                <el-row :gutter="12">
                  <el-col
                    v-for="member in currentRoleMembers"
                    :key="member.id"
                    :xs="24"
                    :sm="12"
                  >
                    <div class="member-item">
                      <el-avatar :size="40" class="member-avatar">
                        {{ getInitials(member.name || member.username) }}
                      </el-avatar>
                      <div class="member-info">
                        <div class="member-name">{{ member.name || member.username }}</div>
                        <div class="member-dept">{{ member.department || '暂无部门' }}</div>
                      </div>
                      <el-tag
                        :type="member.status === 'ACTIVE' ? 'success' : 'info'"
                        size="small"
                      >
                        {{ member.status === 'ACTIVE' ? '活跃' : '禁用' }}
                      </el-tag>
                    </div>
                  </el-col>
                </el-row>
              </div>

              <el-empty v-else description="暂无成员" />
            </el-card>
          </template>
        </el-col>
      </el-row>
    </div>

    <!-- Add/Edit Role Dialog -->
    <el-dialog
      v-model="roleDialogVisible"
      :title="roleDialogTitle"
      width="500px"
      destroy-on-close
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
            placeholder="如：ADMIN"
            :disabled="isEditMode"
            @input="roleForm.code = roleForm.code.toUpperCase()"
          />
          <template #tip>
            <span class="form-tip">使用大写字母和下划线，如：ADMIN</span>
          </template>
        </el-form-item>
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="如：系统管理员" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
            v-model="roleForm.description"
            type="textarea"
            :rows="3"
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
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  Lock,
  Plus,
  UserFilled,
  Search,
  Refresh,
  InfoFilled,
  Edit,
  Delete,
  Key,
  CircleCheck,
  Check,
  Close,
  Expand,
  User,
  Setting,
  Document,
  Tools,
  FirstAidKit,
  OfficeBuilding,
  Files,
  Histogram,
  ChatDotRound,
  Collection,
  DataAnalysis,
  Notebook
} from '@element-plus/icons-vue'

// ==================== Types ====================
interface Permission {
  id: number
  code: string
  name: string
  description: string
  module: string
}

interface PermissionGroup {
  id: string
  name: string
  icon: any
  permissions: Permission[]
}

interface Role {
  id: number
  code: string
  name: string
  description: string
  status: string
  permissionIds: number[]
  permissionCount?: number
  createdAt: string
  updatedAt: string
}

interface User {
  id: number
  username: string
  name: string
  department: string
  roleId: number
  status: string
}

// ==================== Mock Data ====================
const mockRoles: Role[] = [
  {
    id: 1,
    code: 'ADMIN',
    name: '系统管理员',
    description: '系统最高权限，可管理所有功能和配置',
    status: 'ACTIVE',
    permissionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-12-01T00:00:00'
  },
  {
    id: 2,
    code: 'QUALITY_DIRECTOR',
    name: '质量负责人',
    description: '负责质量管理体系的运行和监督',
    status: 'ACTIVE',
    permissionIds: [4, 5, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25],
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-11-15T00:00:00'
  },
  {
    id: 3,
    code: 'TECH_DIRECTOR',
    name: '技术负责人',
    description: '负责技术操作和检验过程管理',
    status: 'ACTIVE',
    permissionIds: [5, 6, 7, 8, 9, 10, 15, 16, 17, 18, 19, 20, 26, 27, 28, 29, 30],
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-10-20T00:00:00'
  },
  {
    id: 4,
    code: 'TECHNICIAN',
    name: '检验员',
    description: '执行日常检验操作',
    status: 'ACTIVE',
    permissionIds: [5, 6, 7, 8, 17, 18, 19, 20, 26, 27],
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-09-10T00:00:00'
  },
  {
    id: 5,
    code: 'REPORT_AUDITOR',
    name: '报告审核员',
    description: '负责检验报告的审核',
    status: 'ACTIVE',
    permissionIds: [5, 6, 7, 8, 9, 10, 17, 18, 19, 20],
    createdAt: '2024-01-01T00:00:00',
    updatedAt: '2024-08-05T00:00:00'
  }
]

const mockPermissions: Permission[] = [
  // 系统管理
  { id: 1, code: 'USER_MANAGE', name: '用户管理', description: '管理系统用户账号', module: 'system' },
  { id: 2, code: 'ROLE_MANAGE', name: '角色管理', description: '管理系统角色和权限', module: 'system' },
  { id: 3, code: 'PERMISSION_MANAGE', name: '权限管理', description: '管理系统权限配置', module: 'system' },
  // 体系管理
  { id: 4, code: 'DOCUMENT_MANAGE', name: '文件管理', description: '管理体系文件和SOP', module: 'document' },
  { id: 5, code: 'DOCUMENT_VIEW', name: '文件查看', description: '查看体系文件', module: 'document' },
  { id: 6, code: 'SOP_MANAGE', name: 'SOP管理', description: '管理标准操作程序', module: 'document' },
  // 检验过程
  { id: 7, code: 'SAMPLE_RECEIVE', name: '样本接收', description: '接收和处理样本', module: 'inspection' },
  { id: 8, code: 'SAMPLE_PROCESS', name: '样本处理', description: '样本前处理和制备', module: 'inspection' },
  { id: 9, code: 'REPORT_CREATE', name: '报告创建', description: '创建检验报告', module: 'inspection' },
  { id: 10, code: 'REPORT_AUDIT', name: '报告审核', description: '审核检验报告', module: 'inspection' },
  // 资源管理
  { id: 11, code: 'EQUIPMENT_MANAGE', name: '设备管理', description: '管理检验设备', module: 'resource' },
  { id: 12, code: 'REAGENT_MANAGE', name: '试剂管理', description: '管理试剂和耗材', module: 'resource' },
  { id: 13, code: 'PERSONNEL_MANAGE', name: '人员管理', description: '管理人员档案', module: 'resource' },
  // 质量管理
  { id: 14, code: 'QC_MANAGE', name: '质控管理', description: '管理室内质控', module: 'quality' },
  { id: 15, code: 'EQA_MANAGE', name: '室间质评', description: '管理室间质评', module: 'quality' },
  { id: 16, code: 'NONCONFORMITY_MANAGE', name: '不符合管理', description: '处理不符合项', module: 'quality' },
  { id: 17, code: 'CORRECTIVE_ACTION', name: '纠正措施', description: '管理纠正措施', module: 'quality' },
  { id: 18, code: 'INTERNAL_AUDIT', name: '内部审核', description: '执行内部审核', module: 'quality' },
  { id: 19, code: 'MANAGEMENT_REVIEW', name: '管理评审', description: '参与管理评审', module: 'quality' },
  { id: 20, code: 'RISK_MANAGE', name: '风险管理', description: '评估和管理风险', module: 'quality' },
  // 投诉与沟通
  { id: 21, code: 'COMPLAINT_HANDLE', name: '投诉处理', description: '处理客户投诉', module: 'complaint' },
  { id: 22, code: 'COMMUNICATION_MANAGE', name: '沟通管理', description: '管理内外部沟通', module: 'complaint' },
  // 持续改进
  { id: 23, code: 'IMPROVEMENT_MANAGE', name: '改进管理', description: '管理持续改进活动', module: 'improvement' },
  { id: 24, code: 'AUDIT_FINDING', name: '审核发现', description: '记录审核发现', module: 'improvement' },
  // 报表统计
  { id: 25, code: 'REPORT_STATISTICS', name: '统计报表', description: '查看统计报表', module: 'report' },
  // 环境设施
  { id: 26, code: 'FACILITY_MANAGE', name: '设施管理', description: '管理实验室设施', module: 'facility' },
  { id: 27, code: 'ENVIRONMENT_MONITOR', name: '环境监测', description: '监测环境条件', module: 'facility' },
  // 方法验证
  { id: 28, code: 'METHOD_VALIDATE', name: '方法验证', description: '验证检验方法', module: 'method' },
  { id: 29, code: 'METHOD_CONFIRM', name: '方法确认', description: '确认检验方法', module: 'method' },
  // 外部服务
  { id: 30, code: 'EXTERNAL_SERVICE', name: '外部服务', description: '管理外部服务', module: 'external' }
]

const mockUsers: User[] = [
  { id: 1, username: 'admin', name: '系统管理员', department: '信息科', roleId: 1, status: 'ACTIVE' },
  { id: 2, username: 'quality', name: '李质量', department: '质控科', roleId: 2, status: 'ACTIVE' },
  { id: 3, username: 'tech', name: '王技术', department: '检验科', roleId: 3, status: 'ACTIVE' },
  { id: 4, username: 'tech1', name: '张检验', department: '检验科', roleId: 4, status: 'ACTIVE' },
  { id: 5, username: 'tech2', name: '刘检验', department: '检验科', roleId: 4, status: 'ACTIVE' },
  { id: 6, username: 'auditor', name: '赵审核', department: '检验科', roleId: 5, status: 'ACTIVE' },
  { id: 7, username: 'admin2', name: '辅助管理员', department: '信息科', roleId: 1, status: 'ACTIVE' }
]

// ==================== State ====================
const roles = ref<Role[]>([])
const permissions = ref<Permission[]>([])
const users = ref<User[]>([])
const permissionGroups = ref<PermissionGroup[]>([])
const currentRoleId = ref<number | null>(null)
const selectedPermissions = ref<Set<number>>(new Set())
const searchKeyword = ref('')
const expandedGroups = ref<string[]>([])
const allExpanded = computed(() => 
  expandedGroups.value.length === permissionGroups.value.length
)

// Dialog state
const roleDialogVisible = ref(false)
const isEditMode = ref(false)
const roleDialogTitle = computed(() => isEditMode.value ? '编辑角色' : '新增角色')
const roleFormRef = ref<FormInstance>()
const roleForm = ref({
  id: 0,
  code: '',
  name: '',
  description: ''
})

const roleRules: FormRules = {
  code: [
    { required: true, message: '请输入角色代码', trigger: 'blur' },
    { pattern: /^[A-Z_]+$/, message: '只能使用大写字母和下划线', trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' }
  ]
}

// ==================== Computed ====================
const currentRole = computed(() => 
  roles.value.find(r => r.id === currentRoleId.value)
)

const filteredRoles = computed(() => {
  if (!searchKeyword.value) return roles.value
  const keyword = searchKeyword.value.toLowerCase()
  return roles.value.filter(role =>
    role.name.toLowerCase().includes(keyword) ||
    role.code.toLowerCase().includes(keyword) ||
    (role.description && role.description.toLowerCase().includes(keyword))
  )
})

const currentRoleMembers = computed(() => 
  users.value.filter(user => user.roleId === currentRoleId.value)
)

const totalPermissions = computed(() => permissions.value.length)

// ==================== Methods ====================
const getResourceIcon = (module: string) => {
  const icons: Record<string, any> = {
    system: Setting,
    document: Document,
    inspection: FirstAidKit,
    resource: Tools,
    quality: Histogram,
    complaint: ChatDotRound,
    improvement: DataAnalysis,
    report: Files,
    facility: OfficeBuilding,
    method: Collection,
    external: Notebook
  }
  return icons[module] || Lock
}

const getResourceName = (module: string) => {
  const names: Record<string, string> = {
    system: '系统管理',
    document: '体系管理',
    inspection: '检验过程',
    resource: '资源管理',
    quality: '质量管理',
    complaint: '投诉与沟通',
    improvement: '持续改进',
    report: '报表统计',
    facility: '环境设施',
    method: '方法验证',
    external: '外部服务'
  }
  return names[module] || module
}

const organizePermissionGroups = () => {
  const groups: Record<string, PermissionGroup> = {}
  
  permissions.value.forEach(perm => {
    if (!groups[perm.module]) {
      groups[perm.module] = {
        id: perm.module,
        name: getResourceName(perm.module),
        icon: getResourceIcon(perm.module),
        permissions: []
      }
    }
    groups[perm.module].permissions.push(perm)
  })
  
  permissionGroups.value = Object.values(groups)
  // Expand all by default
  expandedGroups.value = permissionGroups.value.map(g => g.id)
}

const loadRoles = () => {
  roles.value = mockRoles.map(role => ({
    ...role,
    permissionCount: role.permissionIds.length
  }))
}

const loadPermissions = () => {
  permissions.value = mockPermissions
  organizePermissionGroups()
}

const loadUsers = () => {
  users.value = mockUsers
}

const selectRole = (roleId: number) => {
  currentRoleId.value = roleId
  const role = roles.value.find(r => r.id === roleId)
  if (role) {
    selectedPermissions.value = new Set(role.permissionIds)
  }
}

const openAddRoleDialog = () => {
  isEditMode.value = false
  roleForm.value = {
    id: 0,
    code: '',
    name: '',
    description: ''
  }
  roleDialogVisible.value = true
}

const openEditRoleDialog = () => {
  if (!currentRoleId.value) {
    ElMessage.warning('请先选择一个角色')
    return
  }
  const role = currentRole.value
  if (!role) return
  
  isEditMode.value = true
  roleForm.value = {
    id: role.id,
    code: role.code,
    name: role.name,
    description: role.description || ''
  }
  roleDialogVisible.value = true
}

const saveRole = async () => {
  if (!roleFormRef.value) return
  
  await roleFormRef.value.validate((valid) => {
    if (valid) {
      if (isEditMode.value) {
        // Update existing role
        const index = roles.value.findIndex(r => r.id === roleForm.value.id)
        if (index !== -1) {
          roles.value[index] = {
            ...roles.value[index],
            name: roleForm.value.name,
            description: roleForm.value.description,
            updatedAt: new Date().toISOString()
          }
        }
        ElMessage.success('角色更新成功')
      } else {
        // Create new role
        const newRole: Role = {
          id: Date.now(),
          code: roleForm.value.code,
          name: roleForm.value.name,
          description: roleForm.value.description,
          status: 'ACTIVE',
          permissionIds: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        roles.value.push({
          ...newRole,
          permissionCount: 0
        })
        ElMessage.success('角色创建成功')
      }
      roleDialogVisible.value = false
    }
  })
}

const deleteRole = async () => {
  if (!currentRoleId.value) {
    ElMessage.warning('请先选择一个角色')
    return
  }
  
  const role = currentRole.value
  if (!role) return
  
  try {
    await ElMessageBox.confirm(
      `确定要删除角色"${role.name}"吗？\n\n注意：如果该角色已分配给用户，删除可能会失败。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    roles.value = roles.value.filter(r => r.id !== currentRoleId.value)
    currentRoleId.value = null
    selectedPermissions.value.clear()
    ElMessage.success('角色删除成功')
  } catch {
    // User cancelled
  }
}

const isGroupChecked = (group: PermissionGroup) => {
  const groupPermIds = group.permissions.map(p => p.id)
  return groupPermIds.every(id => selectedPermissions.value.has(id))
}

const isGroupIndeterminate = (group: PermissionGroup) => {
  const groupPermIds = group.permissions.map(p => p.id)
  const checkedCount = groupPermIds.filter(id => selectedPermissions.value.has(id)).length
  return checkedCount > 0 && checkedCount < groupPermIds.length
}

const getGroupCheckedCount = (group: PermissionGroup) => {
  return group.permissions.filter(p => selectedPermissions.value.has(p.id)).length
}

const toggleGroupPermissions = (group: PermissionGroup, checked: boolean) => {
  group.permissions.forEach(perm => {
    if (checked) {
      selectedPermissions.value.add(perm.id)
    } else {
      selectedPermissions.value.delete(perm.id)
    }
  })
}

const togglePermission = (permId: number, checked: boolean) => {
  if (checked) {
    selectedPermissions.value.add(permId)
  } else {
    selectedPermissions.value.delete(permId)
  }
}

const checkAllPermissions = (checked: boolean) => {
  if (checked) {
    permissions.value.forEach(p => selectedPermissions.value.add(p.id))
  } else {
    selectedPermissions.value.clear()
  }
}

const expandAllGroups = (expand: boolean) => {
  if (expand) {
    expandedGroups.value = permissionGroups.value.map(g => g.id)
  } else {
    expandedGroups.value = []
  }
}

const savePermissions = () => {
  if (!currentRoleId.value) {
    ElMessage.warning('请先选择一个角色')
    return
  }
  
  const index = roles.value.findIndex(r => r.id === currentRoleId.value)
  if (index !== -1) {
    roles.value[index].permissionIds = Array.from(selectedPermissions.value)
    roles.value[index].permissionCount = selectedPermissions.value.size
    roles.value[index].updatedAt = new Date().toISOString()
  }
  
  ElMessage.success('权限保存成功')
}

const getInitials = (name: string) => {
  return name ? name.charAt(0).toUpperCase() : '?'
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

// ==================== Lifecycle ====================
onMounted(() => {
  loadRoles()
  loadPermissions()
  loadUsers()
})
</script>

<style scoped lang="scss">
.role-permission-management-page {
  min-height: 100vh;
  background: #f8fafc;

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
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.5rem;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      }
      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
      }
    }

    .header-actions {
      display: flex;
      gap: 12px;
    }

    .btn-outline-light {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.5);
      color: white;
      &:hover {
        background: rgba(255, 255, 255, 0.9);
        color: #6b46c1;
      }
    }

    .btn-action {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
      &:hover {
        background: rgba(255, 255, 255, 0.3);
        transform: translateY(-1px);
      }
    }
  }

  .content-wrapper {
    padding: 1.5rem;

    .stat-row {
      margin-bottom: 1.5rem;
    }

    .stat-card {
      background: white;
      border-radius: 8px;
      padding: 1.25rem;
      border-left: 4px solid;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      &.border-primary { border-left-color: #5a67d8; }
      &.border-success { border-left-color: #28a745; }
      &.border-info { border-left-color: #17a2b8; }
      &.border-warning { border-left-color: #ffc107; }

      .stat-value {
        font-size: 2rem;
        font-weight: 700;
        color: #333;
        margin-bottom: 0.25rem;
      }

      .stat-label {
        color: #666;
        font-size: 0.875rem;
      }
    }

    .main-content {
      .role-list-card {
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 600;
          color: #495057;

          .el-icon {
            margin-right: 6px;
          }
        }

        .search-box {
          padding: 12px;
          border-bottom: 1px solid #e9ecef;
        }

        .role-list {
          max-height: 500px;
          overflow-y: auto;
          padding: 12px;

          .role-card {
            border: 1px solid #e9ecef;
            border-radius: 8px;
            padding: 1rem;
            cursor: pointer;
            transition: all 0.2s;
            margin-bottom: 0.75rem;

            &:hover {
              border-color: #5a67d8;
              box-shadow: 0 2px 8px rgba(90, 103, 216, 0.15);
            }

            &.active {
              border-color: #5a67d8;
              background: #f3f4ff;
            }

            .role-card-header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 4px;

              .role-name {
                font-weight: 600;
                color: #333;
                font-size: 1rem;
              }

              .role-code {
                font-size: 0.8rem;
                color: #666;
                font-family: monospace;
              }
            }

            .role-desc {
              font-size: 0.85rem;
              color: #666;
              margin-top: 0.5rem;
            }
          }
        }
      }

      .empty-card {
        .empty-icon {
          color: #dee2e6;
        }
      }

      .info-card,
      .permission-card,
      .members-card {
        margin-bottom: 1rem;

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 600;
          color: #495057;

          .el-icon {
            margin-right: 6px;
          }

          .header-actions {
            display: flex;
            gap: 8px;
          }
        }
      }

      .fw-bold {
        font-weight: 600;
      }

      .permission-actions {
        margin-bottom: 1rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid #e9ecef;
      }

      .permission-tree {
        .group-title {
          display: flex;
          align-items: center;
          gap: 8px;

          .group-name {
            display: flex;
            align-items: center;
            gap: 6px;
            font-weight: 600;
            margin-left: 8px;
          }

          .group-count {
            margin-left: 8px;
          }
        }

        .permission-list {
          padding: 8px 0 8px 32px;

          .permission-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 8px 12px;
            border-bottom: 1px solid #f0f0f0;
            transition: background 0.2s;

            &:hover {
              background: #f8f9fa;
            }

            &:last-child {
              border-bottom: none;
            }

            .permission-info {
              display: flex;
              flex-direction: column;

              .permission-name {
                font-size: 0.9rem;
                color: #333;
              }

              .permission-desc {
                font-size: 0.8rem;
                color: #999;
                margin-top: 2px;
              }
            }

            .el-checkbox {
              flex: 1;
            }
          }
        }
      }

      .members-list {
        .member-item {
          display: flex;
          align-items: center;
          padding: 12px;
          border: 1px solid #e9ecef;
          border-radius: 6px;
          margin-bottom: 8px;
          background: white;
          transition: box-shadow 0.2s;

          &:hover {
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          }

          .member-avatar {
            background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
            color: white;
            font-weight: 600;
          }

          .member-info {
            flex: 1;
            margin-left: 12px;

            .member-name {
              font-weight: 500;
              color: #333;
            }

            .member-dept {
              font-size: 0.8rem;
              color: #666;
            }
          }
        }
      }
    }
  }

  .form-tip {
    font-size: 0.8rem;
    color: #909399;
  }
}
</style>
