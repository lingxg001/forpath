<template>
  <div class="corrective-page">
    <!-- 头部 -->
    <div class="page-header">
      <div><h3><el-icon><Tools /></el-icon> 纠正措施管理</h3><p>CNAS-CL02:2023 Clause 8.7</p></div>
      <div>
        <el-button @click="$router.back()" type="info" plain><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <el-button @click="openAdd" type="primary"><el-icon><Plus /></el-icon>新增</el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stats-row">
      <el-col :xs="12" :md="6" v-for="(s,i) in statList" :key="i">
        <div class="stat-card" :style="{borderLeftColor:s.color}">
          <div class="stat-value" :style="{color:s.color}">{{ stats[s.key] }}</div>
          <div class="stat-label">{{ s.label }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 表格 -->
    <BaseTable ref="tableRef" :data="tableData" :loading="loading" :columns="columns" :search-fields="searchFields"
      :total="pagination.total" :page-size="pagination.pageSize" :current-page="pagination.page"
      @search="handleSearch" @reset="handleReset" @page-change="p=>{pagination.page=p;loadData()}" @size-change="s=>{pagination.pageSize=s;loadData()}">
      <template #toolbar-right>
        <el-button type="success" plain size="small" @click="showStats=true"><el-icon><TrendCharts /></el-icon>统计</el-button>
      </template>
      <template #sourceType="{row}"><el-tag :type="getSourceTypeType(row.sourceType)" size="small">{{getSourceTypeText(row.sourceType)}}</el-tag></template>
      <template #status="{row}"><el-tag :type="getStatusType(row.status)" size="small">{{getStatusText(row.status)}}</el-tag></template>
      <template #verificationResult="{row}"><el-tag v-if="row.verificationResult" :type="getVerifyType(row.verificationResult)" size="small">{{getVerifyText(row.verificationResult)}}</el-tag><span v-else class="text-muted">-</span></template>
      <template #actions="{row}">
        <el-button-group>
          <el-button type="primary" size="small" plain @click="editRow(row)"><el-icon><Edit/></el-icon></el-button>
          <el-button type="info" size="small" plain @click="viewRow(row)"><el-icon><View/></el-icon></el-button>
          <el-button type="danger" size="small" plain @click="deleteRow(row.id)"><el-icon><Delete/></el-icon></el-button>
        </el-button-group>
      </template>
    </BaseTable>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit?'编辑纠正措施':'新增纠正措施'" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="措施编号" prop="code"><el-input v-model="form.code"/></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="来源类型" prop="sourceType"><el-select v-model="form.sourceType" style="width:100%"><el-option v-for="o in sourceOpts" :key="o.v" :label="o.l" :value="o.v"/></el-select></el-form-item></el-col>
        </el-row>
        <el-form-item label="问题描述" prop="problemDescription"><el-input v-model="form.problemDescription" type="textarea" :rows="2"/></el-form-item>
        <el-form-item label="根本原因"><el-input v-model="form.rootCause" type="textarea" :rows="2"/></el-form-item>
        <el-form-item label="纠正措施" prop="actionDescription"><el-input v-model="form.actionDescription" type="textarea" :rows="2"/></el-form-item>
        <el-row :gutter="16">
          <el-col :span="8"><el-form-item label="责任人"><el-input v-model="form.assigneeId"/></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="计划日期" prop="dueDate"><el-date-picker v-model="form.dueDate" type="date" value-format="YYYY-MM-DD" style="width:100%"/></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="状态"><el-select v-model="form.status" style="width:100%"><el-option v-for="o in statusOpts" :key="o.v" :label="o.l" :value="o.v"/></el-select></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>

    <!-- 查看弹窗 -->
    <el-dialog v-model="viewVisible" title="查看纠正措施" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="编号" :span="1"><strong>{{viewData.code}}</strong></el-descriptions-item>
        <el-descriptions-item label="来源" :span="1">{{getSourceTypeText(viewData.sourceType)}}</el-descriptions-item>
        <el-descriptions-item label="问题" :span="2">{{viewData.problemDescription||'-'}}</el-descriptions-item>
        <el-descriptions-item label="原因" :span="2">{{viewData.rootCause||'-'}}</el-descriptions-item>
        <el-descriptions-item label="措施" :span="2">{{viewData.actionDescription||'-'}}</el-descriptions-item>
        <el-descriptions-item label="责任人">{{viewData.assignee?.name||'-'}}</el-descriptions-item>
        <el-descriptions-item label="期限">{{viewData.dueDate||'-'}}</el-descriptions-item>
        <el-descriptions-item label="状态"><el-tag :type="getStatusType(viewData.status)">{{getStatusText(viewData.status)}}</el-tag></el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 统计弹窗 -->
    <el-dialog v-model="showStats" title="统计报表" width="800px">
      <el-row :gutter="16"><el-col :span="12"><div ref="chart1" style="height:200px"></div></el-col><el-col :span="12"><div ref="chart2" style="height:200px"></div></el-col></el-row>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import {ref,reactive,onMounted,nextTick} from 'vue'
import {ElMessage,ElMessageBox} from 'element-plus'
import request from '@/utils/request'
import {Tools,ArrowLeft,Plus,Edit,View,Delete,TrendCharts} from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'

const loading=ref(false),dialogVisible=ref(false),viewVisible=ref(false),showStats=ref(false)
const isEdit=ref(false),editId=ref<number|null>(null)
const formRef=ref(),chart1=ref(),chart2=ref()

const stats=reactive({pending:0,inProgress:0,verification:0,completed:0})
const statList=[{key:'pending',label:'待处理',color:'#f59e0b'},{key:'inProgress',label:'进行中',color:'#667eea'},{key:'verification',label:'待验证',color:'#8b5cf6'},{key:'completed',label:'已完成',color:'#10b981'}]
const pagination=reactive({page:1,pageSize:10,total:0})
const searchForm=reactive({keyword:'',sourceType:'',status:''})

const columns=[
  {prop:'code',label:'编号',minWidth:120},{prop:'sourceType',label:'来源',minWidth:100,slot:'sourceType'},
  {prop:'problemDescription',label:'问题描述',minWidth:150,formatter:(v:string)=>v?.substring(0,20)+'...'},
  {prop:'assignee.name',label:'责任人',minWidth:100},{prop:'dueDate',label:'期限',minWidth:100},
  {prop:'status',label:'状态',minWidth:90,slot:'status'},{prop:'verificationResult',label:'验证结果',minWidth:100,slot:'verificationResult'}
]
const searchFields=[
  {type:'input',prop:'keyword',placeholder:'编号/描述',span:6},
  {type:'select',prop:'sourceType',placeholder:'全部来源',span:4,options:[{label:'不符合项',value:'NONCONFORMITY'},{label:'内部审核',value:'AUDIT'},{label:'投诉',value:'COMPLAINT'},{label:'室间质评',value:'EQA'},{label:'其他',value:'OTHER'}]},
  {type:'select',prop:'status',placeholder:'全部状态',span:4,options:[{label:'待处理',value:'PENDING'},{label:'进行中',value:'IN_PROGRESS'},{label:'待验证',value:'VERIFICATION'},{label:'已完成',value:'COMPLETED'}]}
]
const sourceOpts=[{l:'不符合项',v:'NONCONFORMITY'},{l:'内部审核',v:'AUDIT'},{l:'投诉',v:'COMPLAINT'},{l:'室间质评',v:'EQA'},{l:'其他',v:'OTHER'}]
const statusOpts=[{l:'待处理',v:'PENDING'},{l:'进行中',v:'IN_PROGRESS'},{l:'待验证',v:'VERIFICATION'},{l:'已完成',v:'COMPLETED'},{l:'已关闭',v:'CLOSED'}]

const form=reactive({code:'',sourceType:'',problemDescription:'',rootCause:'',actionDescription:'',assigneeId:'',dueDate:'',status:'PENDING'})
const rules={code:[{required:true,message:'请输入编号',trigger:'blur'}],sourceType:[{required:true,message:'请选择来源',trigger:'change'}],problemDescription:[{required:true,message:'请输入问题描述',trigger:'blur'}],actionDescription:[{required:true,message:'请输入纠正措施',trigger:'blur'}],dueDate:[{required:true,message:'请选择日期',trigger:'change'}]}

const tableData=ref<any[]>([])
const viewData=ref<any>({})

const defaultTableData=[
  {id:1,code:'CA-2026-001',sourceType:'NONCONFORMITY',problemDescription:'室内质控失控未及时处理',rootCause:'人员培训不足',actionDescription:'加强质控培训',assignee:{name:'张医生'},dueDate:'2026-02-15',status:'IN_PROGRESS'},
  {id:2,code:'CA-2026-002',sourceType:'AUDIT',problemDescription:'文件控制程序执行不到位',rootCause:'系统不完善',actionDescription:'升级文件管理系统',assignee:{name:'李主管'},dueDate:'2026-02-20',status:'VERIFICATION'},
  {id:3,code:'CA-2026-003',sourceType:'COMPLAINT',problemDescription:'报告发放延迟',rootCause:'流程不合理',actionDescription:'优化审核流程',assignee:{name:'王技师'},dueDate:'2026-02-10',status:'COMPLETED',verificationResult:'EFFECTIVE'},
  {id:4,code:'CA-2026-004',sourceType:'EQA',problemDescription:'室间质评结果偏差',rootCause:'校准品保存不当',actionDescription:'改善存储条件',assignee:{name:'赵技师'},dueDate:'2026-02-25',status:'PENDING'}
]

const allTableData=ref<any[]>([])

const loadData=async()=>{
  loading.value=true
  try {
    const res: any = await request.get('/internal/page-data/corrective')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      allTableData.value = res.data
    } else {
      allTableData.value = [...defaultTableData]
    }
  } catch (e) {
    allTableData.value = [...defaultTableData]
  }
  let data=[...allTableData.value]
  if(searchForm.keyword)data=data.filter(d=>d.code.includes(searchForm.keyword)||d.problemDescription.includes(searchForm.keyword))
  if(searchForm.sourceType)data=data.filter(d=>d.sourceType===searchForm.sourceType)
  if(searchForm.status)data=data.filter(d=>d.status===searchForm.status)
  tableData.value=data
  pagination.total=data.length
  stats.pending=data.filter(d=>d.status==='PENDING').length
  stats.inProgress=data.filter(d=>d.status==='IN_PROGRESS').length
  stats.verification=data.filter(d=>d.status==='VERIFICATION').length
  stats.completed=data.filter(d=>d.status==='COMPLETED'||d.status==='CLOSED').length
  loading.value=false
}

