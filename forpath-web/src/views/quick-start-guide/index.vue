<template>
  <div class="page">
    <div class="header">
      <div class="header-content">
        <el-icon class="icon-lg"><Document /></el-icon>
        <div><h3>CNAS-CL02:2023 快速入门指南</h3><p>从零开始建立病理科质量管理体系</p></div>
      </div>
      <el-button type="primary" @click="()=>window.print()"><el-icon><Printer /></el-icon>打印指南</el-button>
    </div>
    <div class="container">
      <el-row :gutter="24">
        <el-col :xs="24" :sm="6" :md="5" :lg="4">
          <nav class="nav">
            <h4><el-icon><List /></el-icon>目录</h4>
            <ul><li v-for="n in nav" :key="n.i" :class="{active:active===n.i}" @click="scroll(n.i)"><el-icon><component :is="n.icon"/></el-icon>{{n.l}}</li></ul>
            <el-button type="primary" class="w-100" @click="start"><el-icon><Promotion/></el-icon>开始体系建立</el-button>
          </nav>
        </el-col>
        <el-col :xs="24" :sm="18" :md="19" :lg="20">
          <section id="overview" class="card">
            <h4><el-icon><InfoFilled/></el-icon>什么是 CNAS-CL02:2023？</h4>
            <div class="body">
              <p><strong>CNAS-CL02:2023</strong>是医学实验室质量和能力的专用要求标准。</p>
              <el-row :gutter="16" class="mt-4">
                <el-col :xs="24" :sm="8" v-for="f in features" :key="f.t"><div class="feature"><div class="icon">{{f.icon}}</div><h5>{{f.t}}</h5><p>{{f.d}}</p></div></el-col>
              </el-row>
            </div>
          </section>
          <section id="conditions" class="card">
            <h4><el-icon><CircleCheck/></el-icon>申报条件</h4>
            <div class="body">
              <h5>一、法律地位要求</h5>
              <BaseTable :data="legalReq" :columns="cols" :show-search="false" :show-toolbar="false" :show-pagination="false" :show-actions="false" border/>
              <h5 class="mt-4">二、技术要求</h5>
              <BaseTable :data="techReq" :columns="cols" :show-search="false" :show-toolbar="false" :show-pagination="false" :show-actions="false" border/>
              <h5 class="mt-4">三、体系要求</h5>
              <div class="checklist"><el-checkbox v-for="s in sysReq" :key="s.id" v-model="s.checked" @change="save"><strong>{{s.t}}</strong>-{{s.d}}</el-checkbox></div>
            </div>
          </section>
          <section id="preparation" class="card">
            <h4><el-icon><Box/></el-icon>准备工作清单</h4>
            <div class="body">
              <h5>1. 组织准备</h5>
              <div class="checklist"><el-checkbox v-for="o in orgPrep" :key="o.id" v-model="o.checked" @change="save"><strong>{{o.t}}</strong>-{{o.d}}</el-checkbox></div>
              <h5 class="mt-4">2. 实施计划</h5>
              <BaseTable :data="plan" :columns="[{prop:'p',label:'阶段',width:120},{prop:'c',label:'工作内容'}]" :show-search="false" :show-toolbar="false" :show-pagination="false" :show-actions="false" border/>
            </div>
          </section>
          <section id="process" class="card">
            <h4><el-icon><ArrowRightBold/></el-icon>申报流程</h4>
            <div class="body">
              <div class="timeline"><div v-for="(s,i) in steps" :key="i"><div class="title">{{s.t}}</div><div class="content" v-html="DOMPurify.sanitize(s.c)"></div></div></div>
            </div>
          </section>
          <section id="timeline" class="card">
            <h4><el-icon><Calendar/></el-icon>实施时间规划</h4>
            <div class="body">
              <el-progress :percentage="100" :stroke-width="10" color="var(--medical-blue)"/>
              <el-row :gutter="16" class="mt-4">
                <el-col :xs="24" :sm="12" :lg="8" v-for="p in phaseList" :key="p.n">
                  <el-card class="phase">
                    <template #header><div class="flex-between"><span>{{p.n}}</span><el-tag size="small">{{p.p}}</el-tag></div></template>
                    <ul><li v-for="t in p.t" :key="t"><el-icon><Check/></el-icon>{{t}}</li></ul>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </section>
          <section id="costs" class="card">
            <h4><el-icon><Money/></el-icon>费用预算</h4>
            <div class="body"><BaseTable :data="costs" :columns="costCols" :show-search="false" :show-toolbar="false" :show-pagination="false" :show-actions="false" border/></div>
          </section>
          <section id="documents" class="card">
            <h4><el-icon><Document/></el-icon>必备文件清单</h4>
            <div class="body">
              <el-row :gutter="24">
                <el-col :xs="24" :sm="12" v-for="col in [0,1]" :key="col">
                  <ul class="doc-list"><li v-for="(d,i) in docs.slice(col*5,col*5+5)" :key="i"><el-icon color="#00b894"><CircleCheckFilled/></el-icon>{{d}}</li></ul>
                </el-col>
              </el-row>
            </div>
          </section>
          <section id="faq" class="card">
            <h4><el-icon><QuestionFilled/></el-icon>常见问题</h4>
            <div class="body"><el-collapse v-model="faq"><el-collapse-item v-for="(f,i) in faqs" :key="i" :title="f.q" :name="i"><p>{{f.a}}</p></el-collapse-item></el-collapse></div>
          </section>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import DOMPurify from 'dompurify'
