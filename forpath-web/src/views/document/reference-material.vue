<template>
  <div class="reference-material-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><i class="el-icon-box"></i> 参考物质管理</h3>
        <p class="sub-title">CNAS-CL02:2023 Clause 6.5 计量溯源</p>
      </div>
      <el-button type="primary" @click="openAddModal">
        <i class="el-icon-plus"></i> 新增参考物质
      </el-button>
    </div>

    <div class="content-area">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6" v-for="(s, i) in statsList" :key="i">
          <div :class="['stat-card', `stat-card-${s.type}`]">
            <div class="stat-content">
              <div><div class="stat-value">{{ stats[s.key] }}</div><div class="stat-label">{{ s.label }}</div></div>
              <i :class="`el-icon-${s.icon} stat-icon`"></i>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- BaseTable -->
      <BaseTable :data="list" :columns="columns" :loading="loading" :total="total" :searchFields="searchFields"
        :showExport="false" @search="loadData" @reset="loadData" @edit="edit" @delete="del">
        <template #toolbar-left><el-button type="text" @click="loadData"><i class="el-icon-refresh"></i> 刷新</el-button></template>
        <template #materialCode="{ row }"><code class="code-text">{{ row.materialCode }}</code></template>
        <template #type="{ row }">{{ types[row.type] || row.type }}</template>
        <template #expiryDate="{ row }">
          <span v-if="row.expiryDate">{{ row.expiryDate }}
            <el-tag v-if="getDays(row.expiryDate) < 0" type="danger" size="mini">已过期{{ Math.abs(getDays(row.expiryDate)) }}天</el-tag>
            <el-tag v-else-if="getDays(row.expiryDate) <= 30" type="warning" size="mini">剩{{ getDays(row.expiryDate) }}天</el-tag>
          </span><span v-else>-</span>
        </template>
        <template #status="{ row }"><span :class="['status-badge', `status-${row.status?.toLowerCase().replace('_', '-')}`]">{{ statuses[row.status] || row.status }}</span></template>
      </BaseTable>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="visible" :title="title" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="16">
          <el-col :span="12" v-for="f in formFields" :key="f.prop">
            <el-form-item :label="f.label" :prop="f.prop">
              <el-input v-if="f.type === 'input'" v-model="form[f.prop]" :placeholder="f.ph" />
              <el-select v-else-if="f.type === 'select'" v-model="form[f.prop]" :placeholder="f.ph" style="width: 100%">
                <el-option v-for="(l, v) in f.opts" :key="v" :label="l" :value="v" />
              </el-select>
              <el-date-picker v-else-if="f.type === 'date'" v-model="form[f.prop]" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="溯源信息"><el-input v-model="form.traceabilityInfo" type="textarea" :rows="2" placeholder="溯源至国家标准或国际参考物质的说明" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remarks" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormItemRule } from 'element-plus'
import BaseTable from '@/components/BaseTable/index.vue'

interface Material { id?: number; materialCode: string; name: string; type: string; supplier?: string; batchNumber?: string; specification?: string; testItems?: string; assignedValue?: string; uncertainty?: string; expiryDate?: string; status: string; storageLocation?: string; traceabilityCertNo?: string; traceabilityInfo?: string; remarks?: string }

