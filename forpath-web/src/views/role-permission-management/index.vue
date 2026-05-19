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
        <el-button type="primary" @click="openAddRoleModal">
          <i class="bi bi-plus-lg"></i> 新增角色
        </el-button>
      </div>
    </div>

    <!-- Content -->
    <div class="content-wrapper">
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
              <el-input v-model="searchKeyword" placeholder="搜索角色..." clearable @input="filterRoles">
                <template #prefix>
                  <i class="bi bi-search"></i>
                </template>
              </el-input>
            </div>
            <!-- Role List -->
            <div class="role-list-container">
              <div v-if="filteredRoles.length === 0" class="text-center text-muted py-4">
                {{ roles.length === 0 ? '加载中...' : '暂无角色' }}
              </div>
              <div v-for="role in filteredRoles" :key="role.id" class="role-card" 
                   :class="{ active: currentRoleId === role.id }" @click="selectRole(role.id)">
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

          <!-- Role Detail -->
          <template v-else>
            <!-- Role Info -->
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
                  <div class="form-label text-muted">角色名称</div>
                  <div class="fw-bold fs-5">{{ currentRole?.name || '-' }}</div>
                </el-col>
                <el-col :span="12">
                  <div class="form-label text-muted">角色代码</div>
                  <div class="font-monospace">{{ currentRole?.code || '-' }}</div>
                </el-col>
                <el-col :span="24" class="mt-3">
                  <div class="form-label text-muted">描述</div>
                  <div>{{ currentRole?.description || '暂无描述' }}</div>
                </el-col>
              </el-row>
            </el-card>

            <!-- Permission Assignment -->
            <el-card class="content-card" shadow="never">
              <template #header>
                <div class="card-header">
                  <span><i class="bi bi-key me-2"></i>权限分配</span>
                  <el-button type="primary" size="small" @click="savePermissions">
                    <i class="bi bi-save"></i> 保存权限
                  </el-button>
                </div>
              </template>
              
              <div class="mb-3">
                <el-button size="small" @click="checkAllPermissions(true)">全选</el-button>
                <el-button size="small" class="mx-2" @click="checkAllPermissions(false)">全不选</el-button>
                <el-button size="small" @click="expandAllGroups(true)">展开全部</el-button>
              </div>

              <!-- Permission Groups -->
              <div class="permission-tree">
                <div v-for="(group, index) in permissionGroups" :key="group.id" class="permission-group">
                  <div class="permission-group-header" @click="toggleGroup(index)">
                    <i class="bi" :class="collapsedGroups.has(index) ? 'bi-caret-right-fill' : 'bi-caret-down-fill'"></i>
                    <i :class="['bi', group.icon]"></i>
                    <span>{{ group.name }}</span>
                    <el-tag size="small" class="ms-2">{{ getGroupCheckedCount(group) }}/{{ group.permissions.length }}</el-tag>
                  </div>
                  <div v-show="!collapsedGroups.has(index)" class="permission-list">
                    <el-checkbox v-for="perm in group.permissions" :key="perm.id" v-model="perm.checked">
                      <div class="permission-item">
                        <span class="permission-name">{{ perm.name }}</span>
                        <span class="permission-desc">{{ perm.description }}</span>
                      </div>
                    </el-checkbox>
                  </div>
                </div>
              </div>
            </el-card>
          </template>
        </el-col>
      </el-row>
    </div>

    <!-- Add/Edit Role Dialog -->
    <el-dialog v-model="dialogVisible" :title="isEditing ? '编辑角色' : '新增角色'" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="角色代码">
          <el-input v-model="form.code" placeholder="如：ROLE_ADMIN" />
        </el-form-item>
        <el-form-item label="角色名称">
          <el-input v-model="form.name" placeholder="角色名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="角色描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRole">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

const router = useRouter()
const loading = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const currentRoleId = ref<number | null>(null)
const searchKeyword = ref('')

// Statistics
const statTotalRoles = ref(0)
const statTotalPermissions = ref(0)
const statPermissionGroups = computed(() => permissionGroups.value.length)
const statRoleUsers = ref(0)

// Roles data
const roles = ref([
  { id: 1, name: '系统管理员', code: 'ADMIN', description: '系统最高权限' },
  { id: 2, name: '实验室主任', code: 'DIRECTOR', description: '实验室管理权限' },
  { id: 3, name: '医生', code: 'DOCTOR', description: '诊断和报告权限' },
  { id: 4, name: '技师', code: 'TECHNICIAN', description: '检测操作权限' },
  { id: 5, name: '质量经理', code: 'MANAGER', description: '质量管理权限' }
])

const filteredRoles = computed(() => {
  if (!searchKeyword.value) return roles.value
  return roles.value.filter(r => 
    r.name.includes(searchKeyword.value) || r.code.includes(searchKeyword.value)
  )
})

const currentRole = computed(() => {
  return roles.value.find(r => r.id === currentRoleId.value)
})

// Permission groups
const permissionGroups = ref([
  { 
    id: 1, name: '系统管理', icon: 'bi-gear', 
    permissions: [
      { id: 1, name: '用户管理', description: '管理系统用户', checked: false },
      { id: 2, name: '角色管理', description: '管理系统角色', checked: false },
      { id: 3, name: '权限管理', description: '管理系统权限', checked: false }
    ]
  },
  { 
    id: 2, name: '检测过程', icon: 'bi-clipboard-check',
    permissions: [
      { id: 4, name: '样本管理', description: '管理检验样本', checked: false },
      { id: 5, name: '报告管理', description: '管理检验报告', checked: false }
    ]
  }
])

const collapsedGroups = ref(new Set())

