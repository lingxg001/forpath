<template>
  <div v-if="checking" class="license-checking">
    <el-skeleton :rows="3" animated />
  </div>
  
  <div v-else-if="!isValid" class="license-invalid">
    <el-result
      icon="warning"
      :title="title"
      :sub-title="message"
    >
      <template #extra>
        <el-button type="primary" @click="showActivateDialog = true">
          激活授权
        </el-button>
        <el-button @click="contactSupport">联系客服</el-button>
      </template>
    </el-result>
    
    <!-- 激活对话框 -->
    <el-dialog
      v-model="showActivateDialog"
      title="激活系统授权"
      width="500px"
    >
      <el-form :model="activateForm" label-width="100px">
        <el-form-item label="授权密钥">
          <el-input
            v-model="activateForm.licenseKey"
            placeholder="请输入授权密钥"
          />
        </el-form-item>
        <el-form-item label="机构名称">
          <el-input
            v-model="activateForm.hospitalName"
            placeholder="请输入医院/机构名称"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showActivateDialog = false">取消</el-button>
        <el-button type="primary" :loading="activating" @click="handleActivate">
          激活
        </el-button>
      </template>
    </el-dialog>
  </div>
  
  <div v-else-if="isExpiring" class="license-warning">
    <el-alert
      :title="`授权即将过期，还剩 ${remainingDays} 天，请及时续期`"
      type="warning"
      show-icon
      :closable="false"
    />
    <slot />
  </div>
  
  <div v-else>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { usePermissionStore } from '@/stores/permission';
import { activateLicense } from '@/api/license';
import { ElMessage } from 'element-plus';

const props = defineProps<{
  // 是否显示试用期提示
  showTrialTip?: boolean;
}>();

const permissionStore = usePermissionStore();
const checking = ref(false);
const showActivateDialog = ref(false);
const activating = ref(false);

const activateForm = ref({
  licenseKey: '',
  hospitalName: ''
});

const isValid = computed(() => permissionStore.isLicenseValid);
const isExpiring = computed(() => permissionStore.isLicenseExpiring);
const remainingDays = computed(() => permissionStore.remainingDays);
const licenseType = computed(() => permissionStore.licenseTypeDesc);

const title = computed(() => {
  return permissionStore.licenseInfo?.message || '系统授权无效';
});

const message = computed(() => {
  if (permissionStore.licenseType === 'TRIAL') {
    return '您的试用期已结束，请激活正式授权以继续使用系统。';
  }
  return '您的系统授权已过期，请联系管理员续期。';
});

onMounted(async () => {
  checking.value = true;
  try {
    await permissionStore.fetchLicenseInfo();
  } finally {
    checking.value = false;
  }
});

const handleActivate = async () => {
  if (!activateForm.value.licenseKey || !activateForm.value.hospitalName) {
    ElMessage.warning('请填写完整信息');
    return;
  }
  
  activating.value = true;
  try {
    await activateLicense(activateForm.value.licenseKey, activateForm.value.hospitalName);
    ElMessage.success('激活成功');
    showActivateDialog.value = false;
    await permissionStore.fetchLicenseInfo();
  } catch (error: any) {
    ElMessage.error(error.message || '激活失败');
  } finally {
    activating.value = false;
  }
};

const contactSupport = () => {
  ElMessage.info('请联系客服：400-xxx-xxxx');
};
</script>

<style scoped>
.license-checking {
  padding: 40px;
}

.license-invalid {
  padding: 40px;
}

.license-warning {
  padding: 20px;
}

.license-warning .el-alert {
  margin-bottom: 20px;
}
</style>
