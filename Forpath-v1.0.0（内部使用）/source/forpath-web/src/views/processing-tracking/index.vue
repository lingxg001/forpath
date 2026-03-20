<template>
  <div class="processing-tracking-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Setting /></el-icon>
          7.3 检验过程
        </h3>
        <p>CNAS-CL02:2023 Clause 7.3 - 检验方法、程序验证、质控、样品处理</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="goToWizard">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-button class="btn-outline-light" @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回标本列表
        </el-button>
      </div>
    </div>

    <!-- CNAS Alert -->
    <div class="cnas-alert-wrapper">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #title>
          <strong>CNAS-CL02:2023 条款 7.3 检验过程</strong>
        </template>
        <template #default>
          <div class="alert-content">
            <p>本条款涵盖检验方法的选择、验证和确认，以及检验过程中的质量控制要求。包括样品处理、检验程序执行、质控品使用、结果记录等关键环节。</p>
            <p class="alert-docs">
              <strong>参考文件：</strong>
              <el-tag size="small" type="info">《检验方法验证程序》</el-tag>
              <el-tag size="small" type="info">《室内质控管理程序》</el-tag>
              <el-tag size="small" type="info">《样品处理作业指导书》</el-tag>
            </p>
          </div>
        </template>
      </el-alert>
    </div>

    <!-- 主内容区域 -->
    <div class="content-wrapper">
      <el-row :gutter="24">
        <!-- 左侧面板 -->
        <el-col :xs="24" :md="8">
          <!-- 标本信息卡片 -->
          <el-card class="specimen-card" shadow="hover">
            <template #header>
              <div class="card-header bg-primary">
                <el-icon><InfoFilled /></el-icon>
                <span>标本信息</span>
              </div>
            </template>
            <div class="specimen-info">
              <table class="info-table">
                <tbody>
                  <tr>
                    <td class="label">病理号</td>
                    <td class="value">{{ specimen.pathologyNo }}</td>
                  </tr>
                  <tr>
                    <td class="label">患者姓名</td>
                    <td class="value">{{ specimen.patientName }}</td>
                  </tr>
                  <tr>
                    <td class="label">标本类型</td>
                    <td class="value">
                      <el-tag size="small" type="primary">{{ specimen.specimenType }}</el-tag>
                    </td>
                  </tr>
                  <tr>
                    <td class="label">取材部位</td>
                    <td class="value">{{ specimen.samplingSite }}</td>
                  </tr>
                  <tr>
                    <td class="label">当前状态</td>
                    <td class="value">
                      <el-tag :type="getCurrentStatusType(specimen.status)" effect="dark" size="small">
                        {{ specimen.status }}
                      </el-tag>
                    </td>
                  </tr>
                  <tr>
                    <td class="label">临床诊断</td>
                    <td class="value">{{ specimen.clinicalDiagnosis }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </el-card>

          <!-- 进度时间线 -->
          <el-card class="timeline-card" shadow="hover">
            <template #header>
              <div class="card-header">
                <el-icon><Timer /></el-icon>
                <span>处理进度</span>
              </div>
            </template>
            <div class="progress-timeline">
              <div
                v-for="(step, index) in processingSteps"
                :key="index"
                class="timeline-item"
                :class="getTimelineItemClass(step.status)"
              >
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <div class="timeline-title">{{ step.title }}</div>
                  <div v-if="step.timestamp" class="timeline-time">
                    <el-icon><Clock /></el-icon>
                    {{ step.timestamp }}
                  </div>
                  <div v-if="step.operator" class="timeline-operator">
                    <el-icon><User /></el-icon>
                    {{ step.operator }}
                  </div>
                </div>
                <div v-if="index < processingSteps.length - 1" class="timeline-line"></div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 右侧面板 - 处理步骤 -->
        <el-col :xs="24" :md="16">
          <div class="steps-container">
            <!-- 步骤1: 开始处理 -->
            <div class="step-card" :class="getStepCardClass(0)">
              <div class="step-header">
                <div class="step-icon-wrapper">
                  <el-icon><VideoPlay /></el-icon>
                </div>
                <div class="step-info">
                  <h4 class="step-title">开始处理</h4>
                  <p class="step-desc">登记处理开始信息，分配技术人员</p>
                </div>
                <el-tag :type="getStepStatusType(0)" effect="dark" size="small">
                  {{ getStepStatusText(0) }}
                </el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[0]" label-width="100px" :disabled="!isStepActive(0)">
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="技术人员">
                        <el-select v-model="stepForms[0].technician" placeholder="选择技术人员" style="width: 100%">
                          <el-option v-for="tech in technicians" :key="tech" :label="tech" :value="tech" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="开始时间">
                        <el-date-picker
                          v-model="stepForms[0].startTime"
                          type="datetime"
                          placeholder="选择开始时间"
                          style="width: 100%"
                        />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button
                  type="primary"
                  :disabled="!canCompleteStep(0)"
                  @click="completeStep(0)"
                >
                  <el-icon><Check /></el-icon> 完成此步骤
                </el-button>
              </div>
            </div>

            <!-- 步骤2: 取材 -->
            <div class="step-card" :class="getStepCardClass(1)">
              <div class="step-header">
                <div class="step-icon-wrapper">
                  <el-icon><Scissor /></el-icon>
                </div>
                <div class="step-info">
                  <h4 class="step-title">取材</h4>
                  <p class="step-desc">大体检查、组织块取材和记录</p>
                </div>
                <el-tag :type="getStepStatusType(1)" effect="dark" size="small">
                  {{ getStepStatusText(1) }}
                </el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[1]" label-width="100px" :disabled="!isStepActive(1)">
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="取材医生">
                        <el-select v-model="stepForms[1].doctor" placeholder="选择取材医生" style="width: 100%">
                          <el-option v-for="doc in doctors" :key="doc" :label="doc" :value="doc" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="组织块数">
                        <el-input-number v-model="stepForms[1].tissueCount" :min="1" :max="50" style="width: 100%" />
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-form-item label="取材描述">
                    <el-input
                      v-model="stepForms[1].description"
                      type="textarea"
                      :rows="2"
                      placeholder="描述取材情况，包括组织大小、颜色、质地等"
                    />
                  </el-form-item>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button
                  type="primary"
                  :disabled="!canCompleteStep(1)"
                  @click="completeStep(1)"
                >
                  <el-icon><Check /></el-icon> 完成此步骤
                </el-button>
              </div>
            </div>

            <!-- 步骤3: 组织处理 -->
            <div class="step-card" :class="getStepCardClass(2)">
              <div class="step-header">
                <div class="step-icon-wrapper">
                  <el-icon><FirstAidKit /></el-icon>
                </div>
                <div class="step-info">
                  <h4 class="step-title">组织处理</h4>
                  <p class="step-desc">固定、脱水、透明、浸蜡等组织处理过程</p>
                </div>
                <el-tag :type="getStepStatusType(2)" effect="dark" size="small">
                  {{ getStepStatusText(2) }}
                </el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[2]" label-width="100px" :disabled="!isStepActive(2)">
                  <el-row :gutter="16">
                    <el-col :span="8">
                      <el-form-item label="固定液">
                        <el-select v-model="stepForms[2].fixative" placeholder="选择固定液" style="width: 100%">
                          <el-option label="10%中性福尔马林" value="formalin" />
                          <el-option label="95%乙醇" value="ethanol" />
                          <el-option label="Bouin液" value="bouin" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="处理时长">
                        <el-input-number v-model="stepForms[2].duration" :min="1" :max="72" style="width: 100%">
                          <template #suffix>小时</template>
                        </el-input-number>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="处理机">
                        <el-select v-model="stepForms[2].processor" placeholder="选择处理机" style="width: 100%">
                          <el-option label="处理机 A" value="A" />
                          <el-option label="处理机 B" value="B" />
                          <el-option label="处理机 C" value="C" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button
                  type="primary"
                  :disabled="!canCompleteStep(2)"
                  @click="completeStep(2)"
                >
                  <el-icon><Check /></el-icon> 完成此步骤
                </el-button>
              </div>
            </div>

            <!-- 步骤4: 包埋 -->
            <div class="step-card" :class="getStepCardClass(3)">
              <div class="step-header">
                <div class="step-icon-wrapper">
                  <el-icon><Box /></el-icon>
                </div>
                <div class="step-info">
                  <h4 class="step-title">包埋</h4>
                  <p class="step-desc">石蜡包埋，确定组织切面方向</p>
                </div>
                <el-tag :type="getStepStatusType(3)" effect="dark" size="small">
                  {{ getStepStatusText(3) }}
                </el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[3]" label-width="100px" :disabled="!isStepActive(3)">
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="包埋方向">
                        <el-select v-model="stepForms[3].orientation" placeholder="选择包埋方向" style="width: 100%">
                          <el-option label="横切" value="transverse" />
                          <el-option label="纵切" value="longitudinal" />
                          <el-option label="斜切" value="oblique" />
                          <el-option label="全包" value="enface" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="包埋技师">
                        <el-select v-model="stepForms[3].technician" placeholder="选择包埋技师" style="width: 100%">
                          <el-option v-for="tech in technicians" :key="tech" :label="tech" :value="tech" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button
                  type="primary"
                  :disabled="!canCompleteStep(3)"
                  @click="completeStep(3)"
                >
                  <el-icon><Check /></el-icon> 完成此步骤
                </el-button>
              </div>
            </div>

            <!-- 步骤5: 切片 -->
            <div class="step-card" :class="getStepCardClass(4)">
              <div class="step-header">
                <div class="step-icon-wrapper">
                  <el-icon><Crop /></el-icon>
                </div>
                <div class="step-info">
                  <h4 class="step-title">切片</h4>
                  <p class="step-desc">石蜡切片制作，控制切片厚度和质量</p>
                </div>
                <el-tag :type="getStepStatusType(4)" effect="dark" size="small">
                  {{ getStepStatusText(4) }}
                </el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[4]" label-width="100px" :disabled="!isStepActive(4)">
                  <el-row :gutter="16">
                    <el-col :span="8">
                      <el-form-item label="切片张数">
                        <el-input-number v-model="stepForms[4].sectionCount" :min="1" :max="20" style="width: 100%" />
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="切片厚度">
                        <el-select v-model="stepForms[4].thickness" placeholder="选择厚度" style="width: 100%">
                          <el-option label="3 μm" value="3" />
                          <el-option label="4 μm" value="4" />
                          <el-option label="5 μm" value="5" />
                          <el-option label="6 μm" value="6" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="切片技师">
                        <el-select v-model="stepForms[4].technician" placeholder="选择切片技师" style="width: 100%">
                          <el-option v-for="tech in technicians" :key="tech" :label="tech" :value="tech" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button
                  type="primary"
                  :disabled="!canCompleteStep(4)"
                  @click="completeStep(4)"
                >
                  <el-icon><Check /></el-icon> 完成此步骤
                </el-button>
              </div>
            </div>

            <!-- 步骤6: 染色 -->
            <div class="step-card" :class="getStepCardClass(5)">
              <div class="step-header">
                <div class="step-icon-wrapper">
                  <el-icon><Brush /></el-icon>
                </div>
                <div class="step-info">
                  <h4 class="step-title">染色</h4>
                  <p class="step-desc">HE染色或特殊染色，记录染色结果</p>
                </div>
                <el-tag :type="getStepStatusType(5)" effect="dark" size="small">
                  {{ getStepStatusText(5) }}
                </el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[5]" label-width="100px" :disabled="!isStepActive(5)">
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="染色方法">
                        <el-select v-model="stepForms[5].method" placeholder="选择染色方法" style="width: 100%">
                          <el-option label="HE染色" value="HE" />
                          <el-option label="免疫组化" value="IHC" />
                          <el-option label="特殊染色" value="special" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="染色结果">
                        <el-select v-model="stepForms[5].result" placeholder="选择染色结果" style="width: 100%">
                          <el-option label="良好" value="good" />
                          <el-option label="一般" value="fair" />
                          <el-option label="需重切" value="recut" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="染色技师">
                        <el-select v-model="stepForms[5].technician" placeholder="选择染色技师" style="width: 100%">
                          <el-option v-for="tech in technicians" :key="tech" :label="tech" :value="tech" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="备注">
                        <el-input v-model="stepForms[5].notes" placeholder="备注信息" />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button
                  type="primary"
                  :disabled="!canCompleteStep(5)"
                  @click="completeStep(5)"
                >
                  <el-icon><Check /></el-icon> 完成此步骤
                </el-button>
              </div>
            </div>

            <!-- 步骤7: 质量控制 -->
            <div class="step-card" :class="getStepCardClass(6)">
              <div class="step-header">
                <div class="step-icon-wrapper">
                  <el-icon><CircleCheck /></el-icon>
                </div>
                <div class="step-info">
                  <h4 class="step-title">质量控制</h4>
                  <p class="step-desc">制片质量检查，评估切片质量</p>
                </div>
                <el-tag :type="getStepStatusType(6)" effect="dark" size="small">
                  {{ getStepStatusText(6) }}
                </el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[6]" label-width="100px" :disabled="!isStepActive(6)">
                  <el-form-item label="质控结果">
                    <el-radio-group v-model="stepForms[6].qcResult">
                      <el-radio label="pass">合格</el-radio>
                      <el-radio label="fail">不合格</el-radio>
                      <el-radio label="conditional">条件通过</el-radio>
                    </el-radio-group>
                  </el-form-item>
                  <el-form-item label="问题描述" v-if="stepForms[6].qcResult !== 'pass'">
                    <el-input
                      v-model="stepForms[6].issues"
                      type="textarea"
                      :rows="2"
                      placeholder="描述发现的问题"
                    />
                  </el-form-item>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button
                  type="primary"
                  :disabled="!canCompleteStep(6)"
                  @click="completeStep(6)"
                >
                  <el-icon><Check /></el-icon> 完成此步骤
                </el-button>
              </div>
            </div>

            <!-- 完成处理按钮 -->
            <div class="complete-section">
              <el-button
                type="success"
                size="large"
                class="btn-complete"
                :disabled="!allStepsCompleted"
                @click="completeProcessing"
              >
                <el-icon><CircleCheck /></el-icon>
                完成处理，进入诊断
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Setting,
  ArrowLeft,
  InfoFilled,
  Timer,
  Clock,
  User,
  VideoPlay,
  Scissor,
  FirstAidKit,
  Box,
  Crop,
  Brush,
  CircleCheck,
  Check
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface SpecimenInfo {
  pathologyNo: string
  patientName: string
  specimenType: string
  samplingSite: string
  status: string
  clinicalDiagnosis: string
}

interface ProcessingStep {
  title: string
  timestamp: string
  operator: string
  status: 'completed' | 'active' | 'pending'
}

interface StepForm {
  [key: string]: any
}

// ==================== 路由 ====================
const router = useRouter()

// ==================== 常量数据 ====================
const technicians = ['张技师', '李技师', '王技师', '赵技师', '陈技师']
const doctors = ['刘医生', '马医生', '周医生', '吴医生', '郑医生']

// ==================== 响应式数据 ====================
// 标本信息
const specimen = reactive<SpecimenInfo>({
  pathologyNo: 'P202603001',
  patientName: '张三',
  specimenType: '组织活检',
  samplingSite: '胃部',
  status: '处理中',
  clinicalDiagnosis: '胃溃疡待查'
})

// 处理步骤时间线
const processingSteps = reactive<ProcessingStep[]>([
  { title: '开始处理', timestamp: '', operator: '', status: 'pending' },
  { title: '取材', timestamp: '', operator: '', status: 'pending' },
  { title: '组织处理', timestamp: '', operator: '', status: 'pending' },
  { title: '包埋', timestamp: '', operator: '', status: 'pending' },
  { title: '切片', timestamp: '', operator: '', status: 'pending' },
  { title: '染色', timestamp: '', operator: '', status: 'pending' },
  { title: '质量控制', timestamp: '', operator: '', status: 'pending' }
])

// 各步骤表单数据
const stepForms = reactive<StepForm[]>([
  // 步骤1: 开始处理
  {
    technician: '',
    startTime: new Date()
  },
  // 步骤2: 取材
  {
    doctor: '',
    tissueCount: 1,
    description: ''
  },
  // 步骤3: 组织处理
  {
    fixative: 'formalin',
    duration: 12,
    processor: 'A'
  },
  // 步骤4: 包埋
  {
    orientation: 'transverse',
    technician: ''
  },
  // 步骤5: 切片
  {
    sectionCount: 3,
    thickness: '4',
    technician: ''
  },
  // 步骤6: 染色
  {
    method: 'HE',
    result: 'good',
    technician: '',
    notes: ''
  },
  // 步骤7: 质量控制
  {
    qcResult: 'pass',
    issues: ''
  }
])

// 当前活动步骤索引
const currentStepIndex = ref(0)

// ==================== 计算属性 ====================
// 是否所有步骤都已完成
const allStepsCompleted = computed(() => {
  return processingSteps.every(step => step.status === 'completed')
})

// ==================== 方法 ====================
// 返回标本列表
const goBack = () => {
  router.push('/specimen')
}

const goToWizard = () => {
  router.push('/iso15189-wizard')
}

// 获取当前状态标签类型
const getCurrentStatusType = (status: string) => {
  const types: Record<string, any> = {
    '待处理': 'info',
    '处理中': 'warning',
    '已完成': 'success',
    '异常': 'danger'
  }
  return types[status] || 'info'
}

// 获取时间线项目样式类
const getTimelineItemClass = (status: string) => {
  return {
    'is-completed': status === 'completed',
    'is-active': status === 'active',
    'is-pending': status === 'pending'
  }
}

// 获取步骤卡片样式类
const getStepCardClass = (index: number) => {
  const status = processingSteps[index].status
  return {
    'is-pending': status === 'pending',
    'is-active': status === 'active',
    'is-completed': status === 'completed'
  }
}

// 获取步骤状态标签类型
const getStepStatusType = (index: number) => {
  const status = processingSteps[index].status
  const types: Record<string, any> = {
    completed: 'success',
    active: 'primary',
    pending: 'info'
  }
  return types[status]
}

// 获取步骤状态文本
const getStepStatusText = (index: number) => {
  const status = processingSteps[index].status
  const texts: Record<string, string> = {
    completed: '已完成',
    active: '进行中',
    pending: '待开始'
  }
  return texts[status]
}

// 判断步骤是否激活
const isStepActive = (index: number) => {
  return processingSteps[index].status === 'active'
}

// 判断步骤是否可以完成
const canCompleteStep = (index: number) => {
  if (processingSteps[index].status !== 'active') return false
  
  const form = stepForms[index]
  
  // 根据步骤验证必填字段
  switch (index) {
    case 0: // 开始处理
      return form.technician && form.startTime
    case 1: // 取材
      return form.doctor && form.tissueCount > 0 && form.description
    case 2: // 组织处理
      return form.fixative && form.duration > 0 && form.processor
    case 3: // 包埋
      return form.orientation && form.technician
    case 4: // 切片
      return form.sectionCount > 0 && form.thickness && form.technician
    case 5: // 染色
      return form.method && form.result && form.technician
    case 6: // 质量控制
      return form.qcResult && (form.qcResult === 'pass' || form.issues)
    default:
      return false
  }
}

// 完成步骤
const completeStep = (index: number) => {
  const now = new Date()
  const timestamp = now.toLocaleString('zh-CN')
  
  // 更新步骤状态
  processingSteps[index].status = 'completed'
  processingSteps[index].timestamp = timestamp
  
  // 根据步骤设置操作人员
  if (index === 1) {
    processingSteps[index].operator = stepForms[index].doctor
  } else if ([0, 2, 3, 4, 5].includes(index)) {
    processingSteps[index].operator = stepForms[index].technician
  } else if (index === 6) {
    processingSteps[index].operator = '质控员'
  }
  
  // 激活下一步
  if (index < processingSteps.length - 1) {
    processingSteps[index + 1].status = 'active'
    currentStepIndex.value = index + 1
  }
  
  ElMessage.success(`步骤"${processingSteps[index].title}"已完成`)
}

// 完成处理流程
const completeProcessing = () => {
  ElMessageBox.confirm(
    '确认完成所有处理步骤并进入诊断环节？',
    '确认',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'success'
    }
  ).then(() => {
    specimen.status = '已完成'
    ElMessage.success('处理流程已完成，已发送至诊断环节')
    // 可以添加路由跳转逻辑
    // router.push('/pathology-report')
  }).catch(() => {
    // 取消
  })
}

