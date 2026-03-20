<template>
  <div class="permission-management-page">
    <!-- 页面头部 - 紫色渐变 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Lock /></el-icon> 权限管理</h3>
        <p>系统功能权限配置</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-action" @click="refreshData">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button class="btn-action" @click="saveAllPermissions" type="primary">
          <el-icon><Check /></el-icon> 保存配置
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="mb-4">
        <el-col :md="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statTotalRoles }}</div>
            <div class="stat-label">角色总数</div>
          </div>
        </el-col>
        <el-col :md="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statTotalPermissions }}</div>
            <div class="stat-label">权限总数</div>
          </div>
        </el-col>
        <el-col :md="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statActiveUsers }}</div>
            <div class="stat-label">在线用户</div>
          </div>
        </el-col>
        <el-col :md="6">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statTodayOperations }}</div>
            <div class="stat-label">今日操作</div>
          </div>
        </el-col>
      </el-row>

      <!-- 主内容区：左右布局 -->
      <el-row :gutter="16">
        <!-- 左侧：角色列表 -->
        <el-col :lg="5" :md="6">
          <div class="content-card h-100">
            <div class="card-header">
              <el-icon><UserFilled /></el-icon> 角色列表
            </div>
            <div class="card-body p-0">
              <div class="role-search">
                <el-input 
                  v-model="roleSearchKeyword" 
                  placeholder="搜索角色..."
                  :prefix-icon="Search"
                  clearable
                  size="small"
                />
              </div>
              <div class="role-list">
                <div 
                  v-for="role in filteredRoles" 
                  :key="role.id"
                  class="role-item"
                  :class="{ active: selectedRole?.id === role.id }"
                  @click="selectRole(role)"
                >
                  <el-icon><Avatar /></el-icon>
                  <div class="role-info">
                    <div class="role-name">{{ role.name }}</div>
                    <div class="role-code">{{ role.code }}</div>
                  </div>
                  <el-tag :type="role.status === '启用' ? 'success' : 'info'" size="small">
                    {{ role.status }}
                  </el-tag>
                </div>
              </div>
              <div class="role-actions">
                <el-button type="primary" size="small" @click="showAddRoleDialog">
                  <el-icon><Plus /></el-icon> 新增角色
                </el-button>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 中间：权限配置 -->
        <el-col :lg="12" :md="11">
          <div class="content-card h-100">
            <div class="card-header">
              <div class="header-left">
                <el-icon><Key /></el-icon> 
                权限配置 
                <el-tag v-if="selectedRole" type="primary" class="ms-2">{{ selectedRole.name }}</el-tag>
              </div>
              <div class="header-right">
                <el-button type="primary" size="small" @click="expandAll">
                  <el-icon><ArrowDown /></el-icon> 展开全部
                </el-button>
                <el-button type="info" size="small" @click="collapseAll">
                  <el-icon><ArrowUp /></el-icon> 收起全部
                </el-button>
              </div>
            </div>
            <div class="card-body permission-body">
              <div v-if="!selectedRole" class="empty-state">
                <el-empty description="请选择左侧角色进行权限配置" />
              </div>
              <div v-else>
                <!-- 模块权限树 -->
                <div class="permission-tree-header">
                  <span class="module-col">功能模块</span>
                  <span class="permission-cols">
                    <span v-for="perm in permissionTypes" :key="perm.value" :title="perm.label">
                      {{ perm.shortLabel }}
                    </span>
                  </span>
                </div>
                <el-tree
                  ref="permissionTreeRef"
                  :data="modulePermissionTree"
                  :props="{ children: 'children', label: 'label' }"
                  node-key="id"
                  default-expand-all
                  class="permission-tree"
                >
                  <template #default="{ node, data }">
                    <div class="custom-tree-node" :class="{ 'is-leaf': !data.children?.length }">
                      <span class="node-label">
                        <el-icon v-if="data.icon"><component :is="data.icon" /></el-icon>
                        {{ data.label }}
                      </span>
                      <span v-if="!data.children?.length" class="permission-checkboxes">
                        <el-checkbox
                          v-for="perm in permissionTypes"
                          :key="perm.value"
                          v-model="data.permissions[perm.value]"
                          :title="perm.label"
                          @change="(val: boolean) => handlePermissionChange(data, perm.value, val)"
                        />
                      </span>
                      <span v-else class="permission-checkboxes-placeholder"></span>
                    </div>
                  </template>
                </el-tree>
              </div>
            </div>
          </div>
        </el-col>

        <!-- 右侧：数据范围与操作日志 -->
        <el-col :lg="7" :md="7">
          <div class="right-panel">
            <!-- 数据范围配置 -->
            <div class="content-card mb-4">
              <div class="card-header">
                <el-icon><DataAnalysis /></el-icon> 数据范围配置
              </div>
              <div class="card-body">
                <div v-if="!selectedRole" class="empty-state-small">
                  <el-empty description="请先选择角色" :image-size="80" />
                </div>
                <div v-else>
                  <el-form label-position="top" size="small">
                    <el-form-item label="数据范围">
                      <el-select v-model="dataScope.scope" placeholder="选择数据范围" class="w-100">
                        <el-option 
                          v-for="item in dataScopeOptions" 
                          :key="item.value" 
                          :label="item.label" 
                          :value="item.value" 
                        />
                      </el-select>
                    </el-form-item>
                    <el-form-item label="可见部门" v-if="dataScope.scope === 'custom'">
                      <el-tree-select
                        v-model="dataScope.departments"
                        :data="departmentTree"
                        multiple
                        :render-after-expand="false"
                        placeholder="选择可见部门"
                        class="w-100"
                        show-checkbox
                        check-strictly
                      />
                    </el-form-item>
                    <el-form-item>
                      <el-button type="primary" @click="saveDataScope" class="w-100">
                        <el-icon><Check /></el-icon> 保存数据范围
                      </el-button>
                    </el-form-item>
                  </el-form>
                </div>
              </div>
            </div>

            <!-- 操作日志 -->
            <div class="content-card operation-log-card">
              <div class="card-header">
                <el-icon><Document /></el-icon> 操作日志
                <el-button link type="primary" size="small" @click="loadMoreLogs" class="ms-auto">
                  更多
                </el-button>
              </div>
              <div class="card-body p-0">
                <div class="operation-log-list">
                  <div v-for="log in operationLogs" :key="log.id" class="log-item">
                    <div class="log-dot" :class="log.type"></div>
                    <div class="log-content">
                      <div class="log-title">{{ log.action }}</div>
                      <div class="log-meta">
                        <span>{{ log.user }}</span>
                        <span>{{ log.time }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 权限矩阵预览 -->
      <el-row class="mt-4">
        <el-col :span="24">
          <div class="content-card">
            <div class="card-header">
              <el-icon><Grid /></el-icon> 角色-权限矩阵
              <div class="header-actions">
                <el-input 
                  v-model="matrixSearch" 
                  placeholder="搜索权限..." 
                  size="small"
                  :prefix-icon="Search"
                  style="width: 200px"
                  clearable
                />
                <el-button type="primary" size="small" @click="exportMatrix">
                  <el-icon><Download /></el-icon> 导出矩阵
                </el-button>
              </div>
            </div>
            <div class="card-body p-0">
              <el-table :data="filteredMatrixData" size="small" border stripe height="300">
                <el-table-column prop="permissionName" label="权限名称" min-width="150" fixed />
                <el-table-column prop="module" label="所属模块" width="120" />
                <el-table-column 
                  v-for="role in matrixRoles" 
                  :key="role.id" 
                  :label="role.name" 
                  width="80"
                  align="center"
                >
                  <template #default="{ row }">
                    <el-icon v-if="hasPermission(row.permissionCode, role.id)" class="check-icon">
                      <CircleCheck />
                    </el-icon>
                    <el-icon v-else class="close-icon"><CircleClose /></el-icon>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 新增角色对话框 -->
    <el-dialog v-model="roleDialog.visible" title="新增角色" width="500px">
      <el-form :model="roleDialog.form" label-width="80px">
        <el-form-item label="角色名称" required>
          <el-input v-model="roleDialog.form.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色代码" required>
          <el-input v-model="roleDialog.form.code" placeholder="请输入角色代码" />
        </el-form-item>
        <el-form-item label="角色描述">
          <el-input v-model="roleDialog.form.description" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="roleDialog.form.status">
            <el-radio label="启用">启用</el-radio>
            <el-radio label="禁用">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialog.visible = false">取消</el-button>
        <el-button type="primary" @click="saveRole">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Lock, Refresh, Check, UserFilled, Search, Plus, Key,
  ArrowDown, ArrowUp, DataAnalysis, Document, Grid,
  Download, CircleCheck, CircleClose, Avatar,
  House, User, Tools, DocumentChecked, FirstAidKit,
  OfficeBuilding, Folder, Warning, Bell, EditPen,
  Reading, TrendCharts, List
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface PermissionType {
  label: string
  shortLabel: string
  value: string
}

interface Role {
  id: number
  name: string
  code: string
  status: '启用' | '禁用'
  description?: string
}

interface ModuleNode {
  id: string
  label: string
  icon?: any
  children?: ModuleNode[]
  permissions?: Record<string, boolean>
}

interface OperationLog {
  id: number
  action: string
  user: string
  time: string
  type: 'success' | 'warning' | 'info' | 'danger'
}

interface MatrixRow {
  permissionCode: string
  permissionName: string
  module: string
}

// ==================== 权限类型定义 ====================
const permissionTypes: PermissionType[] = [
  { label: '查看', shortLabel: '查', value: 'view' },
  { label: '新增', shortLabel: '增', value: 'add' },
  { label: '编辑', shortLabel: '改', value: 'edit' },
  { label: '删除', shortLabel: '删', value: 'delete' },
  { label: '导出', shortLabel: '导', value: 'export' },
  { label: '审核', shortLabel: '审', value: 'audit' }
]

// ==================== 统计数据 ====================
const statTotalRoles = ref(12)
const statTotalPermissions = ref(156)
const statActiveUsers = ref(8)
const statTodayOperations = ref(23)

// ==================== 角色列表 ====================
const roleSearchKeyword = ref('')
const selectedRole = ref<Role | null>(null)

const roles = ref<Role[]>([
  { id: 1, name: '系统管理员', code: 'ADMIN', status: '启用', description: '系统超级管理员' },
  { id: 2, name: '科室主任', code: 'DIRECTOR', status: '启用', description: '病理科主任' },
  { id: 3, name: '质量负责人', code: 'QA_MANAGER', status: '启用', description: '质量管理负责人' },
  { id: 4, name: '技术负责人', code: 'TECH_MANAGER', status: '启用', description: '技术管理负责人' },
  { id: 5, name: '主治医师', code: 'DOCTOR', status: '启用', description: '病理诊断医师' },
  { id: 6, name: '技师', code: 'TECHNICIAN', status: '启用', description: '病理技师' },
  { id: 7, name: '质控员', code: 'QC_STAFF', status: '启用', description: '质量控制人员' },
  { id: 8, name: '文档管理员', code: 'DOC_ADMIN', status: '启用', description: '文档资料管理员' },
  { id: 9, name: '设备管理员', code: 'EQUIP_ADMIN', status: '启用', description: '设备维护管理员' },
  { id: 10, name: '访客', code: 'GUEST', status: '禁用', description: '临时访问用户' }
])

const filteredRoles = computed(() => {
  if (!roleSearchKeyword.value) return roles.value
  const keyword = roleSearchKeyword.value.toLowerCase()
  return roles.value.filter(role => 
    role.name.toLowerCase().includes(keyword) ||
    role.code.toLowerCase().includes(keyword)
  )
})

// ==================== 模块权限树 ====================
const permissionTreeRef = ref()

const createDefaultPermissions = () => {
  const perms: Record<string, boolean> = {}
  permissionTypes.forEach(p => perms[p.value] = false)
  return perms
}

const modulePermissionTree = ref<ModuleNode[]>([
  {
    id: 'dashboard',
    label: '工作台',
    icon: House,
    children: [
      { id: 'dashboard.view', label: '工作台查看', permissions: { view: true, add: false, edit: false, delete: false, export: true, audit: false } },
      { id: 'dashboard.statistics', label: '统计数据', permissions: createDefaultPermissions() }
    ]
  },
  {
    id: 'personnel',
    label: '人员管理',
    icon: User,
    children: [
      { id: 'personnel.list', label: '人员档案', permissions: createDefaultPermissions() },
      { id: 'personnel.authorization', label: '授权管理', permissions: createDefaultPermissions() },
      { id: 'personnel.training', label: '培训记录', permissions: createDefaultPermissions() },
      { id: 'personnel.competence', label: '能力评估', permissions: createDefaultPermissions() }
    ]
  },
  {
    id: 'equipment',
    label: '设备管理',
    icon: Tools,
    children: [
      { id: 'equipment.list', label: '设备台账', permissions: createDefaultPermissions() },
      { id: 'equipment.calibration', label: '校准管理', permissions: createDefaultPermissions() },
      { id: 'equipment.maintenance', label: '维护保养', permissions: createDefaultPermissions() },
      { id: 'equipment.repair', label: '维修记录', permissions: createDefaultPermissions() }
    ]
  },
  {
    id: 'document',
    label: '文档管理',
    icon: DocumentChecked,
    children: [
      { id: 'document.list', label: '文件列表', permissions: createDefaultPermissions() },
      { id: 'document.review', label: '文件审核', permissions: createDefaultPermissions() },
      { id: 'document.approve', label: '文件批准', permissions: createDefaultPermissions() },
      { id: 'document.distribute', label: '文件发放', permissions: createDefaultPermissions() }
    ]
  },
  {
    id: 'inspection',
    label: '检验过程',
    icon: FirstAidKit,
    children: [
      { id: 'inspection.specimen', label: '标本管理', permissions: createDefaultPermissions() },
      { id: 'inspection.process', label: '检验流程', permissions: createDefaultPermissions() },
      { id: 'inspection.report', label: '报告管理', permissions: createDefaultPermissions() },
      { id: 'inspection.critical', label: '危急值', permissions: createDefaultPermissions() }
    ]
  },
  {
    id: 'qc',
    label: '质量控制',
    icon: TrendCharts,
    children: [
      { id: 'qc.internal', label: '室内质控', permissions: createDefaultPermissions() },
      { id: 'qc.external', label: '室间质评', permissions: createDefaultPermissions() },
      { id: 'qc.nonconformity', label: '不符合项', permissions: createDefaultPermissions() }
    ]
  },
  {
    id: 'system',
    label: '系统设置',
    icon: Tools,
    children: [
      { id: 'system.user', label: '用户管理', permissions: createDefaultPermissions() },
      { id: 'system.role', label: '角色管理', permissions: createDefaultPermissions() },
      { id: 'system.permission', label: '权限管理', permissions: createDefaultPermissions() },
      { id: 'system.log', label: '系统日志', permissions: createDefaultPermissions() }
    ]
  }
])

// ==================== 数据范围配置 ====================
const dataScopeOptions = [
  { value: 'all', label: '全部数据' },
  { value: 'department', label: '本部门数据' },
  { value: 'department_and_child', label: '本部门及以下' },
  { value: 'self', label: '仅本人数据' },
  { value: 'custom', label: '自定义' }
]

const dataScope = reactive({
  scope: 'department',
  departments: []
})

const departmentTree = ref([
  {
    value: 'dept_1',
    label: '病理科',
    children: [
      { value: 'dept_1_1', label: '诊断组' },
      { value: 'dept_1_2', label: '技术组' },
      { value: 'dept_1_3', label: '细胞室' },
      { value: 'dept_1_4', label: '免疫组化室' }
    ]
  },
  {
    value: 'dept_2',
    label: '检验科',
    children: [
      { value: 'dept_2_1', label: '生化组' },
      { value: 'dept_2_2', label: '免疫组' }
    ]
  }
])

// ==================== 操作日志 ====================
const operationLogs = ref<OperationLog[]>([
  { id: 1, action: '修改角色权限【科室主任】', user: '系统管理员', time: '10:23:15', type: 'success' },
  { id: 2, action: '新增角色【质控员】', user: '系统管理员', time: '09:45:32', type: 'info' },
  { id: 3, action: '删除角色【测试角色】', user: '系统管理员', time: '09:30:18', type: 'warning' },
  { id: 4, action: '修改数据范围【主治医师】', user: '系统管理员', time: '09:15:44', type: 'success' },
  { id: 5, action: '导出权限矩阵', user: '科室主任', time: '08:56:21', type: 'info' },
  { id: 6, action: '修改角色权限【技师】', user: '系统管理员', time: '08:42:09', type: 'success' },
  { id: 7, action: '启用角色【文档管理员】', user: '系统管理员', time: '08:30:55', type: 'success' },
  { id: 8, action: '修改数据范围【设备管理员】', user: '系统管理员', time: '08:15:33', type: 'info' }
])

// ==================== 权限矩阵 ====================
const matrixSearch = ref('')
const matrixRoles = computed(() => roles.value.slice(0, 5))

const matrixData = ref<MatrixRow[]>([
  { permissionCode: 'personnel.view', permissionName: '人员档案-查看', module: '人员管理' },
  { permissionCode: 'personnel.add', permissionName: '人员档案-新增', module: '人员管理' },
  { permissionCode: 'personnel.edit', permissionName: '人员档案-编辑', module: '人员管理' },
  { permissionCode: 'personnel.delete', permissionName: '人员档案-删除', module: '人员管理' },
  { permissionCode: 'equipment.view', permissionName: '设备台账-查看', module: '设备管理' },
  { permissionCode: 'equipment.add', permissionName: '设备台账-新增', module: '设备管理' },
  { permissionCode: 'equipment.edit', permissionName: '设备台账-编辑', module: '设备管理' },
  { permissionCode: 'document.view', permissionName: '文件列表-查看', module: '文档管理' },
  { permissionCode: 'document.audit', permissionName: '文件审核', module: '文档管理' },
  { permissionCode: 'inspection.report', permissionName: '报告管理', module: '检验过程' },
  { permissionCode: 'qc.view', permissionName: '质控数据-查看', module: '质量控制' },
  { permissionCode: 'qc.edit', permissionName: '质控数据-编辑', module: '质量控制' },
  { permissionCode: 'system.user', permissionName: '用户管理', module: '系统设置' },
  { permissionCode: 'system.role', permissionName: '角色管理', module: '系统设置' },
  { permissionCode: 'system.permission', permissionName: '权限管理', module: '系统设置' }
])

const filteredMatrixData = computed(() => {
  if (!matrixSearch.value) return matrixData.value
  const keyword = matrixSearch.value.toLowerCase()
  return matrixData.value.filter(row => 
    row.permissionName.toLowerCase().includes(keyword) ||
    row.module.toLowerCase().includes(keyword)
  )
})

const rolePermissionsMap = ref<Record<number, string[]>>({
  1: ['personnel.view', 'personnel.add', 'personnel.edit', 'personnel.delete', 'equipment.view', 'equipment.add', 'equipment.edit', 'document.view', 'document.audit', 'inspection.report', 'qc.view', 'qc.edit', 'system.user', 'system.role', 'system.permission'],
  2: ['personnel.view', 'personnel.add', 'personnel.edit', 'equipment.view', 'equipment.add', 'equipment.edit', 'document.view', 'document.audit', 'inspection.report', 'qc.view', 'qc.edit'],
  3: ['personnel.view', 'equipment.view', 'document.view', 'qc.view', 'qc.edit'],
  4: ['personnel.view', 'equipment.view', 'equipment.add', 'equipment.edit', 'inspection.report'],
  5: ['personnel.view', 'document.view', 'inspection.report']
})

const hasPermission = (permissionCode: string, roleId: number) => {
  const perms = rolePermissionsMap.value[roleId] || []
  return perms.includes(permissionCode)
}

// ==================== 对话框 ====================
const roleDialog = reactive({
  visible: false,
  form: {
    name: '',
    code: '',
    description: '',
    status: '启用'
  }
})

// ==================== 方法 ====================
const selectRole = (role: Role) => {
  selectedRole.value = role
  // 模拟加载该角色的权限配置
  loadRolePermissions(role.id)
}

const loadRolePermissions = (roleId: number) => {
  // 模拟从API加载权限配置
  ElMessage.success(`已加载角色【${selectedRole.value?.name}】的权限配置`)
}

const handlePermissionChange = (data: ModuleNode, permType: string, value: boolean) => {
  console.log(`权限变更: ${data.label} - ${permType} = ${value}`)
}

const expandAll = () => {
  permissionTreeRef.value?.expandAll?.()
  // 如果expandAll方法不可用，使用store
  const allNodes = permissionTreeRef.value?.store?.nodesMap
  if (allNodes) {
    Object.values(allNodes).forEach((node: any) => node.expand())
  }
}

const collapseAll = () => {
  const allNodes = permissionTreeRef.value?.store?.nodesMap
  if (allNodes) {
    Object.values(allNodes).forEach((node: any) => node.collapse())
  }
}

const showAddRoleDialog = () => {
  roleDialog.form = {
    name: '',
    code: '',
    description: '',
    status: '启用'
  }
  roleDialog.visible = true
}

const saveRole = () => {
  if (!roleDialog.form.name || !roleDialog.form.code) {
    ElMessage.warning('请填写角色名称和代码')
    return
  }
  const newRole: Role = {
    id: Date.now(),
    name: roleDialog.form.name,
    code: roleDialog.form.code,
    status: roleDialog.form.status as '启用' | '禁用',
    description: roleDialog.form.description
  }
  roles.value.push(newRole)
  roleDialog.visible = false
  ElMessage.success('角色新增成功')
  // 添加日志
  operationLogs.value.unshift({
    id: Date.now(),
    action: `新增角色【${newRole.name}】`,
    user: '当前用户',
    time: new Date().toLocaleTimeString(),
    type: 'success'
  })
}

const saveDataScope = () => {
  ElMessage.success('数据范围配置保存成功')
  operationLogs.value.unshift({
    id: Date.now(),
    action: `修改数据范围【${selectedRole.value?.name}】`,
    user: '当前用户',
    time: new Date().toLocaleTimeString(),
    type: 'info'
  })
}

const saveAllPermissions = () => {
  ElMessageBox.confirm('确定要保存所有权限配置吗？', '确认保存', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('权限配置保存成功')
    operationLogs.value.unshift({
      id: Date.now(),
      action: `修改角色权限【${selectedRole.value?.name || '全部'}】`,
      user: '当前用户',
      time: new Date().toLocaleTimeString(),
      type: 'success'
    })
    statTodayOperations.value++
  })
}

