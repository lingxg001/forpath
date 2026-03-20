<template>
  <div class="license-demo-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1>授权系统演示</h1>
      <p>演示动态权限控制和升级提示功能</p>
    </div>

    <el-row :gutter="20">
      <!-- 当前授权状态 -->
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>当前授权状态</span>
          </template>
          <div class="license-info">
            <div class="info-item">
              <span class="label">授权类型：</span>
              <el-tag :type="licenseTagType" size="large">
                {{ userStore.licenseInfo?.licenseTypeDesc || '未激活' }}
              </el-tag>
            </div>
            <div class="info-item">
              <span class="label">剩余天数：</span>
              <span class="value" :class="{ 'text-danger': userStore.isLicenseExpiring }">
                {{ userStore.licenseInfo?.remainingDays || 0 }} 天
              </span>
            </div>
            <div class="info-item">
              <span class="label">到期日期：</span>
              <span class="value">{{ userStore.licenseInfo?.endDate || '-' }}</span>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 功能权限检测 -->
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>功能权限检测</span>
          </template>
          <div class="feature-check">
            <div class="check-item">
              <span>数据分析 (ANALYSIS)</span>
              <el-tag :type="userStore.hasFeature('ANALYSIS') ? 'success' : 'danger'">
                {{ userStore.hasFeature('ANALYSIS') ? '✅ 有权限' : '❌ 无权限' }}
              </el-tag>
            </div>
            <div class="check-item">
              <span>AI辅助 (AI_ASSIST)</span>
              <el-tag :type="userStore.hasFeature('AI_ASSIST') ? 'success' : 'danger'">
                {{ userStore.hasFeature('AI_ASSIST') ? '✅ 有权限' : '❌ 无权限' }}
              </el-tag>
            </div>
            <div class="check-item">
              <span>API接口 (API_ACCESS)</span>
              <el-tag :type="userStore.hasFeature('API_ACCESS') ? 'success' : 'danger'">
                {{ userStore.hasFeature('API_ACCESS') ? '✅ 有权限' : '❌ 无权限' }}
              </el-tag>
            </div>
            <div class="check-item">
              <span>多机构 (MULTI_ORG)</span>
              <el-tag :type="userStore.hasFeature('MULTI_ORG') ? 'success' : 'danger'">
                {{ userStore.hasFeature('MULTI_ORG') ? '✅ 有权限' : '❌ 无权限' }}
              </el-tag>
            </div>
          </div>
        </el-card>
      </el-col>

      <!-- 指令演示 -->
      <el-col :span="8">
        <el-card>
          <template #header>
            <span>指令演示</span>
          </template>
          <div class="directive-demo">
            <div class="demo-item">
              <span>v-license="'ENTERPRISE'"</span>
              <span v-license="'ENTERPRISE'" class="success-text">企业版可见</span>
            </div>
            <div class="demo-item">
              <span>v-license="['PROFESSIONAL', 'ENTERPRISE']"</span>
              <span v-license="['PROFESSIONAL', 'ENTERPRISE']" class="success-text">专业版及以上可见</span>
            </div>
            <div class="demo-item">
              <span>v-feature="'AI_ASSIST'"</span>
              <span v-feature="'AI_ASSIST'" class="success-text">AI功能已开启</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 升级提示演示 -->
    <el-card class="mt-4">
      <template #header>
        <span>升级提示演示</span>
      </template>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <h4>方式一：内联模式</h4>
          <div class="feature-box">
            <h5>📊 数据分析</h5>
            <p>这是一个需要高级授权的功能示例</p>
            <UpgradeTip 
              v-if="!userStore.hasFeature('ANALYSIS')"
              feature-code="ANALYSIS" 
              inline 
            />
          </div>
        </el-col>
        
        <el-col :span="12">
          <h4>方式二：完整提示</h4>
          <UpgradeTip 
            v-if="!userStore.hasFeature('AI_ASSIST')"
            title="AI辅助功能已锁定"
            message="AI辅助功能可帮助您自动分析质控数据并生成报告建议"
            feature-code="AI_ASSIST"
          />
        </el-col>
      </el-row>
    </el-card>

    <!-- 授权版本对比 -->
    <el-card class="mt-4">
      <template #header>
        <span>授权版本对比</span>
      </template>
      
      <el-table :data="versionComparison" border>
        <el-table-column prop="feature" label="功能" min-width="200" />
        <el-table-column label="试用版" width="120" align="center">
          <template #default="{ row }">
            <el-icon v-if="row.trial" color="#67c23a"><Check /></el-icon>
            <el-icon v-else color="#909399"><Close /></el-icon>
          </template>
        </el-table-column>
        <el-table-column label="标准版" width="120" align="center">
          <template #default="{ row }">
            <el-icon v-if="row.standard" color="#67c23a"><Check /></el-icon>
            <el-icon v-else color="#909399"><Close /></el-icon>
          </template>
        </el-table-column>
        <el-table-column label="专业版" width="120" align="center">
          <template #default="{ row }">
            <el-icon v-if="row.professional" color="#67c23a"><Check /></el-icon>
            <el-icon v-else color="#909399"><Close /></el-icon>
          </template>
        </el-table-column>
        <el-table-column label="企业版" width="120" align="center">
          <template #default="{ row }">
            <el-icon v-if="row.enterprise" color="#67c23a"><Check /></el-icon>
            <el-icon v-else color="#909399"><Close /></el-icon>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Check, Close } from '@element-plus/icons-vue';
import { useUserStore } from '@/stores/user';
import UpgradeTip from '@/components/UpgradeTip.vue';

const userStore = useUserStore();

const licenseTagType = computed(() => {
  if (!userStore.licenseInfo) return 'info';
  if (userStore.isLicenseExpiring) return 'warning';
  return 'success';
});

const versionComparison = [
  { feature: '仪表盘', trial: true, standard: true, professional: true, enterprise: true },
  { feature: '人员管理', trial: true, standard: true, professional: true, enterprise: true },
  { feature: '设备管理', trial: true, standard: true, professional: true, enterprise: true },
  { feature: '室内质控', trial: true, standard: true, professional: true, enterprise: true },
  { feature: '室间质评', trial: true, standard: true, professional: true, enterprise: true },
  { feature: '数据分析', trial: false, standard: false, professional: true, enterprise: true },
  { feature: 'AI辅助', trial: false, standard: false, professional: true, enterprise: true },
  { feature: 'API接口', trial: false, standard: false, professional: false, enterprise: true },
  { feature: '多机构管理', trial: false, standard: false, professional: false, enterprise: true }
];
</script>

<style scoped lang="scss">
.license-demo-page {
  padding: 24px;
}

.page-header {
  margin-bottom: 24px;

  h1 {
    margin: 0 0 8px;
    font-size: 28px;
  }

  p {
    margin: 0;
    color: #666;
  }
}

.license-info {
  .info-item {
    display: flex;
    align-items: center;
    margin-bottom: 16px;

    .label {
      width: 100px;
      color: #666;
    }

    .value {
      font-weight: 600;

      &.text-danger {
        color: #dc2626;
      }
    }
  }
}

.feature-check {
  .check-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #eee;

    &:last-child {
      border-bottom: none;
    }
  }
}

.directive-demo {
  .demo-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #eee;

    &:last-child {
      border-bottom: none;
    }

    .success-text {
      color: #67c23a;
      font-weight: 600;
    }
  }
}

.feature-box {
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;

  h5 {
    margin: 0 0 8px;
    font-size: 16px;
  }

  p {
    margin: 0 0 12px;
    color: #666;
    font-size: 14px;
  }
}

.mt-4 {
  margin-top: 20px;
}
</style>
