<template>
  <div class="system-config-page">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h3><i class="bi bi-gear-wide-connected me-2"></i>系统配置</h3>
        <p>系统参数设置与管理</p>
      </div>
      <div>
        <el-button plain @click="goBack"><el-icon><ArrowLeft /></el-icon> 返回</el-button>
        <el-button type="primary" @click="openAddDialog"><el-icon><Plus /></el-icon> 新增配置</el-button>
      </div>
    </div>

    <!-- 授权入口 -->
    <el-card class="license-card" shadow="hover" @click="goToLicense">
      <div class="license-content">
        <div class="license-left">
          <el-icon size="32" color="var(--medical-blue)"><Key /></el-icon>
          <div><h4>系统授权管理</h4><p>管理授权版本、功能模块配置</p></div>
        </div>
        <div class="license-right">
          <el-tag :type="licenseStatusType" size="large" effect="dark">{{ licenseInfo.licenseTypeDesc || '未激活' }}</el-tag>
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>
    </el-card>

    <!-- 配置项管理表格 -->
    <BaseTable :data="configList" :columns="columns" :loading="loading" :searchFields="searchFields"
      @search="handleSearch" @edit="handleEdit" @delete="handleDelete">
      <template #toolbar-left>
        <el-button type="success" size="small" @click="saveAllConfig">
          <el-icon><DocumentChecked /></el-icon> 保存所有配置
        </el-button>
      </template>
      <template #configValue="{ row }">
        <el-input v-if="row.configType === 'text'" v-model="row.configValue" size="small" />
        <el-switch v-else-if="row.configType === 'boolean'" v-model="row.configValue" :active-value="'true'" :inactive-value="'false'" />
        <el-input-number v-else-if="row.configType === 'number'" v-model="row.configValue" size="small" />
        <span v-else>{{ row.configValue }}</span>
      </template>
    </BaseTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑配置' : '新增配置'" width="500px">
      <el-form :model="formData" label-width="100px">
        <el-form-item label="配置编码"><el-input v-model="formData.configCode" placeholder="如：LAB_NAME" /></el-form-item>
        <el-form-item label="配置名称"><el-input v-model="formData.configName" placeholder="配置项显示名称" /></el-form-item>
        <el-form-item label="配置值"><el-input v-model="formData.configValue" placeholder="配置值" /></el-form-item>
        <el-form-item label="配置类型">
          <el-select v-model="formData.configType" style="width: 100%">
            <el-option label="文本" value="text" /><el-option label="布尔值" value="boolean" /><el-option label="数字" value="number" />
          </el-select>
        </el-form-item>
        <el-form-item label="配置分组">
          <el-select v-model="formData.configGroup" style="width: 100%">
            <el-option label="基本信息" value="basic" /><el-option label="流程配置" value="process" />
            <el-option label="通知配置" value="notification" /><el-option label="安全配置" value="security" /><el-option label="备份配置" value="backup" />
          </el-select>
        </el-form-item>
        <el-form-item label="说明"><el-input v-model="formData.description" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, Plus, Key, ArrowRight, DocumentChecked } from '@element-plus/icons-vue';
import BaseTable from '@/components/BaseTable/index.vue';
import {
  getSystemConfigList,
  createSystemConfig,
  updateSystemConfig,
  deleteSystemConfig,
  batchUpdateSystemConfig,
} from './api/system-config';

const router = useRouter();
const loading = ref(false);
const dialogVisible = ref(false);
const isEdit = ref(false);
const configList = ref<any[]>([]);

const licenseInfo = ref({ licenseType: '', licenseTypeDesc: '试用版', remainingDays: 30, valid: true });
const licenseStatusType = computed(() => !licenseInfo.value.valid ? 'danger' : licenseInfo.value.remainingDays <= 7 ? 'warning' : 'success');

const formData = reactive({ id: '', configCode: '', configName: '', configValue: '', configType: 'text', configGroup: 'basic', description: '' });

const columns = [
  { prop: 'configCode', label: '配置编码', minWidth: 150 },
  { prop: 'configName', label: '配置名称', minWidth: 150 },
  { prop: 'configValue', label: '配置值', minWidth: 200, slot: 'configValue' },
  { prop: 'configGroup', label: '分组', width: 100, formatter: (v: string) => ({ basic: '基本信息', process: '流程配置', notification: '通知配置', security: '安全配置', backup: '备份配置' })[v] || v },
  { prop: 'configType', label: '类型', width: 80, tag: { type: (v: string) => ({ text: 'primary', boolean: 'success', number: 'warning' })[v] || 'info' } },
  { prop: 'description', label: '说明', minWidth: 200 }
];

const searchFields = [
  { type: 'input', prop: 'keyword', placeholder: '搜索配置编码/名称...', span: 8 },
  { type: 'select', prop: 'configGroup', placeholder: '全部分组', span: 5, options: [
    { label: '基本信息', value: 'basic' }, { label: '流程配置', value: 'process' }, { label: '通知配置', value: 'notification' },
    { label: '安全配置', value: 'security' }, { label: '备份配置', value: 'backup' }
  ]},
  { type: 'select', prop: 'configType', placeholder: '全部类型', span: 4, options: [
    { label: '文本', value: 'text' }, { label: '布尔值', value: 'boolean' }, { label: '数字', value: 'number' }
  ]}
];

// 后端字段与前端字段的映射转换
const mapBackendToFrontend = (item: any) => ({
  id: item.id,
  configCode: item.key,
  configName: item.key,
  configValue: item.value,
  configType: (item.type || 'STRING').toLowerCase() === 'string' ? 'text' : (item.type || 'STRING').toLowerCase(),
  configGroup: (item.category || 'GENERAL').toLowerCase(),
  description: item.description || '',
});

