<template>
  <div class="license-preview-panel">
    <div class="preview-header">
      <el-icon size="24" color="#0077b6"><Key /></el-icon>
      <span>系统授权状态</span>
    </div>
    
    <!-- 未激活状态 -->
    <div v-if="!hasLicense" class="license-status no-license">
      <el-empty description="尚未激活">
        <template #default>
          <p class="text-secondary">您可以申请试用或输入授权密钥</p>
          <div class="trial-options mt-4">
            <h5>选择试用时长</h5>
            <el-radio-group v-model="trialDays" size="large">
              <el-radio-button :label="3">3天体验</el-radio-button>
              <el-radio-button :label="7">7天试用</el-radio-button>
              <el-radio-button :label="30">30天完整</el-radio-button>
            </el-radio-group>
            <el-button type="primary" class="mt-3 w-100" @click="startTrial">
              立即开始试用
            </el-button>
          </div>
          <el-divider>或</el-divider>
          <el-button plain @click="showActivate = true">
            输入授权密钥激活
          </el-button>
        </template>
      </el-empty>
    </div>
    
    <!-- 已激活状态 -->
    <div v-else class="license-status active">
      <div class="status-badge" :class="licenseStatusClass">
        <el-icon size="20"><Check /></el-icon>
        <span>{{ licenseTypeDesc }}</span>
      </div>
      
      <div class="time-info">
        <div class="time-item">
          <span class="label">剩余时间</span>
          <span class="value" :class="{ 'text-danger': isExpiring }">
            {{ remainingDays }} 天
          </span>
        </div>
        <div class="time-item">
          <span class="label">到期日期</span>
          <span class="value">{{ expireDate }}</span>
        </div>
      </div>
      
      <el-progress 
        :percentage="usagePercent" 
        :status="progressStatus"
        :stroke-width="8"
        class="mt-3"
      />
      
      <div class="feature-preview mt-4">
        <h5>可用功能预览</h5>
        <div class="feature-tags">
          <el-tag 
            v-for="feature in availableFeatures" 
            :key="feature.code"
            :type="feature.enabled ? 'success' : 'info'"
            size="small"
            class="feature-tag"
          >
            <el-icon v-if="feature.enabled"><Check /></el-icon>
            <el-icon v-else><Lock /></el-icon>
            {{ feature.name }}
          </el-tag>
        </div>
      </div>
    </div>
    
    <!-- 激活对话框 -->
    <el-dialog v-model="showActivate" title="激活系统" width="400px">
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
        <el-button @click="showActivate = false">取消</el-button>
        <el-button type="primary" @click="activate">激活</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Key, Check, Lock } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const props = defineProps<{
  hasLicense: boolean
  licenseType?: string
  licenseTypeDesc?: string
  remainingDays?: number
  totalDays?: number
  expireDate?: string
  availableFeatures?: { code: string; name: string; enabled: boolean }[]
}>()

const emit = defineEmits<{
  startTrial: [days: number]
  activate: [key: string, name: string]
}>()

const trialDays = ref(7)
const showActivate = ref(false)
const activateForm = ref({ licenseKey: '', hospitalName: '' })

const isExpiring = computed(() => (props.remainingDays || 0) <= 7)

const licenseStatusClass = computed(() => {
  if (!props.hasLicense) return ''
  if (isExpiring.value) return 'warning'
  return 'success'
})

const usagePercent = computed(() => {
  if (!props.totalDays || !props.remainingDays) return 0
  return Math.round((props.remainingDays / props.totalDays) * 100)
})

const progressStatus = computed(() => {
  if (isExpiring.value) return 'exception'
  if (usagePercent.value < 20) return 'warning'
  return 'success'
})

const startTrial = () => {
  emit('startTrial', trialDays.value)
}

const activate = () => {
  if (!activateForm.value.licenseKey) {
    ElMessage.warning('请输入授权密钥')
    return
  }
  emit('activate', activateForm.value.licenseKey, activateForm.value.hospitalName)
  showActivate.value = false
}
</script>

<style scoped lang="scss">
.license-preview-panel {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  
  .preview-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
    font-weight: 600;
    color: #1f2937;
  }
  
  .license-status {
    &.no-license {
      text-align: center;
      
      .trial-options {
        h5 {
          margin-bottom: 0.75rem;
          color: #4b5563;
        }
      }
    }
    
    &.active {
      .status-badge {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border-radius: 20px;
        font-weight: 600;
        
        &.success {
          background: #d1fae5;
          color: #065f46;
        }
        
        &.warning {
          background: #fef3c7;
          color: #92400e;
        }
      }
      
      .time-info {
        display: flex;
        justify-content: space-around;
        margin-top: 1rem;
        padding: 1rem;
        background: #f9fafb;
        border-radius: 8px;
        
        .time-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          
          .label {
            font-size: 0.75rem;
            color: #6b7280;
          }
          
          .value {
            font-size: 1.25rem;
            font-weight: 600;
            color: #1f2937;
            
            &.text-danger {
              color: #dc2626;
            }
          }
        }
      }
      
      .feature-preview {
        h5 {
          margin-bottom: 0.75rem;
          color: #374151;
        }
        
        .feature-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          
          .feature-tag {
            display: flex;
            align-items: center;
            gap: 0.25rem;
          }
        }
      }
    }
  }
}
</style>
