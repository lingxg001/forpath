<template>
  <div class="element-card">
    <div class="element-number">{{ number }}</div>
    <div class="element-title">{{ title }}</div>
    <div class="element-desc">{{ description }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  number: string
  title: string
  description: string
}>()
</script>

<style scoped lang="scss">
.element-card {
  background: white;
  border-radius: 10px;
  border: 1px solid #e0e6ed;
  padding: 1rem;
  transition: all 0.2s;
  height: 100%;
  margin-bottom: 1rem;

  &:hover {
    border-color: var(--medical-blue);
    box-shadow: 0 4px 12px rgba(90, 103, 216, 0.1);
  }
}

.element-number {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 0.75rem;
}

.element-title {
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
  font-size: 0.95rem;
}

.element-desc {
  font-size: 0.85rem;
  color: #6b7280;
  line-height: 1.5;
}
</style>