const saveToBackend=async()=>{
  try {
    await request.post('/internal/page-data/corrective', allTableData.value)
  } catch (e) {
    console.error('保存数据失败', e)
  }
}

const handleSearch=(f:any)=>{Object.assign(searchForm,f);pagination.page=1;loadData()}
const handleReset=()=>{Object.keys(searchForm).forEach(k=>searchForm[k as keyof typeof searchForm]='');loadData()}
const resetForm=()=>Object.assign(form,{code:'',sourceType:'',problemDescription:'',rootCause:'',actionDescription:'',assigneeId:'',dueDate:'',status:'PENDING'})
const openAdd=()=>{isEdit.value=false;editId.value=null;resetForm();dialogVisible.value=true}
const editRow=(row:any)=>{isEdit.value=true;editId.value=row.id;Object.assign(form,row);dialogVisible.value=true}
const viewRow=(row:any)=>{viewData.value=row;viewVisible.value=true}

const save=async()=>{
  const valid=await formRef.value?.validate().catch(()=>false)
  if(!valid)return
  if(isEdit.value){
    const idx=tableData.value.findIndex(d=>d.id===editId.value)
    if(idx!==-1)tableData.value[idx]={...tableData.value[idx],...form}
    const allIdx=allTableData.value.findIndex(d=>d.id===editId.value)
    if(allIdx!==-1)allTableData.value[allIdx]={...allTableData.value[allIdx],...form}
  }else{
    const newId=Math.max(...allTableData.value.map(d=>d.id),0)+1
    const newRow={...form,id:newId,assignee:{name:form.assigneeId||'未分配'}}
    tableData.value.push(newRow)
    allTableData.value.push(newRow)
  }
  ElMessage.success('保存成功');dialogVisible.value=false;await saveToBackend();loadData()
}

