<template>
  <div class="license-panel">
    <div class="panel-header">
      <el-icon size="32" color="#fff"><Key /></el-icon>
      <h2>系统授权</h2>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-state">
      <el-skeleton :rows="6" animated />
    </div>

    <!-- 未激活状态 -->
    <div v-else-if="!hasLicense" class="license-state no-license">
      <div class="state-icon">
        <el-icon size="64" color="#fbbf24"><Warning /></el-icon>
      </div>
      <h3>系统尚未激活</h3>
      <p class="desc">您可以选择试用或输入授权密钥激活系统</p>

      <!-- 试用选项 -->
      <div class="trial-section">
        <h4>选择试用时长</h4>
        <div class="trial-options">
          <div 
            v-for="option in trialOptions" 
            :key="option.days"
            class="trial-card"
            :class="{ active: selectedTrialDays === option.days }"
            @click="selectedTrialDays = option.days"
          >
            <div class="trial-days">{{ option.days }}天</div>
            <div class="trial-label">{{ option.label }}</div>
            <div class="trial-features">{{ option.features }}</div>
          </div>
        </div>
        <el-button 
          type="warning" 
          size="large" 
          class="trial-btn"
          :loading="startingTrial"
          @click="startTrial"
        >
          <el-icon><Timer /></el-icon>
          立即开始试用
        </el-button>
      </div>

      <el-divider class="divider">或</el-divider>

      <!-- 激活按钮 -->
      <el-button 
        type="primary" 
        plain 
        size="large"
        class="activate-btn"
        @click="showActivateDialog = true"
      >
        <el-icon><Key /></el-icon>
        输入授权密钥激活
      </el-button>
    </div>

    <!-- 已激活状态 -->
    <div v-else class="license-state active-license">
      <div class="license-badge" :class="licenseStatusClass">
        <el-icon size="24"><Check /></el-icon>
        <span>{{ licenseTypeDesc }}</span>
      </div>

      <!-- 时间信息 -->
      <div class="time-cards">
        <div class="time-card">
          <div class="time-value" :class="{ 'text-danger': isExpiring }">
            {{ remainingDays }}
          </div>
          <div class="time-label">剩余天数</div>
        </div>
        <div class="time-card">
          <div class="time-value">{{ expireDate }}</div>
          <div class="time-label">到期日期</div>
        </div>
      </div>

      <!-- 进度条 -->
      <div class="progress-section">
        <el-progress 
          :percentage="usagePercent" 
          :status="progressStatus"
          :stroke-width="10"
          :show-text="true"
        />
      </div>

      <!-- 功能预览 -->
      <div class="features-section">
        <h4>可用功能</h4>
        <div class="features-grid">
          <div 
            v-for="feature in availableFeatures" 
            :key="feature.code"
            class="feature-item"
            :class="{ disabled: !feature.enabled }"
          >
            <el-icon :size="16">
              <Check v-if="feature.enabled" />
              <Lock v-else />
            </el-icon>
            <span>{{ feature.name }}</span>
          </div>
        </div>
      </div>

      <!-- 升级提示 -->
      <div v-if="licenseType === 'TRIAL'" class="upgrade-tip">
        <el-alert
          title="试用提示"
          type="warning"
          :closable="false"
          show-icon
        >
          <template #default>
            试用期间数据完整保留，升级后自动迁移
          </template>
        </el-alert>
      </div>
    </div>

    <!-- 激活对话框 -->
    <el-dialog
      v-model="showActivateDialog"
      title="激活系统"
      width="420px"
      :close-on-click-modal="false"
    >
      <el-form :model="activateForm" label-width="100px">
        <el-form-item label="授权密钥">
          <el-input 
            v-model="activateForm.licenseKey" 
            placeholder="请输入授权密钥"
            show-password
          />
        </el-form-item>
        <el-form-item label="机构名称">
          <el-input v-model="activateForm.hospitalName" placeholder="请输入机构名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showActivateDialog = false">取消</el-button>
        <el-button type="primary" :loading="activating" @click="activate">
          激活
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Key, Warning, Check, Lock, Timer } from '@element-plus/icons-vue';
import { checkTrialStatus, startTrial as startTrialApi } from '@/api/trial';
import { activateLicense } from '@/api/license';

const router = useRouter();

// 状态
const loading = ref(true);
const hasLicense = ref(false);
const licenseType = ref('');
const licenseTypeDesc = ref('');
const remainingDays = ref(0);
const totalDays = ref(0);
const expireDate = ref('');
const availableFeatures = ref<{ code: string; name: string; enabled: boolean }[]>([]);

