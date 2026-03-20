<template>
  <div class="user-page">
    <div class="page-header">
      <div>
        <h3><el-icon><User /></el-icon> 用户管理</h3>
        <p>管理系统用户账号</p>
      </div>
      <div>
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增用户
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 用户列表</span>
          </div>
        </template>
        
        <el-table :data="userList" stripe v-loading="loading">
          <el-table-column type="index" label="序号" width="70" align="center" />
          <el-table-column prop="username" label="用户名" min-width="120" />
          <el-table-column prop="name" label="姓名" min-width="100" />
          <el-table-column prop="role" label="角色" min-width="120" />
          <el-table-column prop="department" label="部门" min-width="120" />
          <el-table-column prop="status" label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === '启用' ? 'success' : 'danger'">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="viewUser(row)">查看</el-button>
              <el-button size="small" type="primary" @click="editUser(row)">编辑</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="用户名" />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="form.name" placeholder="姓名" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role" placeholder="请选择" style="width: 100%">
            <el-option label="系统管理员" value="系统管理员" />
            <el-option label="质量经理" value="质量经理" />
            <el-option label="检验人员" value="检验人员" />
          </el-select>
        </el-form-item>
        <el-form-item label="部门">
          <el-input v-model="form.department" placeholder="部门" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveUser">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { User, ArrowLeft, Plus, List } from '@element-plus/icons-vue'

const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const isEditing = ref(false)
const currentId = ref<number | null>(null)

const form = reactive({
  username: '',
  name: '',
  role: '检验人员',
  department: ''
})

const userList = ref([
  { id: 1, username: 'admin', name: '管理员', role: '系统管理员', department: '信息科', status: '启用' },
  { id: 2, username: 'zhangsan', name: '张三', role: '质量经理', department: '质控科', status: '启用' },
  { id: 3, username: 'lisi', name: '李四', role: '检验人员', department: '检验科', status: '启用' }
])

const openAddModal = () => {
  isEditing.value = false
  dialogTitle.value = '新增用户'
  Object.assign(form, { username: '', name: '', role: '检验人员', department: '' })
  dialogVisible.value = true
}

const editUser = (row: any) => {
  isEditing.value = true
  dialogTitle.value = '编辑用户'
  currentId.value = row.id
  Object.assign(form, row)
  dialogVisible.value = true
}

const viewUser = (row: any) => {
  ElMessage.info(`用户: ${row.name} (${row.username})\n角色: ${row.role}`)
}

const saveUser = () => {
  if (isEditing.value && currentId.value) {
    const index = userList.value.findIndex(u => u.id === currentId.value)
    if (index > -1) userList.value[index] = { ...userList.value[index], ...form }
    ElMessage.success('更新成功')
  } else {
    const newId = Math.max(...userList.value.map(u => u.id)) + 1
    userList.value.push({ id: newId, ...form, status: '启用' })
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
}

onMounted(() => {
  loading.value = true
  setTimeout(() => loading.value = false, 300)
})
</script>

<style scoped lang="scss">
.user-page {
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
