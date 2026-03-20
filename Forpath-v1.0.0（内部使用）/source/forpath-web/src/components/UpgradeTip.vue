<template>
  <div class="upgrade-tip" :class="{ 'inline': inline }">
    <el-alert
      v-if="!inline"
      :title="title || '功能受限'"
      type="warning"
      :closable="false"
      show-icon
    >
      <template #default>
        <p class="tip-content">{{ message || defaultMessage }}</p>
        <el-button 
          type="warning" 
          size="small" 
          class="upgrade-btn"
          @click="handleUpgrade"
        >
          <el-icon><Top /></el-icon>
          升级授权
        </el-button>
      </template>
    </el-alert>
    
    <template v-else>
      <el-tooltip :content="message || defaultMessage" placement="top">
        <el-button 
          type="warning" 
          link
          size="small"
          @click="handleUpgrade"
        >
          <el-icon><Lock /></el-icon>
          升级解锁
        </el-button>
      </el-tooltip>
    </template>

    <!-- 升级对话框 -->
    <el-dialog
      v-model="showUpgradeDialog"
      title="升级授权"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="upgrade-options">
        <h3>选择适合您的授权版本</h3>
        
        <div class="version-cards">
          <div 
            v-for="version in versions" 
            :key="version.type"
            class="version-card"
            :class="{ 
              active: selectedVersion === version.type,
              current: currentLicense === version.type 
            }"
            @click="selectedVersion = version.type"
          >
            <div class="version-header">
              <h4>{{ version.name }}</h4>
              <el-tag :type="version.tagType" size="small">{{ version.price }}</el-tag>
            </div>
            <ul class="version-features">
              <li v-for="feature in version.features" :key="feature">
                <el-icon><Check /></el-icon>
                {{ feature }}
              </li>
            </ul>
            <div v-if="currentLicense === version.type" class="current-badge">
              当前版本
            </div>
          </div>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="showUpgradeDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmUpgrade">
          确认升级
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Top, Lock, Check } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';

const props = defineProps<{
  title?: string;
  message?: string;
  featureCode?: string;
  inline?: boolean;
}>();

const router = useRouter();
const userStore = useUserStore();

const showUpgradeDialog = ref(false);
const selectedVersion = ref('PROFESSIONAL');

const currentLicense = computed(() => userStore.licenseType);

const defaultMessage = computed(() => {
  if (props.featureCode) {
    const featureNames: Record<string, string> = {
      'ANALYSIS': '数据分析',
      'AI_ASSIST': 'AI辅助',
      'API_ACCESS': 'API接口',
      'MULTI_ORG': '多机构管理'
    };
    return `${featureNames[props.featureCode] || '此功能'}需要更高版本的授权，请升级后使用。`;
  }
  return '此功能需要更高版本的授权，请升级后使用。';
});

const versions = [
  {
    type: 'STANDARD',
    name: '标准版',
    price: '¥2999/年',
    tagType: 'success',
    features: ['基础质控功能', '10个用户账号', '邮件技术支持', '适合小型病理科']
  },
  {
    type: 'PROFESSIONAL',
    name: '专业版',
    price: '¥8999/年',
    tagType: 'primary',
    features: ['全部基础功能', '数据分析和AI辅助', '50个用户账号', '优先技术支持']
  },
  {
    type: 'ENTERPRISE',
    name: '企业版',
    price: '定制',
    tagType: 'danger',
    features: ['全部功能', 'API接口和多机构', '无限用户', '专属客服']
  }
];

const handleUpgrade = () => {
  showUpgradeDialog.value = true;
};

const confirmUpgrade = () => {
  // 跳转到授权管理页面
  router.push('/license-management');
  showUpgradeDialog.value = false;
  ElMessage.info('请联系系统管理员进行授权升级');
};
</script>

<style scoped lang="scss">
.upgrade-tip {
  margin: 16px 0;

  &.inline {
    display: inline-block;
    margin: 0;
  }

  .tip-content {
    margin: 8px 0;
    color: #92400e;
  }

  .upgrade-btn {
    margin-top: 8px;
  }
}

.upgrade-options {
  h3 {
    margin: 0 0 20px;
    font-size: 18px;
    text-align: center;
  }
}

.version-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.version-card {
  position: relative;
  padding: 20px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    border-color: #d1d5db;
  }

  &.active {
    border-color: #667eea;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
  }

  &.current {
    background: #f3f4f6;
  }

  .version-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    h4 {
      margin: 0;
      font-size: 16px;
    }
  }

  .version-features {
    list-style: none;
    margin: 0;
    padding: 0;

    li {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 0;
      font-size: 13px;
      color: #4b5563;

      .el-icon {
        color: #10b981;
        font-size: 14px;
      }
    }
  }

  .current-badge {
    position: absolute;
    top: -10px;
    right: 10px;
    padding: 4px 12px;
    background: #6b7280;
    color: white;
    font-size: 12px;
    border-radius: 10px;
  }
}
</style>