import { useRouter } from 'vue-router'
import BaseTable from '@/components/BaseTable/index.vue'
import { savePreference, getPreference, legacyKeys } from '@/api/user-preference'
const r = useRouter(), active = ref('overview'), faq = ref([0])
const nav = [
  { i: 'overview', l: '概述', icon: 'InfoFilled' }, { i: 'conditions', l: '申报条件', icon: 'CircleCheck' },
  { i: 'preparation', l: '准备工作', icon: 'Box' }, { i: 'process', l: '申报流程', icon: 'ArrowRightBold' },
  { i: 'timeline', l: '时间规划', icon: 'Calendar' }, { i: 'costs', l: '费用预算', icon: 'Money' },
  { i: 'documents', l: '必备文件', icon: 'Document' }, { i: 'faq', l: '常见问题', icon: 'QuestionFilled' }
]
const scroll = (i: string) => { active.value = i; document.getElementById(i)?.scrollIntoView({ behavior: 'smooth' }) }
const features = [{ icon: '🏥', t: '适用范围', d: '医院病理科、独立病理诊断中心、第三方病理实验室' }, { icon: '📋', t: '核心内容', d: '质量管理、技术能力、人员资质、设备管理' }, { icon: '🏆', t: '认可价值', d: '提升质量、增强公信力、国际互认' }]
const cols = [{ prop: 'item', label: '条件项目', width: 180 }, { prop: 'req', label: '具体要求' }, { prop: 'need', label: '必须/推荐', width: 100 }]
const legalReq = [{ item: '医疗机构执业许可', req: '有效的《医疗机构执业许可证》，诊疗科目包含病理科', need: true }, { item: '开展时间', req: '开展病理诊断工作 1 年以上', need: true }, { item: '实验室负责人', req: '具有中级以上职称，从事病理诊断工作 3 年以上', need: true }, { item: '人员配置', req: '人员数量和工作经历满足开展病理检测项目的需要', need: true }]
const techReq = [{ item: '设备设施', req: '具备开展病理检测项目所需的全部设备、设施和环境条件', need: true }, { item: '检测方法', req: '开展的病理检测项目有标准操作规程（SOP）', need: true }, { item: '室内质控', req: '开展室内质量控制，并有质量控制记录', need: true }, { item: '室间质评', req: '参加省级以上室间质量评价，成绩合格', need: true }]
const sysReq = ref([{ id: 'docs', t: '体系文件建立', d: '质量手册、程序文件、作业指导书、记录表格', checked: false }, { id: 'run', t: '体系运行', d: '体系运行至少 3 个月，有完整运行记录', checked: false }, { id: 'audit', t: '内部审核', d: '完成至少一次全面的内部审核', checked: false }, { id: 'review', t: '管理评审', d: '完成至少一次管理评审', checked: false }])
const orgPrep = ref([{ id: 'leader', t: '确定体系负责人', d: '指定项目负责人，明确小组成员、工作职责、时间表', checked: false }, { id: 'training', t: '组织标准培训', d: '全员学习 CNAS-CL02:2023 标准要求', checked: false }, { id: 'consultant', t: '确定咨询方式（可选）', d: '可聘请专业咨询机构协助', checked: false }])
const plan = [{ p: '1-2个月', c: '标准培训、现状评估、组建团队' }, { p: '3-6个月', c: '资源建设（人员招聘培训、设备配置）' }, { p: '7-10个月', c: '文件编写与发布' }, { p: '11-13个月', c: '体系运行（至少3个月）、记录收集' }, { p: '14-15个月', c: '内部审核、管理评审' }, { p: '16-18个月', c: '申请提交、现场评审、整改发证' }]
const steps = [{ t: '第一步：意向申请', c: '登录 CNAS 官网 www.cnas.org.cn，下载认可申请书和相关资料。' }, { t: '第二步：正式申请', c: '提交认可申请书、执业许可证复印件、实验室平面图、内审报告等。<br>申请费：500元' }, { t: '第三步：文件评审', c: 'CNAS 对申请文件进行评审，通常 1-2 个月。' }, { t: '第四步：现场评审', c: '评审组到实验室进行现场评审，通常 2-3 天。<br>评审费：按人日计算，通常 2-5 万元' }, { t: '第五步：整改验收', c: '针对评审发现的不符合项，在规定时间内完成整改并提交整改报告。' }, { t: '第六步：认可决定', c: 'CNAS 评定委员会审议批准。批准后颁发认可证书，有效期 3 年。' }, { t: '第七步：后续监督', c: '证书有效期内接受定期监督：第1年监督评审、第2年监督评审、第3年复评审。' }]
const phaseList = [{ n: '阶段一：准备期', p: '1-2个月', t: ['标准培训', '现状评估', '差距分析', '制定计划'] }, { n: '阶段二：建设期', p: '3-10个月', t: ['资源完善', '文件编写', '人员培训', '体系发布'] }, { n: '阶段三：运行期', p: '11-13个月', t: ['体系试运行', '记录收集', '问题改进'] }, { n: '阶段四：评审期', p: '14-15个月', t: ['内部审核', '管理评审', '不符合整改'] }, { n: '阶段五：申请期', p: '16-18个月', t: ['提交申请', '现场评审', '整改验证', '获得证书'] }]
const costCols = [{ prop: 'item', label: '费用项目' }, { prop: 'small', label: '小型实验室', align: 'center' }, { prop: 'medium', label: '中型实验室', align: 'center' }, { prop: 'large', label: '大型实验室', align: 'center' }]
const costs = [{ item: '申请费', small: '500元', medium: '500元', large: '500元' }, { item: '评审费', small: '2-3万元', medium: '3-4万元', large: '4-6万元' }, { item: '年金', small: '1000元/年', medium: '1000元/年', large: '1000元/年' }, { item: '咨询费（可选）', small: '5-8万元', medium: '8-15万元', large: '15-25万元' }, { item: '合计（含咨询）', small: '8-12万元', medium: '12-20万元', large: '20-32万元' }]
const docs = ['认可申请书（CNAS-AL01）', '医疗机构执业许可证', '质量手册', '程序文件清单', '内部审核报告', '管理评审报告', '人员一览表', '设备清单', '检测能力一览表', '室间质评证书']
const faqs = [{ q: 'Q1：没有经验可以自行建立体系吗？', a: '可以，但难度较大。建议至少参加一次 CNAS 组织的标准培训。' }, { q: 'Q2：体系试运行期间可以开展新业务吗？', a: '试运行期间应保持正常业务运行，但建议不要大规模扩展新项目。' }, { q: 'Q3：现场评审不通过怎么办？', a: '需要在规定时间内（通常2个月）完成整改并提交证据。' }, { q: 'Q4：认可证书有效期多久？', a: '认可证书有效期3年。期间需要接受定期监督评审。' }, { q: 'Q5：可以先申请部分项目吗？', a: '可以。CNAS 允许分阶段申请，先申请成熟的项目。' }]
const start = () => confirm('准备好开始 CNAS-CL02:2023 体系建立之旅了吗？') && r.push('/iso15189-wizard')
const save = async () => { 
  const c = [...sysReq.value, ...orgPrep.value].filter(i => i.checked).map(i => i.id); 
  await savePreference(legacyKeys.ISO15189_CHECKLIST, c);
}
onMounted(async () => { 
  const c = await getPreference<string[]>(legacyKeys.ISO15189_CHECKLIST, []);
  if (c && c.length > 0) {
    [...sysReq.value, ...orgPrep.value].forEach(i => { 
      if (c.includes(i.id)) i.checked = true;
    });
  }
  const observer = new IntersectionObserver(e => { e.forEach(x => { if (x.isIntersecting) active.value = x.target.id }) }, { threshold: 0.3 });
  nav.forEach(n => { const e = document.getElementById(n.i); if (e) observer.observe(e) });
  onUnmounted(() => observer.disconnect());
})
</script>