const refreshData = () => {
  ElMessage.success('数据已刷新')
  statActiveUsers.value = Math.floor(Math.random() * 10) + 5
  statTodayOperations.value = Math.floor(Math.random() * 50) + 10
}

const loadMoreLogs = () => {
  ElMessage.info('加载更多日志...')
}

const exportMatrix = () => {
  ElMessage.success('权限矩阵导出成功')
  operationLogs.value.unshift({
    id: Date.now(),
    action: '导出权限矩阵',
    user: '当前用户',
    time: new Date().toLocaleTimeString(),
    type: 'info'
  })
}

// ==================== 生命周期 ====================
onMounted(() => {
  // 默认选中第一个角色
  if (roles.value.length > 0) {
    selectedRole.value = roles.value[0]
  }
})
</script>

<style scoped lang="scss">
.permission-management-page {
  min-height: 100vh;
  background: #f8fafc;
}

// 页面头部 - 紫色渐变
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
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      display: flex;
      align-items: center;
      gap: 0.75rem;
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
    gap: 0.5rem;
  }

  .btn-action {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.3);
    color: white;
    transition: all 0.3s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.3);
      color: white;
      transform: translateY(-1px);
    }

    &.el-button--primary {
      background: white;
      color: #6b46c1;
      border-color: white;

      &:hover {
        background: #f3f4f6;
      }
    }
  }
}

