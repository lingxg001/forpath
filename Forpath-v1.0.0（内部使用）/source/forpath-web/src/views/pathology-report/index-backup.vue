<template>
  <div class="pathology-report-page">
    <!-- Page Header -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Document /></el-icon>
          7.4 检验后过程
        </h3>
        <p>CNAS-CL02:2023 Clause 7.4 - 结果复核、结果报告、危急值管理</p>
        <div class="tat-indicator" :class="getTATClass(specimenInfo.tat)">
          <el-icon><Clock /></el-icon>
          TAT: {{ specimenInfo.tat }}h
        </div>
      </div>
      <div class="header-actions">
        <el-button class="btn-back" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
      </div>
    </div>

    <!-- Content -->
    <div class="content-wrapper">
      <el-row :gutter="20" class="main-layout">
        <!-- Left Panel - 8 cols -->
        <el-col :span="8" class="left-panel">
          <el-card class="specimen-card">
            <template #header>
              <div class="card-header">
                <el-icon><InfoFilled /></el-icon>
                <span>标本信息</span>
              </div>
            </template>
            
            <table class="info-table">
              <tbody>
                <tr>
                  <td class="label">病理号</td>
                  <td class="value">{{ specimenInfo.pathologyNo }}</td>
                </tr>
                <tr>
                  <td class="label">患者姓名</td>
                  <td class="value">{{ specimenInfo.patientName }}</td>
                </tr>
                <tr>
                  <td class="label">性别/年龄</td>
                  <td class="value">{{ specimenInfo.gender }} / {{ specimenInfo.age }}岁</td>
                </tr>
                <tr>
                  <td class="label">标本类型</td>
                  <td class="value">{{ specimenInfo.specimenType }}</td>
                </tr>
                <tr>
                  <td class="label">取材部位</td>
                  <td class="value">{{ specimenInfo.sampleSite }}</td>
                </tr>
                <tr>
                  <td class="label">接收时间</td>
                  <td class="value">{{ specimenInfo.receiveTime }}</td>
                </tr>
                <tr>
                  <td class="label">送检科室</td>
                  <td class="value">{{ specimenInfo.department }}</td>
                </tr>
              </tbody>
            </table>

            <div class="clinical-info">
              <h5><el-icon><FirstAidKit /></el-icon> 临床信息</h5>
              <p>{{ specimenInfo.clinicalInfo }}</p>
            </div>
          </el-card>
        </el-col>

        <!-- Right Panel - 16 cols -->
        <el-col :span="16" class="right-panel">
          <div class="report-section-header">
            <el-icon><DocumentChecked /></el-icon>
            <span>病理诊断报告</span>
          </div>

          <!-- Workflow Steps -->
          <div class="review-steps">
            <!-- Step 1: Primary Diagnosis -->
            <div class="review-step" :class="getStepClass(1)">
              <div class="step-number">1</div>
              <div class="step-content">
                <div class="step-header">
                  <h4>初诊 (Primary Diagnosis)</h4>
                  <el-tag :type="getStepTagType(1)" effect="dark" size="small">{{ getStepStatusText(1) }}</el-tag>
                </div>

                <div v-if="stepStatus[1] !== 'locked'" class="step-form">
                  <el-form :model="step1Form" label-position="top">
                    <el-form-item label="初诊医师">
                      <el-select v-model="step1Form.primaryDoctor" placeholder="请选择初诊医师" style="width: 100%">
                        <el-option v-for="doc in doctorList" :key="doc.id" :label="doc.name" :value="doc.id" />
                      </el-select>
                    </el-form-item>

                    <el-form-item label="巨检描述">
                      <el-input v-model="step1Form.grossDescription" type="textarea" :rows="2" placeholder="请输入巨检描述" />
                    </el-form-item>

                    <el-form-item label="镜检描述">
                      <el-input v-model="step1Form.microscopicDescription" type="textarea" :rows="3" placeholder="请输入镜检描述" />
                    </el-form-item>

                    <el-form-item label="病理诊断">
                      <el-input v-model="step1Form.pathologicalDiagnosis" type="textarea" :rows="3" placeholder="请输入病理诊断" />
                    </el-form-item>
                  </el-form>

                  <div class="step-actions">
                    <el-button type="primary" @click="savePrimaryDiagnosis">
                      <el-icon><Check /></el-icon> 保存并提交复诊
                    </el-button>
                  </div>
                </div>

                <div v-else class="step-locked">
                  <el-icon class="lock-icon"><Lock /></el-icon>
                  <p>请先完成前置步骤</p>
                </div>
              </div>
            </div>

            <!-- Step 2: Review -->
            <div class="review-step" :class="getStepClass(2)">
              <div class="step-number">2</div>
              <div class="step-content">
                <div class="step-header">
                  <h4>复诊 (Review)</h4>
                  <el-tag :type="getStepTagType(2)" effect="dark" size="small">{{ getStepStatusText(2) }}</el-tag>
                </div>

                <div v-if="stepStatus[2] !== 'locked'" class="step-form">
                  <el-alert type="warning" :closable="false" show-icon class="mb-3">
                    初诊医师：{{ getDoctorName(step1Form.primaryDoctor) }}
                  </el-alert>

                  <div class="primary-summary">
                    <p><strong>病理诊断：</strong>{{ step1Form.pathologicalDiagnosis || '无' }}</p>
                  </div>

                  <el-form :model="step2Form" label-position="top">
                    <el-form-item label="复诊医师">
                      <el-select v-model="step2Form.reviewDoctor" placeholder="请选择复诊医师" style="width: 100%">
                        <el-option v-for="doc in doctorList" :key="doc.id" :label="doc.name" :value="doc.id" />
                      </el-select>
                    </el-form-item>

                    <el-form-item label="复诊意见">
                      <el-input v-model="step2Form.reviewComments" type="textarea" :rows="3" placeholder="请输入复诊意见" />
                    </el-form-item>
                  </el-form>

                  <div class="step-actions">
                    <el-button type="success" @click="approveReview">
                      <el-icon><CircleCheck /></el-icon> 同意并提交审核
                    </el-button>
                    <el-button type="warning" @click="backToStep(1)">
                      <el-icon><Edit /></el-icon> 退回修改
                    </el-button>
                  </div>
                </div>

                <div v-else class="step-locked">
                  <el-icon class="lock-icon"><Lock /></el-icon>
                  <p>等待初诊完成</p>
                </div>
              </div>
            </div>

            <!-- Step 3: Authorization -->
            <div class="review-step" :class="getStepClass(3)">
              <div class="step-number">3</div>
              <div class="step-content">
                <div class="step-header">
                  <h4>审核签发 (Authorization)</h4>
                  <el-tag :type="getStepTagType(3)" effect="dark" size="small">{{ getStepStatusText(3) }}</el-tag>
                </div>

                <div v-if="stepStatus[3] !== 'locked'" class="step-form">
                  <el-alert type="error" :closable="false" show-icon class="mb-3">
                    最终审核，签发后报告将正式发布
                  </el-alert>

                  <div class="review-summary">
                    <p><strong>初诊医师：</strong>{{ getDoctorName(step1Form.primaryDoctor) }}</p>
                    <p><strong>复诊医师：</strong>{{ getDoctorName(step2Form.reviewDoctor) }}</p>
                    <p><strong>诊断结果：</strong>{{ step1Form.pathologicalDiagnosis }}</p>
                  </div>

                  <el-form :model="step3Form" label-position="top">
                    <el-form-item label="签发医师">
                      <el-select v-model="step3Form.authorizeDoctor" placeholder="请选择签发医师" style="width: 100%">
                        <el-option v-for="doc in seniorDoctors" :key="doc.id" :label="doc.name" :value="doc.id" />
                      </el-select>
                    </el-form-item>

                    <el-form-item label="审核意见">
                      <el-input v-model="step3Form.authorizationComments" type="textarea" :rows="3" placeholder="请输入审核意见" />
                    </el-form-item>

                    <el-form-item>
                      <el-checkbox v-model="step3Form.confirmed">我已核对报告内容，确认无误</el-checkbox>
                    </el-form-item>
                  </el-form>

                  <div class="step-actions">
                    <el-button type="success" :disabled="!step3Form.confirmed" @click="authorizeReport">
                      <el-icon><CircleCheck /></el-icon> 审核通过并签发
                    </el-button>
                    <el-button type="warning" @click="backToStep(2)">
                      <el-icon><Edit /></el-icon> 退回修改
                    </el-button>
                  </div>
                </div>

                <div v-else class="step-locked">
                  <el-icon class="lock-icon"><Lock /></el-icon>
                  <p>等待复诊完成</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Final Actions -->
          <div class="final-actions">
            <el-button type="primary" size="large" :disabled="currentStep < 4" @click="publishReport">
              <el-icon><Promotion /></el-icon> 发布报告
            </el-button>
            <el-button size="large" @click="previewVisible = true">
              <el-icon><View /></el-icon> 预览报告
            </el-button>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- Report Preview Modal -->
    <el-dialog v-model="previewVisible" title="报告预览" width="800px" destroy-on-close>
      <div class="report-preview">
        <div class="report-header">
          <h2>病理诊断报告书</h2>
          <div class="report-subtitle">PATHOLOGY DIAGNOSIS REPORT</div>
        </div>
        
        <table class="report-info-table">
          <tr>
            <td class="label">病理号</td>
            <td>{{ specimenInfo.pathologyNo }}</td>
            <td class="label">患者姓名</td>
            <td>{{ specimenInfo.patientName }}</td>
          </tr>
          <tr>
            <td class="label">性别</td>
            <td>{{ specimenInfo.gender }}</td>
            <td class="label">年龄</td>
            <td>{{ specimenInfo.age }}岁</td>
          </tr>
          <tr>
            <td class="label">标本类型</td>
            <td>{{ specimenInfo.specimenType }}</td>
            <td class="label">取材部位</td>
            <td>{{ specimenInfo.sampleSite }}</td>
          </tr>
          <tr>
            <td class="label">送检科室</td>
            <td>{{ specimenInfo.department }}</td>
            <td class="label">报告日期</td>
            <td>{{ reportDate }}</td>
          </tr>
        </table>

        <div class="diagnosis-section">
          <h4>巨检描述</h4>
          <div class="diagnosis-content">{{ step1Form.grossDescription || '无' }}</div>
        </div>

        <div class="diagnosis-section">
          <h4>镜检描述</h4>
          <div class="diagnosis-content">{{ step1Form.microscopicDescription || '无' }}</div>
        </div>

        <div class="diagnosis-section highlight">
          <h4>病理诊断</h4>
          <div class="diagnosis-content">{{ step1Form.pathologicalDiagnosis || '待诊断' }}</div>
        </div>

        <div class="signature-area">
          <div class="signature-row">
            <span>初诊医师：{{ getDoctorName(step1Form.primaryDoctor) }}</span>
            <span>复诊医师：{{ getDoctorName(step2Form.reviewDoctor) }}</span>
            <span>签发医师：{{ getDoctorName(step3Form.authorizeDoctor) }}</span>
          </div>
        </div>

        <div class="report-footer">
          <p>本报告仅供临床参考，最终诊断以正式报告为准</p>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
        <el-button type="primary" @click="printReport">
          <el-icon><Printer /></el-icon> 打印
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Document, ArrowLeft, Clock, InfoFilled, FirstAidKit,
  DocumentChecked, Lock, Check, CircleCheck, Edit,
  Promotion, View, Printer
} from '@element-plus/icons-vue'

