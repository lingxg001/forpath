<template>
  <div class="license-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><Key /></el-icon>授权与功能管理</h3>
        <p>系统授权版本控制和功能权限配置</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-wrapper">
      <!-- 标签页：授权管理 | 功能模块 | 版本对比 -->
      <el-tabs v-model="activeTab" type="border-card" class="license-tabs">
        
        <!-- 标签1：当前授权 -->
        <el-tab-pane label="当前授权" name="current">
          <div class="license-info-section">
            <el-row :gutter="20">
              <el-col :span="16">
                <el-card shadow="hover" class="license-card">
                  <template #header>
                    <div class="card-header">
                      <span>授权信息</span>
                      <el-tag :type="licenseStatusType" size="large" effect="dark">
                        {{ licenseStatusText }}
                      </el-tag>
                    </div>
                  </template>
                  
                  <div v-if="licenseInfo" class="license-details">
                    <el-descriptions :column="2" border>
                      <el-descriptions-item label="授权类型" :span="1">
                        <el-tag type="primary" size="large">{{ licenseInfo.licenseTypeDesc }}</el-tag>
                      </el-descriptions-item>
                      <el-descriptions-item label="剩余天数" :span="1">
                        <span :class="{ 'text-danger': isExpiring }">
                          {{ licenseInfo.remainingDays }} 天
                        </span>
                      </el-descriptions-item>
                      <el-descriptions-item label="机构名称" :span="2">
                        {{ licenseInfo.hospitalName || '未设置' }}
                      </el-descriptions-item>
                      <el-descriptions-item label="开始日期" :span="1">
                        {{ licenseInfo.startDate }}
                      </el-descriptions-item>
                      <el-descriptions-item label="结束日期" :span="1">
                        {{ licenseInfo.endDate }}
                      </el-descriptions-item>
                      <el-descriptions-item label="用户限制" :span="1">
                        {{ licenseInfo.currentUsers }} / {{ licenseInfo.maxUsers }} 人
                      </el-descriptions-item>
                      <el-descriptions-item label="授权密钥" :span="1">
                        <el-text type="info" size="small">************</el-text>
                      </el-descriptions-item>
                    </el-descriptions>
                    
                    <div class="action-bar">
                      <el-button type="primary" @click="showRenewDialog = true">
                        <el-icon><Refresh /></el-icon> 续期授权
                      </el-button>
                      <el-button @click="showActivateDialog = true">
                        <el-icon><Key /></el-icon> 重新激活
                      </el-button>
                      <el-button type="info" plain @click="goToRolePermission">
                        <el-icon><Lock /></el-icon> 角色权限管理
                      </el-button>
                    </div>
                  </div>
                  
                  <div v-else class="no-license">
                    <el-empty description="暂无授权信息">
                      <el-button type="primary" @click="showActivateDialog = true">
                        立即激活
                      </el-button>
                    </el-empty>
                  </div>
                </el-card>
              </el-col>
              
              <el-col :span="8">
                <el-card shadow="hover" class="version-info-card">
                  <template #header>
                    <span>版本功能对比</span>
                  </template>
                  <div class="version-list">
                    <div 
                      v-for="version in versionList" 
                      :key="version.type"
                      class="version-item"
                      :class="{ active: licenseInfo?.licenseType === version.type }"
                    >
                      <div class="version-header">
                        <span class="version-name">{{ version.name }}</span>
                        <el-tag :type="version.tagType" size="small">{{ version.price }}</el-tag>
                      </div>
                      <div class="version-features">
                        <div v-for="feature in version.features" :key="feature" class="feature-item">
                          <el-icon><Check /></el-icon>
                          <span>{{ feature }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>
        
        <!-- 标签2：功能模块管理 -->
        <el-tab-pane label="功能模块" name="features">
          <div class="feature-management-section">
            <div class="section-header">
              <div class="header-title">
                <h4>功能模块配置</h4>
                <p class="subtitle">配置各授权版本可用的功能模块</p>
              </div>
              <el-button type="primary" @click="initFeatures" :loading="initLoading">
                <el-icon><Refresh /></el-icon> 初始化默认功能
              </el-button>
            </div>
            
            <el-table :data="featureList" v-loading="loading" border stripe>
              <el-table-column prop="featureCode" label="功能编码" width="150" />
              <el-table-column prop="featureName" label="功能名称" width="150" />
              <el-table-column prop="featureGroup" label="分组" width="120">
                <template #default="{ row }">
                  <el-tag size="small" effect="plain">{{ row.featureGroup }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="功能描述" min-width="200" />
              
              <!-- 各版本启用状态 -->
              <el-table-column label="试用版" width="80" align="center">
                <template #default="{ row }">
                  <el-switch 
                    v-model="row.trialEnabled" 
                    @change="(val) => updateFeatureStatus(row, 'TRIAL', val)"
                  />
                </template>
              </el-table-column>
              <el-table-column label="标准版" width="80" align="center">
                <template #default="{ row }">
                  <el-switch 
                    v-model="row.standardEnabled" 
                    @change="(val) => updateFeatureStatus(row, 'STANDARD', val)"
                  />
                </template>
              </el-table-column>
              <el-table-column label="专业版" width="80" align="center">
                <template #default="{ row }">
                  <el-switch 
                    v-model="row.professionalEnabled" 
                    @change="(val) => updateFeatureStatus(row, 'PROFESSIONAL', val)"
                  />
                </template>
              </el-table-column>
              <el-table-column label="企业版" width="80" align="center">
                <template #default="{ row }">
                  <el-switch 
                    v-model="row.enterpriseEnabled" 
                    @change="(val) => updateFeatureStatus(row, 'ENTERPRISE', val)"
                  />
                </template>
              </el-table-column>
              
              <el-table-column label="操作" width="120" fixed="right">
                <template #default="{ row }">
                  <el-button link type="primary" size="small" @click="editFeature(row)">
                    编辑
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
        
        <!-- 标签3：角色功能权限 -->
        <el-tab-pane label="角色功能权限" name="role-features">
          <div class="role-feature-section">
            <div class="section-header">
              <div class="header-title">
                <h4>角色功能权限配置</h4>
                <p class="subtitle">为不同角色分配功能模块访问权限</p>
              </div>
              <el-button type="primary" @click="goToRolePermission">
                <el-icon><Lock /></el-icon> 进入角色权限管理
              </el-button>
            </div>
            
            <el-alert
              title="权限层级说明"
              type="info"
              :closable="false"
              class="permission-hint"
            >
              <p>1. <strong>授权版本</strong>：控制机构可用的功能模块（试用/标准/专业/企业）</p>
              <p>2. <strong>角色权限</strong>：控制用户可操作的功能（查看/新增/编辑/删除）</p>
              <p>3. 用户最终权限 = 授权版本功能范围 ∩ 角色权限范围</p>
            </el-alert>
            
            <el-row :gutter="16" class="role-list">
              <el-col :span="6" v-for="role in roles" :key="role.id">
                <el-card shadow="hover" class="role-card" @click="configRoleFeatures(role)">
                  <div class="role-header">
                    <el-avatar :size="40" :icon="UserFilled" />
                    <div class="role-info">
                      <div class="role-name">{{ role.name }}</div>
                      <div class="role-code">{{ role.code }}</div>
                    </div>
                  </div>
                  <div class="role-stats">
                    <div class="stat-item">
                      <span class="stat-value">{{ role.featureCount || 0 }}</span>
                      <span class="stat-label">功能模块</span>
                    </div>
                    <div class="stat-item">
                      <span class="stat-value">{{ role.userCount || 0 }}</span>
                      <span class="stat-label">用户数</span>
                    </div>
                  </div>
                  <el-tag :type="role.status === '启用' ? 'success' : 'info'" size="small">
                    {{ role.status }}
                  </el-tag>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 标签4：授权版本 -->
        <el-tab-pane label="授权版本" name="license-version">
          <div class="license-version-section">
            <div class="section-header">
              <div class="header-title">
                <h4>授权版本功能配置</h4>
                <p class="subtitle">为不同授权版本配置可用功能，精细控制试用范围</p>
              </div>
              <div class="header-actions">
                <el-button type="info" plain @click="initDefaultConfig">
                  <el-icon><Refresh /></el-icon> 初始化默认配置
                </el-button>
              </div>
            </div>
            
            <!-- 版本子标签 -->
            <el-tabs v-model="activeVersionTab" type="card" class="version-sub-tabs">
            
              <!-- 试用版配置 -->
              <el-tab-pane label="试用版" name="TRIAL">
                <div class="version-config-panel">
                  <div class="panel-header">
                    <el-alert
                      title="试用版功能配置"
                      type="warning"
                      :closable="false"
                      description="配置试用用户可以使用的功能范围。建议开放核心功能体验，保留高级功能促进升级。"
                      class="mb-4"
                    />
                    <el-button type="primary" @click="saveVersionConfig('TRIAL')">
                      <el-icon><Check /></el-icon> 保存试用版配置
                    </el-button>
                  </div>
                  <el-table :data="trialFeatures" style="width: 100%" border>
                    <el-table-column prop="featureName" label="功能模块" min-width="250">
                      <template #default="{ row }">
                        <div class="feature-cell">
                          <el-icon :size="18" class="feature-icon"><component :is="getIcon(row.featureCode)" /></el-icon>
                          <span>{{ row.featureName }}</span>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column prop="featureCode" label="功能编码" width="150" />
                    <el-table-column label="启用" width="100" align="center">
                      <template #default="{ row }">
                        <el-switch v-model="row.enabled" active-color="#f59e0b" />
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
              
              <!-- 标准版配置 -->
              <el-tab-pane label="标准版" name="STANDARD">
                <div class="version-config-panel">
                  <div class="panel-header">
                    <el-alert
                      title="标准版功能配置"
                      type="info"
                      :closable="false"
                      description="适合小型病理科的基础功能套餐。"
                      class="mb-4"
                    />
                    <el-button type="primary" @click="saveVersionConfig('STANDARD')">
                      <el-icon><Check /></el-icon> 保存标准版配置
                    </el-button>
                  </div>
                  <el-table :data="standardFeatures" style="width: 100%" border>
                    <el-table-column prop="featureName" label="功能模块" min-width="250">
                      <template #default="{ row }">
                        <div class="feature-cell">
                          <el-icon :size="18" class="feature-icon"><component :is="getIcon(row.featureCode)" /></el-icon>
                          <span>{{ row.featureName }}</span>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column prop="featureCode" label="功能编码" width="150" />
                    <el-table-column label="启用" width="100" align="center">
                      <template #default="{ row }">
                        <el-switch v-model="row.enabled" active-color="#0ea5e9" />
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
              
              <!-- 专业版配置 -->
              <el-tab-pane label="专业版" name="PROFESSIONAL">
                <div class="version-config-panel">
                  <div class="panel-header">
                    <el-alert
                      title="专业版功能配置"
                      type="success"
                      :closable="false"
                      description="含数据分析、AI辅助等高级功能。"
                      class="mb-4"
                    />
                    <el-button type="primary" @click="saveVersionConfig('PROFESSIONAL')">
                      <el-icon><Check /></el-icon> 保存专业版配置
                    </el-button>
                  </div>
                  <el-table :data="professionalFeatures" style="width: 100%" border>
                    <el-table-column prop="featureName" label="功能模块" min-width="250">
                      <template #default="{ row }">
                        <div class="feature-cell">
                          <el-icon :size="18" class="feature-icon"><component :is="getIcon(row.featureCode)" /></el-icon>
                          <span>{{ row.featureName }}</span>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column prop="featureCode" label="功能编码" width="150" />
                    <el-table-column label="启用" width="100" align="center">
                      <template #default="{ row }">
                        <el-switch v-model="row.enabled" active-color="#8b5cf6" />
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
              
              <!-- 企业版配置 -->
              <el-tab-pane label="企业版" name="ENTERPRISE">
                <div class="version-config-panel">
                  <div class="panel-header">
                    <el-alert
                      title="企业版功能配置"
                      type="danger"
                      :closable="false"
                      description="全部功能开放，含API接口和多机构管理。"
                      class="mb-4"
                    />
                    <el-button type="primary" @click="saveVersionConfig('ENTERPRISE')">
                      <el-icon><Check /></el-icon> 保存企业版配置
                    </el-button>
                  </div>
                  <el-table :data="enterpriseFeatures" style="width: 100%" border>
                    <el-table-column prop="featureName" label="功能模块" min-width="250">
                      <template #default="{ row }">
                        <div class="feature-cell">
                          <el-icon :size="18" class="feature-icon"><component :is="getIcon(row.featureCode)" /></el-icon>
                          <span>{{ row.featureName }}</span>
                        </div>
                      </template>
                    </el-table-column>
                    <el-table-column prop="featureCode" label="功能编码" width="150" />
                    <el-table-column label="启用" width="100" align="center">
                      <template #default="{ row }">
                        <el-switch v-model="row.enabled" active-color="#10b981" />
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 续期对话框 -->
    <el-dialog v-model="showRenewDialog" title="续期授权" width="400px">
      <el-form :model="renewForm" label-width="100px">
        <el-form-item label="续期天数">
          <el-input-number v-model="renewForm.days" :min="1" :max="365" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRenewDialog = false">取消</el-button>
        <el-button type="primary" :loading="renewing" @click="handleRenew">确认</el-button>
      </template>
    </el-dialog>

    <!-- 激活对话框 -->
    <el-dialog v-model="showActivateDialog" title="激活授权" width="500px">
      <el-form :model="activateForm" label-width="100px">
        <el-form-item label="授权密钥">
          <el-input v-model="activateForm.licenseKey" placeholder="请输入授权密钥" />
        </el-form-item>
        <el-form-item label="机构名称">
          <el-input v-model="activateForm.hospitalName" placeholder="请输入机构名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showActivateDialog = false">取消</el-button>
        <el-button type="primary" :loading="activating" @click="handleActivate">激活</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { usePermissionStore } from '@/stores/permission';
import { getLicenseInfo, activateLicense } from '@/api/license';
import { getAllFeatures, initFeatures as initFeaturesApi } from '@/api/feature';
import { getLicenseFeatureConfig, saveLicenseFeatureConfig, initDefaultLicenseConfig } from '@/api/license-config';
import { ElMessage } from 'element-plus';
import { 
  ArrowLeft, Key, Refresh, Check, Lock, UserFilled,
  Odometer, User, FirstAidKit, TrendCharts, Trophy, Warning,
  ChatDotRound, CircleClose, DocumentChecked, Management, TopRight,
  Document, DataAnalysis, MagicStick, Connection, OfficeBuilding
} from '@element-plus/icons-vue';

const router = useRouter();
const permissionStore = usePermissionStore();

// 标签页
const activeTab = ref('current');

// 授权信息
const licenseInfo = ref<any>(null);
const loading = ref(false);
const initLoading = ref(false);

// 功能列表
const featureList = ref<any[]>([]);

// 对话框
const showRenewDialog = ref(false);
const showActivateDialog = ref(false);
const renewing = ref(false);
const activating = ref(false);

const renewForm = ref({ days: 30 });
const activateForm = ref({ licenseKey: '', hospitalName: '' });

// 版本列表
const versionList = ref([
  {
    type: 'TRIAL',
    name: '试用版',
    price: '免费',
    tagType: 'warning',
    features: ['30天完整体验', '3个用户账号', '基础功能', '社区支持']
  },
  {
    type: 'STANDARD',
    name: '标准版',
    price: '¥2999/年',
    tagType: 'success',
    features: ['1年授权', '10个用户', '基础功能', '邮件支持']
  },
  {
    type: 'PROFESSIONAL',
    name: '专业版',
    price: '¥8999/年',
    tagType: 'primary',
    features: ['1年授权', '50个用户', '全部功能', '优先支持']
  },
  {
    type: 'ENTERPRISE',
    name: '企业版',
    price: '定制',
    tagType: 'danger',
    features: ['永久授权', '无限用户', '全部功能', '专属客服']
  }
]);

// 角色列表（简化版）
const roles = ref([
  { id: 1, name: '系统管理员', code: 'ADMIN', status: '启用', featureCount: 16, userCount: 1 },
  { id: 2, name: '科室主任', code: 'DIRECTOR', status: '启用', featureCount: 14, userCount: 2 },
  { id: 3, name: '质量负责人', code: 'QA_MANAGER', status: '启用', featureCount: 10, userCount: 1 },
  { id: 4, name: '技术负责人', code: 'TECH_MANAGER', status: '启用', featureCount: 12, userCount: 1 },
  { id: 5, name: '主治医师', code: 'DOCTOR', status: '启用', featureCount: 8, userCount: 5 },
  { id: 6, name: '技师', code: 'TECHNICIAN', status: '启用', featureCount: 6, userCount: 8 }
]);

// 授权版本功能配置
const licenseVersionFeatures = ref([
  { featureCode: 'DASHBOARD', featureName: '仪表盘', description: '系统数据概览和统计图表', icon: 'Odometer', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'PERSONNEL', featureName: '人员管理', description: '人员档案、培训记录、权限管理', icon: 'User', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'EQUIPMENT', featureName: '设备管理', description: '设备台账、校准维护、故障记录', icon: 'FirstAidKit', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'IQC', featureName: '室内质控', description: '质控图、Westgard规则、失控处理', icon: 'TrendCharts', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'EQA', featureName: '室间质评', description: '质评结果录入、偏差分析', icon: 'Trophy', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'CRITICAL_VALUE', featureName: '危急值', description: '危急值报告和处理跟踪', icon: 'Warning', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'COMPLAINT', featureName: '投诉处理', description: '投诉登记、调查、整改跟踪', icon: 'ChatDotRound', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'NONCONFORMITY', featureName: '不符合项', description: '不符合项识别、整改跟踪', icon: 'CircleClose', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'INTERNAL_AUDIT', featureName: '内部审核', description: '内审计划、检查表、整改验证', icon: 'DocumentChecked', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'MGMT_REVIEW', featureName: '管理评审', description: '评审输入、改进措施跟踪', icon: 'Management', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'IMPROVEMENT', featureName: '持续改进', description: '改进建议、实施跟踪', icon: 'TopRight', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'DOCUMENT', featureName: '文档管理', description: '文件管理、版本控制', icon: 'Document', trial: true, standard: true, professional: true, enterprise: true },
  { featureCode: 'ANALYSIS', featureName: '数据分析', description: '高级数据分析、趋势预测', icon: 'DataAnalysis', trial: true, standard: false, professional: true, enterprise: true },
  { featureCode: 'AI_ASSIST', featureName: 'AI辅助', description: 'AI质量分析建议、智能报告', icon: 'MagicStick', trial: true, standard: false, professional: true, enterprise: true },
  { featureCode: 'API_ACCESS', featureName: 'API接口', description: '第三方系统集成接口', icon: 'Connection', trial: false, standard: false, professional: false, enterprise: true },
  { featureCode: 'MULTI_ORG', featureName: '多机构管理', description: '多科室/多医院管理', icon: 'OfficeBuilding', trial: false, standard: false, professional: false, enterprise: true }
]);

// 试用到期处理配置
const trialExpireAction = ref('readonly');
const expireReminderDays = ref(7);

// 图标映射（用于模板中动态组件）
const iconMap: Record<string, any> = {
  Odometer, User, FirstAidKit, TrendCharts, Trophy, Warning,
  ChatDotRound, CircleClose, DocumentChecked, Management, TopRight,
  Document, DataAnalysis, MagicStick, Connection, OfficeBuilding
};

// 授权版本子标签
const activeVersionTab = ref('TRIAL');

// 各版本功能配置
const trialFeatures = ref<any[]>([]);
const standardFeatures = ref<any[]>([]);
const professionalFeatures = ref<any[]>([]);
const enterpriseFeatures = ref<any[]>([]);

// 图标映射函数
const getIcon = (featureCode: string) => {
  const iconMap: Record<string, any> = {
    'DASHBOARD': Odometer,
    'PERSONNEL': User,
    'EQUIPMENT': FirstAidKit,
    'IQC': TrendCharts,
    'EQA': Trophy,
    'CRITICAL_VALUE': Warning,
    'COMPLAINT': ChatDotRound,
    'NONCONFORMITY': CircleClose,
    'INTERNAL_AUDIT': DocumentChecked,
    'MGMT_REVIEW': Management,
    'IMPROVEMENT': TopRight,
    'DOCUMENT': Document,
    'ANALYSIS': DataAnalysis,
    'AI_ASSIST': MagicStick,
    'API_ACCESS': Connection,
    'MULTI_ORG': OfficeBuilding
  };
  return iconMap[featureCode] || Odometer;
};

// 计算属性
const isExpiring = computed(() => permissionStore.isLicenseExpiring);

const licenseStatusType = computed(() => {
  if (!licenseInfo.value?.valid) return 'danger';
  if (licenseInfo.value?.warning) return 'warning';
  return 'success';
});

const licenseStatusText = computed(() => {
  if (!licenseInfo.value?.valid) return '已过期';
  if (licenseInfo.value?.warning) return '即将过期';
  return '有效';
});

const fetchLicenseInfo = async () => {
  try {
    const res = await getLicenseInfo();
    licenseInfo.value = res;
  } catch (error) {
    console.error('获取授权信息失败:', error);
  }
};

const loadFeatures = async () => {
  loading.value = true;
  try {
    const res = await getAllFeatures();
    // 为每个功能添加各版本的启用状态
    featureList.value = res.map((f: any) => ({
      ...f,
      trialEnabled: true,
      standardEnabled: true,
      professionalEnabled: true,
      enterpriseEnabled: true
    }));
  } catch (error) {
    console.error('加载功能列表失败:', error);
  } finally {
    loading.value = false;
  }
};

const initFeatures = async () => {
  initLoading.value = true;
  try {
    await initFeaturesApi();
    ElMessage.success('初始化成功');
    await loadFeatures();
  } catch (error: any) {
    ElMessage.error(error.message || '初始化失败');
  } finally {
    initLoading.value = false;
  }
};

const updateFeatureStatus = (row: any, version: string, enabled: boolean) => {
  console.log(`更新功能 ${row.featureCode} 在 ${version} 的状态为 ${enabled}`);
  // 这里调用API更新数据库
};

const editFeature = (row: any) => {
  ElMessage.info(`编辑功能: ${row.featureName}`);
};

const handleRenew = async () => {
  ElMessage.info('续期功能请联系管理员');
  showRenewDialog.value = false;
};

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
    await fetchLicenseInfo();
  } catch (error: any) {
    ElMessage.error(error.message || '激活失败');
  } finally {
    activating.value = false;
  }
};