// 从localStorage加载数据
const loadFromStorage = () => {
  const saved = localStorage.getItem('processingTrackingData')
  if (saved) {
    try {
      const data = JSON.parse(saved)
      if (data.specimen) {
        Object.assign(specimen, data.specimen)
      }
      if (data.processingSteps) {
        Object.assign(processingSteps, data.processingSteps)
      }
      if (data.stepForms) {
        Object.assign(stepForms, data.stepForms)
      }
      if (data.currentStepIndex !== undefined) {
        currentStepIndex.value = data.currentStepIndex
      }
    } catch (e) {
      console.error('加载数据失败:', e)
    }
  } else {
    // 初始化第一个步骤为活跃状态
    processingSteps[0].status = 'active'
  }
}

// 保存数据到localStorage
const saveToStorage = () => {
  const data = {
    specimen,
    processingSteps,
    stepForms,
    currentStepIndex: currentStepIndex.value
  }
  localStorage.setItem('processingTrackingData', JSON.stringify(data))
}

// ==================== 生命周期 ====================
onMounted(() => {
  loadFromStorage()
  
  // 自动保存
  window.addEventListener('beforeunload', saveToStorage)
})
</script>

<style scoped lang="scss">
// 主色调
$primary: #5a67d8;
$primary-dark: #6b46c1;
$success: #198754;
$warning: #f59e0b;
$danger: #dc3545;
$info: #6c757d;
$active-blue: #0d6efd;
$light-blue: #f0f7ff;
$light-green: #f8fff9;

