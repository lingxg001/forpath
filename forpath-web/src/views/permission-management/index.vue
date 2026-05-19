<template>
  <div class="permission-management">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h3><i class="bi bi-shield-lock me-2"></i>权限管理</h3>
        <p>系统权限配置与管理</p>
      </div>
      <div>
        <el-button type="info" plain class="me-2" @click="goBack">
          <i class="bi bi-arrow-left"></i> 返回角色管理
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <i class="bi bi-plus-lg"></i> 新增权限
        </el-button>
      </div>
    </div>

    <!-- CNAS提示 -->
    <div class="cnas-notice">
      <i class="bi bi-info-circle"></i>
      符合 CNAS-CL02:2023 医学实验室质量和能力认可准则 第4.1.2.3条关于访问权限管理的要求
    </div>

    <!-- Content -->
    <div class="content-wrapper">
      <!-- Statistics Cards -->
      <el-row :gutter="16" class="mb-4">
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

      <!-- Search and Filter -->
      <el-row :gutter="16" class="mb-4">
        <el-col :span="8">
          <el-input v-model="searchKeyword" placeholder="搜索权限代码或名称..." clearable>
            <template #prefix>
              <i class="bi bi-search"></i>
            </template>
          </el-input>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filterType" placeholder="全部类型" clearable>
            <el-option label="用户权限" value="user" />
            <el-option label="角色权限" value="role" />
            <el-option label="系统权限" value="system" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="searchPermissions">
            <i class="bi bi-search"></i> 查询
          </el-button>
        </el-col>
      </el-row>

      <!-- Permission List -->
      <el-card class="content-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span><i class="bi bi-list-check me-2"></i>权限列表</span>
          </div>
        </template>
        
        <el-table :data="filteredPermissions" stripe v-loading="loading">
          <el-table-column prop="code" label="权限代码" min-width="180" />
          <el-table-column prop="name" label="权限名称" min-width="150" />
          <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
          <el-table-column prop="createTime" label="创建时间" width="160" />
          <el-table-column label="操作" width="120" align="center" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="editPermission(row)">编辑</el-button>
              <el-button type="danger" link size="small" @click="deletePermission(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- Add/Edit Dialog -->
    <el-dialog v-model="dialogVisible" :title="isEditing ? '编辑权限' : '新增权限'" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="权限代码">
          <el-input v-model="form.code" placeholder="如：USER:CREATE" />
        </el-form-item>
        <el-form-item label="权限名称">
          <el-input v-model="form.name" placeholder="权限名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="权限描述" />
        </el-form-item>
        <el-form-item label="权限类型">
          <el-select v-model="form.type" placeholder="选择类型">
            <el-option label="用户权限" value="user" />
            <el-option label="角色权限" value="role" />
            <el-option label="系统权限" value="system" />
          </el-select>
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
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

const router = useRouter()
const loading = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const searchKeyword = ref('')
const filterType = ref('')

// Statistics - 响应式数据，从后端 API 获取
const statTotal = ref(0)
const statUser = ref(0)
const statRole = ref(0)
const statSystem = ref(0)

// 加载统计数据
const loadStatistics = async () => {
  statTotal.value = permissions.value.length
  statUser.value = permissions.value.filter((p: any) => p.type === 'user').length
  statRole.value = permissions.value.filter((p: any) => p.type === 'role').length
  statSystem.value = permissions.value.filter((p: any) => p.type === 'system').length
}

// Permission data
const permissions = ref<any[]>([])