const goToRolePermission = () => {
  router.push('/permission-management');
};

const configRoleFeatures = (role: any) => {
  router.push('/permission-management');
};

// 加载所有版本的功能配置
const loadAllVersionConfigs = async () => {
  try {
    const [trialRes, standardRes, professionalRes, enterpriseRes] = await Promise.all([
      getLicenseFeatureConfig('TRIAL'),
      getLicenseFeatureConfig('STANDARD'),
      getLicenseFeatureConfig('PROFESSIONAL'),
      getLicenseFeatureConfig('ENTERPRISE')
    ]);
    
    trialFeatures.value = trialRes.features || [];
    standardFeatures.value = standardRes.features || [];
    professionalFeatures.value = professionalRes.features || [];
    enterpriseFeatures.value = enterpriseRes.features || [];
  } catch (error) {
    console.error('加载功能配置失败:', error);
    ElMessage.warning('加载配置失败，请点击"初始化默认配置"');
  }
};

// 保存指定版本的功能配置
const saveVersionConfig = async (versionType: string) => {
  try {
    let features: any[] = [];
    switch (versionType) {
      case 'TRIAL':
        features = trialFeatures.value;
        break;
      case 'STANDARD':
        features = standardFeatures.value;
        break;
      case 'PROFESSIONAL':
        features = professionalFeatures.value;
        break;
      case 'ENTERPRISE':
        features = enterpriseFeatures.value;
        break;
    }
    
    await saveLicenseFeatureConfig({
      licenseType: versionType,
      features: features.map(f => ({
        featureId: f.featureId,
        featureCode: f.featureCode,
        featureName: f.featureName,
        enabled: f.enabled
      }))
    });
    
    ElMessage.success(`${versionType === 'TRIAL' ? '试用版' : 
      versionType === 'STANDARD' ? '标准版' : 
      versionType === 'PROFESSIONAL' ? '专业版' : '企业版'}配置已保存`);
  } catch (error) {
    console.error('保存配置失败:', error);
    ElMessage.error('保存配置失败');
  }
};