.processing-tracking-page {
  min-height: 100vh;
  background: #f8fafc;
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;

      .header-icon {
        font-size: 1.75rem;
      }
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;
  }

  .btn-outline-light {
    background: transparent;
    border-color: rgba(255, 255, 255, 0.5);
    color: white;

    &:hover {
      background: rgba(255, 255, 255, 0.9);
      color: $primary-dark;
    }
  }
}

// CNAS Alert
.cnas-alert-wrapper {
  padding: 1.5rem 2rem 0;
  background: #f8fafc;

  .alert-content {
    p {
      margin: 0.5rem 0;
      line-height: 1.6;
    }

    .alert-docs {
      margin-top: 0.75rem;

      .el-tag {
        margin-right: 0.5rem;
      }
    }
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem 2rem;
}

// 卡片头部
.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #374151;
  padding: 0.75rem 1rem;
  margin: -1rem -1rem 1rem;
  border-bottom: 1px solid #e5e7eb;

  &.bg-primary {
    background: $primary;
    color: white;
    border-radius: 8px 8px 0 0;
  }
}

// 标本信息卡片
.specimen-card {
  margin-bottom: 1.5rem;

  .specimen-info {
    .info-table {
      width: 100%;
      border-collapse: collapse;

      td {
        padding: 0.75rem;
        border-bottom: 1px solid #e5e7eb;

        &.label {
          width: 30%;
          color: #6b7280;
          font-weight: 500;
          background: #f9fafb;
        }

        &.value {
          color: #1f2937;
        }
      }

      tr:last-child td {
        border-bottom: none;
      }
    }
  }
}

