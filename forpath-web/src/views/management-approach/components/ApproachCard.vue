<template>
  <div :class="['approach-card', type === 'A' ? 'option-a' : 'option-b']">
    <div class="approach-card-header">
      <div class="approach-icon">
        <el-icon><component :is="icon" /></el-icon>
      </div>
      <el-tag :type="tagType" effect="dark">{{ tagText }}</el-tag>
    </div>
    <h4 class="approach-title">{{ title }}</h4>
    <p class="approach-desc">{{ description }}</p>

    <h6 :class="['subsection-title', type === 'B' ? 'text-option-b' : '']">
      <el-icon><Check /></el-icon> 适用对象
    </h6>
    <ul class="feature-list">
      <li v-for="(item, index) in targetUsers" :key="index">
        <el-icon><component :is="item.icon" /></el-icon>
        <span>{{ item.text }}</span>
      </li>
    </ul>

    <h6 :class="['subsection-title', type === 'B' ? 'text-option-b' : '']">
      <el-icon><Star /></el-icon> 主要特点
    </h6>
    <ul class="feature-list">
      <li v-for="(item, index) in features" :key="index">
        <el-icon><Check /></el-icon>
        <span>{{ item }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { Check, Star } from '@element-plus/icons-vue'

defineProps<{
  type: 'A' | 'B'
  icon: string
  tagType: 'success' | 'warning'
  tagText: string
  title: string
  description: string
  targetUsers: Array<{ icon: string; text: string }>
  features: string[]
}>()
</script>

<style scoped lang="scss">
.approach-card {
  background: white;
  border-radius: 12px;
  border: 2px solid #e0e6ed;
  padding: 1.5rem;
  height: 100%;
  transition: all 0.3s ease;

  &.option-a {
    border-color: #11998e;
    &:hover { box-shadow: 0 8px 20px rgba(17, 153, 142, 0.15); }
    .approach-icon { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); }
    .approach-title { color: #11998e; }
    .feature-list li .el-icon { color: #11998e; }
  }

  &.option-b {
    border-color: #f5576c;
    &:hover { box-shadow: 0 8px 20px rgba(245, 87, 108, 0.15); }
    .approach-icon { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
    .approach-title { color: #f5576c; }
    .feature-list li .el-icon { color: #f5576c; }
  }
}

.approach-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.approach-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.approach-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.approach-desc {
  color: #909399;
  margin-bottom: 1rem;
}

.subsection-title {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
  font-weight: 600;

  &.text-option-b { color: #f5576c; }
}

.text-option-b { color: #f5576c; }

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1rem 0;

  li {
    padding: 0.5rem 0;
    border-bottom: 1px solid #f0f0f0;
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;

    &:last-child { border-bottom: none; }
    .el-icon { margin-top: 0.25rem; flex-shrink: 0; }
  }
}
</style>
