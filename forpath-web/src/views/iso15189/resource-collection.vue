<template>
  <div class="resource-collection">
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><Document /></el-icon>CNAS-CL02:2023现状评估</h3>
        <p>先收集现有资源信息，再进行差距分析</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.push('/iso15189-wizard')" plain class="btn-outline-light">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-select v-model="currentProjectId" placeholder="-- 请选择评估项目 --" style="width: 250px;" @change="v => !v && (currentView = 'main')">
          <el-option label="-- 请选择评估项目 --" value="" />
          <el-option v-for="p in projectList" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
      </div>
    </div>

    <div class="p-4">
      <div v-if="!currentProjectId" class="text-center py-5">
        <el-icon :size="72" color="#e0e6ed"><DocumentChecked /></el-icon>
        <h4 class="mt-4 text-muted">请先选择一个评估项目</h4>
        <p class="text-muted"><router-link to="/iso15189/assessment">创建新的评估项目</router-link></p>
      </div>

      <template v-else>
        <div class="step-indicator">
          <div v-for="(s, i) in ['创建项目','收集资源信息','差距评估','改进计划']" :key="i" :class="['step-item', i===1?'active':i<1?'completed':'']">
            <el-icon class="me-1"><CircleCheckFilled v-if="i<1" /><CircleCheck v-else /></el-icon>{{ s }}
          </div>
        </div>

        <div class="progress-summary mb-4">
          <div class="d-flex justify-between align-center">
            <div>
              <h5>资源信息收集进度</h5>
              <p class="opacity-75">已完成 {{ completedCount }}/4 项收集，建议完成所有信息收集后再进行差距评估</p>
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold">{{ Math.round(completedCount/4*100) }}%</div>
              <small>总体完成</small>
            </div>
          </div>
        </div>

        <el-row :gutter="20" class="mb-4">
          <el-col :span="6" v-for="c in cards" :key="c.t">
            <div :class="['resource-card', c.d && 'completed']" @click="c.click">
              <div :class="['resource-icon', c.t]"><el-icon :size="32"><component :is="c.i" /></el-icon></div>
              <h5>{{ c.title }}</h5>
              <div class="resource-count" :class="c.cc">{{ c.c }}</div>
              <p class="text-muted small mb-3">{{ c.desc }}</p>
              <span :class="['status-badge', c.d?'status-completed':'status-pending']">
                <el-icon class="me-1"><CircleCheck v-if="c.d" /><Clock v-else /></el-icon>{{ c.d?'已完成':'待完成' }}
              </span>
            </div>
          </el-col>
        </el-row>

        <template v-if="currentView === 'personnel'">
          <div class="d-flex justify-between align-center mb-4">
            <h4><el-icon class="me-2"><User /></el-icon>人员信息收集</h4>
            <div>
              <el-button @click="ElMessageBox.alert('批量导入功能支持从Excel导入人员清单', '批量导入')" class="me-2"><el-icon><Upload /></el-icon>批量导入</el-button>
              <el-button type="primary" @click="openDialog()"><el-icon><Plus /></el-icon>添加人员</el-button>
            </div>
          </div>

          <el-row :gutter="15" class="mb-4">
            <el-col :span="4" v-for="s in stats" :key="s.k">
              <el-card class="text-center stat-card"><div :class="['stat-value', s.c]">{{ personnelStats[s.k] }}</div><div class="stat-label text-muted">{{ s.l }}</div></el-card>
            </el-col>
          </el-row>

          <BaseTable :data="personnelList" :columns="personnelColumns" :showPagination="false" @edit="r => openDialog(r)">
            <template #q="{ row }"><el-tag :type="row.qualificationStatus==='齐全'?'success':'danger'" size="small">{{ row.qualificationStatus }}</el-tag></template>
            <template #t="{ row }"><el-tag :type="row.trainingStatus==='完整'?'success':'warning'" size="small">{{ row.trainingStatus }}</el-tag></template>
            <template #a="{ row }"><el-tag :type="row.authorizationStatus==='已授权'?'success':'info'" size="small">{{ row.authorizationStatus }}</el-tag></template>
          </BaseTable>

          <el-alert type="warning" :closable="false" class="mt-4" title="人员方面识别的差距（将自动生成到差距评估中）">
            <ul class="mb-0 mt-2"><li>2人（王五、赵六）无病理执业医师资格证</li><li>3人培训记录不完整</li><li>1个关键岗位未设置代理人</li></ul>
          </el-alert>

          <div class="mt-4"><el-button @click="currentView = 'main'"><el-icon><ArrowLeft /></el-icon>返回资源收集首页</el-button></div>
        </template>

        <div v-else class="d-flex justify-between">
          <el-button @click="$router.push('/iso15189/assessment')"><el-icon><ArrowLeft /></el-icon>返回项目列表</el-button>
          <el-button type="success" size="large" @click="startGap"><el-icon><DocumentChecked /></el-icon>完成收集，进入差距评估</el-button>
        </div>
      </template>
    </div>

    <el-dialog v-model="dialogVisible" :title="`${editId?'编辑':'添加'}人员信息`" width="800px">
      <el-form :model="form" label-position="top" ref="formRef">
        <el-row :gutter="20">
          <el-col :span="8" v-for="f in ['name','gender','age','education','major','school','dept','pos','joinDate']" :key="f">
            <el-form-item :label="fn[f]">
              <el-input v-if="f==='name'||f==='major'||f==='school'||f==='dept'||f==='pos'" v-model="form[f]" :placeholder="fh[f]" />
              <el-select v-else-if="f==='gender'" v-model="form[f]" class="w-100"><el-option v-for="o in ['男','女']" :key="o" :label="o" :value="o" /></el-select>
              <el-select v-else-if="f==='education'" v-model="form[f]" class="w-100"><el-option v-for="o in ['博士','硕士','本科','大专']" :key="o" :label="o" :value="o" /></el-select>
              <el-input-number v-else-if="f==='age'" v-model="form[f]" :min="18" :max="70" class="w-100" />
              <el-date-picker v-else v-model="form[f]" type="date" class="w-100" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer><el-button @click="dialogVisible=false">取消</el-button><el-button type="primary" @click="save">保存</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, ArrowLeft, DocumentChecked, CircleCheck, CircleCheckFilled, Clock, User, Tools, OfficeBuilding, Plus, Upload } from '@element-plus/icons-vue'
