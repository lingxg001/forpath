<template>
  <div class="license-version-section">
    <div class="section-header">
      <div class="header-title">
        <h4>授权版本功能配置</h4>
        <p class="subtitle">为不同授权版本配置可用功能</p>
      </div>
      <el-button type="info" plain @click="$emit('init')"><el-icon><Refresh /></el-icon> 初始化默认配置</el-button>
    </div>
    <el-tabs v-model="activeTab" type="card">
      <el-tab-pane v-for="v in versions" :key="v.key" :label="v.label" :name="v.key">
        <div class="panel-header">
          <el-alert :title="v.title" :type="v.alertType" :closable="false" :description="v.desc" class="flex-1 mr-4" />
          <el-button type="primary" @click="$emit('save', v.key)"><el-icon><Check /></el-icon> 保存配置</el-button>
        </div>
        <BaseTable :data="configs[v.key]" :columns="columns" :show-search="false" :show-toolbar="false" :show-pagination="false">
          <template #featureName="{ row }">
            <div class="feature-cell"><el-icon :size="18" class="feature-icon"><component :is="icons[row.featureCode] || icons.DASHBOARD" /></el-icon><span>{{ row.featureName }}</span></div>
          </template>
          <template #enabled="{ row }">
            <el-switch v-model="row.enabled" :active-color="v.switchColor" />
          </template>
        </BaseTable>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Refresh, Check } from '@element-plus/icons-vue';
import BaseTable from '@/components/BaseTable/index.vue';

defineProps<{ configs: Record<string, any[]>; icons: Record<string, any> }>();
defineEmits(['save', 'init']);

const activeTab = ref('TRIAL');

const versions = [
  { key: 'TRIAL', label: '试用版', title: '试用版功能配置', alertType: 'warning', desc: '配置试用用户可以使用的功能范围。', switchColor: '#f59e0b' },
  { key: 'STANDARD', label: '标准版', title: '标准版功能配置', alertType: 'info', desc: '适合小型病理科的基础功能套餐。', switchColor: '#0ea5e9' },
  { key: 'PROFESSIONAL', label: '专业版', title: '专业版功能配置', alertType: 'success', desc: '含数据分析、AI辅助等高级功能。', switchColor: '#8b5cf6' },
  { key: 'ENTERPRISE', label: '企业版', title: '企业版功能配置', alertType: 'danger', desc: '全部功能开放，含API接口和多机构管理。', switchColor: '#10b981' }
];

const columns = [
  { prop: 'featureName', label: '功能模块', minWidth: 250, slot: 'featureName' },
  { prop: 'featureCode', label: '功能编码', width: 150 },
  { prop: 'enabled', label: '启用', width: 100, align: 'center' as const, slot: 'enabled' }
];
</script>

<style scoped lang="scss">
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;
  .header-title { h4 { margin: 0 0 0.5rem 0; font-size: 1.25rem; color: #1f2937; } .subtitle { margin: 0; color: #6b7280; font-size: 0.9rem; } }
}
.panel-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
.feature-cell { display: flex; align-items: center; gap: 8px;
  .feature-icon { color: var(--medical-blue); }
}
.flex-1 { flex: 1; }
.mr-4 { margin-right: 1rem; }
</style>
