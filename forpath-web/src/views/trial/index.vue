<template>
  <div class="trial-page">
    <div class="trial-card">
      <!-- Logo -->
      <div class="logo">
        <el-icon size="64" color="var(--medical-blue)"><FirstAidKit /></el-icon>
        <h1>Forpath 病理质控系统</h1>
      </div>

      <!-- 加载中 -->
      <div v-if="loading" class="loading">
        <el-skeleton :rows="3" animated />
      </div>

      <!-- 可以试用 -->
      <div v-else-if="status === 'can_trial'" class="trial-content">
        <h2>开始试用</h2>
        <p class="desc">首次使用？立即开启 30 天免费试用</p>
        
        <div class="features">
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>30天完整功能体验</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>最多3个用户账号</span>
          </div>
          <div class="feature-item">
            <el-icon><Check /></el-icon>
            <span>所有基础功能</span>
          </div>
        </div>

        <el-button 
          type="primary" 
          size="large" 
          :loading="starting"
          @click="handleStartTrial"
          class="start-btn"
        >
          立即开始试用
        </el-button>

        <p class="tip">试用到期后可购买正式授权继续使用</p>
      </div>

      <!-- 已有授权 -->
      <div v-else-if="status === 'has_license'" class="trial-content">
        <el-result
          icon="success"
          title="已激活"
          :sub-title="'剩余 ' + (licenseInfo?.remainingDays || licenseInfo?.data?.remainingDays || 0) + ' 天'"
        >
          <template #extra>
            <el-button type="primary" @click="goToHome">进入系统</el-button>
          </template>
        </el-result>
      </div>

      <!-- 试用成功 -->
      <div v-else-if="status === 'trial_started'" class="trial-content">
        <el-result
          icon="success"
          title="试用已开启"
          :sub-title="'有效期至 ' + trialEndDate"
        >
          <template #extra>
            <el-button type="primary" @click="goToHome">进入系统</el-button>
          </template>
        </el-result>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { checkTrial, startTrial } from '@/api/trial';
import { ElMessage } from 'element-plus';
import { FirstAidKit, Check } from '@element-plus/icons-vue';

const router = useRouter();

const loading = ref(true);
const starting = ref(false);
const status = ref<'checking' | 'can_trial' | 'has_license' | 'trial_started'>('checking');
const licenseInfo = ref<any>(null);
const trialEndDate = ref('');

onMounted(async () => {
  await checkStatus();
});

const checkStatus = async () => {
  loading.value = true;
  try {
    const res = await checkTrial();
    
    // request 拦截器已提取 data，res 直接是返回数据
    if (res && res.hasLicense !== undefined) {
      licenseInfo.value = res;
      status.value = res.hasLicense ? 'has_license' : 'can_trial';
    } else {
      // 接口异常或无数据，默认显示试用页面
      status.value = 'can_trial';
    }
  } catch (error) {
    console.error('检查试用状态失败:', error);
    // 出错也显示试用页面，让用户可以尝试
    status.value = 'can_trial';
    ElMessage.warning('连接服务器失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

const handleStartTrial = async () => {
  starting.value = true;
  try {
    const res = await startTrial();
    
    // request 拦截器已提取 data，res 直接是返回数据
    const data = res;
    
    if (data && data.success) {
      trialEndDate.value = data.endDate || '30天后';
      status.value = 'trial_started';
      ElMessage.success(data.message || '试用已开始');
    } else if (data && data.message) {
      // 已有授权或其他情况
      ElMessage.info(data.message);
      if (data.hasLicense || data.licenseType) {
        licenseInfo.value = data;
        status.value = 'has_license';
      }
    } else {
      ElMessage.warning('启动试用失败，请稍后重试');
    }
  } catch (error) {
    console.error('开启试用失败:', error);
    ElMessage.error((error as Error).message || '开启试用失败，请检查网络连接');
  } finally {
    starting.value = false;
  }
};

const goToHome = () => {
  router.push('/');
};
</script>

<style scoped lang="scss">
.trial-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.trial-card {
  background: white;
  border-radius: 20px;
  padding: 48px;
  width: 100%;
  max-width: 480px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.logo {
  text-align: center;
  margin-bottom: 32px;

  h1 {
    margin-top: 16px;
    font-size: 24px;
    color: #333;
    font-weight: 600;
  }
}

.trial-content {
  text-align: center;

  h2 {
    font-size: 28px;
    color: #333;
    margin-bottom: 8px;
  }

  .desc {
    color: #666;
    font-size: 16px;
    margin-bottom: 32px;
  }
}

.features {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;

  .feature-item {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
    font-size: 15px;
    color: #333;

    &:last-child {
      margin-bottom: 0;
    }

    .el-icon {
      color: #52c41a;
      font-size: 20px;
    }
  }
}

.start-btn {
  width: 100%;
  height: 48px;
  font-size: 18px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  border: none;

  &:hover {
    background: linear-gradient(135deg, #005a8c 0%, var(--medical-blue) 100%);
  }
}

.tip {
  margin-top: 16px;
  font-size: 13px;
  color: #999;
}

.loading {
  padding: 40px 0;
}
</style>