const deleteRow=async(id:number)=>{await ElMessageBox.confirm('确定删除？','提示',{type:'warning'});tableData.value=tableData.value.filter(d=>d.id!==id);allTableData.value=allTableData.value.filter(d=>d.id!==id);ElMessage.success('删除成功');await saveToBackend();loadData()}

const getSourceTypeText=(v?:string)=>({NONCONFORMITY:'不符合项',AUDIT:'内部审核',COMPLAINT:'投诉',EQA:'室间质评',RISK:'风险评估',OTHER:'其他'}[v||'']||v||'-')
const getSourceTypeType=(v?:string)=>({NONCONFORMITY:'danger',AUDIT:'primary',COMPLAINT:'warning',EQA:'info',RISK:'info'}[v||'']||'')
const getStatusText=(v?:string)=>({PENDING:'待处理',IN_PROGRESS:'进行中',VERIFICATION:'待验证',COMPLETED:'已完成',CLOSED:'已关闭'}[v||'']||v||'-')
const getStatusType=(v?:string)=>({PENDING:'warning',IN_PROGRESS:'primary',VERIFICATION:'info',COMPLETED:'success',CLOSED:'info'}[v||'']||'')
const getVerifyText=(v?:string)=>({EFFECTIVE:'有效',PARTIAL:'部分有效',INEFFECTIVE:'无效',PENDING:'待验证'}[v||'']||v||'-')
const getVerifyType=(v?:string)=>({EFFECTIVE:'success',PARTIAL:'warning',INEFFECTIVE:'danger',PENDING:'info'}[v||'']||'')

onMounted(()=>{loadData()})
</script>

<style scoped lang="scss">
.corrective-page{background:#f8fafc;min-height:100vh}
.page-header{background:linear-gradient(135deg,#667eea 0%,#6b46c1 100%);color:white;padding:1.5rem 2rem;display:flex;justify-content:space-between;align-items:center;h3{margin:0;display:flex;align-items:center;gap:8px}p{margin:0.25rem 0 0;opacity:0.9;font-size:0.9rem}}
.stats-row{padding:1.5rem 2rem 0}
.stat-card{background:white;border-radius:8px;padding:1.25rem;border-left:4px solid #ddd;.stat-value{font-size:1.75rem;font-weight:700}.stat-label{color:#6c757d;font-size:0.875rem}}
:deep(.base-table-container){padding:0 2rem 1.5rem}
.text-muted{color:#909399}
@media(max-width:768px){.page-header{flex-direction:column;gap:1rem;text-align:center}.stats-row{padding:1rem}:deep(.base-table-container){padding:0 1rem 1rem}}
</style>