// 初始化默认配置
const initDefaultConfig = async () => {
  try {
    await ElMessageBox.confirm('确定要初始化默认功能配置吗？这会覆盖现有配置。', '确认初始化', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    
    await initDefaultLicenseConfig();
    await loadAllVersionConfigs();
    ElMessage.success('默认配置已初始化');
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('初始化失败:', error);
      ElMessage.error('初始化失败');
    }
  }
};

// 旧方法保留以兼容
const saveLicenseVersionConfig = async () => {
  await saveVersionConfig('TRIAL');
};

onMounted(async () => {
  await fetchLicenseInfo();
  await loadFeatures();
  await loadAllVersionConfigs();
});
</script>

<style scoped lang="scss">
.license-management-page {
  min-height: 100vh;
  background: #f0f5f9;
}

.page-header {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 50%, #48cae4 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 16px rgba(0, 119, 182, 0.25);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .header-icon {
    font-size: 1.5rem;
  }

  .btn-outline-light {
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(255, 255, 255, 0.9);
    color: #0077b6;

    &:hover {
      background: white;
      color: #005a8c;
    }
  }
}

.content-wrapper {
  padding: 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
}

.license-tabs {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 119, 182, 0.08);
}

// 授权信息卡片
.license-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
  }

  .license-details {
    .action-bar {
      margin-top: 20px;
      display: flex;
      gap: 12px;
    }

    .text-danger {
      color: #dc2626;
      font-weight: bold;
    }
  }

  .no-license {
    padding: 40px;
  }
}

