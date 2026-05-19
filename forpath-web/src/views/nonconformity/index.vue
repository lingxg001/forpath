<template>
  <TechPageLayout title="不符合工作管理" subtitle="CNAS-CL02:2023 Clause 8.7" icon="Warning" show-back>
    <template #actions>
      <el-button type="primary" @click="openAdd"><el-icon><Plus /></el-icon>登记</el-button>
    </template>
    <ClauseAlert title="8.8 不符合工作管理" subtitle="发现不符合工作时应立即处理，采取纠正措施" files="不符合工作控制程序" />
    <StatCards :stats="stats" class="mb-4" />
    <el-card shadow="never">
      <BaseTable :data="tableData" :columns="columns" :loading="loading" :show-search="false" :show-toolbar="false" :show-pagination="false" @view="handleView" @edit="handleEdit">
        <template #code="{ row }"><el-tag type="danger" effect="dark" size="small">{{ row.code }}</el-tag></template>
        <template #status="{ row }"><el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag></template>
        <template #severity="{ row }"><el-tag :type="getSeverityType(row.severity)" size="small">{{ row.severity||'一般' }}</el-tag></template>
      </BaseTable>
    </el-card>
    <el-dialog v-model="dialogVisible" :title="isAdd?'登记':'处理'" width="900px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-row :gutter="16">
          <el-col :span="8"><el-form-item label="编号" prop="code"><el-input v-model="form.code" :disabled="!isAdd"/></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="日期" prop="date"><el-date-picker v-model="form.date" type="date" value-format="YYYY-MM-DD" style="width:100%"/></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="来源" prop="source"><el-select v-model="form.source" style="width:100%"><el-option v-for="i in sources" :key="i" :label="i" :value="i"/></el-select></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="部门" prop="dept"><el-select v-model="form.dept" style="width:100%"><el-option v-for="i in depts" :key="i" :label="i" :value="i"/></el-select></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="程度" prop="severity"><el-select v-model="form.severity" style="width:100%"><el-option v-for="i in severities" :key="i" :label="i" :value="i"/></el-select></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="状态" prop="status"><el-select v-model="form.status" style="width:100%"><el-option v-for="i in statuses" :key="i" :label="i" :value="i"/></el-select></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="描述" prop="desc"><el-input v-model="form.desc" type="textarea" :rows="2"/></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="原因"><el-input v-model="form.cause" type="textarea" :rows="2"/></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="措施"><el-input v-model="form.action" type="textarea" :rows="2"/></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="责任人"><el-input v-model="form.responsible"/></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="计划日期"><el-date-picker v-model="form.planDate" type="date" value-format="YYYY-MM-DD" style="width:100%"/></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="save" :loading="saving">保存</el-button></template>
    </el-dialog>
    <el-dialog v-model="viewVisible" title="详情" width="800px">
      <div v-if="current">
        <div class="flex-between mb-3"><el-tag type="danger" effect="dark">{{ current.code }}</el-tag><el-tag :type="getStatusType(current.status)">{{ current.status }}</el-tag></div>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="日期">{{ current.date }}</el-descriptions-item>
          <el-descriptions-item label="来源">{{ current.source }}</el-descriptions-item>
          <el-descriptions-item label="部门">{{ current.dept }}</el-descriptions-item>
          <el-descriptions-item label="程度"><el-tag :type="getSeverityType(current.severity)" size="small">{{ current.severity||'一般' }}</el-tag></el-descriptions-item>
        </el-descriptions>
        <div class="detail-section"><div class="detail-label">描述</div><div class="detail-content">{{ current.desc||'-' }}</div></div>
        <div class="detail-section"><div class="detail-label">原因</div><div class="detail-content">{{ current.cause||'-' }}</div></div>
        <div class="detail-section"><div class="detail-label">措施</div><div class="detail-content">{{ current.action||'-' }}</div></div>
      </div>
      <template #footer><el-button @click="viewVisible=false">关闭</el-button><el-button type="primary" @click="editFromView">编辑</el-button></template>
    </el-dialog>
  </TechPageLayout>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import TechPageLayout from '@/components/TechLayout/TechPageLayout.vue'
import ClauseAlert from '@/components/ClauseAlert/index.vue'
import StatCards from '@/components/StatCards/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'
import { getNonconformityList, createNonconformity, updateNonconformity } from '@/views/nonconformity-management/api/nonconformity.ts'

