<template>
  <div class="lab-director-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><UserFilled /></el-icon>实验室主任管理</h3>
        <p>CNAS-CL02:2023 Clause 5.2 - 实验室主任任命与职责</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()" class="btn-outline-light">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="showDirectorModal" class="btn-primary-custom">
          <el-icon><Plus /></el-icon> 任命新主任
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #title>
          <span class="cnas-title">CNAS-CL02:2023 条款 5.2 - 人员管理</span>
        </template>
        <template #default>
          <span class="cnas-content">实验室应任命一名实验室主任，负责实验室的整体管理，确保质量方针的实施和资源的合理配置。</span>
        </template>
      </el-alert>
    </div>

    <!-- 主内容区 -->
    <div class="content-wrapper">
      <!-- 现任主任卡片 -->
      <div class="current-director-section">
        <div class="current-director-card">
          <el-row :gutter="20" align="middle">
            <el-col :span="4" class="text-center">
              <div class="avatar-wrapper">
                <div class="avatar-container" v-if="currentDirector?.avatar">
                  <el-image 
                    :src="currentDirector.avatar" 
                    fit="cover"
                    class="avatar-img"
                  />
                </div>
                <div class="avatar-container avatar-placeholder" v-else>
                  <el-icon class="avatar-icon"><UserFilled /></el-icon>
                </div>
                <el-button 
                  class="avatar-upload-btn" 
                  circle
                  size="small"
                  @click="triggerAvatarUpload"
                  title="上传头像"
                >
                  <el-icon><Camera /></el-icon>
                </el-button>
                <input 
                  type="file" 
                  ref="avatarInputRef"
                  style="display: none;" 
                  accept="image/*" 
                  @change="uploadAvatar"
                >
              </div>
              <div class="mt-2">
                <el-tag type="success" effect="dark">现任主任</el-tag>
              </div>
            </el-col>
            <el-col :span="8">
              <h3 class="director-name">{{ currentDirector?.personnelName || '未设置' }}</h3>
              <p class="director-title">{{ currentDirector?.title || '-' }}</p>
              <p class="director-date">
                <el-icon><Calendar /></el-icon> 任命日期: {{ currentDirector?.appointmentDate || '-' }}
              </p>
            </el-col>
            <el-col :span="12">
              <h6 class="authority-title">管理权限范围</h6>
              <div class="authority-tags" v-if="currentDirector?.authorities?.length">
                <span 
                  v-for="(auth, index) in currentDirector.authorities" 
                  :key="index"
                  class="authority-tag"
                >
                  {{ getAuthorityName(auth) }}
                </span>
              </div>
              <span v-else class="text-muted">暂无权限信息</span>
            </el-col>
          </el-row>
        </div>
      </div>

      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon blue">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statTotalDirectors }}</div>
              <div class="stat-label">历任主任人数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon green">
              <el-icon><Timer /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ statCurrentTerm }}</div>
              <div class="stat-label">现任任期</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon purple">
              <el-icon><Checked /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ cnasComplianceRate }}%</div>
              <div class="stat-label">CNAS合规率</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon orange">
              <el-icon><DocumentChecked /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ appointmentCount }}</div>
              <div class="stat-label">任命文件数</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 下方内容区 -->
      <el-row :gutter="20" class="main-content">
        <!-- 历史任命记录 -->
        <el-col :span="16">
          <el-card class="content-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span><el-icon><Clock /></el-icon> 历史任命记录</span>
                <el-radio-group v-model="currentFilter" size="small" @change="loadDirectors">
                  <el-radio-button label="all">全部</el-radio-button>
                  <el-radio-button label="current">现任</el-radio-button>
                  <el-radio-button label="history">历史</el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <div class="timeline-wrapper">
              <div class="director-timeline">
                <div 
                  v-for="director in directorList" 
                  :key="director.id"
                  class="timeline-item"
                  :class="{ current: director.isCurrent }"
                >
                  <el-card 
                    :class="director.isCurrent ? 'border-success' : 'border-default'"
                    shadow="hover"
                  >
                    <div class="timeline-content">
                      <div class="timeline-info">
                        <h6 class="timeline-title">
                          {{ director.personnelName || '未知' }}
                          <el-tag v-if="director.isCurrent" type="success" size="small">现任</el-tag>
                          <el-tag v-else type="info" size="small">历任</el-tag>
                        </h6>
                        <p class="timeline-date">
                          <el-icon><Calendar /></el-icon> 
                          {{ director.appointmentDate }} 
                          {{ director.endDate || director.leaveDate ? '至' + (director.endDate || director.leaveDate) : '至今' }}
                        </p>
                        <p class="timeline-position">{{ director.title || '实验室主任' }}</p>
                      </div>
                      <el-button 
                        size="small" 
                        type="primary" 
                        plain
                        @click="viewDirector(director.id)"
                      >
                        <el-icon><View /></el-icon> 查看
                      </el-button>
                    </div>
                  </el-card>
                </div>
                <el-empty v-if="!directorList.length" description="暂无任命记录" />
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 侧边信息 -->
        <el-col :span="8">
          <!-- CNAS要求 -->
          <el-card class="content-card mb-4" shadow="never">
            <template #header>
              <div class="card-header">
                <span><el-icon><DocumentChecked /></el-icon> CNAS-CL02要求</span>
              </div>
            </template>
            <ul class="cnas-list">
              <li class="cnas-item">
                <span>负责实验室整体管理</span>
                <el-icon class="text-success"><CircleCheck /></el-icon>
              </li>
              <li class="cnas-item">
                <span>确保质量方针实施</span>
                <el-icon class="text-success"><CircleCheck /></el-icon>
              </li>
              <li class="cnas-item">
                <span>资源配置决策权</span>
                <el-icon class="text-success"><CircleCheck /></el-icon>
              </li>
              <li class="cnas-item">
                <span>与利益相关方沟通</span>
                <el-icon class="text-success"><CircleCheck /></el-icon>
              </li>
            </ul>
          </el-card>

          <!-- 职责说明 -->
          <el-card class="content-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span><el-icon><InfoFilled /></el-icon> 职责说明</span>
              </div>
            </template>
            <div class="duty-description">
              <p class="duty-text">实验室主任是实验室质量管理的最高负责人，全面负责实验室的日常运营和质量体系的实施。</p>
              <ul class="duty-list">
                <li>制定质量方针和目标</li>
                <li>组织管理体系评审</li>
                <li>确保资源合理配置</li>
                <li>维护客户利益关系</li>
              </ul>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 任命主任对话框 -->
    <el-dialog
      v-model="directorModalVisible"
      title="任命实验室主任"
      width="700px"
      destroy-on-close
    >
      <el-form 
        ref="directorFormRef"
        :model="directorForm"
        label-position="top"
        :rules="formRules"
      >
        <el-row :gutter="20">
          <!-- 头像上传 -->
          <el-col :span="24" class="text-center mb-4">
            <div class="avatar-upload-wrapper">
              <div class="avatar-preview" v-if="previewAvatarUrl">
                <el-image :src="previewAvatarUrl" fit="cover" class="preview-img" />
              </div>
              <div class="avatar-preview avatar-preview-placeholder" v-else>
                <el-icon class="preview-icon"><UserFilled /></el-icon>
              </div>
              <el-button 
                class="avatar-preview-btn" 
                circle
                type="primary"
                size="small"
                @click="triggerNewAvatarUpload"
              >
                <el-icon><Camera /></el-icon>
              </el-button>
              <input 
                type="file" 
                ref="newAvatarInputRef"
                style="display: none;" 
                accept="image/*" 
                @change="previewNewAvatar"
              >
            </div>
            <p class="avatar-hint">点击相机上传头像</p>
          </el-col>

          <el-col :span="12">
            <el-form-item label="人员" prop="personnelId">
              <el-select 
                v-model="directorForm.personnelId" 
                placeholder="选择人员"
                style="width: 100%"
              >
                <el-option
                  v-for="p in personnelOptions"
                  :key="p.id"
                  :label="`${p.name} - ${p.position || '无职位'}`"
                  :value="p.id"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item label="任命日期" prop="appointmentDate">
              <el-date-picker
                v-model="directorForm.appointmentDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="管理权限范围" prop="authorities">
              <el-checkbox-group v-model="directorForm.authorities">
                <el-row :gutter="10">
                  <el-col :span="8">
                    <el-checkbox label="FULL_MANAGEMENT">全面管理权</el-checkbox>
                  </el-col>
                  <el-col :span="8">
                    <el-checkbox label="QUALITY_DECISION">质量决策权</el-checkbox>
                  </el-col>
                  <el-col :span="8">
                    <el-checkbox label="RESOURCE_ALLOCATION">资源配置权</el-checkbox>
                  </el-col>
                  <el-col :span="8">
                    <el-checkbox label="PERSONNEL_APPOINTMENT">人员任免权</el-checkbox>
                  </el-col>
                  <el-col :span="8">
                    <el-checkbox label="EXTERNAL_COMMUNICATION">对外沟通权</el-checkbox>
                  </el-col>
                </el-row>
              </el-checkbox-group>
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="专业背景">
              <el-input
                v-model="directorForm.professionalBackground"
                type="textarea"
                :rows="2"
                placeholder="专业资格、工作经历等"
              />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="管理范围">
              <el-input
                v-model="directorForm.managementScope"
                type="textarea"
                :rows="2"
                placeholder="管理的部门业务范围"
              />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item label="职责描述">
              <el-input
                v-model="directorForm.responsibilities"
                type="textarea"
                :rows="3"
                placeholder="具体职责说明"
              />
            </el-form-item>
          </el-col>

          <el-col :span="24">
            <el-form-item>
              <el-checkbox v-model="directorForm.isCurrent" :true-label="1" :false-label="0">
                设为现任主任
              </el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="directorModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDirector" :loading="saving">
          <el-icon><Check /></el-icon> 确认任命
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="detailModalVisible"
      title="主任详情"
      width="600px"
    >
      <el-row :gutter="20" class="detail-content">
        <el-col :span="12">
          <div class="detail-item">
            <label class="detail-label">姓名</label>
            <p class="detail-value">{{ currentDetail?.personnelName || currentDetail?.name || '未知' }}</p>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="detail-item">
            <label class="detail-label">职位</label>
            <p class="detail-value">{{ currentDetail?.position || '-' }}</p>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="detail-item">
            <label class="detail-label">部门</label>
            <p class="detail-value">{{ currentDetail?.department || '-' }}</p>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="detail-item">
            <label class="detail-label">任期状态</label>
            <p class="detail-value">
              <el-tag v-if="currentDetail?.isCurrent" type="success">现任</el-tag>
              <el-tag v-else type="info">历任</el-tag>
            </p>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="detail-item">
            <label class="detail-label">任命日期</label>
            <p class="detail-value">{{ currentDetail?.appointmentDate || '-' }}</p>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="detail-item">
            <label class="detail-label">离任日期</label>
            <p class="detail-value">{{ currentDetail?.endDate || currentDetail?.leaveDate || (currentDetail?.isCurrent ? '至今' : '-') }}</p>
          </div>
        </el-col>
        <el-col :span="24">
          <div class="detail-item">
            <label class="detail-label">权限范围</label>
            <div class="detail-tags" v-if="currentDetail?.authorities?.length">
              <el-tag 
                v-for="(auth, index) in currentDetail.authorities" 
                :key="index"
                type="primary"
                class="detail-tag"
              >
                {{ getAuthorityName(auth) }}
              </el-tag>
            </div>
            <span v-else class="text-muted">暂无权限信息</span>
          </div>
        </el-col>
        <el-col :span="24">
          <div class="detail-item">
            <label class="detail-label">专业背景</label>
            <p class="detail-value">{{ currentDetail?.professionalBackground || '-' }}</p>
          </div>
        </el-col>
        <el-col :span="24">
          <div class="detail-item">
            <label class="detail-label">管理范围</label>
            <p class="detail-value">{{ currentDetail?.managementScope || '-' }}</p>
          </div>
        </el-col>
        <el-col :span="24">
          <div class="detail-item">
            <label class="detail-label">职责描述</label>
            <p class="detail-value">{{ currentDetail?.responsibilities || '-' }}</p>
          </div>
        </el-col>
      </el-row>
      <template #footer>
        <el-button @click="detailModalVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { UserFilled, ArrowLeft, Plus, User, View, InfoFilled } from '@element-plus/icons-vue'
