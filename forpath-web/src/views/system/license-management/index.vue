<template>
  <div class="license-page">
    <PageHeader title="授权与功能管理" subtitle="系统授权版本控制和功能权限配置" icon="Key">
      <el-button class="btn-light" @click="$router.back()"><el-icon><ArrowLeft /></el-icon> 返回</el-button>
    </PageHeader>
    <div class="content-wrapper">
      <el-tabs v-model="activeTab" type="border-card" class="license-tabs">
        <el-tab-pane label="当前授权" name="current">
          <LicenseInfo :license-info="licenseInfo" @renew="showRenewDialog = true" @activate="showActivateDialog = true" @go-role="goToRolePermission" />
        </el-tab-pane>
        <el-tab-pane label="功能模块" name="features">
          <div class="section-header">
            <div><h4>功能模块配置</h4><p class="subtitle">配置各授权版本可用的功能模块</p></div>
            <el-button type="primary" @click="initFeatures" :loading="initLoading"><el-icon><Refresh /></el-icon> 初始化</el-button>
          </div>
          <BaseTable :data="featureList" :loading="loading" :columns="featureColumns" :show-search="false" :show-toolbar="false" :show-pagination="false">
            <template #group="{ row }"><el-tag size="small" effect="plain">{{ row.featureGroup }}</el-tag></template>
            <template #trial="{ row }"><el-switch v-model="row.trialEnabled" @change="updateStatus(row,'TRIAL',$event)" /></template>
            <template #std="{ row }"><el-switch v-model="row.standardEnabled" @change="updateStatus(row,'STANDARD',$event)" /></template>
            <template #pro="{ row }"><el-switch v-model="row.professionalEnabled" @change="updateStatus(row,'PROFESSIONAL',$event)" /></template>
            <template #ent="{ row }"><el-switch v-model="row.enterpriseEnabled" @change="updateStatus(row,'ENTERPRISE',$event)" /></template>
            <template #actions="{ row }"><el-button link type="primary" @click="editFeature(row)">编辑</el-button></template>
          </BaseTable>
        </el-tab-pane>
        <el-tab-pane label="角色功能权限" name="role-features"><RoleFeature :roles="roles" @go-role="goToRolePermission" /></el-tab-pane>
        <el-tab-pane label="授权版本" name="license-version"><VersionConfig :configs="versionConfigs" :icons="iconMap" @save="saveVersionConfig" @init="initDefaultConfig" /></el-tab-pane>
      </el-tabs>
    </div>
    <el-dialog v-model="showRenewDialog" title="续期授权" width="400px">
      <el-form :model="renewForm" label-width="100px">
        <el-form-item label="续期天数"><el-input-number v-model="renewForm.days" :min="1" :max="365" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRenewDialog = false">取消</el-button>
        <el-button type="primary" :loading="renewing" @click="handleRenew">确认</el-button>
      </template>
    </el-dialog>
    <el-dialog v-model="showActivateDialog" title="激活授权" width="500px">
      <el-form :model="activateForm" label-width="100px">
        <el-form-item label="授权密钥"><el-input v-model="activateForm.licenseKey" placeholder="请输入授权密钥" /></el-form-item>
        <el-form-item label="机构名称"><el-input v-model="activateForm.hospitalName" placeholder="请输入机构名称" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showActivateDialog = false">取消</el-button>
        <el-button type="primary" :loading="activating" @click="handleActivate">激活</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, type Component } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, Key, Refresh } from '@element-plus/icons-vue';
import * as Icons from '@element-plus/icons-vue';
import PageHeader from '@/components/PageHeader/index.vue';
import BaseTable from '@/components/BaseTable/index.vue';
import LicenseInfo from './components/LicenseInfo.vue';
import RoleFeature from './components/RoleFeature.vue';
import VersionConfig from './components/VersionConfig.vue';
import { getLicenseInfo, activateLicense } from '@/api/license';
import { getAllFeatures, initFeatures as initFeaturesApi } from '@/api/feature';
import { getLicenseFeatureConfig, saveLicenseFeatureConfig, initDefaultLicenseConfig } from '@/api/license-config';

const router = useRouter();
const activeTab = ref('current');
const licenseInfo = ref<any>(null);
const loading = ref(false), initLoading = ref(false);
const featureList = ref<any[]>([]);
const showRenewDialog = ref(false), showActivateDialog = ref(false);
const renewing = ref(false), activating = ref(false);
const renewForm = ref({ days: 30 }), activateForm = ref({ licenseKey: '', hospitalName: '' });

const iconMap: Record<string, Component> = {
  DASHBOARD: Icons.Odometer, PERSONNEL: Icons.User, EQUIPMENT: Icons.FirstAidKit, IQC: Icons.TrendCharts,
  EQA: Icons.Trophy, CRITICAL_VALUE: Icons.Warning, COMPLAINT: Icons.ChatDotRound, NONCONFORMITY: Icons.CircleClose,
  INTERNAL_AUDIT: Icons.DocumentChecked, MGMT_REVIEW: Icons.Management, IMPROVEMENT: Icons.TopRight,
  DOCUMENT: Icons.Document, ANALYSIS: Icons.DataAnalysis, AI_ASSIST: Icons.MagicStick,
  API_ACCESS: Icons.Connection, MULTI_ORG: Icons.OfficeBuilding
};