// 试用选项
const trialOptions = [
  { days: 3, label: '快速体验', features: '适合功能演示' },
  { days: 7, label: '短期试用', features: '适合初步评估' },
  { days: 30, label: '完整试用', features: '适合深度体验' }
];
const selectedTrialDays = ref(7);
const startingTrial = ref(false);

// 激活对话框
const showActivateDialog = ref(false);
const activateForm = ref({ licenseKey: '', hospitalName: '' });
const activating = ref(false);

// 计算属性
const isExpiring = computed(() => remainingDays.value <= 7);

const licenseStatusClass = computed(() => {
  if (!hasLicense.value) return '';
  if (isExpiring.value) return 'warning';
  return 'success';
});

const usagePercent = computed(() => {
  if (!totalDays.value || !remainingDays.value) return 0;
  return Math.round((remainingDays.value / totalDays.value) * 100);
});

const progressStatus = computed(() => {
  if (isExpiring.value) return 'exception';
  if (usagePercent.value < 20) return 'warning';
  return 'success';
});

// 方法
const loadLicenseStatus = async () => {
  // 开发模式：直接显示已激活状态
  console.log('[开发模式] 跳过授权检查，显示已激活状态');
  hasLicense.value = true;
  licenseType.value = 'TRIAL';
  licenseTypeDesc.value = '开发试用版';
  remainingDays.value = 365;
  totalDays.value = 365;
  expireDate.value = '2099-12-31';
  availableFeatures.value = getDefaultFeatures('TRIAL');
  loading.value = false;
  return;
  
  /* 原始代码（生产环境使用）
  const timeoutId = setTimeout(() => {
    if (loading.value) {
      console.log('授权检查超时，显示默认状态');
      hasLicense.value = false;
      availableFeatures.value = getDefaultFeatures('TRIAL');
      loading.value = false;
    }
  }, 3000);
  
  try {
    loading.value = true;
    const res = await checkTrialStatus();
    clearTimeout(timeoutId);
    
    if (res.status === 'NO_LICENSE') {
      hasLicense.value = false;
      availableFeatures.value = getDefaultFeatures('TRIAL');
    } else {
      hasLicense.value = true;
      licenseType.value = res.licenseType || 'TRIAL';
      licenseTypeDesc.value = res.licenseTypeDesc || '试用版';
      remainingDays.value = res.remainingDays || 0;
      totalDays.value = res.totalDays || 30;
      expireDate.value = res.endDate || '';
      availableFeatures.value = getDefaultFeatures(licenseType.value);
    }
  } catch (error) {
    clearTimeout(timeoutId);
    console.error('加载授权状态失败:', error);
    hasLicense.value = false;
    availableFeatures.value = getDefaultFeatures('TRIAL');
  } finally {
    loading.value = false;
  }
  */
};

const getDefaultFeatures = (type: string) => {
  const allFeatures = [
    { code: 'DASHBOARD', name: '仪表盘', enabled: true },
    { code: 'PERSONNEL', name: '人员管理', enabled: true },
    { code: 'EQUIPMENT', name: '设备管理', enabled: true },
    { code: 'IQC', name: '室内质控', enabled: true },
    { code: 'EQA', name: '室间质评', enabled: true },
    { code: 'CRITICAL_VALUE', name: '危急值', enabled: true },
    { code: 'COMPLAINT', name: '投诉处理', enabled: true },
    { code: 'NONCONFORMITY', name: '不符合项', enabled: true },
    { code: 'INTERNAL_AUDIT', name: '内部审核', enabled: true },
    { code: 'MGMT_REVIEW', name: '管理评审', enabled: true },
    { code: 'IMPROVEMENT', name: '持续改进', enabled: true },
    { code: 'DOCUMENT', name: '文档管理', enabled: true },
    { code: 'ANALYSIS', name: '数据分析', enabled: type !== 'STANDARD' },
    { code: 'AI_ASSIST', name: 'AI辅助', enabled: type !== 'STANDARD' },
    { code: 'API_ACCESS', name: 'API接口', enabled: type === 'ENTERPRISE' },
    { code: 'MULTI_ORG', name: '多机构', enabled: type === 'ENTERPRISE' }
  ];
  return allFeatures;
};

const startTrial = async () => {
  try {
    startingTrial.value = true;
    const res = await startTrialApi(selectedTrialDays.value);
    
    if (res.success) {
      ElMessage.success(`试用已开始，有效期${selectedTrialDays.value}天`);
      await loadLicenseStatus();
    } else {
      ElMessage.warning(res.message || '试用申请失败');
    }
  } catch (error) {
    console.error('开始试用失败:', error);
    ElMessage.error(error?.message || '试用申请失败');
  } finally {
    startingTrial.value = false;
  }
};

