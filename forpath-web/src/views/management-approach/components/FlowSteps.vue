<template>
  <div class="flow-container">
    <div class="flow-step" v-for="(step, index) in steps" :key="index">
      <span class="flow-step-number">{{ index + 1 }}</span>
      <span class="flow-step-title">{{ step.title }}</span>
      <div class="flow-step-desc">{{ step.desc }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  steps: Array<{ title: string; desc: string }>
}>()
</script>

<style scoped lang="scss">
.flow-container {
  background: #f8fafc;
  border-radius: 12px;
  padding: 1.5rem;
}

.flow-step {
  background: white;
  border-radius: 10px;
  padding: 1rem 1.5rem;
  margin-bottom: 1rem;
  border: 2px solid #e0e6ed;
  position: relative;
  transition: all 0.2s;

  &:hover {
    border-color: var(--medical-blue);
    box-shadow: 0 4px 12px rgba(90, 103, 216, 0.1);
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -1rem;
    left: 50%;
    transform: translateX(-50%);
    width: 2px;
    height: 1rem;
    background: #e0e6ed;
  }

  &:last-child::after {
    display: none;
  }
}

.flow-step-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  margin-right: 0.75rem;
}

.flow-step-title {
  font-weight: 600;
  color: #374151;
}

.flow-step-desc {
  font-size: 0.85rem;
  color: #6b7280;
  margin-left: 2.5rem;
  margin-top: 0.25rem;
}
</style>
