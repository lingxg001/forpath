<template>
  <div v-if="hasAccess">
    <slot />
  </div>
  
  <div v-else-if="showFallback" class="feature-no-access">
    <el-result
      :icon="fallbackIcon"
      :title="fallbackTitle"
      :sub-title="fallbackMessage"
    >
      <template #extra v-if="showUpgrade">
        <el-button type="primary" @click="handleUpgrade">
          升级授权
        </el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePermissionStore } from '@/stores/permission';
import { ElMessage } from 'element-plus';

const props = defineProps<{
  // 功能编码
  code: string | string[];
  // 是否显示无权限提示
  showFallback?: boolean;
  // 自定义提示标题
  fallbackTitle?: string;
  // 自定义提示消息
  fallbackMessage?: string;
  // 自定义图标
  fallbackIcon?: string;
  // 是否显示升级按钮
  showUpgrade?: boolean;
}>();

const permissionStore = usePermissionStore();

const hasAccess = computed(() => {
  if (typeof props.code === 'string') {
    return permissionStore.hasFeature(props.code);
  }
  return permissionStore.hasAnyFeature(props.code);
});

const handleUpgrade = () => {
  ElMessage.info('请联系客服升级授权：400-xxx-xxxx');
};
</script>

<style scoped>
.feature-no-access {
  padding: 40px;
}
</style>
