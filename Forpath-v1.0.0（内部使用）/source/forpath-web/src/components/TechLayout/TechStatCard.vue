<template>
  <div class="tech-stat-card" :class="type" @click="handleClick">
    <div class="card-glow"></div>
    <div v-if="icon" class="stat-icon">
      <el-icon><component :is="icon" /></el-icon>
    </div>
    <div class="stat-value">{{ value }}</div>
    <div class="stat-label">{{ label }}</div>
    <div v-if="trend" class="stat-trend" :class="trendUp ? 'up' : 'down'">
      {{ trend }}
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  value: { type: [String, Number], default: '0' },
  label: { type: String, default: '' },
  type: { type: String, default: 'primary' },
  trend: String,
  trendUp: { type: Boolean, default: true },
  clickable: Boolean,
  icon: null
})

const emit = defineEmits(['click'])

const handleClick = () => {
  if (props.clickable) emit('click')
}
</script>

<style scoped>
.tech-stat-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1.25rem;
  text-align: center;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  cursor: v-bind(clickable ? 'pointer' : 'default');
}

.tech-stat-card:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.2);
}

.card-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, currentColor, transparent);
  opacity: 0.5;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 0.75rem;
  background: rgba(255, 255, 255, 0.05);
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.5);
}

.stat-trend {
  font-size: 0.75rem;
  margin-top: 0.5rem;
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.05);
}

.stat-trend.up { color: #10b981; }
.stat-trend.down { color: #ef4444; }

.tech-stat-card.primary { border-color: rgba(102, 126, 234, 0.3); }
.tech-stat-card.primary .stat-value { color: #667eea; }

.tech-stat-card.success { border-color: rgba(16, 185, 129, 0.3); }
.tech-stat-card.success .stat-value { color: #10b981; }

.tech-stat-card.warning { border-color: rgba(245, 158, 11, 0.3); }
.tech-stat-card.warning .stat-value { color: #f59e0b; }

.tech-stat-card.danger { border-color: rgba(239, 68, 68, 0.3); }
.tech-stat-card.danger .stat-value { color: #ef4444; }

.tech-stat-card.info { border-color: rgba(6, 182, 212, 0.3); }
.tech-stat-card.info .stat-value { color: #06b6d4; }
</style>
