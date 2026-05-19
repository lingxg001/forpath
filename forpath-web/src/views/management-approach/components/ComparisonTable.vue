<template>
  <div class="table-responsive">
    <table class="comparison-table">
      <thead>
        <tr>
          <th style="width: 20%;">对比维度</th>
          <th style="width: 40%;" class="text-center">
            <el-icon><Lock /></el-icon> A方式
          </th>
          <th style="width: 40%;" class="text-center">
            <el-icon><Folder /></el-icon> B方式
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in data" :key="index">
          <td class="aspect-col">{{ row.aspect }}</td>
          <template v-if="!row.isMerge">
            <td :class="['option-a-col', row.aIcon ? `text-${row.aIcon}` : '']">
              <el-icon v-if="row.aIcon"><Check /></el-icon>
              {{ row.aWay }}
            </td>
            <td :class="['option-b-col', row.bIcon ? `text-${row.bIcon}` : '']">
              <el-icon v-if="row.bIcon"><Warning /></el-icon>
              {{ row.bWay }}
            </td>
          </template>
          <template v-else>
            <td class="option-a-col" colspan="2" style="text-align: center;">
              <el-icon class="text-success"><Check /></el-icon>
              {{ row.aWay }}
            </td>
          </template>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { Lock, Folder, Check, Warning } from '@element-plus/icons-vue'

defineProps<{
  data: Array<{
    aspect: string
    aWay: string
    bWay: string
    aIcon?: string
    bIcon?: string
    isMerge?: boolean
  }>
}>()
</script>

<style scoped lang="scss">
.table-responsive {
  overflow-x: auto;
}

.comparison-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;

  th {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    color: white;
    padding: 1rem;
    font-weight: 600;
    text-align: center;

    &:first-child {
      border-radius: 8px 0 0 0;
      text-align: left;
    }

    &:last-child {
      border-radius: 0 8px 0 0;
    }

    .el-icon {
      margin-right: 0.25rem;
      vertical-align: middle;
    }
  }

  td {
    padding: 1rem;
    border-bottom: 1px solid #e0e6ed;
    background: white;
  }

  tr:hover td {
    background: #f8fafc;
  }

  .aspect-col {
    font-weight: 600;
    color: #374151;
    background: #f9fafb;
    width: 20%;
  }

  .text-success { color: #43a047; }
  .text-warning { color: #fb8c00; }
}
</style>
