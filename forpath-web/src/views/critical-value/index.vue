<template>
  <div class="cv-page">
    <div class="page-header">
      <div>
        <h3><el-icon><WarningFilled /></el-icon> 危急值报告管理</h3>
        <p>CNAS-CL02:2023 7.4 检测后过程 - 危急值管理</p>
      </div>
      <el-button type="primary" @click="openModal('report')">
        <el-icon><Plus /></el-icon> 新增危急值报告
      </el-button>
    </div>

    <el-alert type="info" :closable="false" class="cnas-alert">依据CNAS-CL02:2023《医学实验室质量和能力认可准则》第7.4条款要求，实验室应制定危急值报告程序，确保危急值及时报告给临床医生，并记录报告时间、接收人等信息。</el-alert>

    <div class="stats-row">
      <el-row :gutter="12">
        <el-col :span="6" v-for="(s,i) in [{k:'total',l:'危急值总数',c:'danger',ic:WarningFilled},{k:'pending',l:'待报告',c:'warning',ic:Clock},{k:'reported',l:'已报告',c:'info',ic:Phone},{k:'confirmed',l:'已确认',c:'success',ic:CircleCheck}]" :key="i">
          <div class="stat-card" :class="'stat-'+s.c">
            <div><div class="stat-value">{{ stats[s.k] }}</div><div class="stat-label">{{ s.l }}</div></div>
            <el-icon><component :is="s.ic" /></el-icon>
          </div>
        </el-col>
      </el-row>
    </div>

    <BaseTable :data="list" :columns="cols" :loading="loading" :searchFields="[{type:'input',prop:'kw',placeholder:'搜索病理号/患者姓名',span:6}]" :showExport="false" :showEdit="false" :showDelete="false" :showView="false" :actionWidth="200" @search="load">
      <template #actions="{ row }">
        <el-button type="primary" link size="small" @click="openModal('detail',row)"><el-icon><View /></el-icon> 查看</el-button>
        <el-button v-if="row.status==='PENDING'" type="danger" link size="small" @click="openModal('confirm',row)"><el-icon><PhoneFilled /></el-icon> 报告</el-button>
        <el-button v-if="row.status==='REPORTED'" type="success" link size="small" @click="doConfirm(row)"><el-icon><Check /></el-icon> 确认</el-button>
      </template>
    </BaseTable>

    <el-dialog v-model="modals.report" :title="editId?'编辑危急值':'危急值报告'" width="700px" destroy-on-close :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="病理号" prop="pathologyNo"><el-input v-model="form.pathologyNo" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="患者姓名" prop="patientName"><el-input v-model="form.patientName" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="危急值类型" prop="cvType"><el-select v-model="form.cvType" style="width:100%"><el-option v-for="o in cvTypes" :key="o.v" :label="o.l" :value="o.v" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="发现时间" prop="discoveryTime"><el-date-picker v-model="form.discoveryTime" type="datetime" format="YYYY-MM-DD HH:mm" value-format="YYYY-MM-DD HH:mm" style="width:100%" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="危急值描述" prop="cvDescription"><el-input v-model="form.cvDescription" type="textarea" :rows="3" /></el-form-item>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="报告方式"><el-select v-model="form.reportMethod" style="width:100%"><el-option v-for="o in methods" :key="o.v" :label="o.l" :value="o.v" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="接收人"><el-input v-model="form.recipientName" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="备注"><el-input v-model="form.remarks" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="modals.report=false">取消</el-button>
        <el-button type="danger" @click="save"><el-icon><PhoneFilled /></el-icon> 报告危急值</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="modals.detail" title="危急值详情" width="700px" destroy-on-close>
      <el-descriptions :column="2" border v-if="curr">
        <el-descriptions-item label="病理号">{{ curr.pathologyNo }}</el-descriptions-item>
        <el-descriptions-item label="患者姓名">{{ curr.patientName }}</el-descriptions-item>
        <el-descriptions-item label="危急值类型"><el-tag :type="getType(curr.cvType)" size="small">{{ getLabel(curr.cvType) }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="当前状态"><el-tag :type="getSType(curr.status)" effect="dark" size="small">{{ getSLabel(curr.status) }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="发现时间">{{ curr.discoveryTime }}</el-descriptions-item>
        <el-descriptions-item label="报告时间">{{ curr.reportTime||'-' }}</el-descriptions-item>
        <el-descriptions-item label="报告方式">{{ {PHONE:'电话',LIS_SYSTEM:'LIS系统',IN_PERSON:'当面告知',FAX:'传真'}[curr.reportMethod]||'-' }}</el-descriptions-item>
        <el-descriptions-item label="接收人">{{ curr.recipientName||'-' }}</el-descriptions-item>
        <el-descriptions-item label="危急值描述" :span="2">{{ curr.cvDescription }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ curr.remarks||'无' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="modals.detail=false">关闭</el-button>
        <el-button v-if="curr?.status==='PENDING'" type="primary" @click="modals.detail=false;openModal('confirm',curr)"><el-icon><PhoneFilled /></el-icon> 报告危急值</el-button>
        <el-button v-if="curr?.status==='REPORTED'" type="success" @click="modals.detail=false;doConfirm(curr)"><el-icon><Check /></el-icon> 确认接收</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="modals.confirm" title="报告危急值" width="400px" destroy-on-close>
      <el-form :model="cfm" label-width="80px"><el-form-item label="接收人"><el-input v-model="cfm.recipient" placeholder="请输入接收人姓名" /></el-form-item></el-form>
      <template #footer><el-button @click="modals.confirm=false">取消</el-button><el-button type="primary" @click="doReport">确认报告</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref,reactive,onMounted } from 'vue'
import { ElMessage,ElMessageBox } from 'element-plus'
import type { FormInstance,FormRules } from 'element-plus'
import { Plus,WarningFilled,View,PhoneFilled,Check,Clock,Phone,CircleCheck } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'
import {
  getCriticalValueList,
  getCriticalValueStatistics,
  createCriticalValue,
  reportCriticalValue,
  confirmCriticalValue,
} from '@/views/critical-value-management/api/critical-value'

interface CV{id?:number;pathologyNo:string;patientName:string;cvType:string;discoveryTime:string;reportTime?:string|null;recipientName?:string|null;status:'PENDING'|'REPORTED'|'CONFIRMED';cvDescription:string;reportMethod?:string|null;remarks?:string}
const cvTypes=[{v:'FROZEN_MALIGNANT',l:'术中冰冻-恶性肿瘤'},{v:'FROZEN_UNEXPECTED',l:'术中冰冻-意外发现'},{v:'CYTOLOGY_MALIGNANT',l:'细胞学-恶性肿瘤'},{v:'CYTOLOGY_ACUTE_LEUKEMIA',l:'细胞学-急性白血病'},{v:'BIOPSY_MALIGNANT',l:'活检-恶性肿瘤'},{v:'BIOPSY_ACUTE_LEUKEMIA',l:'活检-急性白血病'},{v:'SPECIAL_STAIN_POSITIVE',l:'特殊染色-阳性'},{v:'OTHER_CRITICAL',l:'其他危急值'}]
const methods=[{v:'PHONE',l:'电话'},{v:'LIS_SYSTEM',l:'LIS系统'},{v:'IN_PERSON',l:'当面告知'},{v:'FAX',l:'传真'}]
const cols=[{prop:'pathologyNo',label:'病理号',minWidth:120},{prop:'patientName',label:'患者姓名',minWidth:100},{prop:'cvType',label:'危急值类型',minWidth:150,tag:{type:(v:string)=>({FROZEN_MALIGNANT:'danger',FROZEN_UNEXPECTED:'danger',CYTOLOGY_MALIGNANT:'warning',CYTOLOGY_ACUTE_LEUKEMIA:'warning',BIOPSY_MALIGNANT:'primary',BIOPSY_ACUTE_LEUKEMIA:'primary',SPECIAL_STAIN_POSITIVE:'primary',OTHER_CRITICAL:'info'}[v]||'info'),label:(v:string)=>({FROZEN_MALIGNANT:'术中冰冻-恶性肿瘤',FROZEN_UNEXPECTED:'术中冰冻-意外发现',CYTOLOGY_MALIGNANT:'细胞学-恶性肿瘤',CYTOLOGY_ACUTE_LEUKEMIA:'细胞学-急性白血病',BIOPSY_MALIGNANT:'活检-恶性肿瘤',BIOPSY_ACUTE_LEUKEMIA:'活检-急性白血病',SPECIAL_STAIN_POSITIVE:'特殊染色-阳性',OTHER_CRITICAL:'其他危急值'}[v]||v)}},{prop:'discoveryTime',label:'发现时间',minWidth:150},{prop:'reportTime',label:'报告时间',minWidth:150,formatter:(v:string)=>v||'-'},{prop:'recipientName',label:'接收人',minWidth:100,formatter:(v:string)=>v||'-'},{prop:'status',label:'状态',minWidth:100,tag:{type:(v:string)=>({PENDING:'danger',REPORTED:'warning',CONFIRMED:'success'}[v]||'info'),label:(v:string)=>({PENDING:'待报告',REPORTED:'已报告',CONFIRMED:'已确认'}[v]||v)}}]
const rules:FormRules={pathologyNo:[{required:true,message:'请输入病理号',trigger:'blur'}],patientName:[{required:true,message:'请输入患者姓名',trigger:'blur'}],cvType:[{required:true,message:'请选择危急值类型',trigger:'change'}],discoveryTime:[{required:true,message:'请选择发现时间',trigger:'change'}],cvDescription:[{required:true,message:'请输入危急值描述',trigger:'blur'}]}
const getLabel=(t?:string)=>({FROZEN_MALIGNANT:'术中冰冻-恶性肿瘤',FROZEN_UNEXPECTED:'术中冰冻-意外发现',CYTOLOGY_MALIGNANT:'细胞学-恶性肿瘤',CYTOLOGY_ACUTE_LEUKEMIA:'细胞学-急性白血病',BIOPSY_MALIGNANT:'活检-恶性肿瘤',BIOPSY_ACUTE_LEUKEMIA:'活检-急性白血病',SPECIAL_STAIN_POSITIVE:'特殊染色-阳性',OTHER_CRITICAL:'其他危急值'}[t||'']||t||'-')
const getType=(t?:string)=>({FROZEN_MALIGNANT:'danger',FROZEN_UNEXPECTED:'danger',CYTOLOGY_MALIGNANT:'warning',CYTOLOGY_ACUTE_LEUKEMIA:'warning',BIOPSY_MALIGNANT:'primary',BIOPSY_ACUTE_LEUKEMIA:'primary',SPECIAL_STAIN_POSITIVE:'primary',OTHER_CRITICAL:'info'}[t||'']||'info')
const getSLabel=(s?:string)=>({PENDING:'待报告',REPORTED:'已报告',CONFIRMED:'已确认'}[s||'']||s||'-')
const getSType=(s?:string)=>({PENDING:'danger',REPORTED:'warning',CONFIRMED:'success'}[s||'']||'info')
const fmtDT=(d:Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`

const loading=ref(false),list=ref<CV[]>([]),curr=ref<CV|null>(null),editId=ref<number|null>(null),formRef=ref<FormInstance>()
const stats=reactive({total:0,pending:0,reported:0,confirmed:0})
const modals=reactive({report:false,detail:false,confirm:false})
const form=reactive<Partial<CV>>({pathologyNo:'',patientName:'',cvType:'',discoveryTime:'',cvDescription:'',reportMethod:'PHONE',recipientName:'',remarks:''})
const cfm=reactive({recipient:'',id:0})

// 转换后端数据格式
const transformItem = (item: any): CV => ({
  id: item.id,
  pathologyNo: item.pathologyNo,
  patientName: item.patientName,
  cvType: item.cvType,
  discoveryTime: item.discoveryTime?.replace('T', ' ').substring(0, 16) || '',
  reportTime: item.reportTime?.replace('T', ' ').substring(0, 16) || null,
  recipientName: item.recipientName || null,
  status: item.status,
  cvDescription: item.cvDescription,
  reportMethod: item.reportMethod || null,
  remarks: item.remarks || '',
})

const loadStats = async () => {
  try {
    const res: any = await getCriticalValueStatistics()
    if (res.code === 200) {
      stats.total = res.data.totalCV
      stats.pending = res.data.pendingReport
      stats.reported = res.data.reportedCount
      stats.confirmed = res.data.confirmedCount
    }
  } catch (error) {
    console.error('加载统计失败', error)
  }
}

const load = async (sf?: any) => {
  loading.value = true
  try {
    const res: any = await getCriticalValueList(sf?.kw ? { keyword: sf.kw } : {})
    if (res.code === 200 && res.data?.list) {
      list.value = res.data.list.map(transformItem)
    } else {
      list.value = []
    }
  } finally {
    loading.value = false
  }
}

const openModal = (t: string, r?: CV) => {
  if (t === 'report') {
    editId.value = null
    Object.assign(form, { pathologyNo: '', patientName: '', cvType: '', cvDescription: '', reportMethod: 'PHONE', recipientName: '', remarks: '' })
    form.discoveryTime = fmtDT(new Date())
    modals.report = true
  } else if (t === 'detail') {
    curr.value = r || null
    modals.detail = true
  } else if (t === 'confirm') {
    cfm.id = r?.id || 0
    cfm.recipient = ''
    modals.confirm = true
  }
}

const save = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (valid) {
    try {
      const data = {
        pathologyNo: form.pathologyNo!,
        patientName: form.patientName!,
        cvType: form.cvType!,
        discoveryTime: form.discoveryTime!,
        cvDescription: form.cvDescription!,
        reportMethod: form.reportMethod || 'PHONE',
        recipientName: form.recipientName || '',
        remarks: form.remarks || '',
      }
      const res: any = await createCriticalValue(data)
      if (res.code === 200) {
        modals.report = false
        load()
        loadStats()
        ElMessage.success('危急值报告已创建')
      } else {
        ElMessage.error(res.message || '创建失败')
      }
    } catch (error) {
      ElMessage.error('创建失败')
    }
  }
}

const doReport = async () => {
  if (!cfm.recipient) {
    ElMessage.warning('请输入接收人姓名')
    return
  }
  try {
    const res: any = await reportCriticalValue(String(cfm.id), {
      recipientName: cfm.recipient,
      reportMethod: 'PHONE',
      reportTime: fmtDT(new Date()),
    })
    if (res.code === 200) {
      load()
      loadStats()
      ElMessage.success('危急值已报告')
    } else {
      ElMessage.error(res.message || '报告失败')
    }
  } catch (error) {
    ElMessage.error('报告失败')
  }
  modals.confirm = false
}

const doConfirm = async (r: CV) => {
  try {
    await ElMessageBox.confirm('确认已接收此危急值报告？', '确认', { type: 'warning' })
    const res: any = await confirmCriticalValue(String(r.id))
    if (res.code === 200) {
      load()
      loadStats()
      ElMessage.success('已确认')
    } else {
      ElMessage.error(res.message || '确认失败')
    }
  } catch (error) {
    // 用户取消
  }
}

onMounted(() => { load(); loadStats() })
</script>

<style scoped lang="scss">
.cv-page{min-height:100vh;background:#f8fafc}
.page-header{background:linear-gradient(135deg,#667eea 0%,#6b46c1 100%);color:#fff;padding:1.5rem 2rem;display:flex;justify-content:space-between;align-items:center;h3{margin:0 0 .25rem;font-size:1.5rem;font-weight:600;display:flex;align-items:center;gap:.5rem}p{margin:0;opacity:.85;font-size:.875rem}}
.cnas-alert{margin:1rem 2rem 0;background:#eff6ff;border:1px solid #dbeafe;color:#1e40af}
.stats-row{padding:1rem 2rem;.stat-card{background:#fff;border-radius:12px;padding:1.5rem;border:1px solid #e8ecf1;display:flex;justify-content:space-between;align-items:center;transition:all .25s ease;&:hover{box-shadow:0 8px 24px rgba(0,51,102,.1);transform:translateY(-2px)}.stat-value{font-size:2rem;font-weight:700;color:#667eea}.stat-label{color:#6b7280;font-size:.875rem;margin-top:.25rem}.el-icon{font-size:2.5rem}&.stat-danger .el-icon{color:#dc2626}&.stat-warning .el-icon{color:#f59e0b}&.stat-info .el-icon{color:#3b82f6}&.stat-success .el-icon{color:#22c55e}}}
:deep(.base-table-container){padding:0 2rem;.el-table{border-radius:12px}}
</style>
