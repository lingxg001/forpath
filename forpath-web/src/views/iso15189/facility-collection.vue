<template>
  <div class="facility-collection-page">
    <!-- 渐变头部 -->
    <div class="page-header-gradient">
      <div class="header-content">
        <div>
          <h3 class="header-title">
            <el-icon class="header-icon"><OfficeBuilding /></el-icon>
            场地环境信息收集
          </h3>
          <p class="header-subtitle">收集实验室场地布局、面积、环境控制等信息</p>
        </div>
        <div class="header-actions">
          <el-button @click="uploadFloorPlan">
            <el-icon><Upload /></el-icon>
            上传平面图
          </el-button>
          <el-button type="primary" @click="saveFacility">
            <el-icon><Check /></el-icon>
            保存信息
          </el-button>
        </div>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice-bar">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #title>
          <strong>CNAS-CL02:2023 相关条款：</strong>
          <span>5.2 设施和环境条件 | 5.2.1 实验室应有保证开展室内质量控制和室间质量评价活动的设施和环境条件</span>
        </template>
      </el-alert>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <el-row :gutter="20">
        <!-- 左侧表单区 -->
        <el-col :lg="16" :md="24">
          <!-- 面积信息 -->
          <el-card class="section-card" shadow="never">
            <template #header>
              <div class="section-header">
                <div class="section-icon blue">
                  <el-icon><Ruler /></el-icon>
                </div>
                <span class="section-title">面积信息</span>
              </div>
            </template>
            
            <el-row :gutter="16">
              <el-col :md="8" :sm="24">
                <el-form-item label="实验室总面积(m²)">
                  <el-input-number
                    v-model="formData.totalArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="实验区面积(m²)">
                  <el-input-number
                    v-model="formData.labArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="办公区面积(m²)">
                  <el-input-number
                    v-model="formData.officeArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
            </el-row>

            <el-divider />

            <h6 class="subsection-title">各功能区面积</h6>
            <el-row :gutter="16">
              <el-col :md="8" :sm="24">
                <el-form-item label="取材">
                  <el-input-number
                    v-model="formData.grossingArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="制片">
                  <el-input-number
                    v-model="formData.processingArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="染色">
                  <el-input-number
                    v-model="formData.stainingArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="诊断">
                  <el-input-number
                    v-model="formData.diagnosisArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="细胞">
                  <el-input-number
                    v-model="formData.cytologyArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="免疫组化">
                  <el-input-number
                    v-model="formData.ihcArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="分子病理">
                  <el-input-number
                    v-model="formData.molecularArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="标本存放">
                  <el-input-number
                    v-model="formData.storageArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="档案">
                  <el-input-number
                    v-model="formData.archiveArea"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    placeholder="0"
                    class="area-input"
                  >
                    <template #suffix>m²</template>
                  </el-input-number>
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <!-- 环境控制 -->
          <el-card class="section-card" shadow="never">
            <template #header>
              <div class="section-header">
                <div class="section-icon green">
                  <el-icon><MostlyCloudy /></el-icon>
                </div>
                <span class="section-title">环境控制</span>
              </div>
            </template>

            <el-row :gutter="16">
              <el-col :md="6" :sm="24">
                <el-form-item label="温湿度监测">
                  <el-radio-group v-model="formData.hasTempMonitor">
                    <el-radio :label="true">是</el-radio>
                    <el-radio :label="false">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :md="6" :sm="24">
                <el-form-item label="监控方式">
                  <el-select v-model="formData.monitorMethod" placeholder="请选择" style="width: 100%">
                    <el-option label="人工记录" value="manual" />
                    <el-option label="自动监控系统" value="auto" />
                    <el-option label="人工+自动" value="mixed" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :md="6" :sm="24">
                <el-form-item label="通风系统">
                  <el-radio-group v-model="formData.hasVentilation">
                    <el-radio :label="true">是</el-radio>
                    <el-radio :label="false">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :md="6" :sm="24">
                <el-form-item label="换气次数(次/小时)">
                  <el-input-number
                    v-model="formData.ventilationRate"
                    :min="0"
                    :precision="0"
                    :controls="false"
                    placeholder="如：6"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row :gutter="16" class="mt-3">
              <el-col :md="8" :sm="24">
                <el-form-item label="生物安全等级">
                  <el-select v-model="formData.biosafetyLevel" placeholder="请选择" style="width: 100%">
                    <el-option label="BSL-1" value="bsl1" />
                    <el-option label="BSL-2" value="bsl2" />
                    <el-option label="无" value="none" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="生物安全柜数量">
                  <el-input-number
                    v-model="formData.biosafetyCabinetCount"
                    :min="0"
                    :precision="0"
                    :controls="false"
                    placeholder="0"
                    style="width: 100%"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </el-card>

          <!-- 安全设施 -->
          <el-card class="section-card" shadow="never">
            <template #header>
              <div class="section-header">
                <div class="section-icon orange">
                  <el-icon><Lock /></el-icon>
                </div>
                <span class="section-title">安全设施</span>
              </div>
            </template>

            <el-row :gutter="16">
              <el-col :md="12" :sm="24" v-for="(item, index) in safetyFacilities" :key="index">
                <div class="checklist-item" :class="{ 'yes': item.checked, 'no': !item.checked }">
                  <el-icon class="check-icon">
                    <CircleCheckFilled v-if="item.checked" />
                    <CircleCloseFilled v-else />
                  </el-icon>
                  <span class="check-label">{{ item.label }}</span>
                  <el-switch
                    v-model="item.checked"
                    class="check-switch"
                  />
                </div>
              </el-col>
            </el-row>
          </el-card>
        </el-col>

        <!-- 右侧信息区 -->
        <el-col :lg="8" :md="24">
          <!-- 平面图上传 -->
          <el-card class="section-card upload-card" shadow="never">
            <template #header>
              <div class="section-header">
                <div class="section-icon purple">
                  <el-icon><MapLocation /></el-icon>
                </div>
                <span class="section-title">平面图</span>
              </div>
            </template>

            <div
              class="upload-area"
              @click="triggerFileUpload"
              @dragover.prevent
              @drop.prevent="handleFileDrop"
            >
              <el-icon class="upload-icon"><UploadFilled /></el-icon>
              <p class="upload-title">点击上传平面图</p>
              <p class="upload-hint">支持 JPG、PNG、PDF 格式</p>
              <input
                ref="fileInput"
                type="file"
                style="display: none"
                accept=".jpg,.jpeg,.png,.pdf"
                @change="handleFileChange"
              />
            </div>

            <div class="draw-link">
              <p class="text-muted">或</p>
              <el-button type="primary" link @click="drawFloorPlan">
                <el-icon><EditPen /></el-icon>
                绘制简易布局图
              </el-button>
            </div>
          </el-card>

          <!-- 差距分析摘要 -->
          <div class="gap-summary-card">
            <h6 class="gap-title">
              <el-icon><WarningFilled /></el-icon>
              场地环境差距分析
            </h6>

            <div class="gap-progress">
              <div class="progress-header">
                <span>场地符合度</span>
                <strong>65%</strong>
              </div>
              <el-progress
                :percentage="65"
                :show-text="false"
                :stroke-width="8"
                color="#ffffff"
                :track-color="'rgba(255,255,255,0.3)'"
              />
            </div>

            <el-divider class="gap-divider" />

            <ul class="gap-list">
              <li v-for="(gap, index) in gapItems" :key="index">
                <el-icon><Warning /></el-icon>
                {{ gap }}
              </li>
            </ul>
          </div>

          <!-- 参考标准 -->
          <el-card class="section-card standards-card" shadow="never">
            <template #header>
              <h6 class="standards-title">
                <el-icon><Document /></el-icon>
                参考标准
              </h6>
            </template>

            <div class="standards-content">
              <p class="standards-section-title">面积要求</p>
              <ul class="standards-list">
                <li>取材室≥15m²</li>
                <li>制片室≥20m²</li>
                <li>诊断室≥15m²/人</li>
                <li>细胞室≥10m²</li>
              </ul>

              <p class="standards-section-title">环境要求</p>
              <ul class="standards-list">
                <li>通风换气 ≥6次/小时</li>
                <li>温度 18-26°C</li>
                <li>湿度 30-70%</li>
              </ul>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 底部导航 -->
      <div class="navigation-footer">
        <el-button @click="goToEquipment">
          <el-icon><ArrowLeft /></el-icon>
          上一步：设备设施
        </el-button>
        <el-button type="primary" @click="goBack">
          完成，返回资源收集首页
          <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Document } from '@element-plus/icons-vue'

