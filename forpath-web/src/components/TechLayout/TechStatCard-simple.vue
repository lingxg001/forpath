<template>
  <div class="tech-stat-card" :class="type">
    <div class="stat-value">{{ value }}</div>
    <div class="stat-label">{{ label }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  value?: string | number
  label?: string
  type?: string
}>()
</script>

<style scoped>
.tech-stat-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.25rem;
  text-align: center;
}

.tech-stat-card.primary {
  border-color: rgba(102, 126, 234, 0.3);
}

.tech-stat-card.success {
  border-color: rgba(16, 185, 129, 0.3);
}

.tech-stat-card.warning {
  border-color: rgba(245, 158, 11, 0.3);
}

.tech-stat-card.danger {
  border-color: rgba(239, 68, 68, 0.3);
}

.tech-stat-card.info {
  border-color: rgba(6, 182, 212, 0.3);
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: #fff;
}

.stat-label {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.5);
}
</style>
