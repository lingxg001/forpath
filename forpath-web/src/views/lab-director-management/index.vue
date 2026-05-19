<template>
  <div class="lab-director-page">
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><UserFilled /></el-icon>实验室主任管理</h3>
        <p>CNAS-CL02:2023 Clause 5.2 - 实验室主任任命与职责</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()" class="btn-outline-light"><el-icon><ArrowLeft /></el-icon> 返回</el-button>
        <el-button type="primary" @click="showDirectorModal" class="btn-primary-custom"><el-icon><Plus /></el-icon> 任命新主任</el-button>
      </div>
    </div>
    <div class="cnas-notice">
      <el-alert type="info" :closable="false" show-icon>
        <template #title><span class="cnas-title">CNAS-CL02:2023 条款 5.2 - 人员管理</span></template>
        <template #default><span class="cnas-content">实验室应任命一名实验室主任，负责实验室的整体管理，确保质量方针的实施和资源的合理配置。</span></template>
      </el-alert>
    </div>
    <div class="content-wrapper">
      <div class="current-director-section">
        <div class="current-director-card">
          <el-row :gutter="20" align="middle">
            <el-col :span="4" class="text-center">
              <div class="avatar-wrapper">
                <div class="avatar-container" v-if="currentDirector?.avatar"><el-image :src="currentDirector.avatar" fit="cover" class="avatar-img" /></div>
                <div class="avatar-container avatar-placeholder" v-else><el-icon class="avatar-icon"><UserFilled /></el-icon></div>
                <el-button class="avatar-upload-btn" circle size="small" @click="triggerAvatarUpload" title="上传头像"><el-icon><Camera /></el-icon></el-button>
                <input type="file" ref="avatarInputRef" style="display: none;" accept="image/*" @change="uploadAvatar">
              </div>
              <div class="mt-2"><el-tag type="success" effect="dark">现任主任</el-tag></div>
            </el-col>
            <el-col :span="8">
              <h3 class="director-name">{{ currentDirector?.personnelName || '未设置' }}</h3>
              <p class="director-title">{{ currentDirector?.title || '-' }}</p>
              <p class="director-date"><el-icon><Calendar /></el-icon> 任命日期: {{ currentDirector?.appointmentDate || '-' }}</p>
            </el-col>
            <el-col :span="12">
              <h6 class="authority-title">管理权限范围</h6>
              <div class="authority-tags" v-if="currentDirector?.authorities?.length"><span v-for="(auth, index) in currentDirector.authorities" :key="index" class="authority-tag">{{ AUTHORITY_MAP[auth] || auth }}</span></div>
              <span v-else class="text-muted">暂无权限信息</span>
            </el-col>
          </el-row>
        </div>
      </div>
      <el-row :gutter="16" class="stat-row">
        <el-col v-for="stat in statsList" :key="stat.key" :span="6">
          <div class="stat-card">
            <div class="stat-icon" :class="stat.iconClass"><el-icon><component :is="stat.icon" /></el-icon></div>
            <div class="stat-content"><div class="stat-value">{{ stat.value }}</div><div class="stat-label">{{ stat.label }}</div></div>
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20" class="main-content">
        <el-col :span="16">
          <BaseTable :data="directorTableList" :columns="TABLE_COLUMNS" :loading="loading" :total="directorTableList.length" :searchFields="SEARCH_FIELDS" :showToolbar="true" :showExport="false" :showEdit="false" :showView="false" :showDelete="false" :actionWidth="120" @search="handleSearch" @reset="handleReset">
            <template #toolbar-right>
              <el-radio-group v-model="currentFilter" size="small" @change="loadDirectors">
                <el-radio-button label="all">全部</el-radio-button><el-radio-button label="current">现任</el-radio-button><el-radio-button label="history">历史</el-radio-button>
              </el-radio-group>
            </template>
            <template #personnelName="{ row }"><div class="director-name-cell"><span class="name">{{ row.personnelName || row.name || '未知' }}</span><el-tag v-if="row.isCurrent" type="success" size="small">现任</el-tag><el-tag v-else type="info" size="small">历任</el-tag></div></template>
            <template #appointmentDate="{ row }"><span>{{ row.appointmentDate }} <span class="date-range">{{ row.endDate || row.leaveDate ? '至 ' + (row.endDate || row.leaveDate) : '至今' }}</span></span></template>
            <template #authorities="{ row }"><div class="authority-cell"><el-tag v-for="(auth, idx) in (row.authorities || []).slice(0, 2)" :key="idx" type="primary" size="small" class="authority-mini-tag">{{ AUTHORITY_MAP[auth] || auth }}</el-tag><span v-if="(row.authorities || []).length > 2" class="more-tag">+{{ row.authorities.length - 2 }}</span><span v-if="!(row.authorities || []).length" class="text-muted">-</span></div></template>
            <template #status="{ row }"><el-tag :type="row.isCurrent ? 'success' : 'info'" size="small">{{ row.isCurrent ? '在职' : (row.status === 'RESIGNED' ? '已离职' : '正常') }}</el-tag></template>
            <template #actions="{ row }"><el-button size="small" type="primary" plain @click="viewDirector(row.id)"><el-icon><View /></el-icon> 查看</el-button></template>
          </BaseTable>
        </el-col>
        <el-col :span="8">
          <el-card class="content-card mb-4" shadow="never">
            <template #header><div class="card-header"><span><el-icon><DocumentChecked /></el-icon> CNAS-CL02要求</span></div></template>
            <ul class="cnas-list"><li class="cnas-item" v-for="(item, idx) in cnasRequirements" :key="idx"><span>{{ item }}</span><el-icon class="text-success"><CircleCheck /></el-icon></li></ul>
          </el-card>
          <el-card class="content-card" shadow="never">
            <template #header><div class="card-header"><span><el-icon><InfoFilled /></el-icon> 职责说明</span></div></template>
            <div class="duty-description">
              <p class="duty-text">实验室主任是实验室质量管理的最高负责人，全面负责实验室的日常运营和质量体系的实施。</p>
              <ul class="duty-list"><li v-for="(duty, idx) in duties" :key="idx">{{ duty }}</li></ul>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    <el-dialog v-model="directorModalVisible" title="任命实验室主任" width="700px" destroy-on-close>
      <el-form ref="directorFormRef" :model="directorForm" label-position="top" :rules="formRules">
        <el-row :gutter="20">
          <el-col :span="24" class="text-center mb-4">
            <div class="avatar-upload-wrapper">
              <div class="avatar-preview" v-if="previewAvatarUrl"><el-image :src="previewAvatarUrl" fit="cover" class="preview-img" /></div>
              <div class="avatar-preview avatar-preview-placeholder" v-else><el-icon class="preview-icon"><UserFilled /></el-icon></div>
              <el-button class="avatar-preview-btn" circle type="primary" size="small" @click="triggerNewAvatarUpload"><el-icon><Camera /></el-icon></el-button>
              <input type="file" ref="newAvatarInputRef" style="display: none;" accept="image/*" @change="previewNewAvatar">
            </div>
            <p class="avatar-hint">点击相机上传头像</p>
          </el-col>
          <el-col :span="12"><el-form-item label="人员" prop="personnelId"><el-select v-model="directorForm.personnelId" placeholder="选择人员" style="width: 100%"><el-option v-for="p in personnelOptions" :key="p.id" :label="`${p.name} - ${p.position || '无职位'}`" :value="p.id" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="任命日期" prop="appointmentDate"><el-date-picker v-model="directorForm.appointmentDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="管理权限范围" prop="authorities"><el-checkbox-group v-model="directorForm.authorities"><el-row :gutter="10"><el-col :span="8" v-for="(auth, idx) in AUTHORITY_OPTIONS" :key="idx"><el-checkbox :label="auth.value">{{ auth.label }}</el-checkbox></el-col></el-row></el-checkbox-group></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="专业背景"><el-input v-model="directorForm.professionalBackground" type="textarea" :rows="2" placeholder="专业资格、工作经历等" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="管理范围"><el-input v-model="directorForm.managementScope" type="textarea" :rows="2" placeholder="管理的部门业务范围" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="职责描述"><el-input v-model="directorForm.responsibilities" type="textarea" :rows="3" placeholder="具体职责说明" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item><el-checkbox v-model="directorForm.isCurrent" :true-label="1" :false-label="0">设为现任主任</el-checkbox></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="directorModalVisible = false">取消</el-button><el-button type="primary" @click="saveDirector" :loading="saving"><el-icon><Check /></el-icon> 确认任命</el-button></template>
    </el-dialog>
    <el-dialog v-model="detailModalVisible" title="主任详情" width="600px">
      <el-row :gutter="20" class="detail-content">
        <el-col :span="12" v-for="(item, idx) in detailItems" :key="idx">
          <div class="detail-item">
            <label class="detail-label">{{ item.label }}</label>
            <p class="detail-value" v-if="item.key !== 'status' && item.key !== 'authorities'">{{ item.value }}</p>
            <p class="detail-value" v-else-if="item.key === 'status'"><el-tag v-if="currentDetail?.isCurrent" type="success">现任</el-tag><el-tag v-else type="info">历任</el-tag></p>
            <div class="detail-tags" v-else-if="item.key === 'authorities' && currentDetail?.authorities?.length"><el-tag v-for="(auth, index) in currentDetail.authorities" :key="index" type="primary" class="detail-tag">{{ AUTHORITY_MAP[auth] || auth }}</el-tag></div>
            <span v-else class="text-muted">暂无权限信息</span>
          </div>
        </el-col>
      </el-row>
      <template #footer><el-button @click="detailModalVisible = false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import BaseTable from '@/components/BaseTable/index.vue'