.content-wrapper {
  padding: 1.5rem;
}

// 统计卡片
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border-left: 4px solid;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
  }

  &.border-primary { border-left-color: #5a67d8; }
  &.border-success { border-left-color: #22c55e; }
  &.border-warning { border-left-color: #f59e0b; }
  &.border-danger { border-left-color: #ef4444; }

  .stat-value {
    font-size: 2rem;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 0.25rem;
  }

  .stat-label {
    color: #64748b;
    font-size: 0.875rem;
  }
}

// 内容卡片
.content-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  }
}

.card-header {
  background: #f8fafc;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  font-weight: 600;
  color: #334155;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  .header-left {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex: 1;
  }

  .header-right {
    display: flex;
    gap: 0.5rem;
  }

  .header-actions {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .ms-2 {
    margin-left: 0.5rem;
  }

  .ms-auto {
    margin-left: auto;
  }
}

.card-body {
  padding: 1.25rem;

  &.p-0 {
    padding: 0;
  }
}

.permission-body {
  min-height: 500px;
  max-height: 600px;
  overflow-y: auto;
}

// 角色列表
.role-search {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e2e8f0;
}

.role-list {
  max-height: 400px;
  overflow-y: auto;

  .role-item {
    display: flex;
    align-items: center;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #f1f5f9;
    cursor: pointer;
    transition: all 0.2s ease;
    gap: 0.5rem;

    &:hover {
      background: #f8fafc;
    }

    &.active {
      background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%);
      border-left: 3px solid #6b46c1;
    }

    .el-icon {
      color: #6b46c1;
      font-size: 1.25rem;
    }

    .role-info {
      flex: 1;
      min-width: 0;

      .role-name {
        font-weight: 500;
        color: #1e293b;
        font-size: 0.9rem;
      }

      .role-code {
        font-size: 0.75rem;
        color: #64748b;
      }
    }
  }
}