// 路由
const route = useRoute()
const router = useRouter()

// 项目ID
const projectId = ref<string>('')

// 文件输入引用
const fileInput = ref<HTMLInputElement | null>(null)

// 表单数据
const formData = reactive({
  // 面积信息
  totalArea: null as number | null,
  labArea: null as number | null,
  officeArea: null as number | null,
  // 各功能区面积
  grossingArea: null as number | null,
  processingArea: null as number | null,
  stainingArea: null as number | null,
  diagnosisArea: null as number | null,
  cytologyArea: null as number | null,
  ihcArea: null as number | null,
  molecularArea: null as number | null,
  storageArea: null as number | null,
  archiveArea: null as number | null,
  // 环境控制
  hasTempMonitor: false,
  monitorMethod: '',
  hasVentilation: false,
  ventilationRate: null as number | null,
  biosafetyLevel: '',
  biosafetyCabinetCount: null as number | null
})

// 安全设施列表
const safetyFacilities = reactive([
  { label: '紧急喷淋装置', checked: true },
  { label: '洗眼器', checked: true },
  { label: '灭火器', checked: true },
  { label: '急救设备', checked: false },
  { label: '应急照明', checked: true },
  { label: '安全出口标识', checked: true },
  { label: '危险化学品存储柜', checked: false },
  { label: '废液收集系统', checked: true }
])

