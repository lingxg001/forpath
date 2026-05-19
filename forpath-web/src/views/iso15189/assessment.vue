<template>
  <div class="assessment-page">
    <div class="page-header">
      <div><h3><el-icon><DocumentChecked/></el-icon>CNAS-CL02:2023差距评估</h3><p>基于已收集的资源信息进行差距分析</p></div>
      <div class="header-actions">
        <el-button type="info" plain @click="goToWizard"><el-icon><ArrowLeft/></el-icon>返回向导</el-button>
        <el-select v-model="currentProjectId" placeholder="--请选择评估项目--" style="width:250px" @change="loadProject"><el-option v-for="item in projectList" :key="item.id" :label="item.name" :value="item.id"/></el-select>
        <el-button type="primary" @click="openCreateProjectModal"><el-icon><Plus/></el-icon>新建项目</el-button>
      </div>
    </div>
    <div class="main-container">
      <div v-if="!currentProjectId" class="empty-state">
        <el-icon :size="72" color="#e0e6ed"><DocumentChecked/></el-icon><h4>请先选择评估项目</h4><p><a href="#" @click.prevent="goToResourceCollection">返回资源信息收集</a></p>
      </div>
      <div v-else-if="!hasAssessmentData" class="empty-state">
        <el-icon :size="72" color="#e0e6ed"><DocumentChecked/></el-icon><h4>暂无差距评估数据</h4><p>请先完成资源信息收集，或选择其他已评估项目</p><p><a href="#" @click.prevent="goToResourceCollection">前往资源信息收集</a></p>
      </div>
      <div v-else class="main-content">
        <div class="step-indicator">
          <div v-for="(s,i) in steps" :key="i" class="step-item" :class="s.class"><el-icon><component :is="s.icon"/></el-icon><span>{{i+1}}.{{s.name}}</span></div>
        </div>
        <div class="resource-summary">
          <div class="resource-summary-header"><h5><el-icon><DataAnalysis/></el-icon>已收集的资源数据</h5><el-button type="primary" link @click="goToResourceCollection"><el-icon><Edit/></el-icon>编辑资源信息</el-button></div>
          <el-row :gutter="16">
            <el-col :md="6" v-for="r in resourceSummary" :key="r.key">
              <div class="resource-item"><div class="resource-icon" :class="r.key"><el-icon><component :is="r.icon"/></el-icon></div><div class="resource-info"><div class="resource-count">{{r.count}}</div><div class="resource-label">{{r.label}}</div></div><el-tag :type="r.tagType">{{r.tag}}</el-tag></div>
            </el-col>
          </el-row>
        </div>
        <el-tabs v-model="activeTab" type="border-card">
          <el-tab-pane name="overview">
            <template #label><span class="tab-label"><el-icon><Grid/></el-icon>评估概览</span></template>
            <el-row :gutter="20">
              <el-col :lg="16">
                <el-card class="mb-4">
                  <template #header><span>总体符合度</span></template>
                  <el-row :gutter="16" class="text-center">
                    <el-col :md="6" v-for="s in overviewStats" :key="s.key"><div class="stat-box" :class="s.class"><div class="stat-label" :class="s.textClass">{{s.label}}</div><div class="stat-value" :class="s.textClass">{{s.value}}{{s.unit}}</div></div></el-col>
                  </el-row>
                </el-card>
                <el-card>
                  <template #header><span>差距汇总</span></template>
                  <div class="gap-list">
                    <div v-for="(g,i) in gapList" :key="i" class="gap-card" :class="g.levelClass">
                      <div class="gap-header"><div class="flex-center gap-12"><span class="gap-badge" :class="g.badgeClass">{{g.badgeText}}</span><span class="gap-clause">{{g.clause}}</span></div><span class="gap-auto">自动生成</span></div>
                      <h6 class="gap-name">{{g.name}}</h6>
                      <div class="gap-desc"><p><strong>现状：</strong>{{g.currentStatus}}</p><p><strong>要求：</strong>{{g.requirement}}</p></div>
                      <div class="gap-suggestion"><strong>改进建议：</strong>{{g.suggestion}}</div>
                    </div>
                  </div>
                </el-card>
              </el-col>
              <el-col :lg="8">
                <el-card class="mb-4">
                  <template #header><span>各维度符合度</span></template>
                  <div class="dimension-list"><div v-for="(d,i) in dimensionScores" :key="i" class="dimension-item"><div class="flex-between"><span>{{d.name}}</span><strong>{{d.score}}%</strong></div><el-progress :percentage="d.score" :color="d.color" :stroke-width="8" :show-text="false"/></div></div>
                </el-card>
                <el-card>
                  <template #header><span>快速操作</span></template>
                  <div class="quick-actions"><el-button v-for="b in quickActions" :key="b.key" :type="b.type" plain @click="b.action"><el-icon><component :is="b.icon"/></el-icon>{{b.label}}</el-button></div>
                </el-card>
              </el-col>
            </el-row>
          </el-tab-pane>
          <el-tab-pane v-for="t in gapTabs" :key="t.name" :name="t.name">
            <template #label><span class="tab-label"><el-icon><component :is="t.icon"/></el-icon>{{t.label}}</span></template>
            <el-card>
              <template #header><div class="flex-between"><span>{{t.title}}</span><el-tag :type="t.tagType">符合度{{t.rate}}%</el-tag></div></template>
              <BaseTable :data="t.data" :columns="gapColumns" :showSearch="false" :showToolbar="false" :showPagination="false">
                <template #gap="{row}"><span :class="getStatusClass(row.gapStatus)">{{row.gap}}</span></template>
                <template #level="{row}"><span class="gap-badge" :class="getBadgeClass(row.level)">{{row.level}}</span></template>
              </BaseTable>
              <el-alert v-if="t.alert" :type="t.alert.type" :closable="false" class="mt-4">
                <template #title><el-icon><component :is="t.alert.icon"/></el-icon>{{t.alert.title}}</template>
                <div v-if="typeof t.alert.content==='string'">{{t.alert.content}}</div>
                <ol v-else><li v-for="(c,i) in t.alert.content" :key="i">{{c}}</li></ol>
              </el-alert>
            </el-card>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <el-dialog v-model="createProjectVisible" title="创建新的评估项目" width="700px">
      <el-form ref="projectFormRef" :model="projectForm" :rules="projectRules" label-width="120px">
        <el-row :gutter="16">
          <el-col :md="12"><el-form-item label="项目名称" prop="name"><el-input v-model="projectForm.name" placeholder="如：XX医院病理科CNAS-CL02:2023评估"/></el-form-item></el-col>
          <el-col :md="12"><el-form-item label="实验室名称" prop="labName"><el-input v-model="projectForm.labName" placeholder="如：XX医院病理科"/></el-form-item></el-col>
        </el-row>
        <el-form-item label="实验室地址"><el-input v-model="projectForm.labAddress" placeholder="详细地址"/></el-form-item>
        <el-row :gutter="16">
          <el-col :md="8"><el-form-item label="实验室规模" prop="labScale"><el-select v-model="projectForm.labScale" style="width:100%"><el-option v-for="o in scaleOptions" :key="o.value" :label="o.label" :value="o.value"/></el-select></el-form-item></el-col>
          <el-col :md="8"><el-form-item label="当前状态" prop="currentStatus"><el-select v-model="projectForm.currentStatus" style="width:100%"><el-option v-for="o in statusOptions" :key="o.value" :label="o.label" :value="o.value"/></el-select></el-form-item></el-col>
          <el-col :md="8"><el-form-item label="目标认可日期"><el-date-picker v-model="projectForm.targetCertificationDate" type="date" placeholder="选择日期" style="width:100%"/></el-form-item></el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :md="12"><el-form-item label="评估人"><el-input v-model="projectForm.assessor" placeholder="评估人姓名"/></el-form-item></el-col>
          <el-col :md="12"><el-form-item label="项目负责人"><el-input v-model="projectForm.projectLeader" placeholder="项目负责人姓名"/></el-form-item></el-col>
        </el-row>
        <el-form-item label="项目描述"><el-input v-model="projectForm.description" type="textarea" :rows="3" placeholder="项目背景、目标等"/></el-form-item>
      </el-form>
      <template #footer><el-button @click="createProjectVisible=false">取消</el-button><el-button type="primary" @click="createProject"><el-icon><Check/></el-icon>创建项目</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import{ref,reactive,onMounted}from'vue'