// 接口定义
interface Personnel {
  id: number
  name: string
  position?: string
  department?: string

}
interface Director {
  id: number
  personnelId: number
  personnelName?: string
  name?: string
  title?: string
  position?: string
  department?: string
  appointmentDate?: string
  endDate?: string
  leaveDate?: string
  resignationDate?: string
  appointmentNo?: string
  authorities: string[]
  professionalBackground?: string
  managementScope?: string
  responsibilities?: string
  isCurrent: boolean
  status?: string
  avatar?: string
}

interface DirectorForm {
  personnelId?: number
  appointmentDate?: string
  authorities: string[]
  professionalBackground?: string
  managementScope?: string
  responsibilities?: string
  isCurrent: number
  title: string
}

// 常量
const USE_MOCK = true
const authorityMap: Record<string, string> = {
  'FULL_MANAGEMENT': '全面管理权',
  'QUALITY_DECISION': '质量决策权',
  'RESOURCE_ALLOCATION': '资源配置权',
  'PERSONNEL_APPOINTMENT': '人员任免权',
  'EXTERNAL_COMMUNICATION': '对外沟通权'
}

// Mock 数据
const mockPersonnel: Personnel[] = [
  { id: 1, name: '张主任', position: '主任医师', department: '病理科' },
  { id: 2, name: '李副主任', position: '副主任医师', department: '病理科' },
  { id: 3, name: '王医生', position: '主治医师', department: '诊断组' },
  { id: 4, name: '刘技师', position: '主管技师', department: '技术组' },
  { id: 5, name: '周质控', position: '质控员', department: '质量管理组' }
]