// Types
interface Doctor {
  id: string
  name: string
  title: string
}

interface SpecimenInfo {
  pathologyNo: string
  patientName: string
  gender: string
  age: number
  specimenType: string
  sampleSite: string
  receiveTime: string
  department: string
  clinicalInfo: string
  tat: number
}

// Router
const router = useRouter()

// Mock Data
const specimenInfo: SpecimenInfo = {
  pathologyNo: 'P20260316001',
  patientName: '张三',
  gender: '男',
  age: 58,
  specimenType: '活检组织',
  sampleSite: '胃窦',
  receiveTime: '2026-03-14 09:30',
  department: '消化内科',
  clinicalInfo: '患者因上腹部不适2月余就诊，胃镜检查示胃窦部黏膜充血、糜烂。',
  tat: 52
}

const doctorList: Doctor[] = [
  { id: 'D001', name: '张医生', title: '主任医师' },
  { id: 'D002', name: '李医生', title: '副主任医师' },
  { id: 'D003', name: '王医生', title: '主治医师' },
  { id: 'D004', name: '刘医生', title: '主任医师' }
]

const seniorDoctors = computed(() => doctorList.filter(d => d.title.includes('主任')))

// State
const currentStep = ref(1)
const stepStatus = reactive<Record<number, 'pending' | 'active' | 'completed' | 'locked'>>({
  1: 'active',
  2: 'locked',
  3: 'locked'
})
const previewVisible = ref(false)
const reportDate = computed(() => new Date().toLocaleDateString('zh-CN'))

