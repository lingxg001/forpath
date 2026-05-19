<template>
  <div class="pathology-report-page">
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Document /></el-icon> 7.4 检测后过程</h3>
        <p>CNAS-CL02:2023 Clause 7.4 - 结果复核、结果报告、危急值管理</p>
        <div class="tat-indicator" :class="getTATClass(specimenInfo.tat)"><el-icon><Clock /></el-icon> TAT: {{ specimenInfo.tat }}h</div>
      </div>
      <el-button class="btn-back" @click="$router.back()"><el-icon><ArrowLeft /></el-icon> 返回</el-button>
    </div>
    <div class="content-wrapper">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-card>
            <template #header><div class="card-header"><el-icon><InfoFilled /></el-icon> 标本信息</div></template>
            <table class="info-table">
              <tr v-for="(item, key) in SPECIMEN_FIELDS" :key="key"><td class="label">{{ item.label }}</td><td class="value">{{ item.format ? item.format(specimenInfo) : specimenInfo[key] }}</td></tr>
            </table>
            <div class="clinical-info">
              <h5><el-icon><FirstAidKit /></el-icon> 临床信息</h5>
              <p>{{ specimenInfo.clinicalInfo }}</p>
            </div>
          </el-card>
        </el-col>
        <el-col :span="16">
          <div class="report-section-header"><el-icon><DocumentChecked /></el-icon> 病理诊断报告</div>
          <div class="review-steps">
            <div v-for="step in steps" :key="step.id" class="review-step" :class="getStepClass(step.id)">
              <div class="step-number">{{ step.id }}</div>
              <div class="step-content">
                <div class="step-header"><h4>{{ step.title }}</h4><el-tag :type="getStepTagType(step.id)" effect="dark" size="small">{{ getStepStatusText(step.id) }}</el-tag></div>
                <div v-if="stepStatus[step.id] !== 'locked'" class="step-form">
                  <el-alert v-if="step.alert" :type="step.alertType" :closable="false" show-icon class="mb-3">{{ step.id === 2 ? `初诊医师：${getDoctorName(step1Form.primaryDoctor)}` : step.alert }}</el-alert>
                  <template v-if="step.id === 1">
                    <el-form :model="step1Form" label-position="top">
                      <el-form-item label="初诊医师"><el-select v-model="step1Form.primaryDoctor" placeholder="请选择" style="width: 100%"><el-option v-for="doc in doctorList" :key="doc.id" :label="doc.name" :value="doc.id" /></el-select></el-form-item>
                      <el-form-item v-for="f in STEP1_FIELDS" :key="f.prop" :label="f.label"><el-input v-model="step1Form[f.prop]" type="textarea" :rows="f.rows" :placeholder="f.placeholder" /></el-form-item>
                    </el-form>
                    <div class="step-actions"><el-button type="primary" @click="savePrimaryDiagnosis"><el-icon><Check /></el-icon> 保存并提交复诊</el-button></div>
                  </template>
                  <template v-if="step.id === 2">
                    <div class="summary-box"><p><strong>病理诊断：</strong>{{ step1Form.pathologicalDiagnosis || '无' }}</p></div>
                    <el-form :model="step2Form" label-position="top">
                      <el-form-item label="复诊医师"><el-select v-model="step2Form.reviewDoctor" placeholder="请选择" style="width: 100%"><el-option v-for="doc in doctorList" :key="doc.id" :label="doc.name" :value="doc.id" /></el-select></el-form-item>
                      <el-form-item label="复诊意见"><el-input v-model="step2Form.reviewComments" type="textarea" :rows="3" placeholder="请输入复诊意见" /></el-form-item>
                    </el-form>
                    <div class="step-actions">
                      <el-button type="success" @click="approveReview"><el-icon><CircleCheck /></el-icon> 同意并提交审核</el-button>
                      <el-button type="warning" @click="backToStep(1)"><el-icon><Edit /></el-icon> 退回修改</el-button>
                    </div>
                  </template>
                  <template v-if="step.id === 3">
                    <div class="summary-box">
                      <p><strong>初诊医师：</strong>{{ getDoctorName(step1Form.primaryDoctor) }}</p>
                      <p><strong>复诊医师：</strong>{{ getDoctorName(step2Form.reviewDoctor) }}</p>
                      <p><strong>诊断结果：</strong>{{ step1Form.pathologicalDiagnosis }}</p>
                    </div>
                    <el-form :model="step3Form" label-position="top">
                      <el-form-item label="签发医师"><el-select v-model="step3Form.authorizeDoctor" placeholder="请选择" style="width: 100%"><el-option v-for="doc in seniorDoctors" :key="doc.id" :label="doc.name" :value="doc.id" /></el-select></el-form-item>
                      <el-form-item label="审核意见"><el-input v-model="step3Form.authorizationComments" type="textarea" :rows="3" placeholder="请输入审核意见" /></el-form-item>
                      <el-form-item><el-checkbox v-model="step3Form.confirmed">我已核对报告内容，确认无误</el-checkbox></el-form-item>
                    </el-form>
                    <div class="step-actions">
                      <el-button type="success" :disabled="!step3Form.confirmed" @click="authorizeReport"><el-icon><CircleCheck /></el-icon> 审核通过并签发</el-button>
                      <el-button type="warning" @click="backToStep(2)"><el-icon><Edit /></el-icon> 退回修改</el-button>
                    </div>
                  </template>
                </div>
                <div v-else class="step-locked"><el-icon class="lock-icon"><Lock /></el-icon><p>{{ ['','请先完成前置步骤','等待初诊完成','等待复诊完成'][step.id] }}</p></div>
              </div>
            </div>
          </div>
          <div class="final-actions">
            <el-button type="primary" size="large" :disabled="currentStep < 4" @click="publishReport"><el-icon><Promotion /></el-icon> 发布报告</el-button>
            <el-button size="large" @click="previewVisible = true"><el-icon><View /></el-icon> 预览报告</el-button>
          </div>
        </el-col>
      </el-row>
    </div>
    <el-dialog v-model="previewVisible" title="报告预览" width="800px" destroy-on-close>
      <div class="report-preview">
        <div class="report-header"><h2>病理诊断报告书</h2><div class="report-subtitle">PATHOLOGY DIAGNOSIS REPORT</div></div>
        <table class="report-info-table">
          <tr><td class="label">病理号</td><td>{{ specimenInfo.pathologyNo }}</td><td class="label">患者姓名</td><td>{{ specimenInfo.patientName }}</td></tr>
          <tr><td class="label">性别</td><td>{{ specimenInfo.gender }}</td><td class="label">年龄</td><td>{{ specimenInfo.age }}岁</td></tr>
          <tr><td class="label">标本类型</td><td>{{ specimenInfo.specimenType }}</td><td class="label">取材部位</td><td>{{ specimenInfo.sampleSite }}</td></tr>
          <tr><td class="label">送检科室</td><td>{{ specimenInfo.department }}</td><td class="label">报告日期</td><td>{{ reportDate }}</td></tr>
        </table>
        <div v-for="(item, idx) in previewSections" :key="idx" class="diagnosis-section" :class="{ highlight: item.highlight }"><h4>{{ item.title }}</h4><div class="diagnosis-content">{{ item.content || '无' }}</div></div>
        <div class="signature-area"><span>初诊医师：{{ getDoctorName(step1Form.primaryDoctor) }}</span><span>复诊医师：{{ getDoctorName(step2Form.reviewDoctor) }}</span><span>签发医师：{{ getDoctorName(step3Form.authorizeDoctor) }}</span></div>
        <div class="report-footer">本报告仅供临床参考，最终诊断以正式报告为准</div>
      </div>
      <template #footer><el-button @click="previewVisible = false">关闭</el-button><el-button type="primary" @click="printReport"><el-icon><Printer /></el-icon> 打印</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { Document, ArrowLeft, Clock, InfoFilled, FirstAidKit, DocumentChecked, Lock, Check, CircleCheck, Edit, Promotion, View, Printer } from '@element-plus/icons-vue'