<style scoped lang="scss">
$primary: var(--medical-blue);
.page { min-height: 100vh; background: #f0f5f9; }
.header { background: linear-gradient(135deg, $primary 0%, var(--medical-blue-light) 100%); color: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center;
  .header-content { display: flex; align-items: center; gap: 1rem; }
  .icon-lg { width: 48px; height: 48px; border-radius: 12px; background: rgba(255,255,255,0.2); font-size: 1.5rem; }
  h3 { margin: 0; font-size: 1.5rem; }
  p { margin: 0.25rem 0 0; opacity: 0.9; }
}
.container { max-width: 1600px; margin: 0 auto; padding: 1.5rem; }
.nav { position: sticky; top: 20px; background: white; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  h4 { margin: 0 0 12px; padding-bottom: 12px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; gap: 8px; }
  ul { list-style: none; padding: 0; margin: 0 0 16px; }
  li { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; color: #666;
    &:hover { background: #f5f5f5; }
    &.active { background: $primary; color: white; }
  }
}
.card { background: white; border-radius: 16px; margin-bottom: 1.5rem; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  h4 { background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.04) 0%, rgba(0,184,148,0.02) 100%); padding: 1.25rem 1.5rem; margin: 0; border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.08); display: flex; align-items: center; gap: 0.5rem; }
}
.body { padding: 1.5rem; }
.feature { text-align: center; padding: 1.5rem; background: #f8fbfd; border-radius: 12px;
  .icon { font-size: 2.5rem; margin-bottom: 0.5rem; }
  h5 { margin: 0 0 0.5rem; }
  p { margin: 0; color: #6b8fa3; font-size: 0.9rem; }
}
.checklist { display: flex; flex-direction: column; gap: 0.75rem; }
.timeline { position: relative; padding-left: 24px; border-left: 2px solid $primary;
  &>div { padding-bottom: 1.5rem; position: relative;
    &::before { content: ''; position: absolute; left: -29px; top: 4px; width: 12px; height: 12px; border-radius: 50%; background: $primary; }
  }
  .title { font-weight: 600; margin-bottom: 0.5rem; }
  .content { color: #666; line-height: 1.6; }
}
.phase { margin-bottom: 1rem;
  .flex-between { display: flex; justify-content: space-between; align-items: center; }
  ul { list-style: none; padding: 0; margin: 0;
    li { padding: 0.25rem 0; display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; }
  }
}
.doc-list { list-style: none; padding: 0; margin: 0;
  li { padding: 0.5rem 0; display: flex; align-items: center; gap: 0.5rem; }
}
.mt-4 { margin-top: 1.5rem; }
</style>
