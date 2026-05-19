<template>
  <div class="audit-page">
    <!-- 头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="mr-2"><DocumentChecked /></el-icon>内部审核管理</h3>
        <p>CNAS-CL02:2023 Clause 8.8 - 内部审核</p>
      </div>
      <div>
        <el-button type="info" plain @click="$router.back()"><el-icon><ArrowLeft /></el-icon> 返回</el-button>
        <el-button type="primary" class="ml-2" @click="openAdd"><el-icon><Plus /></el-icon> 新增</el-button>
      </div>
    </div>

    <!-- 内容 -->
    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6" v-for="item in statCards" :key="item.key">
          <div class="stat-card" :class="`border-${item.type}`">
            <div class="stat-value">{{ stats[item.key] }}</div>
            <div class="stat-label">{{ item.label }}</div>
          </div>
        </el-col>
      </el-row>

      <!-- 表格 -->
      <base-table :data="auditList" :loading="loading" :columns="columns" :show-search="false" :show-toolbar="false" :show-pagination="false" @edit="handleEdit" @view="handleView" @delete="handleDelete" />
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑审核计划' : '新增审核计划'" width="650px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="审核编号" prop="auditNo"><el-input v-model="form.auditNo" placeholder="如：IA-2024-001" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="审核类型" prop="auditType"><el-select v-model="form.auditType" placeholder="请选择" style="width: 100%"><el-option label="年度计划" value="年度计划" /><el-option label="月度审核" value="月度审核" /><el-option label="专项审核" value="专项审核" /></el-select></el-form-item></el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="审核日期" prop="auditDate"><el-date-picker v-model="form.auditDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="状态" prop="status"><el-select v-model="form.status" placeholder="请选择" style="width: 100%"><el-option label="待执行" value="待执行" /><el-option label="进行中" value="进行中" /><el-option label="已完成" value="已完成" /></el-select></el-form-item></el-col>
        </el-row>
        <el-form-item label="审核范围" prop="scope"><el-input v-model="form.scope" type="textarea" :rows="2" placeholder="请输入审核范围" /></el-form-item>
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="审核组长" prop="leader"><el-input v-model="form.leader" placeholder="请输入审核组长" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="审核员" prop="auditor"><el-input v-model="form.auditor" placeholder="请输入审核员" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="审核发现" prop="findings"><el-input-number v-model="form.findings" :min="0" style="width: 100%" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="不符合项数量" prop="ncCount"><el-input-number v-model="form.ncCount" :min="0" style="width: 100%" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="审核结论" prop="conclusion"><el-input v-model="form.conclusion" type="textarea" :rows="2" placeholder="请输入审核结论" /></el-form-item>
        <el-form-item label="整改措施" prop="correctiveAction"><el-input v-model="form.correctiveAction" type="textarea" :rows="2" placeholder="请输入整改措施" /></el-form-item>
        <el-form-item label="描述" prop="description"><el-input v-model="form.description" type="textarea" :rows="2" placeholder="请输入描述" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="dialogVisible = false">取消</el-button><el-button type="primary" @click="submit">确定</el-button></template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="viewVisible" title="审核详情" width="600px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="审核编号">{{ current.auditNo }}</el-descriptions-item>
        <el-descriptions-item label="审核类型">{{ current.auditType }}</el-descriptions-item>
        <el-descriptions-item label="审核日期">{{ current.auditDate }}</el-descriptions-item>
        <el-descriptions-item label="状态"><el-tag :type="getStatusType(current.status)">{{ current.status }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="审核组长">{{ current.leader }}</el-descriptions-item>
        <el-descriptions-item label="审核员">{{ current.auditor }}</el-descriptions-item>
        <el-descriptions-item label="审核发现">{{ current.findings }}</el-descriptions-item>
        <el-descriptions-item label="不符合项数量"><el-tag :type="current.ncCount > 0 ? 'warning' : 'success'">{{ current.ncCount }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="审核范围" :span="2">{{ current.scope }}</el-descriptions-item>
        <el-descriptions-item label="审核结论" :span="2">{{ current.conclusion || '-' }}</el-descriptions-item>
        <el-descriptions-item label="整改措施" :span="2">{{ current.correctiveAction || '-' }}</el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ current.description || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { DocumentChecked, ArrowLeft, Plus } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import { useAudit } from './useAudit'
import { auditApi } from './api/audit'
import { getStatusType, columns, statCards } from './config'
import type { AuditItem } from './types'

const { loading, auditList, stats, initData, saveData, calculateStats } = useAudit()
const dialogVisible = ref(false), viewVisible = ref(false), formRef = ref<FormInstance>(), isEdit = ref(false), editId = ref<number | null>(null), current = ref<AuditItem>({} as AuditItem)
const form = reactive<AuditItem>({ auditNo: '', auditType: '年度计划', scope: '', auditDate: '', auditor: '', status: '待执行', findings: 0, correctiveAction: '', leader: '', ncCount: 0, description: '', conclusion: '' })
const rules: FormRules = { auditNo: [{ required: true, message: '请输入审核编号', trigger: 'blur' }], auditType: [{ required: true, message: '请选择审核类型', trigger: 'change' }], auditDate: [{ required: true, message: '请选择审核日期', trigger: 'change' }], scope: [{ required: true, message: '请输入审核范围', trigger: 'blur' }], leader: [{ required: true, message: '请输入审核组长', trigger: 'blur' }], status: [{ required: true, message: '请选择状态', trigger: 'change' }] }

const reset = () => Object.assign(form, { auditNo: `IA-${new Date().getFullYear()}-${String(auditList.value.length + 1).padStart(3, '0')}`, auditType: '年度计划', scope: '', auditDate: '', auditor: '', status: '待执行', findings: 0, correctiveAction: '', leader: '', ncCount: 0, description: '', conclusion: '' })
const openAdd = () => { isEdit.value = false; editId.value = null; reset(); dialogVisible.value = true }
const handleEdit = (row: AuditItem) => { isEdit.value = true; editId.value = row.id || null; Object.assign(form, row); dialogVisible.value = true }
const handleView = (row: AuditItem) => { current.value = row; viewVisible.value = true }
const submit = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  try {
    await auditApi.save({ ...form, id: editId.value || undefined })
    ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
    await initData()
    calculateStats()
    dialogVisible.value = false
  } catch (e) {
    ElMessage.error('保存失败')
  }
}
const handleDelete = async (row: AuditItem) => {
  try {
    await ElMessageBox.confirm('确定要删除这条审核记录吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' })
    if (row.id) {
      await auditApi.delete(String(row.id))
      ElMessage.success('删除成功')
      await initData()
      calculateStats()
    }
  } catch (e) {
    if (e !== 'cancel') {
      console.error('删除失败:', e)
    }
  }
}
onMounted(() => { initData(); calculateStats() })
</script>

