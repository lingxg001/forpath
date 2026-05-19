<template>
  <div class="license-info-section">
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card shadow="hover" class="license-card">
          <template #header>
            <div class="card-header">
              <span>授权信息</span>
              <el-tag :type="statusType" size="large" effect="dark">{{ statusText }}</el-tag>
            </div>
          </template>
          <div v-if="licenseInfo" class="license-details">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="授权类型" :span="1">
                <el-tag type="primary" size="large">{{ licenseInfo.licenseTypeDesc }}</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="剩余天数" :span="1">
                <span :class="{ 'text-danger': isExpiring }">{{ licenseInfo.remainingDays }} 天</span>
              </el-descriptions-item>
              <el-descriptions-item label="机构名称" :span="2">{{ licenseInfo.hospitalName || '未设置' }}</el-descriptions-item>
              <el-descriptions-item label="开始日期" :span="1">{{ licenseInfo.startDate }}</el-descriptions-item>
              <el-descriptions-item label="结束日期" :span="1">{{ licenseInfo.endDate }}</el-descriptions-item>
              <el-descriptions-item label="用户限制" :span="1">{{ licenseInfo.currentUsers }} / {{ licenseInfo.maxUsers }} 人</el-descriptions-item>
              <el-descriptions-item label="授权密钥" :span="1"><el-text type="info" size="small">************</el-text></el-descriptions-item>
            </el-descriptions>
            <div class="action-bar">
              <el-button type="primary" @click="$emit('renew')"><el-icon><Refresh /></el-icon> 续期授权</el-button>
              <el-button @click="$emit('activate')"><el-icon><Key /></el-icon> 重新激活</el-button>
              <el-button type="info" plain @click="$emit('go-role')"><el-icon><Lock /></el-icon> 角色权限管理</el-button>
            </div>
          </div>
          <el-empty v-else description="暂无授权信息">
            <el-button type="primary" @click="$emit('activate')">立即激活</el-button>
          </el-empty>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="version-info-card">
          <template #header><span>版本功能对比</span></template>
          <div class="version-list">
            <div v-for="v in versions" :key="v.type" class="version-item" :class="{ active: licenseInfo?.licenseType === v.type }">
              <div class="version-header">
                <span class="version-name">{{ v.name }}</span>
                <el-tag :type="v.tagType" size="small">{{ v.price }}</el-tag>
              </div>
              <div class="version-features">
                <div v-for="f in v.features" :key="f" class="feature-item"><el-icon><Check /></el-icon><span>{{ f }}</span></div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePermissionStore } from '@/stores/permission';
import { Refresh, Key, Lock, Check } from '@element-plus/icons-vue';

const props = defineProps<{ licenseInfo: any }>();
defineEmits(['renew', 'activate', 'go-role']);

const permissionStore = usePermissionStore();
const isExpiring = computed(() => permissionStore.isLicenseExpiring);

const statusType = computed(() => {
  if (!props.licenseInfo?.valid) return 'danger';
  if (props.licenseInfo?.warning) return 'warning';
  return 'success';
});

const statusText = computed(() => {
  if (!props.licenseInfo?.valid) return '已过期';
  if (props.licenseInfo?.warning) return '即将过期';
  return '有效';
});

const versions = [
  { type: 'TRIAL', name: '试用版', price: '免费', tagType: 'warning', features: ['30天完整体验', '3个用户账号', '基础功能', '社区支持'] },
  { type: 'STANDARD', name: '标准版', price: '¥2999/年', tagType: 'success', features: ['1年授权', '10个用户', '基础功能', '邮件支持'] },
  { type: 'PROFESSIONAL', name: '专业版', price: '¥8999/年', tagType: 'primary', features: ['1年授权', '50个用户', '全部功能', '优先支持'] },
  { type: 'ENTERPRISE', name: '企业版', price: '定制', tagType: 'danger', features: ['永久授权', '无限用户', '全部功能', '专属客服'] }
];
</script>

<style scoped lang="scss">
.license-card {
  .card-header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
  .action-bar { margin-top: 20px; display: flex; gap: 12px; }
  .text-danger { color: #dc2626; font-weight: bold; }
}
.version-info-card {
  .version-list { display: flex; flex-direction: column; gap: 16px; }
  .version-item { border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; transition: all 0.3s;
    &:hover { border-color: var(--medical-blue); box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.1); }
    &.active { border-color: var(--medical-blue); background: #f0f9ff; }
    .version-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;
      .version-name { font-weight: 600; font-size: 16px; }
    }
    .feature-item { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #666; margin-bottom: 4px;
      .el-icon { color: #10b981; font-size: 14px; }
    }
  }
}
</style>