// 版本信息卡片
.version-info-card {
  .version-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .version-item {
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    padding: 16px;
    transition: all 0.3s;

    &:hover {
      border-color: #0077b6;
      box-shadow: 0 4px 12px rgba(0, 119, 182, 0.1);
    }

    &.active {
      border-color: #0077b6;
      background: #f0f9ff;
    }

    .version-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .version-name {
        font-weight: 600;
        font-size: 16px;
      }
    }

    .version-features {
      .feature-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        color: #666;
        margin-bottom: 4px;

        .el-icon {
          color: #10b981;
          font-size: 14px;
        }
      }
    }
  }
}

// 功能管理区域
.feature-management-section {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .header-title {
      h4 {
        margin: 0 0 4px 0;
      }

      .subtitle {
        margin: 0;
        color: #666;
        font-size: 14px;
      }
    }
  }
}

// 角色功能权限区域
.role-feature-section {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .header-title {
      h4 {
        margin: 0 0 4px 0;
      }

      .subtitle {
        margin: 0;
        color: #666;
        font-size: 14px;
      }
    }
  }

  .permission-hint {
    margin-bottom: 20px;

    p {
      margin: 4px 0;
      font-size: 13px;
    }
  }

  .role-list {
    .role-card {
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0, 119, 182, 0.15);
      }

      .role-header {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 16px;

        .role-info {
          .role-name {
            font-weight: 600;
            font-size: 16px;
          }

          .role-code {
            font-size: 12px;
            color: #666;
          }
        }
      }

      .role-stats {
        display: flex;
        gap: 24px;
        margin-bottom: 12px;

        .stat-item {
          display: flex;
          flex-direction: column;

          .stat-value {
            font-size: 20px;
            font-weight: 700;
            color: #0077b6;
          }

          .stat-label {
            font-size: 12px;
            color: #666;
          }
        }
      }
    }
  }
}