// Forms
const step1Form = reactive({
  primaryDoctor: '',
  grossDescription: '',
  microscopicDescription: '',
  pathologicalDiagnosis: ''
})

const step2Form = reactive({
  reviewDoctor: '',
  reviewComments: ''
})

const step3Form = reactive({
  authorizeDoctor: '',
  authorizationComments: '',
  confirmed: false
})

// Methods
const getTATClass = (tat: number) => {
  if (tat <= 24) return 'tat-normal'
  if (tat <= 48) return 'tat-warning'
  return 'tat-danger'
}

const getStepClass = (step: number) => {
  if (stepStatus[step] === 'locked') return 'locked'
  if (currentStep.value === step) return 'active'
  if (currentStep.value > step) return 'completed'
  return 'pending'
}

const getStepTagType = (step: number) => {
  if (stepStatus[step] === 'locked') return 'info'
  if (currentStep.value === step) return 'primary'
  if (currentStep.value > step) return 'success'
  return 'info'
}

const getStepStatusText = (step: number) => {
  if (stepStatus[step] === 'locked') return '锁定中'
  if (currentStep.value === step) return '进行中'
  if (currentStep.value > step) return step === 3 ? '已签发' : '已完成'
  return '待开始'
}

const getDoctorName = (id: string) => doctorList.find(d => d.id === id)?.name || '未选择'