// 差距项列表
const gapItems = [
  '制片室面积不足（标准要求≥20m²，现有15m²）',
  '缺少温湿度自动监控系统',
  '通风系统换气次数不足（标准≥6次/小时，现有4次）',
  '缺少急救设备',
  '缺少危险化学品存储柜'
]

// MOCK 数据存储键
const getMockFacilityKey = () => `mockFacility_${projectId.value || 'default'}`

// 初始化
onMounted(() => {
  // 从路由参数获取projectId
  const id = route.query.projectId as string
  if (!id) {
    ElMessage.warning('请先选择评估项目')
    router.push('/assessment-resource-collection')
    return
  }
  projectId.value = id
  loadFacilityInfo()
})

// 加载场地信息
const loadFacilityInfo = async () => {
  try {
    // 优先从localStorage加载MOCK数据
    const mockData = localStorage.getItem(getMockFacilityKey())
    if (mockData) {
      const data = JSON.parse(mockData)
      fillFacilityForm(data)
      return
    }

    // 否则从API加载
    const response = await fetch(`/api/assessment/projects/${projectId.value}/facility`, {
      credentials: 'include'
    })
    if (response.ok) {
      const facility = await response.json()
      fillFacilityForm(facility)
    }
  } catch (error) {
    console.error('加载场地信息失败:', error)
  }
}

// 填充表单
const fillFacilityForm = (facility: any) => {
  if (!facility) return

  // 面积信息
  formData.totalArea = facility.totalArea ?? null
  formData.labArea = facility.labArea ?? null
  formData.officeArea = facility.officeArea ?? null

  // 各功能区面积
  formData.grossingArea = facility.grossingArea ?? null
  formData.processingArea = facility.processingArea ?? null
  formData.stainingArea = facility.stainingArea ?? null
  formData.diagnosisArea = facility.diagnosisArea ?? null
  formData.cytologyArea = facility.cytologyArea ?? null
  formData.ihcArea = facility.ihcArea ?? null
  formData.molecularArea = facility.molecularArea ?? null
  formData.storageArea = facility.storageArea ?? null
  formData.archiveArea = facility.archiveArea ?? null

  // 环境控制
  formData.hasTempMonitor = facility.hasTempMonitor ?? false
  formData.monitorMethod = facility.monitorMethod ?? ''
  formData.hasVentilation = facility.hasVentilation ?? false
  formData.ventilationRate = facility.ventilationRate ?? null
  formData.biosafetyLevel = facility.biosafetyLevel ?? ''
  formData.biosafetyCabinetCount = facility.biosafetyCabinetCount ?? null

  // 安全设施
  if (facility.hasEmergencyShower !== undefined) {
    safetyFacilities[0].checked = facility.hasEmergencyShower
  }
  if (facility.hasEyewash !== undefined) {
    safetyFacilities[1].checked = facility.hasEyewash
  }
  if (facility.hasFireExtinguisher !== undefined) {
    safetyFacilities[2].checked = facility.hasFireExtinguisher
  }
  if (facility.hasFirstAidKit !== undefined) {
    safetyFacilities[3].checked = facility.hasFirstAidKit
  }
  if (facility.hasEmergencyLighting !== undefined) {
    safetyFacilities[4].checked = facility.hasEmergencyLighting
  }
  if (facility.hasExitSigns !== undefined) {
    safetyFacilities[5].checked = facility.hasExitSigns
  }
  if (facility.hasChemicalStorage !== undefined) {
    safetyFacilities[6].checked = facility.hasChemicalStorage
  }
  if (facility.hasWasteCollection !== undefined) {
    safetyFacilities[7].checked = facility.hasWasteCollection
  }
}

