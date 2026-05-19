<template>
  <el-alert type="info" :closable="false" class="alert-clause">
    <template #title>
      <div class="d-flex align-items-start">
        <el-icon class="me-2 mt-1"><Collection /></el-icon>
        <div>
          <strong>{{ title }}</strong> {{ content }}
          <div class="small text-muted mt-1" v-if="$slots.footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </template>
  </el-alert>
</template>

<script setup lang="ts">
import { Collection } from '@element-plus/icons-vue'

defineProps<{
  title: string
  content: string
}>()
</script>

<style scoped lang="scss">
.alert-clause {
  :deep(.el-alert__title) { font-size: 14px; }
}
.d-flex { display: flex; }
.align-items-start { align-items: flex-start; }
.me-2 { margin-right: 0.5rem; }
.mt-1 { margin-top: 0.25rem; }
.small { font-size: 0.875rem; }
.text-muted { color: #718096; }
</style>
