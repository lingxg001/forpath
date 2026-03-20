<template>
  <div class="role-page">
    <div class="page-header">
      <div>
        <h3><el-icon><Key /></el-icon> 角色权限</h3>
        <p>管理系统角色和权限配置</p>
      </div>
      <div>
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增角色
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 角色列表</span>
          </div>
        </template>
        
        <el-table :data="roleList" stripe v-loading="loading">
          <el-table-column type="index" label="序号" width="70" align="center" />
          <el-table-column prop="code" label="角色编码" min-width="140" />
          <el-table-column prop="name" label="角色名称" min-width="150" />
          <el-table-column prop="description" label="描述" min-width="250" show-overflow-tooltip />
          <el-table-column prop="userCount" label="用户数量" width="100" align="center" />
          <el-table-column label="操作" width="200" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="viewRole(row)">查看</el-button>
              <el-button size="small" type="primary" @click="editRole(row)">编辑</el-button>
              <el-button size="small" type="danger" plain @click="deleteRole(row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="角色编码">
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Key, ArrowLeft, Plus, List } from '@element-plus/icons-vue'

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增角色')
const isEditing = ref(false)
const currentId = ref<number | null>(null)

const form = reactive({
  code: '',
  name: '',
  description: ''
})

const roleList = ref([
  { id: 1, code: 'ROLE_ADMIN', name: '系统管理员', description: '拥有系统所有权限', userCount: 2 },
  { id: 2, code: 'ROLE_MANAGER', name: '质量经理', description: '负责质量管理体系', userCount: 3 },
  { id: 3, code: 'ROLE_TECH_LEAD', name: '技术负责人', description: '负责技术管理', userCount: 2 },
  { id: 4, code: 'ROLE_INSPECTOR', name: '检验人员', description: '执行日常检验工作', userCount: 15 },
  { id: 5, code: 'ROLE_VIEWER', name: '查看人员', description: '只读权限', userCount: 5 }
])

const openAddModal = () => {
  isEditing.value = false
  dialogTitle.value = '新增角色'
  Object.assign(form, { code: '', name: '', description: '' })
  dialogVisible.value = true
}

const editRole = (row: any) => {
  isEditing.value = true
  dialogTitle.value = '编辑角色'
  currentId.value = row.id
  Object.assign(form, row)
  dialogVisible.value = true
}

const viewRole = (row: any) => {
  ElMessage.info(`角色: ${row.name}\n编码: ${row.code}\n用户: ${row.userCount}人`)
}

const saveRole = () => {
  if (isEditing.value && currentId.value) {
    const index = roleList.value.findIndex(r => r.id === currentId.value)
    if (index > -1) roleList.value[index] = { ...roleList.value[index], ...form }
    ElMessage.success('更新成功')
  } else {
    const newId = Math.max(...roleList.value.map(r => r.id)) + 1
    roleList.value.push({ id: newId, ...form, userCount: 0 })
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
}

const deleteRole = (id: number) => {
  ElMessageBox.confirm('确定要删除这个角色吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }).then(() => {
    roleList.value = roleList.value.filter(r => r.id !== id)
    ElMessage.success('删除成功')
  })
}

onMounted(() => {
  loading.value = true
  setTimeout(() => loading.value = false, 300)
})
</script>

<style scoped lang="scss">
.role-page {
  min-height: 100vh;
  background: #f8fafc;
}
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.page-header h3 { margin: 0; font-weight: 600; }
.page-header p { margin: 0.25rem 0 0 0; opacity: 0.9; font-size: 0.9rem; }
.content-wrapper { padding: 1.5rem; }
.content-card :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
.card-header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
</style>
