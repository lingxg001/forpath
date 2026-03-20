<template>
  <div class="permission-page">
    <div class="page-header">
      <div>
        <el-icon class="header-icon"><Lock /></el-icon>
        <h3>权限管理</h3>
        <p>管理系统功能权限配置</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
      </div>
    </div>

    <div class="content-wrapper">
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span>权限列表</span>
          </div>
        </template>
        
        <el-table :data="permissionList" stripe v-loading="loading">
          <el-table-column type="index" label="序号" width="70" align="center" />
          <el-table-column prop="code" label="权限编码" min-width="180" />
          <el-table-column prop="name" label="权限名称" min-width="150" />
          <el-table-column prop="module" label="所属模块" width="120" />
          <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Lock, ArrowLeft } from '@element-plus/icons-vue'

const loading = ref(false)

const permissionList = ref([
  { id: 1, code: 'USER_MANAGE', name: '用户管理', module: '系统管理', description: '管理用户账号' },
  { id: 2, code: 'ROLE_MANAGE', name: '角色管理', module: '系统管理', description: '管理角色权限' },
  { id: 3, code: 'RECORD_VIEW', name: '记录查看', module: '记录管理', description: '查看记录' },
  { id: 4, code: 'RECORD_EDIT', name: '记录编辑', module: '记录管理', description: '编辑记录' },
  { id: 5, code: 'REPORT_VIEW', name: '报告查看', module: '报告管理', description: '查看检验报告' }
])

onMounted(() => {
  loading.value = true
  setTimeout(() => loading.value = false, 300)
})
</script>

<style scoped lang="scss">
.permission-page {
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
.page-header h3 { margin: 0; font-weight: 600; display: inline-block; margin-left: 0.5rem; }
.page-header p { margin: 0.25rem 0 0 0; opacity: 0.9; font-size: 0.9rem; }
.content-wrapper { padding: 1.5rem; }
.content-card :deep(.el-card__header) { background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
.card-header { font-weight: 600; }
.header-icon { font-size: 1.5rem; vertical-align: middle; }
</style>