import { UserFilled, ArrowLeft, Plus, DocumentChecked, Camera, Calendar, View, InfoFilled, CircleCheck, Check } from '@element-plus/icons-vue'

// Composables
import {
  useMockData,
  useDirectorData,
  useDirectorForm,
  useDirectorDetail,
  useAvatarUpload
} from './composables'

// Utils
import { AUTHORITY_MAP, AUTHORITY_OPTIONS, TABLE_COLUMNS, SEARCH_FIELDS } from './utils/constants'

// ===== Mock 数据管理 =====
const {
  personnelOptions,
  loadCurrentDirector,
  saveCurrentDirector,
  loadDirectorHistory,
  saveDirectorHistory
} = useMockData()

// ===== 主任数据管理 =====
const {
  loading,
  currentDirector,
  directorList,
  directorTableList,
  currentFilter,
  statsList,
  cnasRequirements,
  duties,
  initData,
  loadDirectors,
  handleSearch,
  handleReset
} = useDirectorData(
  loadCurrentDirector,
  loadDirectorHistory,
  saveCurrentDirector,
  saveDirectorHistory
)

// ===== 表单管理 =====
const {
  directorModalVisible,
  saving,
  previewAvatarUrl,
  directorFormRef,
  directorForm,
  formRules,
  showDirectorModal,
  previewNewAvatar,
  saveDirector
} = useDirectorForm(
  personnelOptions.value,
  () => currentDirector.value,
  (d) => { currentDirector.value = d; saveCurrentDirector(d) },
  (fn) => fn(directorList.value),
  () => { loadDirectors(); initData() }
)