import BaseTable from '@/components/BaseTable/index.vue'

const router = useRouter()
const currentProjectId = ref('')
const currentView = ref<'main'|'personnel'>('main')
const projectList = ref([{id:'1',name:'CNAS-CL02:2023 病理科初次评估'},{id:'2',name:'ISO 15189:2022 复评审准备'},{id:'3',name:'临床基因扩增项目评估'},{id:'4',name:'流式细胞检测室质量评估'},{id:'5',name:'FISH检测技术评估'}])
const done = reactive({p:true,e:true,f:false,d:false})
const cnt = reactive({p:8,e:15,d:3})

const completedCount = computed(() => Object.values(done).filter(Boolean).length)

const cards = computed(() => [
  {t:'p',i:User,title:'人员信息',c:cnt.p+'人',cc:done.p?'text-success':'text-primary',desc:`已收集${cnt.p}名人员信息`,d:done.p,click:()=>currentView.value='personnel'},
  {t:'e',i:Tools,title:'设备设施',c:cnt.e+'台',cc:done.e?'text-success':'text-primary',desc:`已收集${cnt.e}台设备信息`,d:done.e,click:()=>router.push({path:'/iso15189/equipment-collection',query:{projectId:currentProjectId.value}})},
  {t:'f',i:OfficeBuilding,title:'场地环境',c:done.f?'已完成':'--',cc:'text-warning',desc:`场地信息${done.f?'已':'待'}完成`,d:done.f,click:()=>router.push({path:'/iso15189/facility-collection',query:{projectId:currentProjectId.value}})},
  {t:'d',i:Document,title:'现有文件',c:cnt.d+'份',cc:'text-secondary',desc:`已上传${cnt.d}份现有文件`,d:done.d,click:()=>ElMessage.info('现有文件清单收集功能开发中...')}
])

const personnelStats = reactive({total:8,qualified:6,noQ:2,noT:3,key:2,noD:1})
const stats = [{k:'total',l:'总人数',c:'text-primary'},{k:'qualified',l:'有资质',c:'text-success'},{k:'noQ',l:'无资质',c:'text-danger'},{k:'noT',l:'培训不全',c:'text-warning'},{k:'key',l:'关键岗位',c:'text-info'},{k:'noD',l:'无代理人',c:'text-secondary'}]

const personnelColumns = [
  {prop:'name',label:'姓名',minWidth:100,formatter:(v:string)=>`<strong>${v}</strong>`},
  {prop:'position',label:'岗位',minWidth:120},{prop:'education',label:'学历',minWidth:80},{prop:'joinDate',label:'入职时间',minWidth:120},
  {prop:'qualificationStatus',label:'资质证书',minWidth:100,slot:'q'},{prop:'trainingStatus',label:'培训情况',minWidth:100,slot:'t'},{prop:'authorizationStatus',label:'授权状态',minWidth:100,slot:'a'}
]

const personnelList = ref([
  {id:1,name:'张三',position:'主任/主任医师',education:'博士',joinDate:'2015-03-01',qualificationStatus:'齐全',trainingStatus:'完整',authorizationStatus:'已授权'},
  {id:2,name:'李四',position:'主管技师',education:'硕士',joinDate:'2018-06-15',qualificationStatus:'齐全',trainingStatus:'不完整',authorizationStatus:'已授权'},
  {id:3,name:'王五',position:'技师',education:'本科',joinDate:'2020-09-01',qualificationStatus:'缺失',trainingStatus:'不完整',authorizationStatus:'未授权'},
  {id:4,name:'赵六',position:'质量负责人',education:'硕士',joinDate:'2016-02-20',qualificationStatus:'齐全',trainingStatus:'完整',authorizationStatus:'关键岗位'}
])

