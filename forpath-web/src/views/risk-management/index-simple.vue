<template>
  <div class="risk-management-page">
    <div class="page-header">
      <div>
        <h3>风险和机遇管理</h3>
        <p>CNAS-CL02:2023 第8.5条</p>
      </div>
      <el-button @click="$router.back()">返回</el-button>
    </div>
    <div class="content-wrapper">
      <el-card>
        <template #header>
          <span>风险清单</span>
          <el-button type="primary" @click="addRisk">新增</el-button>
        </template>
        <el-table :data="riskList" stripe>
          <el-table-column prop="code" label="编号" />
          <el-table-column prop="name" label="风险名称" />
          <el-table-column prop="level" label="等级" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const riskList = ref([
  { id: 1, code: 'RISK-001', name: '设备故障', level: '高' },
  { id: 2, code: 'RISK-002', name: '人员流失', level: '中' },
  { id: 3, code: 'RISK-003', name: '质量问题', level: '高' }
])

const addRisk = () => {
  ElMessage.success('新增风险')
}
</script>

<style scoped>
.risk-management-page {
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
.page-header h3 {
  margin: 0;
}
.content-wrapper {
  padding: 1.5rem;
}
</style>