// 保存场地信息
const saveFacility = async () => {
  const data = {
    // 面积信息
    totalArea: formData.totalArea,
    labArea: formData.labArea,
    officeArea: formData.officeArea,
    // 各功能区面积
    grossingArea: formData.grossingArea,
    processingArea: formData.processingArea,
    stainingArea: formData.stainingArea,
    diagnosisArea: formData.diagnosisArea,
    cytologyArea: formData.cytologyArea,
    ihcArea: formData.ihcArea,
    molecularArea: formData.molecularArea,
    storageArea: formData.storageArea,
    archiveArea: formData.archiveArea,
    // 环境控制
    hasTempMonitor: formData.hasTempMonitor,
    monitorMethod: formData.monitorMethod,
    hasVentilation: formData.hasVentilation,
    ventilationRate: formData.ventilationRate,
    biosafetyLevel: formData.biosafetyLevel,
    biosafetyCabinetCount: formData.biosafetyCabinetCount,
    // 安全设施
    hasEmergencyShower: safetyFacilities[0].checked,
    hasEyewash: safetyFacilities[1].checked,
    hasFireExtinguisher: safetyFacilities[2].checked,
    hasFirstAidKit: safetyFacilities[3].checked,
    hasEmergencyLighting: safetyFacilities[4].checked,
    hasExitSigns: safetyFacilities[5].checked,
    hasChemicalStorage: safetyFacilities[6].checked,
    hasWasteCollection: safetyFacilities[7].checked
  }

  try {
    // 保存到localStorage（MOCK模式）
    localStorage.setItem(getMockFacilityKey(), JSON.stringify(data))

    // 同时保存到API
    const response = await fetch(`/api/assessment/projects/${projectId.value}/facility`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    })

    if (response.ok) {
      ElMessage.success('场地环境信息已保存！')
    } else {
      ElMessage.warning('服务器保存失败，已保存到本地')
    }
  } catch (error) {
    // API失败时，仅保存到localStorage
    localStorage.setItem(getMockFacilityKey(), JSON.stringify(data))
    ElMessage.success('场地环境信息已保存到本地！')
  }
}

// 触发文件上传
const triggerFileUpload = () => {
  fileInput.value?.click()
}

// 处理文件选择
const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]
    ElMessage.success(`平面图已上传：${file.name}`)
  }
}

// 处理文件拖放
const handleFileDrop = (event: DragEvent) => {
  const files = event.dataTransfer?.files
  if (files && files.length > 0) {
    const file = files[0]
    if (file.type.match(/(jpg|jpeg|png|pdf)/i)) {
      ElMessage.success(`平面图已上传：${file.name}`)
    } else {
      ElMessage.error('请上传 JPG、PNG 或 PDF 格式的文件')
    }
  }
}

// 上传平面图
const uploadFloorPlan = () => {
  triggerFileUpload()
}

// 绘制简易布局图
const drawFloorPlan = () => {
  ElMessage.info('简易布局图绘制功能：\n\n可在画布上拖拽放置各个功能区，\n系统自动计算面积并生成布局图')
}

// 返回资源收集首页
const goBack = () => {
  router.push({
    path: '/assessment-resource-collection',
    query: { projectId: projectId.value }
  })
}

// 跳转到设备设施页面
const goToEquipment = () => {
  router.push({
    path: '/iso15189/equipment-collection',
    query: { projectId: projectId.value }
  })
}
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.facility-collection-page {
  min-height: 100vh;
  background-color: $cc-bg;
  padding-bottom: 40px;
}

// 渐变头部
.page-header-gradient {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  padding: 24px 32px;
  color: white;

  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: 1400px;
    margin: 0 auto;
  }

  .header-title {
    margin: 0 0 8px 0;
    font-size: 20px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .header-icon {
    font-size: 24px;
  }

  .header-subtitle {
    margin: 0;
    opacity: 0.9;
    font-size: 14px;
  }

  .header-actions {
    display: flex;
    gap: 12px;

    .el-button {
      display: flex;
      align-items: center;
      gap: 6px;
    }
  }
}