const loadData = async () => {
  loading.value = true
  try {
    const res: any = await request.get('/internal/page-data/permission-management')
    if (res.data && res.data.code === 200 && res.data.data) {
      permissions.value = res.data.data
    } else {
      // fallback default data
      permissions.value = [
        { id: 1, code: 'USER:CREATE', name: '创建用户', description: '允许创建新用户账号', type: 'user', createTime: '2024-01-15 10:30:00' },
        { id: 2, code: 'USER:EDIT', name: '编辑用户', description: '允许编辑用户信息', type: 'user', createTime: '2024-01-15 10:35:00' },
        { id: 3, code: 'ROLE:ASSIGN', name: '分配角色', description: '允许为用户分配角色', type: 'role', createTime: '2024-01-16 09:00:00' },
        { id: 4, code: 'SYSTEM:CONFIG', name: '系统配置', description: '允许修改系统配置参数', type: 'system', createTime: '2024-01-17 14:20:00' }
      ]
    }
  } catch (e) {
    permissions.value = [
      { id: 1, code: 'USER:CREATE', name: '创建用户', description: '允许创建新用户账号', type: 'user', createTime: '2024-01-15 10:30:00' },
      { id: 2, code: 'USER:EDIT', name: '编辑用户', description: '允许编辑用户信息', type: 'user', createTime: '2024-01-15 10:35:00' },
      { id: 3, code: 'ROLE:ASSIGN', name: '分配角色', description: '允许为用户分配角色', type: 'role', createTime: '2024-01-16 09:00:00' },
      { id: 4, code: 'SYSTEM:CONFIG', name: '系统配置', description: '允许修改系统配置参数', type: 'system', createTime: '2024-01-17 14:20:00' }
    ]
  } finally {
    loading.value = false
    loadStatistics()
  }
}

const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/permission-management', permissions.value)
  } catch (e) {
    console.error('保存失败:', e)
  }
}

const filteredPermissions = computed(() => {
  let result = permissions.value
  
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(p => 
      p.code.toLowerCase().includes(keyword) || 
      p.name.toLowerCase().includes(keyword)
    )
  }
  
  if (filterType.value) {
    result = result.filter(p => p.type === filterType.value)
  }
  
  return result
})

const form = reactive({
  id: null as number | null,
  code: '',
  name: '',
  description: '',
  type: 'user'
})

const goBack = () => {
  router.push('/role-permission-management')
}

const openAddModal = () => {
  isEditing.value = false
  Object.assign(form, { id: null, code: '', name: '', description: '', type: 'user' })
  dialogVisible.value = true
}

