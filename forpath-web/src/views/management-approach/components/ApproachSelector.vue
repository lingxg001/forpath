<template>
  <div
    class="approach-option"
    :class="{ active: modelValue === value }"
    @click="$emit('update:modelValue', value)"
  >
    <el-radio v-model="radioValue" :label="value" size="large">
      <div class="approach-option-content">
        <div class="approach-option-header">
          <el-tag :type="tagType">{{ label }}</el-tag>
          <strong>{{ title }}</strong>
        </div>
        <p class="approach-option-tip">{{ tip }}</p>
        <ul class="approach-option-list">
          <li v-for="(item, index) in features" :key="index">{{ item }}</li>
        </ul>
      </div>
    </el-radio>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: string
  value: string
  tagType: 'success' | 'warning'
  label: string
  title: string
  tip: string
  features: string[]
}>()

const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>()

const radioValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})
</script>

<style scoped lang="scss">
.approach-option {
  border: 2px solid #e0e6ed;
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 1rem;

  &:hover {
    border-color: var(--medical-blue);
  }

  &.active {
    border-color: var(--medical-blue);
    background: #f0f5ff;
  }

  :deep(.el-radio) {
    height: auto;
    align-items: flex-start;

    .el-radio__label {
      padding-left: 0.5rem;
    }
  }
}

.approach-option-content {
  .approach-option-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .approach-option-tip {
    color: #909399;
    font-size: 0.875rem;
    margin-bottom: 0.5rem;
  }

  .approach-option-list {
    margin: 0;
    padding-left: 1.25rem;
    color: #6b7280;
    font-size: 0.875rem;

    li {
      margin-bottom: 0.25rem;
    }
  }
}
</style>