const form = reactive({
  id: null as number | null,
  code: '',
  name: '',
  description: ''
})

const goToPermissionManagement = () => {
  router.push('/permission-management')
}

const loadRoles = () => {
  ElMessage.success('刷新成功')
}

const filterRoles = () => {
  // 搜索逻辑在computed中处理
}

const selectRole = (id: number) => {
  currentRoleId.value = id
}

const openAddRoleModal = () => {
  isEditing.value = false
  Object.assign(form, { id: null, code: '', name: '', description: '' })
  dialogVisible.value = true
}

const openEditRoleModal = () => {
  if (!currentRole.value) return
  isEditing.value = true
  Object.assign(form, currentRole.value)
  dialogVisible.value = true
}

const deleteRole = () => {
  if (!currentRoleId.value) return
  ElMessageBox.confirm('确定删除该角色吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = roles.value.findIndex(r => r.id === currentRoleId.value)
    if (index > -1) {
      roles.value.splice(index, 1)
      currentRoleId.value = null
      ElMessage.success('删除成功')
    }
  }).catch(() => {})
}

const saveRole = () => {
  if (isEditing.value && form.id) {
    const index = roles.value.findIndex(r => r.id === form.id)
    if (index > -1) {
      roles.value[index] = { ...roles.value[index], ...form }
    }
    ElMessage.success('更新成功')
  } else {
    const newId = Math.max(...roles.value.map(r => r.id), 0) + 1
    roles.value.push({ id: newId, ...form })
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
}

const toggleGroup = (index: number) => {
  if (collapsedGroups.value.has(index)) {
    collapsedGroups.value.delete(index)
  } else {
    collapsedGroups.value.add(index)
  }
}

const checkAllPermissions = (checked: boolean) => {
  permissionGroups.value.forEach(group => {
    group.permissions.forEach(perm => perm.checked = checked)
  })
}

const expandAllGroups = (expand: boolean) => {
  if (expand) {
    collapsedGroups.value.clear()
  } else {
    permissionGroups.value.forEach((_, index) => collapsedGroups.value.add(index))
  }
}

const getGroupCheckedCount = (group: any) => {
  return group.permissions.filter((p: any) => p.checked).length
}

const savePermissions = () => {
  ElMessage.success('权限保存成功')
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    const [rolesRes, permissionsRes] = await Promise.all([
      request.get('/internal/roles?page=1&size=1'),
      request.get('/internal/permissions?page=1&size=1')
    ])
    
    if (rolesRes.data.code === 200) {
      statTotalRoles.value = rolesRes.data.data.total || 0
    }
    
    if (permissionsRes.data.code === 200) {
      statTotalPermissions.value = permissionsRes.data.data.total || 0
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

let loadingTimer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  loading.value = true
  loadStatistics()
  loadingTimer = setTimeout(() => {
    loading.value = false
    if (roles.value.length > 0) {
      selectRole(roles.value[0].id)
    }
  }, 300)
})

onUnmounted(() => {
  if (loadingTimer) clearTimeout(loadingTimer)
})
</script>

<style scoped lang="scss">
.role-permission-management {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-header h3 {
  margin: 0;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.page-header p {
  margin: 0.25rem 0 0 0;
  opacity: 0.9;
  font-size: 0.9rem;
}

.content-wrapper {
  padding: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
  border-left: 4px solid;
}

.stat-card.border-primary { border-left-color: var(--medical-blue); }
.stat-card.border-success { border-left-color: #10b981; }
.stat-card.border-info { border-left-color: #0ea5e9; }
.stat-card.border-warning { border-left-color: #f59e0b; }

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  color: #64748b;
  font-size: 0.9rem;
  margin-top: 0.25rem;
}

.content-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.card-header {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
}

.p-3 {
  padding: 0.75rem;
}

.border-bottom {
  border-bottom: 1px solid #e2e8f0;
}

.role-list-container {
  max-height: 500px;
  overflow-y: auto;
}

.role-card {
  padding: 1rem;
  border-bottom: 1px solid #e2e8f0;
  cursor: pointer;
  transition: background 0.2s;
}

.role-card:hover {
  background: #f8fafc;
}

.role-card.active {
  background: #e8f4f8;
  border-left: 3px solid var(--medical-blue);
}

.role-name {
  font-weight: 600;
  color: #1e293b;
}

.role-code {
  font-size: 0.85rem;
  color: #64748b;
  font-family: monospace;
}

.role-desc {
  font-size: 0.85rem;
  color: #94a3b8;
  margin-top: 0.25rem;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #94a3b8;
}

.permission-group {
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  margin-bottom: 0.5rem;
}

.permission-group-header {
  padding: 0.75rem 1rem;
  background: #f8fafc;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: 500;
}

.permission-list {
  padding: 0.5rem 1rem;
}

.permission-item {
  display: flex;
  flex-direction: column;
  margin-left: 0.5rem;
}

.permission-name {
  font-weight: 500;
  color: #1e293b;
}

.permission-desc {
  font-size: 0.85rem;
  color: #94a3b8;
}

.form-label {
  font-size: 0.85rem;
  color: #64748b;
  margin-bottom: 0.25rem;
}

.fw-bold {
  font-weight: 700;
}

.fs-5 {
  font-size: 1.25rem;
}

.font-monospace {
  font-family: SFMono-Regular, Menlo, Monaco, Consolas, monospace;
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

.mb-4 {
  margin-bottom: 1rem;
}

.mt-3 {
  margin-top: 0.75rem;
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

.text-center {
  text-align: center;
}

.text-muted {
  color: #64748b;
}

.py-4 {
  padding-top: 1rem;
  padding-bottom: 1rem;
}
</style>