.role-actions {
  padding: 0.75rem 1rem;
  border-top: 1px solid #e2e8f0;

  .el-button {
    width: 100%;
  }
}

// 权限树
.permission-tree-header {
  display: flex;
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  font-weight: 600;
  color: #475569;
  font-size: 0.85rem;

  .module-col {
    flex: 1;
  }

  .permission-cols {
    display: flex;
    gap: 2rem;

    span {
      width: 1.5rem;
      text-align: center;
    }
  }
}

.permission-tree {
  :deep(.el-tree-node__content) {
    padding: 0.5rem 0;
  }

  .custom-tree-node {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex: 1;
    padding-right: 1rem;

    &.is-leaf {
      .node-label {
        color: #475569;
      }
    }

    .node-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #1e293b;
      font-weight: 500;

      .el-icon {
        color: #6b46c1;
      }
    }

    .permission-checkboxes {
      display: flex;
      gap: 2rem;

      :deep(.el-checkbox) {
        margin-right: 0;
      }
    }

    .permission-checkboxes-placeholder {
      width: 12rem;
    }
  }
}

// 右侧面板
.right-panel {
  display: flex;
  flex-direction: column;

  .operation-log-card {
    flex: 1;
  }
}

// 空状态
.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.empty-state-small {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem 0;
}

