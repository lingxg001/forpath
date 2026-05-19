<template>
  <div class="processing-tracking-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Setting /></el-icon>
          7.3 检测过程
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
      <el-alert type="info" :closable="false" show-icon>
        <template #title>
          <strong>CNAS-CL02:2023 条款 7.3 检测过程</strong>
        </template>
        <template #default>
          <div class="alert-content">
            <p>本条款涵盖检测方法的选择、验证和确认，以及检测过程中的质量控制要求。包括样本处理、检测程序执行、质控品使用、结果记录等关键环节。</p>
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
                <el-tag :type="getStepStatusType(0)" effect="dark" size="small">{{ getStepStatusText(0) }}</el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[0]" label-width="100px" :disabled="!isStepActive(0)">
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="技术人员">
                        <el-select v-model="stepForms[0].technician" placeholder="选择技术人员" style="width: 100%">
                          <el-option v-for="tech in TECHNICIANS" :key="tech" :label="tech" :value="tech" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="开始时间">
                        <el-date-picker v-model="stepForms[0].startTime" type="datetime" placeholder="选择开始时间" style="width: 100%" />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button type="primary" :disabled="!canCompleteStep(0)" @click="completeStep(0)">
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
                <el-tag :type="getStepStatusType(1)" effect="dark" size="small">{{ getStepStatusText(1) }}</el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[1]" label-width="100px" :disabled="!isStepActive(1)">
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="取材医生">
                        <el-select v-model="stepForms[1].doctor" placeholder="选择取材医生" style="width: 100%">
                          <el-option v-for="doc in DOCTORS" :key="doc" :label="doc" :value="doc" />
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
                    <el-input v-model="stepForms[1].description" type="textarea" :rows="2" placeholder="描述取材情况，包括组织大小、颜色、质地等" />
                  </el-form-item>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button type="primary" :disabled="!canCompleteStep(1)" @click="completeStep(1)">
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
                <el-tag :type="getStepStatusType(2)" effect="dark" size="small">{{ getStepStatusText(2) }}</el-tag>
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
                <el-button type="primary" :disabled="!canCompleteStep(2)" @click="completeStep(2)">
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
                <el-tag :type="getStepStatusType(3)" effect="dark" size="small">{{ getStepStatusText(3) }}</el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[3]" label-width="100px" :disabled="!isStepActive(3)">
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="切面方向">
                        <el-select v-model="stepForms[3].orientation" placeholder="选择切面方向" style="width: 100%">
                          <el-option label="横切" value="transverse" />
                          <el-option label="纵切" value="longitudinal" />
                          <el-option label="水平切" value="horizontal" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="技术人员">
                        <el-select v-model="stepForms[3].technician" placeholder="选择技术人员" style="width: 100%">
                          <el-option v-for="tech in TECHNICIANS" :key="tech" :label="tech" :value="tech" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button type="primary" :disabled="!canCompleteStep(3)" @click="completeStep(3)">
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
                  <p class="step-desc">石蜡切片，制备薄层组织切片</p>
                </div>
                <el-tag :type="getStepStatusType(4)" effect="dark" size="small">{{ getStepStatusText(4) }}</el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[4]" label-width="100px" :disabled="!isStepActive(4)">
                  <el-row :gutter="16">
                    <el-col :span="8">
                      <el-form-item label="切片数量">
                        <el-input-number v-model="stepForms[4].sectionCount" :min="1" :max="50" style="width: 100%" />
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="切片厚度">
                        <el-select v-model="stepForms[4].thickness" placeholder="选择厚度" style="width: 100%">
                          <el-option label="3μm" value="3" />
                          <el-option label="4μm" value="4" />
                          <el-option label="5μm" value="5" />
                          <el-option label="6μm" value="6" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="技术人员">
                        <el-select v-model="stepForms[4].technician" placeholder="选择技术人员" style="width: 100%">
                          <el-option v-for="tech in TECHNICIANS" :key="tech" :label="tech" :value="tech" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button type="primary" :disabled="!canCompleteStep(4)" @click="completeStep(4)">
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
                  <p class="step-desc">HE染色或其他特殊染色方法</p>
                </div>
                <el-tag :type="getStepStatusType(5)" effect="dark" size="small">{{ getStepStatusText(5) }}</el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[5]" label-width="100px" :disabled="!isStepActive(5)">
                  <el-row :gutter="16">
                    <el-col :span="8">
                      <el-form-item label="染色方法">
                        <el-select v-model="stepForms[5].method" placeholder="选择染色方法" style="width: 100%">
                          <el-option label="HE染色" value="HE" />
                          <el-option label="免疫组化" value="IHC" />
                          <el-option label="特殊染色" value="special" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="染色结果">
                        <el-select v-model="stepForms[5].result" placeholder="选择结果" style="width: 100%">
                          <el-option label="良好" value="good" />
                          <el-option label="一般" value="fair" />
                          <el-option label="需重染" value="redo" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="8">
                      <el-form-item label="技术人员">
                        <el-select v-model="stepForms[5].technician" placeholder="选择技术人员" style="width: 100%">
                          <el-option v-for="tech in TECHNICIANS" :key="tech" :label="tech" :value="tech" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-form-item label="备注">
                    <el-input v-model="stepForms[5].notes" type="textarea" :rows="2" placeholder="染色过程中的备注信息" />
                  </el-form-item>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button type="primary" :disabled="!canCompleteStep(5)" @click="completeStep(5)">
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
                  <p class="step-desc">切片质量检查，记录质控结果</p>
                </div>
                <el-tag :type="getStepStatusType(6)" effect="dark" size="small">{{ getStepStatusText(6) }}</el-tag>
              </div>
              <div class="step-body">
                <el-form :model="stepForms[6]" label-width="100px" :disabled="!isStepActive(6)">
                  <el-row :gutter="16">
                    <el-col :span="12">
                      <el-form-item label="质控结果">
                        <el-radio-group v-model="stepForms[6].qcResult">
                          <el-radio label="pass">合格</el-radio>
                          <el-radio label="fail">不合格</el-radio>
                        </el-radio-group>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-form-item label="问题描述" v-if="stepForms[6].qcResult === 'fail'">
                    <el-input v-model="stepForms[6].issues" type="textarea" :rows="2" placeholder="描述发现的问题" />
                  </el-form-item>
                </el-form>
              </div>
              <div class="step-footer">
                <el-button type="primary" :disabled="!canCompleteStep(6)" @click="completeStep(6)">
                  <el-icon><Check /></el-icon> 完成此步骤
                </el-button>
              </div>
            </div>

            <!-- 完成处理按钮 -->
            <div class="complete-section" v-if="allStepsCompleted">
              <el-divider />
              <div class="complete-actions">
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
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Setting, ArrowLeft, InfoFilled, Timer, Clock, User, VideoPlay,
  Scissor, FirstAidKit, Box, Crop, Brush, CircleCheck, Check
} from '@element-plus/icons-vue'
import { useProcessingTracking } from './composables'
import { TECHNICIANS, DOCTORS } from './utils/constants'