const savePrimaryDiagnosis = () => {
  if (!step1Form.primaryDoctor) {
    ElMessage.warning('请选择初诊医师')
    return
  }
  if (!step1Form.pathologicalDiagnosis) {
    ElMessage.warning('请输入病理诊断')
    return
  }
  ElMessage.success('初诊已保存，已提交复诊')
  currentStep.value = 2
  stepStatus[2] = 'active'
}

const approveReview = () => {
  if (!step2Form.reviewDoctor) {
    ElMessage.warning('请选择复诊医师')
    return
  }
  ElMessage.success('复诊通过，已提交审核签发')
  currentStep.value = 3
  stepStatus[3] = 'active'
}

const backToStep = (step: number) => {
  ElMessageBox.confirm('确定要退回修改吗？', '确认退回', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    currentStep.value = step
    for (let i = step + 1; i <= 3; i++) {
      stepStatus[i] = 'locked'
    }
    ElMessage.info('已退回修改')
  })
}

const authorizeReport = () => {
  if (!step3Form.authorizeDoctor) {
    ElMessage.warning('请选择签发医师')
    return
  }
  ElMessage.success('报告已审核签发')
  currentStep.value = 4
  stepStatus[3] = 'completed'
}

const publishReport = () => {
  ElMessage.success('报告已发布')
  setTimeout(() => router.push('/report-management'), 1500)
}

const printReport = () => {
  ElMessage.success('正在打印报告...')
}
</script>

<style scoped lang="scss">
$primary-purple: #5a67d8;
$primary-purple-dark: #6b46c1;
$bg-color: #f8fafc;

// Status colors
$status-yellow: #f59e0b;
$status-blue: #0ea5e9;
$status-green: #10b981;
$status-gray: #6b7280;

.pathology-report-page {
  min-height: 100vh;
  background: $bg-color;
}