// 授权版本配置区域
.license-version-section {
  padding: 1.5rem;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;

    .header-title {
      h4 {
        margin: 0 0 0.5rem 0;
        font-size: 1.25rem;
        color: #1f2937;
      }

      .subtitle {
        margin: 0;
        color: #6b7280;
        font-size: 0.9rem;
      }
    }
    
    .header-actions {
      display: flex;
      gap: 0.5rem;
    }
  }
  
  .version-sub-tabs {
    .version-config-panel {
      padding: 1rem 0;
      
      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1rem;
        
        .el-alert {
          flex: 1;
          margin-right: 1rem;
        }
      }
      
      .feature-cell {
        display: flex;
        align-items: center;
        gap: 8px;
        
        .feature-icon {
          color: #0077b6;
        }
      }
    }
  }

  .version-matrix-card {
    margin-bottom: 1.5rem;

    .feature-cell {
      display: flex;
      align-items: center;
      gap: 12px;

      .feature-icon {
        color: #0077b6;
      }

      .feature-info {
        .feature-name {
          font-weight: 600;
          color: #1f2937;
        }

        .feature-desc {
          font-size: 12px;
          color: #6b7280;
        }
      }
    }
  }

  .version-tips {
    margin-top: 1.5rem;

    .text-secondary {
      color: #6b7280;
      font-size: 0.9rem;
    }

    h5 {
      margin: 0 0 0.25rem 0;
      font-size: 1rem;
      color: #374151;
    }
  }
}
</style>