// 时间线卡片
.timeline-card {
  .progress-timeline {
    padding: 0.5rem 0;

    .timeline-item {
      position: relative;
      padding-left: 2rem;
      padding-bottom: 1.5rem;

      .timeline-dot {
        position: absolute;
        left: 0;
        top: 0.25rem;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        border: 2px solid;
        background: white;
        z-index: 1;
      }

      .timeline-line {
        position: absolute;
        left: 5px;
        top: 1rem;
        bottom: 0;
        width: 2px;
        background: #e5e7eb;
      }

      .timeline-content {
        .timeline-title {
          font-weight: 600;
          font-size: 0.95rem;
          margin-bottom: 0.25rem;
        }

        .timeline-time,
        .timeline-operator {
          font-size: 0.8rem;
          color: #6b7280;
          display: flex;
          align-items: center;
          gap: 0.25rem;
          margin-top: 0.25rem;

          .el-icon {
            font-size: 0.85rem;
          }
        }
      }

      // 状态样式
      &.is-completed {
        .timeline-dot {
          border-color: $success;
          background: $success;
        }

        .timeline-title {
          color: $success;
        }

        .timeline-line {
          background: $success;
        }
      }

      &.is-active {
        .timeline-dot {
          border-color: $active-blue;
          background: $active-blue;
          box-shadow: 0 0 0 4px rgba(13, 110, 253, 0.2);
        }

        .timeline-title {
          color: $active-blue;
        }
      }

      &.is-pending {
        .timeline-dot {
          border-color: $info;
          background: white;
        }

        .timeline-title {
          color: $info;
        }
      }

      &:last-child {
        padding-bottom: 0;

        .timeline-line {
          display: none;
        }
      }
    }
  }
}

