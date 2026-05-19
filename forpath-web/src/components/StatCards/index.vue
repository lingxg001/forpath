<template>
  <el-row :gutter="16">
    <el-col v-for="(stat, index) in stats" :key="index" :span="6">
      <div class="stat-card" :class="`border-${stat.type}`">
        <div class="stat-content">
          <div class="stat-info">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
          <div class="stat-icon" v-if="stat.icon">
            <el-icon :size="36">
              <View v-if="stat.icon === 'View'" />
              <Check v-else-if="stat.icon === 'Check'" />
              <Warning v-else-if="stat.icon === 'Warning'" />
              <Calendar v-else-if="stat.icon === 'Calendar'" />
              <Lock v-else-if="stat.icon === 'Lock'" />
              <Clock v-else-if="stat.icon === 'Clock'" />
              <Document v-else-if="stat.icon === 'Document'" />
              <component :is="stat.icon" v-else />
            </el-icon>
          </div>
        </div>
      </div>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { View, Check, Warning, Calendar, Lock, Clock, Document } from '@element-plus/icons-vue'

interface Stat {
  label: string
  value: number
  type: string
  icon?: string
}

defineProps<{
  stats: Stat[]
}>()
</script>

<style scoped lang="scss">
.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px 24px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  position: relative;
  overflow: hidden;
  height: 90px;
  display: flex;
  align-items: center;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, var(--border-color) 0%, var(--border-color-light) 100%);
  }
  
  &:hover {
    border-color: var(--medical-blue);
    box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.15);
    transform: translateY(-2px);
  }

  &.border-primary { --border-color: var(--medical-blue); --border-color-light: var(--medical-blue-light); }
  &.border-success { --border-color: #22c55e; --border-color-light: #4ade80; }
  &.border-warning { --border-color: #eab308; --border-color-light: #facc15; }
  &.border-danger { --border-color: #ef4444; --border-color-light: #f87171; }
  &.border-info { --border-color: var(--medical-blue-light); --border-color-light: var(--medical-blue-lighter); }
  &.border-secondary { --border-color: #6c757d; --border-color-light: #9ca3af; }
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.stat-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1.2;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
}

.stat-icon {
  color: var(--border-color, var(--medical-blue));
  opacity: 0.25;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
