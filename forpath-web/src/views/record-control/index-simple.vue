<template>
  <div class="record-control">
    <div class="page-header">
      <h2>记录控制</h2>
      <p>CNAS-CL02:2023 第8.4条 记录控制</p>
    </div>
    <div class="page-content">
      <el-card>
        <template #header>
          <span>记录类型清单 ({{ recordTypes.length }})</span>
        </template>
        <el-table :data="recordTypes" stripe>
          <el-table-column prop="code" label="类型编码" />
          <el-table-column prop="name" label="记录名称" />
          <el-table-column prop="category" label="分类" />
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface RecordType {
  id: number
  code: string
  name: string
  category: string
}

const recordTypes = ref<RecordType[]>([
  { id: 1, code: 'QR-01', name: '质量手册', category: 'QUALITY' },
  { id: 2, code: 'QR-02', name: '程序文件', category: 'QUALITY' },
  { id: 3, code: 'TR-01', name: '检验记录', category: 'TECHNICAL' },
  { id: 4, code: 'TR-02', name: '质控记录', category: 'TECHNICAL' },
  { id: 5, code: 'AR-01', name: '人员档案', category: 'ADMIN' }
])
</script>

<style scoped>
.record-control {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #dbeafe 100%);
}
.page-header {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%);
  padding: 24px 32px;
  color: white;
}
.page-header h2 {
  margin: 0;
  font-size: 1.75rem;
}
.page-content {
  padding: 24px 32px;
}
</style>