// 步骤容器
.steps-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

// 步骤卡片
.step-card {
  background: white;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  border-left: 4px solid $info;
  padding: 1.25rem;
  transition: all 0.3s ease;

  // 待开始状态
  &.is-pending {
    border-left-color: $info;
    opacity: 0.7;

    .step-icon-wrapper {
      background: #f3f4f6;
      color: $info;
    }
  }

  // 进行中状态
  &.is-active {
    border-left-color: $active-blue;
    background: $light-blue;
    box-shadow: 0 4px 12px rgba(13, 110, 253, 0.1);

    .step-icon-wrapper {
      background: $active-blue;
      color: white;
    }

    .step-title {
      color: $active-blue;
    }
  }

  // 已完成状态
  &.is-completed {
    border-left-color: $success;
    background: $light-green;

    .step-icon-wrapper {
      background: $success;
      color: white;
    }

    .step-title {
      color: $success;
    }
  }

  .step-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1rem;

    .step-icon-wrapper {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      transition: all 0.3s ease;
    }

    .step-info {
      flex: 1;

      .step-title {
        margin: 0 0 0.25rem 0;
        font-size: 1.1rem;
        font-weight: 600;
      }

      .step-desc {
        margin: 0;
        font-size: 0.85rem;
        color: #6b7280;
      }
    }
  }

  .step-body {
    padding: 1rem;
    background: rgba(255, 255, 255, 0.5);
    border-radius: 6px;
    margin-bottom: 1rem;
  }

  .step-footer {
    display: flex;
    justify-content: flex-end;
  }
}

// 完成区域
.complete-section {
  margin-top: 1rem;
  padding: 1.5rem;
  background: white;
  border-radius: 8px;
  border: 2px dashed #d1d5db;
  text-align: center;

  .btn-complete {
    font-size: 1.1rem;
    padding: 0.875rem 2rem;

    .el-icon {
      font-size: 1.25rem;
      margin-right: 0.5rem;
    }
  }
}

// 响应式适配
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;

    .header-actions {
      width: 100%;
    }
  }

  .content-wrapper {
    padding: 1rem;
  }

  .cnas-alert-wrapper {
    padding: 1rem;
  }

  .step-card {
    .step-header {
      flex-wrap: wrap;
    }

    .step-body {
      .el-row {
        flex-direction: column;
      }
    }
  }
}
</style>