const activate = async () => {
  if (!activateForm.value.licenseKey) {
    ElMessage.warning('请输入授权密钥');
    return;
  }
  
  try {
    activating.value = true;
    const res = await activateLicense({
      licenseKey: activateForm.value.licenseKey,
      hospitalName: activateForm.value.hospitalName
    });
    
    ElMessage.success('激活成功');
    showActivateDialog.value = false;
    await loadLicenseStatus();
  } catch (error) {
    console.error('激活失败:', error);
    ElMessage.error(error?.message || '激活失败');
  } finally {
    activating.value = false;
  }
};

onMounted(() => {
  loadLicenseStatus();
});
</script>

<style scoped lang="scss">
.license-panel {
  width: 100%;
  max-width: 440px;
  background: rgba(255, 255, 255, 0.98);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 
    0 20px 60px rgba(var(--medical-blue-rgb), 0.15),
    0 8px 24px rgba(var(--medical-blue-rgb), 0.1);
  border: 1px solid rgba(var(--medical-blue-light-rgb), 0.15);
}

.panel-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 2px solid rgba(var(--medical-blue-light-rgb), 0.2);

  .el-icon {
    color: var(--medical-blue);
    filter: drop-shadow(0 2px 4px rgba(var(--medical-blue-rgb), 0.2));
  }

  h2 {
    margin: 0;
    font-size: 22px;
    font-weight: 600;
    color: var(--medical-blue);
  }
}

.loading-state {
  padding: 20px 0;
}

/* 未激活状态 */
.no-license {
  text-align: center;

  .state-icon {
    margin-bottom: 16px;
  }

  h3 {
    margin: 0 0 8px;
    font-size: 20px;
    color: #1f2937;
  }

  .desc {
    margin: 0 0 24px;
    color: #6b7280;
    font-size: 14px;
  }
}

.trial-section {
  h4 {
    margin: 0 0 16px;
    font-size: 15px;
    color: #374151;
    text-align: left;
  }
}

.trial-options {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.trial-card {
  flex: 1;
  padding: 16px 12px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;

  &:hover {
    border-color: var(--medical-blue-light);
    background: linear-gradient(135deg, rgba(var(--medical-blue-light-rgb), 0.05) 0%, rgba(var(--medical-blue-rgb), 0.05) 100%);
  }

  &.active {
    border-color: var(--medical-blue);
    background: linear-gradient(135deg, rgba(var(--medical-blue-light-rgb), 0.1) 0%, rgba(var(--medical-blue-rgb), 0.1) 100%);
    box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.2);
  }

  .trial-days {
    font-size: 24px;
    font-weight: 700;
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .trial-label {
    font-size: 14px;
    color: #374151;
    margin: 4px 0;
  }

  .trial-features {
    font-size: 12px;
    color: #9ca3af;
  }
}

.trial-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  border: none;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.3);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(var(--medical-blue-rgb), 0.4);
  }
}

.divider {
  margin: 20px 0;
  color: #9ca3af;
}

.activate-btn {
  width: 100%;
  height: 44px;
  font-size: 15px;
  border-radius: 8px;
  border-color: var(--medical-blue);
  color: var(--medical-blue);

  &:hover {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    border-color: transparent;
    color: white;
  }
}

/* 已激活状态 */
.active-license {
  .license-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 20px;
    font-weight: 600;
    margin-bottom: 20px;

    &.success {
      background: #d1fae5;
      color: #065f46;
    }

    &.warning {
      background: #fef3c7;
      color: #92400e;
    }
  }
}

.time-cards {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.time-card {
  flex: 1;
  padding: 16px;
  background: #f9fafb;
  border-radius: 12px;
  text-align: center;

  .time-value {
    font-size: 24px;
    font-weight: 700;
    color: #1f2937;
    margin-bottom: 4px;

    &.text-danger {
      color: #dc2626;
    }
  }

  .time-label {
    font-size: 13px;
    color: #6b7280;
  }
}

.progress-section {
  margin-bottom: 20px;
}

.features-section {
  h4 {
    margin: 0 0 12px;
    font-size: 15px;
    color: #374151;
  }
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f3f4f6;
  border-radius: 8px;
  font-size: 13px;
  color: #374151;

  &.disabled {
    color: #9ca3af;
    background: #f9fafb;
  }

  .el-icon {
    color: #10b981;
  }

  &.disabled .el-icon {
    color: #d1d5db;
  }
}

.upgrade-tip {
  margin-top: 20px;
}
</style>