// Refs
const avatarInputRef = ref<HTMLInputElement>()
const newAvatarInputRef = ref<HTMLInputElement>()
const directorFormRef = ref()

// State
const currentDirector = ref<Director | null>(null)
const directorList = ref<Director[]>([])
const personnelOptions = ref<Personnel[]>(mockPersonnel)
const currentFilter = ref('all')
const directorModalVisible = ref(false)
const detailModalVisible = ref(false)
const currentDetail = ref<Director | null>(null)
const saving = ref(false)
const previewAvatarUrl = ref('')
const currentAvatarData = ref('')

const cnasComplianceRate = ref(100)
const appointmentCount = ref(0)

// 表单数据
const directorForm = reactive<DirectorForm>({
  personnelId: undefined,
  appointmentDate: new Date().toISOString().split('T')[0],
  authorities: [],
  professionalBackground: '',
  managementScope: '',
  responsibilities: '',
  isCurrent: 1,
  title: '实验室主任'
})

// 表单校验规则
const formRules = {
  personnelId: [
    { required: true, message: '请选择人员', trigger: 'change' }
  ],
  appointmentDate: [
    { required: true, message: '请选择任命日期', trigger: 'change' }
  ],
  authorities: [
    { required: true, message: '请选择管理权限范围', trigger: 'change' }
  ]
}