const loading = ref(false), visible = ref(false), title = ref('新增参考物质'), formRef = ref<any>(null)
const list = ref<Material[]>([]), currentId = ref<number | null>(null), total = ref(0)
const stats = reactive({ total: 0, active: 0, expiringSoon: 0, expired: 0 })
const statsList = [{ key: 'total', label: '参考物质总数', type: 'primary', icon: 'box' }, { key: 'active', label: '在用', type: 'success', icon: 'check' }, { key: 'expiringSoon', label: '即将过期', type: 'warning', icon: 'time' }, { key: 'expired', label: '已过期', type: 'danger', icon: 'warning' }]
const types: Record<string, string> = { STANDARD_SLIDE: '标准片', CONTROL_MATERIAL: '质控品', STANDARD_SUBSTANCE: '标准物质', REFERENCE_MATERIAL: '参考物质', QC_SAMPLE: '质控样本' }
const statuses: Record<string, string> = { ACTIVE: '在用', INACTIVE: '停用', EXPIRING_SOON: '即将过期', EXPIRED: '已过期' }
const searchFields = [{ type: 'input', prop: 'keyword', placeholder: '搜索编号/名称/检测项', span: 6 }, { type: 'select', prop: 'type', placeholder: '所有类型', span: 4, options: types }, { type: 'select', prop: 'status', placeholder: '所有状态', span: 4, options: statuses }]
const columns = [{ prop: 'materialCode', label: '编号', minWidth: 120, slot: 'materialCode' }, { prop: 'name', label: '名称', minWidth: 150 }, { prop: 'type', label: '类型', minWidth: 100, slot: 'type' }, { prop: 'testItems', label: '检测项目', minWidth: 120 }, { prop: 'assignedValue', label: '赋值', minWidth: 100 }, { prop: 'uncertainty', label: '不确定度', minWidth: 120 }, { prop: 'expiryDate', label: '有效期', minWidth: 140, slot: 'expiryDate' }, { prop: 'status', label: '状态', minWidth: 90, slot: 'status' }]
const formFields = [{ prop: 'materialCode', label: '编号', type: 'input', ph: '如：RM-2024-001' }, { prop: 'name', label: '名称', type: 'input' }, { prop: 'type', label: '类型', type: 'select', opts: types }, { prop: 'supplier', label: '品牌/供应商', type: 'input', ph: '如：伯乐、朗道等' }, { prop: 'batchNumber', label: '批号', type: 'input' }, { prop: 'specification', label: '规格', type: 'input', ph: '如：10mL×6' }, { prop: 'testItems', label: '检测项目', type: 'input', ph: '如：ALT、AST、TP' }, { prop: 'assignedValue', label: '赋值', type: 'input', ph: '如：45.2 U/L' }, { prop: 'uncertainty', label: '不确定度', type: 'input', ph: '如：±1.5 U/L' }, { prop: 'expiryDate', label: '有效期', type: 'date' }, { prop: 'status', label: '状态', type: 'select', opts: statuses }, { prop: 'storageLocation', label: '存放位置', type: 'input', ph: '如：2-8°C冰箱 A3' }, { prop: 'traceabilityCertNo', label: '溯源证书编号', type: 'input', ph: '如有' }]
const form = reactive<Partial<Material>>({ status: 'ACTIVE' })
const rules: Record<string, FormItemRule[]> = { materialCode: [{ required: true, message: '请输入编号', trigger: 'blur' }], name: [{ required: true, message: '请输入名称', trigger: 'blur' }], type: [{ required: true, message: '请选择类型', trigger: 'change' }], testItems: [{ required: true, message: '请输入检测项目', trigger: 'blur' }], assignedValue: [{ required: true, message: '请输入赋值', trigger: 'blur' }], uncertainty: [{ required: true, message: '请输入不确定度', trigger: 'blur' }], expiryDate: [{ required: true, message: '请选择有效期', trigger: 'change' }], status: [{ required: true, message: '请选择状态', trigger: 'change' }] }