import{useRouter}from'vue-router'
import{ElMessage}from'element-plus'
import type{FormInstance,FormRules}from'element-plus'
import BaseTable from'@/components/BaseTable/index.vue'
import{ArrowLeft,Plus,Edit,DocumentChecked,Download,Check,CircleCheck,FirstAidKit,List,Grid,DataAnalysis,User,Tools,OfficeBuilding,Document,Calendar,Printer,InfoFilled,WarningFilled}from'@element-plus/icons-vue'
const router=useRouter()
const USE_MOCK=false,currentProjectId=ref(''),activeTab=ref('overview'),createProjectVisible=ref(false),projectFormRef=ref<FormInstance>(),projectList=ref<{id:string;name:string}[]>([])
const hasAssessmentData=ref(false)
const steps=[{name:'创建项目',icon:CircleCheck,class:'completed'},{name:'收集资源',icon:CircleCheck,class:'completed'},{name:'差距评估',icon:FirstAidKit,class:'active'},{name:'改进计划',icon:List,class:'disabled'}]
// 评估数据从后端动态加载，初始为空
const resourceSummary=ref<any[]>([])
const overviewStats=ref<any[]>([])
const dimensionScores=ref<any[]>([])
const gapList=ref<any[]>([])
const quickActions=[{key:'export',label:'导出差距分析报告',type:'primary'as const,icon:Download,action:()=>ElMessage.info('报告导出功能开发中...')},{key:'plan',label:'生成改进计划',type:'success'as const,icon:Calendar,action:()=>confirm('确定要生成改进计划吗？')&&ElMessage.success('改进计划已生成！')},{key:'print',label:'打印评估报告',type:'info'as const,icon:Printer,action:()=>window.print()}]
const gapColumns=[{prop:'item',label:'评估项'},{prop:'requirement',label:'ISO要求'},{prop:'current',label:'现状数据'},{prop:'gap',label:'差距',slot:'gap'},{prop:'level',label:'等级',width:100,slot:'level'}]
const gapTabs=ref<any[]>([])
const projectForm=reactive({name:'',labName:'',labAddress:'',labScale:'MEDIUM',currentStatus:'NONE',targetCertificationDate:'',assessor:'',projectLeader:'',description:''})
const projectRules:FormRules={name:[{required:true,message:'请输入项目名称',trigger:'blur'}],labName:[{required:true,message:'请输入实验室名称',trigger:'blur'}],labScale:[{required:true,message:'请选择实验室规模',trigger:'change'}],currentStatus:[{required:true,message:'请选择当前状态',trigger:'change'}]}
const scaleOptions=[{label:'小型(<100张切片/天)',value:'SMALL'},{label:'中型(100-500张切片/天)',value:'MEDIUM'},{label:'大型(>500张切片/天)',value:'LARGE'}]
const statusOptions=[{label:'无认证',value:'NONE'},{label:'准备中',value:'PREPARING'},{label:'其他体系认证',value:'OTHER_CERT'}]
const loadProjects=async()=>{if(USE_MOCK){projectList.value=[{id:'1',name:'2024年度ISO 15189复评审准备'},{id:'2',name:'新实验室质量管理体系建设'},{id:'3',name:'CNAS-CL02:2023标准转换评估'}];return}try{const r=await fetch('/api/assessment/projects',{credentials:'include'});if(r.ok)projectList.value=await r.json()}catch(e){console.error(e)}}
const loadProject=async()=>{if(!currentProjectId.value){hasAssessmentData.value=false;return}try{const r=await fetch(`/api/assessment/projects/${currentProjectId.value}/gaps`,{credentials:'include'});if(r.ok){const data=await r.json();if(data&&data.resourceSummary){resourceSummary.value=data.resourceSummary||[];overviewStats.value=data.overviewStats||[];dimensionScores.value=data.dimensionScores||[];gapList.value=data.gapList||[];gapTabs.value=data.gapTabs||[];hasAssessmentData.value=true;return}}}catch(e){console.error('加载评估数据失败',e)}hasAssessmentData.value=false;ElMessage.warning('该项目暂无差距评估数据，请先完成资源信息收集')}
const openCreateProjectModal=()=>{Object.assign(projectForm,{name:'',labName:'',labAddress:'',labScale:'MEDIUM',currentStatus:'NONE',targetCertificationDate:'',assessor:'',projectLeader:'',description:''});createProjectVisible.value=true}
const createProject=async()=>{if(!projectFormRef.value)return;const v=await projectFormRef.value.validate().catch(()=>false);if(!v)return;if(USE_MOCK){await new Promise(r=>setTimeout(r,500));const p={id:Date.now().toString(),name:projectForm.name};projectList.value.push(p);ElMessage.success('项目创建成功');createProjectVisible.value=false;currentProjectId.value=p.id;return}try{const r=await fetch('/api/assessment/projects',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'include',body:JSON.stringify(projectForm)});if(r.ok){ElMessage.success('项目创建成功');createProjectVisible.value=false;await loadProjects()}}catch{ElMessage.error('创建失败')}}
const goToWizard=()=>router.push('/iso15189-wizard')
const goToResourceCollection=()=>router.push('/assessment-resource-collection')
const getStatusClass=(s:string)=>({yes:'status-yes',no:'status-no',partial:'status-partial'}[s]||'')
const getBadgeClass=(l:string)=>l.includes('A')?'badge-a':l.includes('B')?'badge-b':l.includes('C')?'badge-c':'badge-d'
onMounted(loadProjects)
</script>