// Computed
const statTotalDirectors = computed(() => directorList.value.length)

const statCurrentTerm = computed(() => {
  if (!currentDirector.value?.appointmentDate) return '-'
  const start = new Date(currentDirector.value.appointmentDate)
  const now = new Date()
  const days = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return days > 365 ? `${Math.floor(days / 365)}年${days % 365}天` : `${days}天`
})

// Methods
const getAuthorityName = (auth: string): string => {
  return authorityMap[auth] || auth
}

const initMockData = () => {
  const savedHistory = localStorage.getItem('mockDirectorHistory')
  if (savedHistory) {
    directorList.value = JSON.parse(savedHistory)
  } else {
    directorList.value = [
      {
        id: 1,
        personnelId: 2,
        personnelName: '李副主任',
        title: '实验室主任',
        appointmentDate: '2019-01-01',
        resignationDate: '2023-12-31',
        appointmentNo: '院字2019第001号',
        authorities: ['FULL_MANAGEMENT', 'QUALITY_DECISION', 'PERSONNEL_APPOINTMENT'],
        isCurrent: false,
        status: 'RESIGNED'
      }
    ]
    localStorage.setItem('mockDirectorHistory', JSON.stringify(directorList.value))
  }

  const savedCurrent = localStorage.getItem('mockCurrentDirector')
  if (savedCurrent) {
    currentDirector.value = JSON.parse(savedCurrent)
  } else {
    currentDirector.value = {
      id: 2,
      personnelId: 1,
      personnelName: '张主任',
      title: '实验室主任',
      appointmentDate: '2024-01-01',
      appointmentNo: '院字2024第001号',
      authorities: ['FULL_MANAGEMENT', 'QUALITY_DECISION', 'PERSONNEL_APPOINTMENT'],
      avatar: '',
      isCurrent: true,
      status: 'ACTIVE'
    }
    localStorage.setItem('mockCurrentDirector', JSON.stringify(currentDirector.value))
  }
  appointmentCount.value = directorList.value.length + (currentDirector.value ? 1 : 0)
}