// Header
.page-header {
  background: linear-gradient(135deg, $primary-purple 0%, $primary-purple-dark 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

  .header-left {
    h3 {
      margin: 0 0 0.5rem 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    p {
      margin: 0 0 0.75rem 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }

    .tat-indicator {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-size: 0.85rem;

      &.tat-normal { background: rgba(16, 185, 129, 0.2); color: #10b981; }
      &.tat-warning { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
      &.tat-danger { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
    }
  }

  .btn-back {
    background: transparent;
    border-color: rgba(255, 255, 255, 0.5);
    color: white;

    &:hover {
      background: rgba(255, 255, 255, 0.9);
      color: $primary-purple-dark;
    }
  }
}

// Content
.content-wrapper {
  padding: 1.5rem;
}

.main-layout {
  .left-panel, .right-panel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
}

// Specimen Card
.specimen-card {
  .card-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
    color: $status-blue;
  }

  .info-table {
    width: 100%;
    border-collapse: collapse;

    tr { border-bottom: 1px solid #e5e7eb; }
    tr:last-child { border-bottom: none; }

    td {
      padding: 0.75rem 0.5rem;
      font-size: 0.9rem;

      &.label { color: #6b7280; font-weight: 500; width: 35%; }
      &.value { color: #374151; font-weight: 600; }
    }
  }

  .clinical-info {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid #e5e7eb;

    h5 {
      margin: 0 0 0.5rem 0;
      font-size: 0.9rem;
      color: #374151;
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    p {
      margin: 0;
      font-size: 0.85rem;
      color: #4b5563;
      line-height: 1.6;
    }
  }
}

// Report Section Header
.report-section-header {
  background: linear-gradient(135deg, $primary-purple 0%, $primary-purple-dark 100%);
  color: white;
  padding: 1rem 1.5rem;
  border-radius: 8px 8px 0 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  font-size: 1.1rem;
}

// Review Steps
.review-steps {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.review-step {
  background: white;
  border-radius: 8px;
  border: 2px solid #e5e7eb;
  position: relative;
  padding: 1.5rem;
  transition: all 0.3s ease;

  .step-number {
    position: absolute;
    top: -12px;
    left: 20px;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: white;
    border: 2px solid currentColor;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 0.9rem;
    z-index: 1;
  }

  .step-content {
    margin-top: 0.5rem;

    .step-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;

      h4 { margin: 0; font-size: 1.1rem; }
    }

    .step-form {
      .step-actions {
        display: flex;
        gap: 0.75rem;
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #e5e7eb;
      }
    }

    .step-locked {
      text-align: center;
      padding: 2rem;
      color: #9ca3af;

      .lock-icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
      p { margin: 0; }
    }
  }

  // Step state styles
  &.pending {
    border-color: $status-yellow;
    background: #fffbf0;
    .step-number { color: $status-yellow; border-color: $status-yellow; }
  }

  &.active {
    border-color: $status-blue;
    background: #f0f9ff;
    box-shadow: 0 4px 12px rgba(14, 165, 233, 0.15);
    .step-number { color: white; background: $status-blue; border-color: $status-blue; }
  }

  &.completed {
    border-color: $status-green;
    background: #f0fdf4;
    .step-number { color: $status-green; border-color: $status-green; }
  }

  &.locked {
    border-color: $status-gray;
    opacity: 0.7;
    .step-number { color: $status-gray; border-color: $status-gray; }
  }
}

.primary-summary, .review-summary {
  background: #f9fafb;
  padding: 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;

  p { margin: 0 0 0.5rem 0; font-size: 0.9rem; color: #4b5563; }
  p:last-child { margin-bottom: 0; }
}

.mb-3 { margin-bottom: 1rem; }

// Final Actions
.final-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

// Report Preview
.report-preview {
  font-family: 'SimSun', '宋体', serif;
  background: white;
  padding: 2rem;

  .report-header {
    text-align: center;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid $primary-purple;

    h2 { margin: 0 0 0.5rem 0; font-size: 1.75rem; letter-spacing: 0.5rem; }
    .report-subtitle { color: #6b7280; font-size: 0.9rem; letter-spacing: 0.25rem; }
  }

  .report-info-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 1.5rem;

    td {
      padding: 0.75rem;
      border: 1px solid #e5e7eb;
      font-size: 0.9rem;

      &.label { background: #f9fafb; width: 15%; font-weight: 600; }
    }
  }

  .diagnosis-section {
    margin-bottom: 1.5rem;

    h4 {
      margin: 0 0 0.75rem 0;
      font-size: 1rem;
      color: #374151;
      padding-left: 0.5rem;
      border-left: 4px solid $primary-purple;
    }

    .diagnosis-content {
      padding: 1rem;
      background: #f9fafb;
      border-radius: 4px;
      line-height: 1.8;
      font-size: 0.95rem;
    }

    &.highlight {
      h4 { border-left-color: #ef4444; color: #ef4444; }
      .diagnosis-content { background: #fef2f2; font-weight: 500; }
    }
  }

  .signature-area {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px dashed #e5e7eb;

    .signature-row {
      display: flex;
      justify-content: space-around;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
  }

  .report-footer {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid #e5e7eb;
    text-align: center;
    font-size: 0.8rem;
    color: #9ca3af;

    p { margin: 0.25rem 0; }
  }
}

// Responsive
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
  }

  .final-actions {
    flex-wrap: wrap;
  }
}
</style>
