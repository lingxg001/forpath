<template>
  <div class="doc-structure">
    <div 
      v-for="(item, index) in items" 
      :key="index"
      :class="['doc-level', `doc-level-${item.level}`, item.isSpecial ? 'doc-level-special' : '']"
    >
      <div class="doc-icon">
        <el-icon><component :is="item.icon" /></el-icon>
      </div>
      <div class="doc-info">
        <div class="doc-name">{{ item.name }}</div>
        <div class="doc-desc">{{ item.desc }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  items: Array<{
    level: number
    icon: string
    name: string
    desc: string
    isSpecial?: boolean
  }>
}>()
</script>

<style scoped lang="scss">
.doc-structure {
  padding: 1rem;
}

.doc-level {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  transition: all 0.2s;

  &:hover {
    transform: translateX(5px);
  }

  &.doc-level-1 {
    background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  }

  &.doc-level-2 {
    background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
    margin-left: 1.5rem;
  }

  &.doc-level-3 {
    background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
    margin-left: 3rem;
  }

  &.doc-level-4 {
    background: linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%);
    margin-left: 4.5rem;
  }

  &.doc-level-special {
    background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
    border-left-color: #be185d;
  }
}

.doc-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 0.75rem;
  font-size: 14px;
  color: white;

  .doc-level-1 & { background: #1565c0; }
  .doc-level-2 & { background: #2e7d32; }
  .doc-level-3 & { background: #ef6c00; }
  .doc-level-4 & { background: #7b1fa2; }
  .doc-level-special & { background: #be185d; }
}

.doc-info {
  flex: 1;
}

.doc-name {
  font-weight: 600;
  color: #374151;
}

.doc-desc {
  font-size: 0.8rem;
  color: #6b7280;
}
</style>