import { usePathologyReport } from './composables'
import { SPECIMEN_FIELDS, STEP1_FIELDS } from './utils/constants'

const {
  currentStep, previewVisible, stepStatus, specimenInfo, step1Form, step2Form, step3Form,
  reportDate, seniorDoctors, previewSections, doctorList, steps,
  getTATClass, getStepClass, getStepTagType, getStepStatusText, getDoctorName,
  savePrimaryDiagnosis, approveReview, backToStep, authorizeReport, publishReport, printReport
} = usePathologyReport()
</script>

<style scoped lang="scss">
$primary: var(--medical-blue); $yellow: #f59e0b; $blue: #0ea5e9; $green: #10b981; $gray: #6b7280;
.pathology-report-page { min-height: 100vh; background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%); }
.page-header { background: linear-gradient(135deg, $primary 0%, var(--medical-blue) 100%); color: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between;
  h3 { margin: 0 0 0.5rem; font-size: 1.5rem; display: flex; align-items: center; gap: 0.5rem; }
  p { margin: 0 0 0.75rem; opacity: 0.9; font-size: 0.9rem; }
  .tat-indicator { display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.85rem; &.tat-normal { background: rgba(16,185,129,0.2); color: #10b981; } &.tat-warning { background: rgba(245,158,11,0.2); color: #f59e0b; } &.tat-danger { background: rgba(239,68,68,0.2); color: #ef4444; } }
  .btn-back { background: transparent; border-color: rgba(255,255,255,0.5); color: white; &:hover { background: rgba(255,255,255,0.9); color: $primary; } }
}
.content-wrapper { padding: 1.5rem; }
.card-header { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; color: $blue; }
.info-table { width: 100%; border-collapse: collapse; tr { border-bottom: 1px solid #e5e7eb; &:last-child { border: none; } } td { padding: 0.75rem 0.5rem; font-size: 0.9rem; &.label { color: #6b7280; font-weight: 500; width: 35%; } &.value { color: #374151; font-weight: 600; } } }
.clinical-info { margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e5e7eb; h5 { margin: 0 0 0.5rem; font-size: 0.9rem; color: #374151; display: flex; align-items: center; gap: 0.25rem; } p { margin: 0; font-size: 0.85rem; color: #4b5563; line-height: 1.6; } }
.report-section-header { background: linear-gradient(135deg, $primary 0%, var(--medical-blue) 100%); color: white; padding: 1rem 1.5rem; border-radius: 8px 8px 0 0; display: flex; align-items: center; gap: 0.5rem; font-weight: 600; font-size: 1.1rem; }
.review-steps { display: flex; flex-direction: column; gap: 1rem; }
.review-step { background: white; border-radius: 8px; border: 2px solid #e5e7eb; position: relative; padding: 1.5rem; transition: all 0.3s;
  .step-number { position: absolute; top: -12px; left: 20px; width: 32px; height: 32px; border-radius: 50%; background: white; border: 2px solid currentColor; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.9rem; }
  .step-content { margin-top: 0.5rem; }
  .step-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; h4 { margin: 0; font-size: 1.1rem; } }
  .step-form .step-actions { display: flex; gap: 0.75rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e5e7eb; }
  .step-locked { text-align: center; padding: 2rem; color: #9ca3af; .lock-icon { font-size: 2.5rem; margin-bottom: 0.5rem; } p { margin: 0; } }
  &.pending { border-color: $yellow; background: #fffbf0; .step-number { color: $yellow; border-color: $yellow; } }
  &.active { border-color: $blue; background: #f0f9ff; box-shadow: 0 4px 12px rgba(14,165,233,0.15); .step-number { color: white; background: $blue; border-color: $blue; } }
  &.completed { border-color: $green; background: #f0fdf4; .step-number { color: $green; border-color: $green; } }
  &.locked { border-color: $gray; opacity: 0.7; .step-number { color: $gray; border-color: $gray; } }
}
.summary-box { background: #f9fafb; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; p { margin: 0 0 0.5rem; font-size: 0.9rem; color: #4b5563; &:last-child { margin: 0; } } }
.mb-3 { margin-bottom: 1rem; }
.final-actions { display: flex; gap: 1rem; justify-content: center; padding: 1rem; background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
.report-preview { font-family: 'SimSun','宋体',serif; background: white; padding: 2rem;
  .report-header { text-align: center; margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 2px solid $primary; h2 { margin: 0 0 0.5rem; font-size: 1.75rem; letter-spacing: 0.5rem; } .report-subtitle { color: #6b7280; font-size: 0.9rem; letter-spacing: 0.25rem; } }
  .report-info-table { width: 100%; border-collapse: collapse; margin-bottom: 1.5rem; td { padding: 0.75rem; border: 1px solid #e5e7eb; font-size: 0.9rem; &.label { background: #f9fafb; width: 15%; font-weight: 600; } } }
  .diagnosis-section { margin-bottom: 1.5rem; h4 { margin: 0 0 0.75rem; font-size: 1rem; color: #374151; padding-left: 0.5rem; border-left: 4px solid $primary; } .diagnosis-content { padding: 1rem; background: #f9fafb; border-radius: 4px; line-height: 1.8; font-size: 0.95rem; } &.highlight { h4 { border-left-color: #ef4444; color: #ef4444; } .diagnosis-content { background: #fef2f2; font-weight: 500; } } }
  .signature-area { margin-top: 2rem; padding-top: 1.5rem; border-top: 1px dashed #e5e7eb; display: flex; justify-content: space-around; font-size: 0.9rem; }
  .report-footer { margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid #e5e7eb; text-align: center; font-size: 0.8rem; color: #9ca3af; }
}
@media (max-width: 768px) { .page-header { flex-direction: column; gap: 1rem; } .final-actions { flex-wrap: wrap; } }
</style>