const {
  specimen, processingSteps, stepForms, allStepsCompleted,
  getCurrentStatusType, getTimelineItemClass, getStepCardClass,
  getStepStatusType, getStepStatusText, isStepActive, canCompleteStep,
  completeStep, completeProcessing, goBack, goToWizard
} = useProcessingTracking()
</script>

<style scoped lang="scss">
$primary: var(--medical-blue);
$primary-dark: var(--medical-blue-light);
$success: #198754;
$warning: #f59e0b;
$danger: #dc3545;
$info: #6c757d;
$active-blue: var(--medical-blue);
$light-blue: #f0f7ff;
$light-green: #f8fff9;

.processing-tracking-page {
  min-height: 100vh;
  background: #f8fafc;
}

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
      .header-icon { font-size: 1.75rem; }
    }
    p { margin: 0.25rem 0 0 0; opacity: 0.95; font-size: 0.9rem; }
  }

  .header-actions { display: flex; gap: 0.75rem; }

  .btn-outline-light {
    background: transparent;
    border-color: rgba(255,255,255,0.5);
    color: white;
    &:hover {
      background: rgba(255,255,255,0.1);
      border-color: white;
    }
  }
}

.cnas-alert-wrapper {
  padding: 1.5rem 2rem 0;
  background: #f8fafc;
  .alert-content {
    p { margin: 0.5rem 0; line-height: 1.6; }
    .alert-docs {
      margin-top: 0.75rem;
      .el-tag { margin-right: 0.5rem; }
    }
  }
}

.content-wrapper { padding: 1.5rem 2rem; }

.card-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #374151;
  &.bg-primary {
    background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
    color: white;
    margin: -1rem -1.25rem 1rem;
    padding: 1rem 1.25rem;
  }
}

.specimen-card, .timeline-card { margin-bottom: 1.5rem; }

.info-table {
  width: 100%;
  td {
    padding: 0.75rem 0;
    border-bottom: 1px solid #e5e7eb;
    &.label {
      color: #6b7280;
      font-size: 0.875rem;
      width: 100px;
    }
    &.value {
      color: #1f2937;
      font-weight: 500;
      text-align: right;
    }
  }
  tr:last-child td { border-bottom: none; }
}

.progress-timeline {
  position: relative;
  .timeline-item {
    position: relative;
    padding-left: 2rem;
    padding-bottom: 1.5rem;
    &:last-child { padding-bottom: 0; }
    
    .timeline-dot {
      position: absolute;
      left: 0;
      top: 0.25rem;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: white;
      border: 2px solid $info;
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
      .timeline-title { font-weight: 600; color: #374151; font-size: 0.95rem; }
      .timeline-time, .timeline-operator {
        font-size: 0.8rem;
        color: #6b7280;
        margin-top: 0.25rem;
        display: flex;
        align-items: center;
        gap: 0.25rem;
      }
    }
    
    &.is-completed {
      .timeline-dot { background: $success; border-color: $success; }
      .timeline-line { background: $success; }
      .timeline-title { color: $success; }
    }
    
    &.is-active {
      .timeline-dot { border-color: $active-blue; background: $active-blue; box-shadow: 0 0 0 4px rgba(var(--medical-blue-rgb), 0.2); }
      .timeline-title { color: $active-blue; }
    }
  }
}

.steps-container { display: flex; flex-direction: column; gap: 1.5rem; }

.step-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &.is-pending { opacity: 0.7; background: #f9fafb; }
  &.is-active { border-color: $active-blue; box-shadow: 0 0 0 1px $active-blue, 0 4px 12px rgba(var(--medical-blue-rgb), 0.15); }
  &.is-completed { border-color: $success; background: $light-green; }
  
  .step-header {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.25rem;
    background: #f9fafb;
    border-bottom: 1px solid #e5e7eb;
    
    .step-icon-wrapper {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
    }
    
    .step-info {
      flex: 1;
      .step-title { margin: 0; font-size: 1.1rem; color: #1f2937; }
      .step-desc { margin: 0.25rem 0 0 0; font-size: 0.85rem; color: #6b7280; }
    }
  }
  
  .step-body { padding: 1.25rem; }
  
  .step-footer {
    padding: 1rem 1.25rem;
    background: #f9fafb;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
  }
}

.complete-section {
  text-align: center;
  padding: 2rem 0;
  
  .btn-complete {
    padding: 1rem 2rem;
    font-size: 1.1rem;
    font-weight: 600;
  }
}
</style>