const mapFrontendToBackend = (item: any) => ({
  id: item.id,
  key: item.configCode,
  value: item.configValue,
  type: item.configType === 'text' ? 'STRING' : item.configType.toUpperCase(),
  category: item.configGroup.toUpperCase(),
  description: item.description,
});

onMounted(() => { loadConfigs(); });

const loadConfigs = async () => {
  loading.value = true;
  try {
    const res: any = await getSystemConfigList();
    if (res.code === 200 && res.data?.list) {
      configList.value = res.data.list.map(mapBackendToFrontend);
    } else {
      configList.value = [];
    }
  } catch (error) {
    ElMessage.error('加载配置失败');
    configList.value = [];
  } finally {
    loading.value = false;
  }
};

const handleSearch = async (form: any) => {
  loading.value = true;
  try {
    const params: any = {};
    if (form.keyword) params.keyword = form.keyword;
    if (form.configGroup) params.category = form.configGroup.toUpperCase();
    if (form.configType) params.type = form.configType.toUpperCase();
    
    const res: any = await getSystemConfigList(params);
    if (res.code === 200 && res.data?.list) {
      configList.value = res.data.list.map(mapBackendToFrontend);
    } else {
      configList.value = [];
    }
  } catch (error) {
    ElMessage.error('搜索配置失败');
  } finally {
    loading.value = false;
  }
};

const openAddDialog = () => { isEdit.value = false; Object.assign(formData, { id: '', configCode: '', configName: '', configValue: '', configType: 'text', configGroup: 'basic', description: '' }); dialogVisible.value = true; };
const handleEdit = (row: any) => { isEdit.value = true; Object.assign(formData, row); dialogVisible.value = true; };

const handleSave = async () => {
  if (!formData.configCode || !formData.configName) { ElMessage.warning('请填写完整信息'); return; }
  try {
    const backendData = mapFrontendToBackend(formData);
    if (isEdit.value) {
      const res: any = await updateSystemConfig(formData.id, backendData);
      if (res.code === 200) {
        const idx = configList.value.findIndex(i => i.id === formData.id);
        if (idx > -1) configList.value[idx] = { ...formData };
        ElMessage.success('编辑成功');
      } else {
        ElMessage.error(res.message || '编辑失败');
        return;
      }
    } else {
      const res: any = await createSystemConfig(backendData);
      if (res.code === 200) {
        configList.value.push({ ...formData, id: res.data?.id || Date.now().toString() });
        ElMessage.success('新增成功');
      } else {
        ElMessage.error(res.message || '新增失败');
        return;
      }
    }
    dialogVisible.value = false;
  } catch (error) {
    ElMessage.error(isEdit.value ? '编辑失败' : '新增失败');
  }
};

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定删除配置 "${row.configName}" 吗？`, '提示', { type: 'warning' }).then(async () => {
    try {
      const res: any = await deleteSystemConfig(row.id);
      if (res.code === 200) {
        configList.value = configList.value.filter(i => i.id !== row.id);
        ElMessage.success('删除成功');
      } else {
        ElMessage.error(res.message || '删除失败');
      }
    } catch (error) {
      ElMessage.error('删除失败');
    }
  });
};

const saveAllConfig = async () => {
  try {
    const configs = configList.value.map(mapFrontendToBackend);
    const res: any = await batchUpdateSystemConfig(configs);
    if (res.code === 200) {
      ElMessage.success('所有配置已保存');
    } else {
      ElMessage.error(res.message || '保存失败');
    }
  } catch (error) {
    ElMessage.error('保存失败');
  }
};
const goBack = () => router.back();
const goToLicense = () => router.push('/license-management');
</script>

<style scoped lang="scss">
.system-config-page { 
  min-height: 100vh; 
  background: #f5f7fa; 
  
  .page-header { 
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    padding: 1.5rem 2rem;
    margin: -20px -20px 1.5rem -20px;
    display: flex; 
    justify-content: space-between; 
    align-items: center;
    color: white;
    
    h3 { 
      margin: 0; 
      font-size: 1.5rem; 
      font-weight: 600;
      display: flex; 
      align-items: center; 
      gap: 0.5rem; 
    }
    
    p { 
      margin: 0.25rem 0 0; 
      font-size: 0.875rem;
      opacity: 0.9;
    }
  }
  
  .license-card { 
    margin-bottom: 1.5rem; 
    cursor: pointer; 
    background: white;
    border: none;
    box-shadow: 0 2px 12px rgba(0,0,0,0.05);
    border-radius: 8px;
    transition: all 0.3s;
    
    &:hover { 
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.15); 
    }
    
    :deep(.el-card__body) {
      padding: 1.25rem;
    }
    
    .license-content { 
      display: flex; 
      justify-content: space-between; 
      align-items: center;
      
      .license-left { 
        display: flex; 
        align-items: center; 
        gap: 1rem; 
        
        h4 { 
          margin: 0; 
          color: #1f2937;
          font-size: 1rem;
        } 
        
        p { 
          margin: 0.25rem 0 0; 
          color: #6b7280; 
          font-size: 0.875rem;
        } 
      }
      
      .license-right { 
        display: flex; 
        align-items: center; 
        gap: 0.75rem; 
      }
    }
  }
  
  // 表格卡片样式
  :deep(.el-card) {
    background: white;
    border: none;
    box-shadow: 0 2px 12px rgba(0,0,0,0.05);
    border-radius: 8px;
    
    .el-card__header {
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 0.75rem 1rem;
    }
  }
}
</style>