<style scoped lang="scss">
$primary:#003366;$accent:#00a651;$bg:#f5f8fa;
.assessment-page{min-height:100vh;background:$bg}
.page-header{background:$primary;border-bottom:4px solid $accent;color:white;padding:1.5rem 2rem;display:flex;justify-content:space-between;align-items:center;h3{margin:0;font-weight:600;display:flex;align-items:center;gap:8px}p{margin:0.25rem 0 0;opacity:0.95;font-size:0.9rem}}
.header-actions{display:flex;gap:12px;align-items:center}
.main-container{padding:1.5rem}
.empty-state{text-align:center;padding:60px 0;background:white;border-radius:8px;h4{margin-top:16px;color:#606266}p{color:#909399;margin-top:8px;a{color:#5a67d8;text-decoration:none;&:hover{text-decoration:underline}}}}
.step-indicator{display:flex;justify-content:center;margin-bottom:30px;gap:16px}
.step-item{display:flex;align-items:center;padding:12px 24px;background:$bg;border-radius:25px;font-size:14px;color:#78909c;gap:8px;&.active{background:#1e88e5;color:white}&.completed{background:#43a047;color:white}&.disabled{opacity:0.5;cursor:not-allowed}}
.resource-summary{background:linear-gradient(135deg,#f5f7fa 0%,#e3f2fd 100%);border-radius:12px;padding:20px;margin-bottom:20px}
.resource-summary-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;h5{margin:0;display:flex;align-items:center;gap:8px}}
.resource-item{display:flex;align-items:center;gap:15px;padding:12px 15px;background:white;border-radius:8px;margin-bottom:10px}
.resource-icon{width:45px;height:45px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;&.personnel{background:#e3f2fd;color:#1565c0}&.equipment{background:#e8f5e9;color:#2e7d32}&.facility{background:#fff3e0;color:#ef6c00}&.document{background:#f3e5f5;color:#7b1fa2}}
.resource-info{flex:1;.resource-count{font-weight:600;font-size:16px;color:#303133}.resource-label{font-size:12px;color:#909399}}
:deep(.el-tabs__header){margin-bottom:0}
.tab-label{display:flex;align-items:center;gap:6px}
.flex-between{display:flex;justify-content:space-between;align-items:center}.flex-center{display:flex;align-items:center}.gap-12{gap:12px}
.stat-box{text-align:center;padding:15px;border-radius:12px;background:white;border:1px solid #e8ecf1;transition:all 0.25s ease;&:hover{border-color:$primary;box-shadow:0 8px 24px rgba(0,51,102,0.1);transform:translateY(-2px)}&.stat-box-danger{border-color:#f56c6c}&.stat-box-warning{border-color:#e6a23c}&.stat-box-minor{border-color:#f9a825}.stat-label{font-size:12px;color:#909399;margin-bottom:8px}.stat-value{font-size:28px;font-weight:700}}
.gap-list{display:flex;flex-direction:column;gap:16px}
.gap-card{background:white;border-radius:12px;border:1px solid #e8ecf1;padding:20px;transition:all 0.25s ease;&:hover{border-color:$primary;box-shadow:0 8px 24px rgba(0,51,102,0.1);transform:translateY(-2px)}&.critical{border-color:#f56c6c}&.major{border-color:#e6a23c}&.minor{border-color:#f9a825}}
.gap-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px}
.gap-auto{font-size:12px;color:#909399}.gap-clause{color:#909399;font-size:14px}
.gap-name{margin:0 0 12px 0;font-size:16px;font-weight:600;color:#303133}
.gap-desc{margin-bottom:12px;font-size:13px;color:#606266;p{margin:4px 0}}
.gap-suggestion{background:$bg;padding:12px;border-radius:6px;font-size:13px;color:#606266}
.gap-badge{display:inline-block;padding:4px 12px;border-radius:4px;font-size:12px;font-weight:600;&.badge-a{background:#ffebee;color:#c62828}&.badge-b{background:#fff3e0;color:#ef6c00}&.badge-c{background:#fffde7;color:#f9a825}&.badge-d{background:#e8f5e9;color:#2e7d32}}
:deep(.el-card__body){padding:20px}
.dimension-list{display:flex;flex-direction:column;gap:20px}
.dimension-item .flex-between{margin-bottom:8px;font-size:14px}
.quick-actions{display:flex;flex-direction:column;gap:12px;.el-button{justify-content:flex-start;padding-left:16px}}
:deep(.el-table){font-size:14px;.status-yes{color:#67c23a}.status-no{color:#f56c6c}.status-partial{color:#e6a23c}}
.text-primary{color:#5a67d8}.text-danger{color:#f56c6c}.text-warning{color:#e6a23c}.text-minor{color:#f9a825}
.text-center{text-align:center}.mt-4{margin-top:16px}.mb-4{margin-bottom:16px}
@media print{.page-header{background:$primary!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}.step-indicator,.quick-actions,.header-actions{display:none}}
</style>