const loadCurrentDirector = async () => {
  if (USE_MOCK) {
    // Mock数据已在initMockData中加载
    return
  }
  
  try {
    const response = await fetch('http://localhost:8082/api/organization/lab-directors/current', {
      credentials: 'include'
    })
    const data = await response.json()
    
    if (data.code === 0 && data.data) {
      currentDirector.value = data.data
    }
  } catch (error) {
    console.error('加载现任主任失败:', error)
  }
}

const loadDirectors = async () => {
  if (USE_MOCK) {
    const savedHistory = localStorage.getItem('mockDirectorHistory')
    let allDirectors: Director[] = savedHistory ? JSON.parse(savedHistory) : []
    
    let filtered = [...allDirectors]
    
    if (currentFilter.value === 'current') {
      filtered = filtered.filter(d => d.isCurrent)
    } else if (currentFilter.value === 'history') {
      filtered = filtered.filter(d => !d.isCurrent)
    }
    
    // 按日期排序
    filtered.sort((a, b) => new Date(b.appointmentDate || 0).getTime() - new Date(a.appointmentDate || 0).getTime())
    
    directorList.value = filtered
    return
  }
  
  try {
    const response = await fetch('http://localhost:8082/api/organization/lab-directors', {
      credentials: 'include'
    })
    const data = await response.json()
    
    if (data.code === 0) {
      let filtered = data.data
      if (currentFilter.value === 'current') {
        filtered = filtered.filter((d: Director) => d.isCurrent)
      } else if (currentFilter.value === 'history') {
        filtered = filtered.filter((d: Director) => !d.isCurrent)
      }
      directorList.value = filtered
    }
  } catch (error) {
    console.error('加载主任列表失败:', error)
  }
}

const loadPersonnelOptions = async () => {
  if (USE_MOCK) {
    personnelOptions.value = mockPersonnel
    return
  }
  
  try {
    const response = await fetch('http://localhost:8082/api/personnel', {
      credentials: 'include'
    })
    const data = await response.json()
    
    if (data.code === 0) {
      personnelOptions.value = data.data.content
    }
  } catch (error) {
    console.error('加载人员列表失败:', error)
  }
}

const triggerAvatarUpload = () => {
  avatarInputRef.value?.click()
}

const triggerNewAvatarUpload = () => {
  newAvatarInputRef.value?.click()
}

const uploadAvatar = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files[0]) {
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      if (USE_MOCK && currentDirector.value) {
        currentDirector.value.avatar = result
        localStorage.setItem('mockCurrentDirector', JSON.stringify(currentDirector.value))
        ElMessage.success('头像上传成功')
      }
    }
    reader.readAsDataURL(input.files[0])
  }
}

const previewNewAvatar = (event: Event) => {
  const input = event.target as HTMLInputElement
  if (input.files && input.files[0]) {
    const reader = new FileReader()
    reader.onload = (e) => {
      previewAvatarUrl.value = e.target?.result as string
      currentAvatarData.value = previewAvatarUrl.value
    }
    reader.readAsDataURL(input.files[0])
  }
}

const showDirectorModal = () => {
  // 重置表单
  directorForm.personnelId = undefined
  directorForm.appointmentDate = new Date().toISOString().split('T')[0]
  directorForm.authorities = []
  directorForm.professionalBackground = ''
  directorForm.managementScope = ''
  directorForm.responsibilities = ''
  directorForm.isCurrent = 1
  previewAvatarUrl.value = ''
  currentAvatarData.value = ''
  
  directorModalVisible.value = true
}