const editPermission = (row: any) => {
  isEditing.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const deletePermission = async (row: any) => {
  try {
    await ElMessageBox.confirm(`确定删除权限 ${row.name} 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    const index = permissions.value.findIndex(p => p.id === row.id)
    if (index > -1) {
      permissions.value.splice(index, 1)
      await saveToBackend()
      loadStatistics()
      ElMessage.success('删除成功')
    }
  } catch (e) {
    if (e !== 'cancel') console.error('删除失败:', e)
  }
}

const savePermission = async () => {
  if (isEditing.value && form.id) {
    const index = permissions.value.findIndex(p => p.id === form.id)
    if (index > -1) {
      permissions.value[index] = { ...form }
    }
    ElMessage.success('更新成功')
  } else {
    const newId = permissions.value.length > 0 ? Math.max(...permissions.value.map(p => p.id)) + 1 : 1
    permissions.value.push({ ...form, id: newId, createTime: new Date().toLocaleString('zh-CN') })
    ElMessage.success('新增成功')
  }
  await saveToBackend()
  loadStatistics()
  dialogVisible.value = false
}

const searchPermissions = () => {
  // 搜索逻辑在computed中处理
  ElMessage.success(`找到 ${filteredPermissions.value.length} 条记录`)
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
/* ===== 明亮医学新科技风格 ===== */
.permission-management {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

/* Page Header - 科技感渐变 */
.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  color: white;
  padding: 1.75rem 2.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(0, 126, 167, 0.3);
  position: relative;
  overflow: hidden;
}

.page-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%),
    radial-gradient(circle at 80% 50%, rgba(255,255,255,0.05) 0%, transparent 50%);
  pointer-events: none;
}

.page-header h3 {
  margin: 0;
  font-weight: 700;
  font-size: 1.5rem;
  letter-spacing: -0.5px;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.page-header h3 i {
  background: rgba(255,255,255,0.2);
  width: 40px;
  height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  font-size: 1.25rem;
}

.page-header p {
  margin: 0.5rem 0 0 0;
  opacity: 0.9;
  font-size: 0.9rem;
  position: relative;
  z-index: 1;
  padding-left: 52px;
}

/* CNAS提示 - 医学风格 */
.cnas-notice {
  background: linear-gradient(135deg, #e8f4f8 0%, #f0f9ff 100%);
  border: 1px solid #90e0ef;
  border-left: 4px solid var(--medical-blue);
  padding: 1rem 1.5rem;
  margin: 1.5rem 2.5rem;
  border-radius: 0 12px 12px 0;
  color: var(--medical-blue);
  font-size: 0.9rem;
  box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.08);
  position: relative;
  z-index: 1;
}

.cnas-notice i {
  margin-right: 0.5rem;
  color: var(--medical-blue-light);
}

.content-wrapper {
  padding: 0 2.5rem 2.5rem;
}

/* 统计卡片 - 玻璃拟态效果 */
.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.75rem;
  text-align: center;
  border: 1px solid #caf0f8;
  box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.08);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  transition: height 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 32px rgba(var(--medical-blue-rgb), 0.15);
}

.stat-card.border-primary::before { background: linear-gradient(90deg, var(--medical-blue), var(--medical-blue-light)); }
.stat-card.border-success::before { background: linear-gradient(90deg, #00c9a7, #00a884); }
.stat-card.border-warning::before { background: linear-gradient(90deg, #ffb347, #ff8c42); }
.stat-card.border-danger::before { background: linear-gradient(90deg, #ff6b6b, #ee5a5a); }

.stat-value {
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #5a7a9c;
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: 0.5px;
}

/* 内容卡片 */
.content-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.08);
  border: 1px solid #caf0f8;
  transition: box-shadow 0.3s ease;
}

.content-card:hover {
  box-shadow: 0 8px 32px rgba(var(--medical-blue-rgb), 0.12);
}

.content-card :deep(.el-card__header) {
  background: linear-gradient(135deg, #f0f9ff 0%, #e8f4f8 100%);
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #caf0f8;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #1a3a5c;
}

/* 搜索区域 */
:deep(.el-input__wrapper) {
  border-radius: 10px;
  box-shadow: 0 0 0 1px #caf0f8 inset;
  transition: all 0.3s ease;
}

:deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px var(--medical-blue-light) inset;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--medical-blue) inset, 0 0 0 4px rgba(var(--medical-blue-light-rgb), 0.1);
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  border: none;
  border-radius: 10px;
  box-shadow: 0 4px 15px rgba(var(--medical-blue-rgb), 0.3);
  transition: all 0.3s ease;
}

:deep(.el-button--primary:hover) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(var(--medical-blue-rgb), 0.4);
}

/* 表格样式 */
:deep(.el-table) {
  --el-table-header-bg-color: #f0f9ff;
  --el-table-row-hover-bg-color: #e8f4f8;
  --el-table-border-color: #caf0f8;
}

:deep(.el-table th) {
  font-weight: 600;
  color: #1a3a5c;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  font-size: 0.75rem;
}

:deep(.el-table td) {
  color: #1a3a5c;
}

/* 动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.stat-card {
  animation: fadeInUp 0.5s ease forwards;
}

.stat-card:nth-child(1) { animation-delay: 0.1s; }
.stat-card:nth-child(2) { animation-delay: 0.2s; }
.stat-card:nth-child(3) { animation-delay: 0.3s; }
.stat-card:nth-child(4) { animation-delay: 0.4s; }

.me-2 {
  margin-right: 0.5rem;
}

.mb-4 {
  margin-bottom: 1rem;
}
</style>