const featureColumns = [
  { prop: 'featureCode', label: '功能编码', width: 150 },
  { prop: 'featureName', label: '功能名称', width: 150 },
  { prop: 'featureGroup', label: '分组', width: 120, slot: 'group' },
  { prop: 'description', label: '功能描述', minWidth: 200 },
  { prop: 'trialEnabled', label: '试用版', width: 80, align: 'center' as const, slot: 'trial' },
  { prop: 'standardEnabled', label: '标准版', width: 80, align: 'center' as const, slot: 'std' },
  { prop: 'professionalEnabled', label: '专业版', width: 80, align: 'center' as const, slot: 'pro' },
  { prop: 'enterpriseEnabled', label: '企业版', width: 80, align: 'center' as const, slot: 'ent' },
];

const roles = ref([
  { id: 1, name: '系统管理员', code: 'ADMIN', status: '启用', featureCount: 16, userCount: 1 },
  { id: 2, name: '科室主任', code: 'DIRECTOR', status: '启用', featureCount: 14, userCount: 2 },
  { id: 3, name: '质量负责人', code: 'QA_MANAGER', status: '启用', featureCount: 10, userCount: 1 },
  { id: 4, name: '技术负责人', code: 'TECH_MANAGER', status: '启用', featureCount: 12, userCount: 1 },
  { id: 5, name: '主治医师', code: 'DOCTOR', status: '启用', featureCount: 8, userCount: 5 },
  { id: 6, name: '技师', code: 'TECHNICIAN', status: '启用', featureCount: 6, userCount: 8 }
]);

const versionConfigs = ref<Record<string, any[]>>({ TRIAL: [], STANDARD: [], PROFESSIONAL: [], ENTERPRISE: [] });

const fetchLicenseInfo = async () => { try { licenseInfo.value = await getLicenseInfo(); } catch (e) {} };

const loadFeatures = async () => {
  loading.value = true;
  try {
    const res = await getAllFeatures() as any;
    const features = res.data || res || [];
    if (!Array.isArray(features)) {
      featureList.value = [];
      return;
    }
    featureList.value = features.map((f: any) => ({ ...f, trialEnabled: true, standardEnabled: true, professionalEnabled: true, enterpriseEnabled: true }));
  } catch (e) {
    console.error('加载功能列表失败:', e);
    featureList.value = [];
  } finally { loading.value = false; }
};

const initFeatures = async () => {
  initLoading.value = true;
  try { await initFeaturesApi(); ElMessage.success('初始化成功'); await loadFeatures(); }
  catch (e) { ElMessage.error((e as Error).message || '初始化失败'); } finally { initLoading.value = false; }
};

const updateStatus = (_row: any, _version: string, _enabled: boolean) => { /* TODO: 实现状态更新 */ };
const editFeature = (row: any) => ElMessage.info(`编辑功能: ${row.featureName}`);
const handleRenew = () => { ElMessage.info('续期功能请联系管理员'); showRenewDialog.value = false; };

const handleActivate = async () => {
  if (!activateForm.value.licenseKey || !activateForm.value.hospitalName) return ElMessage.warning('请填写完整信息');
  activating.value = true;
  try {
    await activateLicense(activateForm.value.licenseKey, activateForm.value.hospitalName);
    ElMessage.success('激活成功'); showActivateDialog.value = false; await fetchLicenseInfo();
  } catch (e) { ElMessage.error((e as Error).message || '激活失败'); } finally { activating.value = false; }
};

const goToRolePermission = () => router.push('/permission-management');

const loadAllVersionConfigs = async () => {
  try {
    const versions = ['TRIAL', 'STANDARD', 'PROFESSIONAL', 'ENTERPRISE'];
    const results = await Promise.all(versions.map(v => getLicenseFeatureConfig(v)));
    versions.forEach((v, i) => {
      const features = results[i]?.data?.features || [];
      versionConfigs.value[v] = features;
    });
  } catch (e) { 
    console.error('加载版本配置失败:', e);
    ElMessage.warning('加载配置失败'); 
  }
};

const saveVersionConfig = async (versionType: string) => {
  try {
    const features = versionConfigs.value[versionType] || [];
    if (!Array.isArray(features)) {
      ElMessage.error('功能配置数据格式错误');
      return;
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
    const names: Record<string, string> = { TRIAL: '试用版', STANDARD: '标准版', PROFESSIONAL: '专业版', ENTERPRISE: '企业版' };
    ElMessage.success(`${names[versionType]}配置已保存`);
  } catch (e) { 
    console.error('保存配置失败:', e);
    ElMessage.error('保存配置失败'); 
  }
};

const initDefaultConfig = async () => {
  try {
    await ElMessageBox.confirm('确定要初始化默认功能配置吗？', '确认初始化', { type: 'warning' });
    await initDefaultLicenseConfig(); await loadAllVersionConfigs(); ElMessage.success('默认配置已初始化');
  } catch (e) { if (e !== 'cancel') ElMessage.error('初始化失败'); }
};

onMounted(() => { fetchLicenseInfo(); loadFeatures(); loadAllVersionConfigs(); });
</script>

<style scoped lang="scss">
.license-page { min-height: 100vh; background: #f0f5f9; }
.content-wrapper { padding: 1.5rem; max-width: 1400px; margin: 0 auto; }
.license-tabs { background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.08); }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;
  h4 { margin: 0 0 4px 0; } .subtitle { margin: 0; color: #666; font-size: 14px; }
}
:deep(.btn-light) { background: rgba(255, 255, 255, 0.95); border: 1px solid rgba(255, 255, 255, 0.9); color: var(--medical-blue);
  &:hover { background: white; color: #005a8c; }
}
</style>