<style scoped lang="scss">
$primary: #667eea; $warning: #f59e0b; $success: #10b981; $bg: #f8fafc;
.audit-page { min-height: 100vh; background: $bg; }
.page-header { background: linear-gradient(135deg, $primary 0%, #6b46c1 100%); color: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,0.15); h3 { margin: 0; font-weight: 600; display: flex; align-items: center; gap: 0.5rem; } p { margin: 0.25rem 0 0; opacity: 0.95; font-size: 0.9rem; } }
.page-content { padding: 1.5rem 2rem; }
.stats-row { margin-bottom: 1.5rem; }
.stat-card { background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e8ecf1; transition: all 0.25s; &:hover { border-color: $primary; box-shadow: 0 8px 24px rgba(102,126,234,0.1); transform: translateY(-2px); } &.border-primary { border-left: 4px solid $primary; } &.border-warning { border-left: 4px solid $warning; } &.border-info { border-left: 4px solid $primary; } &.border-success { border-left: 4px solid $success; } }
.stat-value { font-size: 2rem; font-weight: 700; color: $primary; }
.stat-label { color: #6c757d; font-size: 0.875rem; margin-top: 0.25rem; }
.mr-2 { margin-right: 0.5rem; }
.ml-2 { margin-left: 0.5rem; }
</style>