const dialogVisible = ref(false), editId = ref<number|null>(null), formRef = ref()
const form = reactive({name:'',gender:'',age:undefined as number|undefined,education:'',major:'',school:'',dept:'',pos:'',joinDate:''})
const fn: Record<string,string> = {name:'姓名',gender:'性别',age:'年龄',education:'学历',major:'专业',school:'毕业院校',dept:'部门',pos:'职位',joinDate:'入职日期'}
const fh: Record<string,string> = {name:'请输入姓名',major:'如：临床医学',school:'请输入毕业院校',dept:'如：病理科',pos:'如：主任/技师'}

const openDialog = (r?: any) => { editId.value = r?.id || null; Object.assign(form, r || {name:'',gender:'',age:undefined,education:'',major:'',school:'',dept:'',pos:'',joinDate:''}); dialogVisible.value = true }
const save = async () => { dialogVisible.value = false; ElMessage.success('人员信息已保存！') }
const startGap = () => { if (!currentProjectId.value) return ElMessage.warning('请先选择评估项目'); ElMessageBox.confirm('即将进入差距评估阶段！', '确认', {confirmButtonText:'继续',type:'warning'}).then(() => router.push({path:'/iso15189/assessment',query:{projectId:currentProjectId.value}})) }
</script>

<style scoped lang="scss">
$primary:var(--medical-blue); $accent:var(--medical-blue-light); $bg:#f5f7fa;
.resource-collection{min-height:100vh;background:$bg}
.page-header{background:linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);color:#fff;padding:1.5rem 2rem;display:flex;justify-content:space-between;align-items:center;h3{margin:0;font-weight:600;display:flex;align-items:center;gap:8px}p{margin:.25rem 0 0;opacity:.95;font-size:.9rem}}
.header-actions{display:flex;gap:12px;align-items:center}
.btn-outline-light{color:#fff;border-color:rgba(255,255,255,0.5);background:transparent;&:hover{background:rgba(255,255,255,0.9);color:$primary}}
.step-indicator{display:flex;justify-content:center;margin-bottom:30px}
.step-item{display:flex;align-items:center;padding:10px 20px;background:$bg;border-radius:25px;margin:0 5px;font-size:14px;color:#78909c;&.active{background:#1e88e5;color:#fff}&.completed{background:#43a047;color:#fff}}
.progress-summary{background:linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);color:#fff;border-radius:12px;padding:25px;h5{margin-bottom:8px}p{margin:0;opacity:.75}}
.resource-card{background:#fff;border-radius:12px;border:1px solid #e8ecf1;padding:25px;text-align:center;cursor:pointer;transition:all .25s ease;&:hover{border-color:$primary;box-shadow:0 8px 24px rgba(var(--medical-blue-rgb), 0.15);transform:translateY(-2px)}&.completed{border-color:#43a047;background:#f8fff9}}
.resource-icon{width:70px;height:70px;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 15px;&.p{background:#e3f2fd;color:var(--medical-blue)}&.e{background:#e8f5e9;color:var(--medical-blue-light)}&.f{background:#fff3e0;color:var(--medical-blue)}&.d{background:#f3e5f5;color:var(--medical-blue-light)}}
.resource-count{font-size:28px;font-weight:700;margin:10px 0}
.status-badge{display:inline-flex;align-items:center;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:500;&.status-pending{background:#fff3e0;color:#ef6c00}&.status-completed{background:#e8f5e9;color:#2e7d32}}
.stat-card{&:hover{transform:translateY(-2px);box-shadow:0 4px 12px rgba(0,0,0,0.1)}}
.stat-value{font-size:2rem;font-weight:700}
.stat-label{font-size:.875rem;margin-top:.25rem}
.me-1{margin-right:4px}.me-2{margin-right:8px}.mb-3{margin-bottom:12px}.mb-4{margin-bottom:16px}.mt-4{margin-top:16px}
.p-4{padding:24px}.py-5{padding-top:48px;padding-bottom:48px}
.w-100{width:100%}
.d-flex{display:flex}.justify-between{justify-content:space-between}.align-center{align-items:center}
.text-center{text-align:center}.text-right{text-align:right}
.text-muted{color:#909399}.small{font-size:12px}
.text-2xl{font-size:2rem}.font-bold{font-weight:700}
.text-primary{color:#409eff}.text-success{color:#67c23a}.text-warning{color:#e6a23c}.text-danger{color:#f56c6c}.text-info{color:#909399}.text-secondary{color:#909399}
.opacity-75{opacity:.75}
h6{font-size:14px;font-weight:600;margin:16px 0 12px}
</style>