// ===== 详情管理 =====
const {
  detailModalVisible,
  currentDetail,
  detailItems,
  viewDirector
} = useDirectorDetail(
  () => directorList.value,
  () => currentDirector.value
)

// ===== 头像上传 =====
const {
  avatarInputRef,
  newAvatarInputRef,
  triggerAvatarUpload,
  triggerNewAvatarUpload,
  uploadAvatar
} = useAvatarUpload(
  () => currentDirector.value,
  (d) => { currentDirector.value = d; saveCurrentDirector(d) }
)

// ===== 初始化 =====
onMounted(initData)
</script>

<style scoped lang="scss">
$p: var(--medical-blue);
.lab-director-page { min-height: 100vh; background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%); }
.page-header { background: linear-gradient(135deg, $p 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%); color: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.3); position: relative; overflow: hidden;
  &::before { content: ''; position: absolute; top: -50%; right: -10%; width: 400px; height: 400px; background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%); border-radius: 50%; pointer-events: none; }
  .header-left { position: relative; z-index: 1; h3 { margin: 0; font-weight: 600; font-size: 1.6rem; display: flex; align-items: center; gap: 10px; } p { margin: 0.5rem 0 0; opacity: 0.95; font-size: 0.95rem; } }
  .header-icon { font-size: 1.6rem; }
  .header-actions { display: flex; gap: 12px; position: relative; z-index: 1;
    .btn-outline-light { background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.4); color: white; &:hover { background: rgba(255,255,255,0.9); color: $p; } }
    .btn-primary-custom { background: white; color: $p; border: none; font-weight: 600; box-shadow: 0 4px 12px rgba(0,0,0,0.15); &:hover { transform: translateY(-2px); } }
  }
}
.cnas-notice { padding: 16px 24px 0; .cnas-title { font-weight: 600; color: $p; } .cnas-content { color: #4a5568; font-size: 13px; } :deep(.el-alert) { background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.08) 0%, rgba(var(--medical-blue-light-rgb), 0.08) 100%); border: 1px solid rgba(var(--medical-blue-rgb), 0.15); } }
.content-wrapper { padding: 20px 24px; }
.current-director-section { margin-bottom: 24px; .current-director-card { background: linear-gradient(135deg, $p 0%, var(--medical-blue-light) 100%); color: white; border-radius: 16px; padding: 24px; box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.25); position: relative; overflow: hidden;
    &::before { content: ''; position: absolute; top: -50%; right: -10%; width: 300px; height: 300px; background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%); border-radius: 50%; }
  }
  .avatar-wrapper { position: relative; display: inline-block;
    .avatar-container { width: 100px; height: 100px; border-radius: 50%; overflow: hidden; background: rgba(255,255,255,0.25); display: flex; align-items: center; justify-content: center;
      &.avatar-placeholder .avatar-icon { font-size: 48px; color: rgba(255,255,255,0.8); }
      .avatar-img { width: 100%; height: 100%; object-fit: cover; }
    }
    .avatar-upload-btn { position: absolute; bottom: 0; right: 0; width: 28px; height: 28px; padding: 0; z-index: 10; }
  }
  .mt-2 { margin-top: 8px; }
  .director-name { font-size: 24px; font-weight: 600; margin: 0 0 8px; }
  .director-title { opacity: 0.75; margin: 0 0 8px; font-size: 14px; }
  .director-date { margin: 0; font-size: 14px; display: flex; align-items: center; gap: 4px; }
  .authority-title { font-size: 14px; margin: 0 0 12px; font-weight: 500; }
  .authority-tags { display: flex; flex-wrap: wrap; gap: 8px; .authority-tag { background: rgba(255,255,255,0.2); border-radius: 20px; padding: 4px 12px; font-size: 13px; } }
  .text-muted { opacity: 0.6; }
}
.text-center { text-align: center; }
.stat-row { margin-bottom: 20px;
  .stat-card { background: white; border-radius: 16px; padding: 1.5rem; display: flex; align-items: center; gap: 12px; border: 1px solid rgba(var(--medical-blue-rgb), 0.08); box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.06); transition: all 0.3s ease; position: relative; overflow: hidden;
    &::before { content: ''; position: absolute; top: 0; left: 0; width: 100%; height: 4px; background: linear-gradient(90deg, $p 0%, var(--medical-blue-light) 100%); }
    &:hover { border-color: rgba(var(--medical-blue-rgb), 0.15); box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.12); transform: translateY(-4px); }
    .stat-icon { width: 48px; height: 48px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 24px;
      &.blue { background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%); color: $p; }
      &.green { background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); color: #00b894; }
      &.purple { background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%); color: #7c3aed; }
      &.orange { background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%); color: #f59e0b; }
    }
    .stat-content { .stat-value { font-size: 2.2rem; font-weight: 700; background: linear-gradient(135deg, $p 0%, var(--medical-blue-light) 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; } .stat-label { color: #64748b; font-size: 0.875rem; margin-top: 0.25rem; } }
  }
}
.main-content {
  .content-card { border-radius: 16px; border: 1px solid rgba(var(--medical-blue-rgb), 0.08); box-shadow: 0 4px 16px rgba(var(--medical-blue-rgb), 0.05);
    :deep(.el-card__header) { background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%); padding: 12px 16px; border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.1); border-radius: 16px 16px 0 0; }
    .card-header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; color: $p;
      .el-icon { margin-right: 4px; color: var(--medical-blue-light); }
    }
  }
}
.director-name-cell { display: flex; align-items: center; gap: 8px; .name { font-weight: 500; } }
.authority-cell { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; .authority-mini-tag { margin-right: 0; } .more-tag { font-size: 12px; color: #6b7280; } }
.date-range { color: #6b7280; font-size: 12px; margin-left: 4px; }
.cnas-list { list-style: none; padding: 0; margin: 0;
  .cnas-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.08); font-size: 13px; color: #374151;
    &:last-child { border-bottom: none; }
    .text-success { color: #00b894; }
  }
}
.avatar-upload-wrapper { position: relative; display: inline-block;
  .avatar-preview { width: 120px; height: 120px; border-radius: 50%; overflow: hidden; border: 2px dashed #dee2e6; display: flex; align-items: center; justify-content: center; background: #f8f9fa;
    &.avatar-preview-placeholder .preview-icon { font-size: 48px; color: #9ca3af; }
    .preview-img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
    &:has(img) { border: 2px solid #28a745; }
  }
  .avatar-preview-btn { position: absolute; bottom: 0; right: 0; width: 32px; height: 32px; padding: 0; z-index: 10; }
}
.avatar-hint { color: #6b7280; font-size: 12px; margin: 8px 0 0; }
.detail-content { .detail-item { margin-bottom: 16px; .detail-label { font-size: 12px; color: #6b7280; margin-bottom: 4px; display: block; } .detail-value { font-size: 14px; color: #1a202c; margin: 0; font-weight: 500; } .detail-tags { display: flex; flex-wrap: wrap; gap: 8px; .detail-tag { margin-right: 0; } } } }
:deep(.el-dialog__header) { background: linear-gradient(135deg, $p 0%, var(--medical-blue-light) 100%); color: white; padding: 16px 20px; margin-right: 0; .el-dialog__title { color: white; font-weight: 600; } }
:deep(.el-dialog__headerbtn .el-dialog__close) { color: white; }
:deep(.el-dialog__footer) { border-top: 1px solid rgba(var(--medical-blue-rgb), 0.1); padding: 12px 20px; }
:deep(.el-button--primary) { background: linear-gradient(135deg, $p 0%, var(--medical-blue-light) 100%); border: none; box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.3); &:hover { background: linear-gradient(135deg, #005a8d 0%, $p 100%); } }
.mb-4 { margin-bottom: 16px; }
.duty-description { .duty-text { color: #4b5563; font-size: 13px; line-height: 1.6; margin-bottom: 12px; } .duty-list { margin: 0; padding-left: 16px; color: #4b5563; font-size: 13px; li { margin-bottom: 6px; line-height: 1.5; } } }
</style>
