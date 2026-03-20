<template>
  <el-tag
    v-if="isTrial"
    type="warning"
    effect="dark"
    size="small"
    class="trial-badge"
  >
    <el-icon><Timer /></el-icon>
    <span>试用期剩余 {{ remainingDays }} 天</span>
  </el-tag>
  
  <el-tag
    v-else-if="isExpiring"
    type="danger"
    effect="dark"
    size="small"
    class="trial-badge"
  >
    <el-icon><Warning /></el-icon>
    <span>授权即将过期</span>
  </el-tag>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePermissionStore } from '@/stores/permission';
import { Timer, Warning } from '@element-plus/icons-vue';

const permissionStore = usePermissionStore();

const isTrial = computed(() => permissionStore.isTrial);
const isExpiring = computed(() => permissionStore.isLicenseExpiring);
const remainingDays = computed(() => permissionStore.remainingDays);
</script>

<style scoped>
.trial-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
</style>