// CNAS条款提示条
.cnas-notice-bar {
  max-width: 1400px;
  margin: 16px auto;
  padding: 0 32px;

  :deep(.el-alert) {
    background-color: #e6f7ff;
    border: 1px solid #91d5ff;

    .el-alert__title {
      color: #096dd9;
      font-size: 13px;
    }

    .el-alert__icon {
      color: #1890ff;
    }
  }
}

// 主内容区
.main-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 32px;
}

// 卡片样式
.section-card {
  margin-bottom: 20px;
  border-radius: 12px;
  border: 1px solid #e0e6ed;

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 2px solid #f0f2f5;
  }

  :deep(.el-card__body) {
    padding: 20px;
  }
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;

  &.blue {
    background: #e3f2fd;
    color: #1565c0;
  }

  &.green {
    background: #e8f5e9;
    color: #2e7d32;
  }

  &.orange {
    background: #fff3e0;
    color: #ef6c00;
  }

  &.purple {
    background: #f3e5f5;
    color: #7b1fa2;
  }
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.subsection-title {
  margin: 0 0 16px 0;
  font-size: 14px;
  font-weight: 600;
  color: #606266;
}

// 面积输入框
.area-input {
  width: 100%;

  :deep(.el-input__wrapper) {
    padding-right: 12px;
  }

  :deep(.el-input__inner) {
    text-align: right;
  }
}

// 检查列表项
.checklist-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  background: #f8f9fa;
  margin-bottom: 8px;
  transition: all 0.2s;

  &:hover {
    background: #f5f9ff;
  }

  .check-icon {
    font-size: 20px;
  }

  .check-label {
    flex: 1;
    font-size: 14px;
  }

  &.yes {
    .check-icon {
      color: #4caf50;
    }
  }

  &.no {
    .check-icon {
      color: #f44336;
    }
  }
}

// 上传区域
.upload-card {
  .upload-area {
    border: 2px dashed #c5cae9;
    border-radius: 10px;
    padding: 40px 20px;
    text-align: center;
    background: #fafafa;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      border-color: #5a67d8;
      background: #f5f9ff;
    }

    .upload-icon {
      font-size: 48px;
      color: #5a67d8;
    }

    .upload-title {
      margin: 12px 0 4px;
      font-size: 14px;
      color: #303133;
    }

    .upload-hint {
      margin: 0;
      font-size: 12px;
      color: #909399;
    }
  }

  .draw-link {
    margin-top: 16px;
    text-align: center;

    .text-muted {
      color: #909399;
      font-size: 12px;
      margin-bottom: 8px;
    }
  }
}

// 差距分析卡片
.gap-summary-card {
  background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
  color: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;

  .gap-title {
    margin: 0 0 16px 0;
    font-size: 14px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .gap-progress {
    margin-bottom: 16px;

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      font-size: 13px;

      strong {
        font-size: 16px;
      }
    }
  }

  .gap-divider {
    border-color: rgba(255, 255, 255, 0.3);
    margin: 12px 0;
  }

  .gap-list {
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: 12px;

    li {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 8px;
      line-height: 1.5;

      &:last-child {
        margin-bottom: 0;
      }

      .el-icon {
        margin-top: 2px;
        flex-shrink: 0;
      }
    }
  }
}

// 参考标准卡片
.standards-card {
  .standards-title {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    color: #303133;
  }

  .standards-content {
    font-size: 13px;
    color: #606266;
  }

  .standards-section-title {
    margin: 0 0 8px 0;
    font-weight: 600;
    color: #303133;
  }

  .standards-list {
    margin: 0 0 16px 0;
    padding-left: 18px;

    &:last-child {
      margin-bottom: 0;
    }

    li {
      margin-bottom: 4px;
    }
  }
}

// 底部导航
.navigation-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e0e6ed;

  .el-button {
    display: flex;
    align-items: center;
    gap: 6px;
  }
}

// 间距工具
.mt-3 {
  margin-top: 16px;
}

// 响应式调整
@media (max-width: 768px) {
  .page-header-gradient {
    padding: 16px;

    .header-content {
      flex-direction: column;
      gap: 16px;
      align-items: flex-start;
    }
  }

  .cnas-notice-bar,
  .main-content {
    padding-left: 16px;
    padding-right: 16px;
  }

  .navigation-footer {
    flex-direction: column;
    gap: 12px;

    .el-button {
      width: 100%;
      justify-content: center;
    }
  }
}
</style>