interface NCItem { id?:string; code:string; date:string; source:string; dept:string; desc:string; severity:string; status:string; cause?:string; action?:string; responsible?:string; planDate?:string }
const sources=['内部审核','客户投诉','管理评审','日常监督','内部检查','外部评审'], depts=['技术部','检测部','质量部','管理部','行政部'], severities=['轻微','一般','严重','重大'], statuses=['待处理','处理中','已关闭']
const loading=ref(false), saving=ref(false), dialogVisible=ref(false), viewVisible=ref(false), isAdd=ref(true), formRef=ref<FormInstance>(), tableData=ref<NCItem[]>([]), current=ref<NCItem|null>(null)
const form=reactive<NCItem>({code:'',date:'',source:'',dept:'',desc:'',severity:'一般',status:'待处理'})
const rules:FormRules={code:[{required:true,message:'请输入编号'}],date:[{required:true,message:'请选择日期'}],source:[{required:true,message:'请选择来源'}],dept:[{required:true,message:'请选择部门'}],desc:[{required:true,message:'请输入描述'}]}
const columns=[{prop:'code',label:'编号',width:130,slot:'code'},{prop:'date',label:'日期',width:110},{prop:'source',label:'来源',width:100},{prop:'desc',label:'描述',minWidth:180},{prop:'dept',label:'部门',width:100},{prop:'severity',label:'程度',width:90,slot:'severity'},{prop:'responsible',label:'责任人',width:90},{prop:'status',label:'状态',width:90,slot:'status',fixed:'right' as const}]
const stats=computed(()=>[
  {label:'待处理',value:tableData.value.filter(i=>i.status==='待处理').length,type:'danger'},{label:'处理中',value:tableData.value.filter(i=>i.status==='处理中').length,type:'warning'},
  {label:'已关闭',value:tableData.value.filter(i=>i.status==='已关闭').length,type:'success'},{label:'总数',value:tableData.value.length,type:'primary'}
])
const getStatusType=(s:string)=>({'待处理':'warning','处理中':'primary','已关闭':'success'}[s]||'info')
const getSeverityType=(s?:string)=>({'轻微':'info','一般':'warning','严重':'danger','重大':'danger'}[s||'一般']||'warning')

// API 数据转换: 后端 -> 前端
function mapApiToItem(item: any): NCItem {
  return {
    id: item.id,
    code: item.code,
    date: item.discoveryDate?.split('T')[0] || '',
    source: item.source,
    dept: item.department,
    desc: item.description,
    severity: item.severity,
    status: item.status,
    cause: item.rootCause || '',
    action: item.correctiveAction || '',
    responsible: item.responsiblePerson || '',
    planDate: item.deadline?.split('T')[0] || ''
  }
}

// API 数据转换: 前端 -> 后端
function mapItemToApi(item: NCItem): any {
  return {
    id: item.id,
    code: item.code,
    discoveryDate: item.date,
    source: item.source,
    department: item.dept,
    description: item.desc,
    severity: item.severity,
    status: item.status,
    rootCause: item.cause,
    correctiveAction: item.action,
    responsiblePerson: item.responsible,
    deadline: item.planDate
  }
}

async function loadData() {
  loading.value = true
  try {
    const res: any = await getNonconformityList({ size: 999 })
    if (res.code === 200 && res.data?.list) {
      tableData.value = res.data.list.map(mapApiToItem)
    } else {
      tableData.value = []
    }
  } catch (error) {
    ElMessage.error('加载数据失败')
    tableData.value = []
  } finally {
    loading.value = false
  }
}

function resetForm(){Object.assign(form,{code:'',date:new Date().toISOString().split('T')[0],source:'',dept:'',desc:'',severity:'一般',status:'待处理',cause:'',action:'',responsible:'',planDate:''})}
function openAdd(){isAdd.value=true;resetForm();dialogVisible.value=true}
function handleView(row:NCItem){current.value={...row};viewVisible.value=true}
function handleEdit(row:NCItem){isAdd.value=false;current.value={...row};Object.assign(form,row);dialogVisible.value=true}
function editFromView(){viewVisible.value=false;if(current.value)handleEdit(current.value)}

async function save() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  saving.value = true
  try {
    const apiData = mapItemToApi(form)
    let res: any
    if (isAdd.value) {
      res = await createNonconformity(apiData)
    } else {
      res = await updateNonconformity(current.value!.id!, apiData)
    }
    if (res.code === 200) {
      ElMessage.success(isAdd.value ? '登记成功' : '更新成功')
      dialogVisible.value = false
      await loadData()
    } else {
      ElMessage.error(res.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(loadData)
</script>

<style scoped lang="scss">
.mb-4{margin-bottom:1rem}
.flex-between{display:flex;justify-content:space-between;align-items:center}
.mb-3{margin-bottom:0.75rem}
.detail-section{margin-top:1rem;.detail-label{font-size:.875rem;color:#64748b;margin-bottom:.25rem}.detail-content{padding:.75rem;background:#f8fafc;border-radius:6px}}
</style>