const saveDirector = async () => {
  const valid = await directorFormRef.value?.validate().catch(() => false)
  if (!valid) return

  saving.value = true

  if (USE_MOCK) {
    const person = mockPersonnel.find(p => p.id === directorForm.personnelId)
    if (!person) {
      ElMessage.error('未找到选择的人员')
      saving.value = false
      return
    }

    // 如果是当前主任，取消之前的当前主任
    if (directorForm.isCurrent && currentDirector.value) {
      const prevDirector = directorList.value.find(d => d.isCurrent)
      if (prevDirector) {
        prevDirector.isCurrent = false
        prevDirector.leaveDate = directorForm.appointmentDate
      }
    }

    // 创建新记录
    const newDirector: Director = {
      id: Date.now(),
      personnelId: directorForm.personnelId!,
      personnelName: person.name,
      title: directorForm.title,
      position: person.position,
      department: person.department,
      appointmentDate: directorForm.appointmentDate,
      authorities: directorForm.authorities,
      professionalBackground: directorForm.professionalBackground,
      managementScope: directorForm.managementScope,
      responsibilities: directorForm.responsibilities,
      isCurrent: directorForm.isCurrent === 1,
      avatar: currentAvatarData.value
    }

    directorList.value.push(newDirector)

    if (directorForm.isCurrent) {
      currentDirector.value = newDirector
      localStorage.setItem('mockCurrentDirector', JSON.stringify(currentDirector.value))
    }

    localStorage.setItem('mockDirectorHistory', JSON.stringify(directorList.value))
    appointmentCount.value = directorList.value.length + (currentDirector.value ? 1 : 0)

    directorModalVisible.value = false
    ElMessage.success('任命成功')
    saving.value = false
    return
  }

  try {
    const response = await fetch('http://localhost:8082/api/organization/lab-directors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(directorForm)
    })

    const data = await response.json()
    if (data.code === 0) {
      directorModalVisible.value = false
      ElMessage.success('任命成功')
      await loadCurrentDirector()
      await loadDirectors()
    } else {
      ElMessage.error(data.message)
    }
  } catch (error) {
    ElMessage.error('任命失败')
  } finally {
    saving.value = false
  }
}

const viewDirector = async (id: number) => {
  if (USE_MOCK) {
    const director = directorList.value.find(d => d.id === id)
    if (director) {
      currentDetail.value = director
      detailModalVisible.value = true
    } else {
      ElMessage.error('未找到该主任记录')
    }
    return
  }

  try {
    const response = await fetch(`http://localhost:8082/api/organization/lab-directors/${id}`, {
      credentials: 'include'
    })
    const data = await response.json()
    if (data.code === 0) {
      currentDetail.value = data.data
      detailModalVisible.value = true
    }
  } catch (error) {
    console.error('加载详情失败:', error)
    ElMessage.error('加载详情失败')
  }
}

// Lifecycle
onMounted(() => {
  initMockData()
  loadCurrentDirector()
  loadDirectors()
  loadPersonnelOptions()
})
</script>

<style scoped lang="scss">
// 明亮医疗科技风格配色
$primary: #0077b6;
$primary-light: #00b4d8;
$primary-accent: #48cae4;
$bg-color: #f0f5f9;

.lab-director-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

// 渐变头部 - 医疗科技风格
.page-header {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 50%, #48cae4 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(0, 119, 182, 0.3);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -10%;
    width: 400px;
    height: 400px;
    background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);
    border-radius: 50%;
    pointer-events: none;
  }

  .header-left {
    position: relative;
    z-index: 1;

    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.6rem;
      display: flex;
      align-items: center;
      gap: 10px;
      text-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    p {
      margin: 0.5rem 0 0 0;
      opacity: 0.95;
      font-size: 0.95rem;
      font-weight: 400;
      letter-spacing: 0.3px;
    }
  }

  .header-icon {
    font-size: 1.6rem;
    filter: drop-shadow(0 2px 2px rgba(0,0,0,0.1));
  }

  .header-actions {
    display: flex;
    gap: 12px;
    position: relative;
    z-index: 1;

    .btn-outline-light {
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.4);
      color: white;
      backdrop-filter: blur(8px);

      &:hover {
        background: rgba(255, 255, 255, 0.9);
        color: #0077b6;
        border-color: white;
      }
    }

    .btn-primary-custom {
      background: white;
      color: #0077b6;
      border: none;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);

      &:hover {
        background: #f8fafc;
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(0,0,0,0.2);
      }
    }
  }
}

