<template>
  <div class="tech-page">
    <div class="bg-animation">
      <div class="bg-gradient"></div>
      <div class="bg-grid"></div>
    </div>
    <div class="page-wrapper">
      <header v-if="showHeader" class="tech-page-header">
        <div class="header-left">
          <div v-if="icon" class="header-icon">
            <el-icon><component :is="icon" /></el-icon>
          </div>
          <div class="header-text">
            <h3>{{ title }}</h3>
            <p v-if="subtitle">{{ subtitle }}</p>
          </div>
        </div>
        <div class="header-actions">
          <el-button v-if="showBack" class="tech-btn" @click="goBack">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
          <el-button v-if="showAdd" class="tech-btn primary" @click="$emit('add')">
            <el-icon><Plus /></el-icon> {{ addText }}
          </el-button>
        </div>
      </header>
      <el-alert v-if="clause" type="info" :closable="false" class="tech-clause-alert">
        <template #title>
          <div>
            <el-icon><Collection /></el-icon>
            <strong>{{ clause.code }}</strong> {{ clause.title }}
            <div v-if="clause.docs">
              <el-icon><Document /></el-icon>
              关联文件: {{ clause.docs }}
            </div>
          </div>
        </template>
      </el-alert>
      <slot />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ArrowLeft, Plus, Collection, Document } from '@element-plus/icons-vue'

const props = defineProps({
  title: String,
  subtitle: String,
  icon: null,
  showBack: Boolean,
  showAdd: Boolean,
  addText: { type: String, default: '新增' },
  clause: Object,
  showHeader: { type: Boolean, default: true }
})

const emit = defineEmits(['add', 'back'])
const router = useRouter()

const goBack = () => {
  emit('back')
  router.back()
}
</script>

<style scoped>
.tech-page {
  min-height: 100vh;
  background: #0f172a;
  position: relative;
  color: #ffffff;
}

.bg-animation {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.bg-gradient {
  position: absolute;
  inset: 0;
  background: 
    radial-gradient(ellipse at 20% 20%, rgba(102, 126, 234, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 80%, rgba(6, 182, 212, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, rgba(102, 126, 234, 0.05) 0%, transparent 70%);
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(6, 182, 212, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(6, 182, 212, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
  animation: gridMove 20s linear infinite;
}

@keyframes gridMove {
  0% { transform: translate(0, 0); }
  100% { transform: translate(50px, 50px); }
}

.page-wrapper {
  position: relative;
  z-index: 10;
  padding: 1.5rem 2rem;
  max-width: 1920px;
  margin: 0 auto;
}

.tech-page-header {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #667eea, #06b6d4);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-text h3 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.header-text p {
  margin: 0.25rem 0 0 0;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.5);
}

.tech-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
}

.tech-btn.primary {
  background: linear-gradient(135deg, #667eea, #3b82f6);
  border: none;
  color: white;
}

.tech-clause-alert {
  background: rgba(255, 255, 255, 0.05) !important;
  border: 1px solid rgba(59, 130, 246, 0.3) !important;
  margin-bottom: 1.5rem;
}
</style>