// 操作日志
.operation-log-list {
  max-height: 300px;
  overflow-y: auto;

  .log-item {
    display: flex;
    align-items: flex-start;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #f1f5f9;
    gap: 0.75rem;

    &:last-child {
      border-bottom: none;
    }

    .log-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-top: 6px;
      flex-shrink: 0;

      &.success { background: #22c55e; }
      &.warning { background: #f59e0b; }
      &.info { background: #5a67d8; }
      &.danger { background: #ef4444; }
    }

    .log-content {
      flex: 1;
      min-width: 0;

      .log-title {
        font-size: 0.85rem;
        color: #1e293b;
        margin-bottom: 0.25rem;
        word-break: break-all;
      }

      .log-meta {
        display: flex;
        gap: 0.5rem;
        font-size: 0.75rem;
        color: #94a3b8;
      }
    }
  }
}

// 权限矩阵表格
.w-100 {
  width: 100%;
}

.check-icon {
  color: #22c55e;
  font-size: 1.1rem;
}

.close-icon {
  color: #cbd5e1;
  font-size: 1.1rem;
}

// 通用工具类
.mb-4 {
  margin-bottom: 1.5rem;
}

.mt-4 {
  margin-top: 1.5rem;
}

.h-100 {
  height: 100%;
}
</style>