// CNAS条款提示条
.cnas-notice {
  padding: 16px 24px 0;

  .cnas-title {
    font-weight: 600;
    color: #0077b6;
  }

  .cnas-content {
    color: #4a5568;
    font-size: 13px;
  }

  :deep(.el-alert) {
    background: linear-gradient(135deg, rgba(0, 119, 182, 0.08) 0%, rgba(0, 180, 216, 0.08) 100%);
    border: 1px solid rgba(0, 119, 182, 0.15);
  }

  :deep(.el-alert__icon) {
    color: #00b4d8;
    font-size: 1.2rem;
  }
}

// 内容区
.content-wrapper {
  padding: 20px 24px;
}

// 现任主任卡片
.current-director-section {
  margin-bottom: 24px;

  .current-director-card {
    background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
    color: white;
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 4px 20px rgba(0, 119, 182, 0.25);
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -10%;
      width: 300px;
      height: 300px;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      border-radius: 50%;
    }
  }

  .avatar-wrapper {
    position: relative;
    display: inline-block;

    .avatar-container {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;

      &.avatar-placeholder {
        .avatar-icon {
          font-size: 48px;
          color: rgba(255, 255, 255, 0.8);
        }
      }

      .avatar-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .avatar-upload-btn {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 28px;
      height: 28px;
      padding: 0;
      z-index: 10;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }
  }

  .mt-2 {
    margin-top: 8px;
  }

  .director-name {
    font-size: 24px;
    font-weight: 600;
    margin: 0 0 8px;
  }

  .director-title {
    opacity: 0.75;
    margin: 0 0 8px;
    font-size: 14px;
  }

  .director-date {
    margin: 0;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 4px;

    .el-icon {
      font-size: 14px;
    }
  }

  .authority-title {
    font-size: 14px;
    margin: 0 0 12px;
    font-weight: 500;
  }

  .authority-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .authority-tag {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 20px;
      padding: 4px 12px;
      font-size: 13px;
    }
  }

  .text-muted {
    opacity: 0.6;
  }
}

.text-center {
  text-align: center;
}

// 统计卡片
.stat-row {
  margin-bottom: 20px;

  .stat-card {
    background: white;
    border-radius: 16px;
    padding: 1.5rem;
    display: flex;
    align-items: center;
    gap: 12px;
    border: 1px solid rgba(0, 119, 182, 0.08);
    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.06);
    transition: all 0.3s ease;
    cursor: pointer;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: linear-gradient(90deg, #0077b6 0%, #00b4d8 100%);
    }
    
    &:hover {
      border-color: rgba(0, 119, 182, 0.15);
      box-shadow: 0 8px 24px rgba(0, 119, 182, 0.12);
      transform: translateY(-4px);
    }

    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;

      &.blue {
        background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
        color: #0077b6;
      }

      &.green {
        background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
        color: #00b894;
      }

      &.purple {
        background: linear-gradient(135deg, #ede9fe 0%, #ddd6fe 100%);
        color: #7c3aed;
      }

      &.orange {
        background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%);
        color: #f59e0b;
      }
    }

    .stat-content {
      .stat-value {
        font-size: 2.2rem;
        font-weight: 700;
        background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .stat-label {
        color: #64748b;
        font-size: 0.875rem;
        margin-top: 0.25rem;
      }
    }
  }
}

// 主内容区
.main-content {
  .content-card {
    border-radius: 16px;
    border: 1px solid rgba(0, 119, 182, 0.08);
    box-shadow: 0 4px 16px rgba(0, 119, 182, 0.05);

    :deep(.el-card__header) {
      background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
      padding: 12px 16px;
      border-bottom: 1px solid rgba(0, 119, 182, 0.1);
      border-radius: 16px 16px 0 0;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
      color: #0077b6;

      .el-icon {
        margin-right: 4px;
        color: #00b4d8;
      }
    }

    :deep(.el-card__body) {
      padding: 16px;
    }
  }
}

// 时间线
.timeline-wrapper {
  max-height: 500px;
  overflow-y: auto;
}