const getDays = (d: string): number => { const e = new Date(d), t = new Date(); t.setHours(0, 0, 0, 0); e.setHours(0, 0, 0, 0); return Math.floor((e.getTime() - t.getTime()) / (1000 * 60 * 60 * 24)) }
const loadData = async () => {
  loading.value = true
  try {
    list.value = [{ id: 1, materialCode: 'RM-2025-001', name: 'HE染色标准片', type: 'STANDARD_SLIDE', testItems: '染色质量控制', assignedValue: '合格', uncertainty: '±2%', expiryDate: '2026-03-15', status: 'ACTIVE', batchNumber: '202503A', supplier: 'XX生物技术公司' }, { id: 2, materialCode: 'RM-2025-002', name: '免疫组化阳性对照', type: 'CONTROL_MATERIAL', testItems: '免疫组化染色', assignedValue: '阳性', uncertainty: '±5%', expiryDate: '2025-08-20', status: 'ACTIVE', batchNumber: 'ICH-2408', supplier: 'ABC生物' }, { id: 3, materialCode: 'RM-2024-015', name: '特殊染色标准品', type: 'STANDARD_SUBSTANCE', testItems: 'PAS染色', assignedValue: '阳性', uncertainty: '±3%', expiryDate: '2025-04-10', status: 'EXPIRING_SOON', batchNumber: 'SS-2024-15', supplier: '标准物质中心' }]
    total.value = 3; Object.assign(stats, { total: 3, active: 2, expiringSoon: 1, expired: 0 })
  } catch { ElMessage.error('加载失败') } finally { loading.value = false }
}
const openAddModal = () => { currentId.value = null; title.value = '新增参考物质'; reset(); visible.value = true }
const edit = (row: Material) => { currentId.value = row.id || null; title.value = '编辑参考物质'; Object.assign(form, row); visible.value = true }
const reset = () => { Object.assign(form, { materialCode: '', name: '', type: '', supplier: '', batchNumber: '', specification: '', testItems: '', assignedValue: '', uncertainty: '', expiryDate: '', status: 'ACTIVE', storageLocation: '', traceabilityCertNo: '', traceabilityInfo: '', remarks: '' }) }
const save = async () => { if (!await formRef.value?.validate().catch(() => false)) return; try { ElMessage.success(currentId.value ? '更新成功' : '保存成功'); visible.value = false; loadData() } catch { ElMessage.error('保存失败') } }
const del = async (row: Material) => { try { await ElMessageBox.confirm('确定要删除该参考物质吗？', '确认删除', { type: 'warning' }); ElMessage.success('删除成功'); loadData() } catch { } }

onMounted(loadData)
</script>

<style scoped lang="scss">
$primary: #0ea5e9;
.reference-material-page { min-height: 100vh; background: #f8fafc; }
.page-header { background: linear-gradient(135deg, $primary 0%, #0284c7 100%); color: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center;
  h3 { margin: 0; font-size: 1.5rem; font-weight: 600; i { margin-right: 0.5rem; } }
  .sub-title { margin: 0.25rem 0 0; opacity: 0.75; font-size: 0.875rem; }
}
:deep(.el-button--primary) { background-color: $primary; border-color: $primary; &:hover { background-color: #0284c7; border-color: #0284c7; } }
.content-area { padding: 1.5rem; }
.stat-row { margin-bottom: 1.5rem; }
.stat-card { background: white; border-radius: 12px; padding: 1.5rem; border: 1px solid #e8ecf1; box-shadow: 0 2px 8px rgba(0,0,0,0.08); transition: all 0.25s ease; &:hover { border-color: $primary; box-shadow: 0 8px 24px rgba(14,165,233,0.15); transform: translateY(-2px); } }
.stat-content { display: flex; justify-content: space-between; align-items: center; }
.stat-value { font-size: 2rem; font-weight: 700; color: #1e293b; }
.stat-label { color: #64748b; font-size: 0.875rem; margin-top: 0.25rem; }
.stat-icon { font-size: 2.5rem; opacity: 0.3; }
.code-text { font-family: Consolas, Monaco, monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 0.875rem; }
.status-badge { display: inline-block; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.75rem; font-weight: 500;
  &.status-active { background: #d1fae5; color: #065f46; }
  &.status-expired { background: #fee2e2; color: #991b1b; }
  &.status-expiring-soon { background: #fef3c7; color: #b45309; }
  &.status-inactive { background: #e2e8f0; color: #475569; }
}
</style>