.director-timeline {
  position: relative;
  padding-left: 30px;

  &::before {
    content: '';
    position: absolute;
    left: 10px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: linear-gradient(180deg, #0077b6 0%, #00b4d8 100%);
  }

  .timeline-item {
    position: relative;
    padding-bottom: 20px;

    &::before {
      content: '';
      position: absolute;
      left: -24px;
      top: 4px;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #0077b6;
      border: 2px solid white;
      box-shadow: 0 0 0 2px #0077b6;
      z-index: 1;
    }

    &.current::before {
      background: #00b894;
      box-shadow: 0 0 0 2px #00b894;
    }

    .el-card {
      border-radius: 12px;
      border: 1px solid rgba(0, 119, 182, 0.08);

      &.border-success {
        border: 1px solid #00b894;
      }

      &.border-default {
        border: 1px solid #e4e7ed;
      }
    }

    .timeline-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;

      .timeline-info {
        flex: 1;

        .timeline-title {
          margin: 0 0 6px;
          font-size: 14px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .timeline-date {
          margin: 0 0 4px;
          font-size: 12px;
          color: #6b7280;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .timeline-position {
          margin: 0;
          font-size: 12px;
          color: #9ca3af;
        }
      }
    }
  }
}

// CNAS列表
.cnas-list {
  list-style: none;
  padding: 0;
  margin: 0;

  .cnas-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid rgba(0, 119, 182, 0.08);
    font-size: 13px;
    color: #374151;

    &:last-child {
      border-bottom: none;
    }

    .text-success {
      color: #00b894;
    }
  }
}

// 统计盒子
.stat-boxes {
  .stat-box {
    background: #f8f9fa;
    border-radius: 8px;
    padding: 16px;
    text-align: center;

    .stat-box-value {
      font-size: 20px;
      font-weight: 700;
      color: #333;
    }

    .stat-box-label {
      font-size: 12px;
      color: #666;
      margin-top: 4px;
    }
  }
}

// 头像上传
.avatar-upload-wrapper {
  position: relative;
  display: inline-block;

  .avatar-preview {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    overflow: hidden;
    border: 2px dashed #dee2e6;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f8f9fa;

    &.avatar-preview-placeholder {
      .preview-icon {
        font-size: 48px;
        color: #9ca3af;
      }
    }

    .preview-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: 50%;
    }

    &:has(img) {
      border: 2px solid #28a745;
    }
  }

  .avatar-preview-btn {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 32px;
    height: 32px;
    padding: 0;
    z-index: 10;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
}

.avatar-hint {
  color: #6b7280;
  font-size: 12px;
  margin: 8px 0 0;
}

// 详情内容
.detail-content {
  .detail-item {
    margin-bottom: 16px;

    .detail-label {
      font-size: 12px;
      color: #6b7280;
      margin-bottom: 4px;
      display: block;
    }

    .detail-value {
      font-size: 14px;
      color: #1a202c;
      margin: 0;
      font-weight: 500;
    }

    .detail-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;

      .detail-tag {
        margin-right: 0;
      }
    }
  }
}

// Element Plus 样式覆盖
:deep(.el-dialog__header) {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  color: white;
  padding: 16px 20px;
  margin-right: 0;

  .el-dialog__title {
    color: white;
    font-weight: 600;
  }
}

:deep(.el-dialog__headerbtn .el-dialog__close) {
  color: white;
}

:deep(.el-dialog__footer) {
  border-top: 1px solid rgba(0, 119, 182, 0.1);
  padding: 12px 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #374151;
}

:deep(.el-checkbox) {
  margin-right: 0;
}

:deep(.el-button--primary) {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(0, 119, 182, 0.3);

  &:hover {
    background: linear-gradient(135deg, #005a8d 0%, #0077b6 100%);
    box-shadow: 0 4px 12px rgba(0, 119, 182, 0.4);
  }
}

.mb-4 {
  margin-bottom: 16px;
}

// 职责说明
.duty-description {
  .duty-text {
    color: #4b5563;
    font-size: 13px;
    line-height: 1.6;
    margin-bottom: 12px;
  }

  .duty-list {
    margin: 0;
    padding-left: 16px;
    color: #4b5563;
    font-size: 13px;

    li {
      margin-bottom: 6px;
      line-height: 1.5;
    }
  }
}
</style>
