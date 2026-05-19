<template>
  <div class="page">
    <div class="header">
      <div><h3><el-icon class="mr-2"><Promotion /></el-icon>CNAS-CL02:2023 体系建立向导</h3><p class="mb-0">按照 CNAS-CL02:2023 要求，一步步建立质量管理体系</p></div>
      <el-button-group>
        <el-button v-for="b in btns" :key="b.k" :type="b.t" @click="b.h"><el-icon><component :is="b.i" /></el-icon>{{ b.l }}</el-button>
      </el-button-group>
    </div>
    <div class="content">
      <div class="container">
        <div class="progress-box">
          <div class="flex-between mb-2"><span>总体完成进度</span><span class="text-primary font-bold">{{ progress }}%</span></div>
          <el-progress :percentage="progress" :stroke-width="8" :color="colors" />
        </div>
        <div class="steps">
          <div class="step-line" />
          <div v-for="s in steps" :key="s.id" class="step" :class="{ active: cur === s.id, done: cur > s.id }" @click="go(s.id)">
            <div class="num">{{ s.id }}</div><div class="name">{{ s.name }}</div>
          </div>
        </div>
        <el-card v-for="s in steps" :key="s.id" v-show="cur === s.id" class="card">
          <template #header>
            <div class="card-title"><el-icon><component :is="s.icon" /></el-icon><el-tag type="primary" size="small">{{ s.req }}</el-tag><span>第{{ s.id }}步：{{ s.name }}</span></div>
          </template>
          <el-alert :type="s.type" :closable="false" class="mb-4"><template #title><strong>{{ s.title }}</strong>{{ s.desc }}</template></el-alert>
          <div v-if="s.feat" class="feat-box"><h5><el-icon><FolderOpened /></el-icon>{{ s.feat.t }}</h5><p>{{ s.feat.d }}</p><el-button type="primary" @click="$router.push(s.feat.link)">{{ s.feat.btn }}</el-button></div>
          <h5 class="sec-title">任务列表</h5>
          <div class="tasks">
            <div v-for="t in s.tasks" :key="t.id" class="task" :class="t.lvl||'req'"><el-checkbox v-model="tasks[t.id]" @change="save">{{ t.name }}</el-checkbox><el-button type="primary" size="small" @click="t.link?$router.push(t.link):openCNAS()">{{ t.act }}</el-button></div>
          </div>
          <div v-if="s.qa" class="quick">
            <div v-for="a in s.qa" :key="a.n" class="qa-card" @click="$router.push(a.link)"><div class="text-2xl">{{ a.i }}</div><div class="font-bold">{{ a.n }}</div><div class="text-xs text-gray">{{ a.d }}</div></div>
          </div>
          <template v-if="s.id===7">
            <h5 class="sec-title mt-4">申请资料清单</h5>
            <el-alert type="info" :closable="false"><ul><li v-for="d in docs" :key="d">{{ d }}</li></ul></el-alert>
            <div class="text-center mt-4"><el-button type="success" size="large" @click="exportData"><el-icon><Download /></el-icon>导出报告</el-button></div>
          </template>
        </el-card>
        <div class="nav">
          <el-button :disabled="cur===1" @click="go(cur-1)"><el-icon><ArrowLeft /></el-icon>上一步</el-button>
          <el-button type="primary" @click="cur===steps.length?ElMessage.success('恭喜完成！'):go(cur+1)">{{ cur===steps.length?'完成':'下一步' }}<el-icon><component :is="cur===steps.length?Check:ArrowRight" /></el-icon></el-button>
        </div>
      </div>
    </div>
    <el-dialog v-model="showPlan" title="实施计划" width="700px"><BaseTable :data="planData" :columns="planCols" :show-search="false" :show-toolbar="false" :show-pagination="false" /></el-dialog>
    <el-dialog v-model="showCheck" :title="`第${cur}步检查清单`" width="500px"><el-checkbox-group v-model="checks"><div v-for="(c,i) in checkList" :key="i" class="py-1"><el-checkbox :label="c">{{ c }}</el-checkbox></div></el-checkbox-group></el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { ElMessage } from 'element-plus';
import { ArrowLeft, ArrowRight, Check, DocumentChecked, Calendar, Tickets, Download, Printer, RefreshLeft, Promotion, FolderOpened } from '@element-plus/icons-vue';
import BaseTable from '@/components/BaseTable/index.vue';
import { iso15189WizardApi } from './api/iso15189-wizard';

const steps = [
  { id: 1, name: '现状评估', icon: 'CopyDocument', req: 'Clause 4-8', type: 'info', title: '开始之前：', desc: '首先进行全面的现状评估，了解实验室与标准的差距。',
    feat: { t: '创建评估项目', d: '系统已准备好CNAS-CL02:2023标准评估模板。', btn: '开始收集', link: '/assessment-resource-collection' },
    tasks: [{ id: 'assessment_created', name: '创建评估项目', act: '去创建', link: '/assessment-resource-collection' },{ id: 'resources_collected', name: '收集资源信息', act: '去收集', link: '/assessment-resource-collection', lvl: 'rec' },{ id: 'gap_analysis', name: '完成差距评估', act: '去评估', link: '/iso15189/assessment', lvl: 'opt' }] },
  { id: 2, name: '资源准备', icon: 'User', req: 'Clause 6', type: 'warning', title: '重要提示', desc: '根据差距评估结果，补充和完善人员、设备、设施等资源。',
    tasks: [{ id: 'personnel_complete', name: '完善人员信息', act: '去管理', link: '/personnel-management' },{ id: 'training_plan', name: '制定培训计划', act: '去制定', link: '/personnel-competence-verification', lvl: 'rec' },{ id: 'equipment_calibrated', name: '设备校准与维护', act: '去管理', link: '/equipment-management' },{ id: 'facility_improved', name: '设施环境改善', act: '去管理', link: '/facility-management', lvl: 'rec' }],
    qa: [{ i: '👥', n: '人员管理', d: '资质培训授权', link: '/personnel-management' },{ i: '🔬', n: '设备管理', d: '校准维护验证', link: '/equipment-management' },{ i: '🧪', n: '试剂管理', d: '验收入库使用', link: '/reagent-management' }] },
  { id: 3, name: '文件编写', icon: 'Document', req: 'Clause 4,7,8', type: 'info', title: '文件架构', desc: '质量手册、程序文件、作业指导书、记录表单。',
    feat: { t: '文件体系构建', d: '使用文件体系构建器快速建立完整架构。', btn: '打开构建器', link: '/document-hierarchy' },
    tasks: [{ id: 'quality_manual', name: '质量手册', act: '去编辑', link: '/document-hierarchy' },{ id: 'procedures', name: '程序文件', act: '去编辑', link: '/document-hierarchy' },{ id: 'sop', name: '作业指导书', act: '去管理', link: '/document/sop', lvl: 'rec' },{ id: 'records', name: '记录表单', act: '去管理', link: '/document-management', lvl: 'opt' }],
    qa: [{ i: '📁', n: '文件体系', d: '构建文件架构', link: '/document-hierarchy' },{ i: '📄', n: 'SOP管理', d: '作业指导书', link: '/document/sop' },{ i: '📝', n: '文件管理', d: '文档和记录', link: '/document-management' }] },
  { id: 4, name: '体系实施', icon: 'VideoPlay', req: 'Clause 7', type: 'success', title: '实施阶段', desc: '文件发布后，按照体系要求运行至少3个月。',
    tasks: [{ id: 'specimen_process', name: '标本全流程管理', act: '去管理', link: '/specimen-management' },{ id: 'processing_tracking', name: '组织处理跟踪', act: '去跟踪', link: '/processing-tracking', lvl: 'rec' },{ id: 'pathology_report', name: '病理诊断报告', act: '去管理', link: '/pathology-report', lvl: 'opt' },{ id: 'iqc', name: '室内质控(IQC)', act: '去设置', link: '/qc-management' },{ id: 'eqa', name: '室间质评(EQA)', act: '去管理', link: '/eqa-management', lvl: 'rec' }],
    qa: [{ i: '📋', n: '标本管理', d: '登记与接收', link: '/specimen-management' },{ i: '⚗️', n: '处理跟踪', d: '制片染色流程', link: '/processing-tracking' },{ i: '🔍', n: '病理报告', d: '三级审核', link: '/pathology-report' }] },
  { id: 5, name: '内部审核', icon: 'Search', req: 'Clause 8.8', type: 'info', title: '审核要求', desc: '体系运行3个月后，进行完整的内部审核。',
    tasks: [{ id: 'audit_plan', name: '制定审核计划', act: '去制定', link: '/document/sop' },{ id: 'audit_checklist', name: '编制检查表', act: '去编辑', link: '/document-management', lvl: 'rec' },{ id: 'audit_execute', name: '实施内部审核', act: '去执行', link: '/internal-audit-management' },{ id: 'nc_handling', name: '不符合项整改', act: '去处理', link: '/nonconformity-management', lvl: 'opt' }],
    qa: [{ i: '🔍', n: '内部审核', d: '计划与执行', link: '/internal-audit-management' },{ i: '⚠️', n: '不符合项', d: '整改与跟踪', link: '/nonconformity-management' }] },
  { id: 6, name: '管理评审', icon: 'DataAnalysis', req: 'Clause 8.9', type: 'info', title: '评审时机', desc: '内部审核完成后，由实验室主任主持管理评审。',
    tasks: [{ id: 'review_input', name: '准备评审输入', act: '去准备', link: '/management-review-management', lvl: 'rec' },{ id: 'review_meeting', name: '召开管理评审会议', act: '去管理', link: '/management-review-management' },{ id: 'review_output', name: '制定改进措施', act: '去制定', link: '/continuous-improvement-management', lvl: 'opt' }],
    qa: [{ i: '📋', n: '管理评审', d: '会议与记录', link: '/management-review-management' },{ i: '📈', n: '持续改进', d: '改进计划跟踪', link: '/continuous-improvement-management' }] },
  { id: 7, name: '认可申请', icon: 'Trophy', req: '全过程', type: 'success', title: '恭喜', desc: '您已完成体系建立的全部准备工作！',
    tasks: [{ id: 'application', name: '提交认可申请', act: '访问CNAS' },{ id: 'document_review', name: '文件评审', act: '等待', lvl: 'rec' },{ id: 'onsite_audit', name: '现场评审', act: '等待' },{ id: 'certification', name: '获得认可证书', act: '等待', lvl: 'opt' }] }
];
const checkData: Record<number, string[]> = { 1: ['完成组织架构评估', '完成人员资质评估', '完成设备设施评估', '识别差距并形成报告'], 2: ['人员招聘/调配完成', '人员培训计划制定', '设备校准完成', '设施环境改造完成'], 3: ['质量手册发布', '程序文件编写完成', '作业指导书编写完成', '文件培训完成'], 4: ['体系文件试运行', '室内质控计划实施', '室间质评计划实施', '不符合项纠正'], 5: ['内审计划批准', '内审员培训完成', '内审实施完成', '不符合项关闭'], 6: ['管评输入准备', '管理评审会议召开', '管评决议形成', '改进措施落实'], 7: ['申请材料准备', '认可机构申请提交', '文审资料准备', '现场评审准备'] };
const docs = ['法律地位证明文件', '质量手册和程序文件', '内部审核报告', '管理评审报告', '人员资质证明', '设备校准证书', '质控记录（6个月）', '室间质评结果'];
const cur = ref(1), tasks = ref<Record<string, boolean>>({}), showPlan = ref(false), showCheck = ref(false), checks = ref<string[]>([]);
const btns = [{ k: 'save', l: '保存进度', i: DocumentChecked, h: async () => { const success = await iso15189WizardApi.saveProgress({ step: cur.value, tasks: tasks.value }); if (success) ElMessage.success('已保存'); else ElMessage.error('保存失败'); } },{ k: 'plan', l: '实施计划', i: Calendar, h: () => showPlan.value = true },{ k: 'check', l: '检查清单', i: Tickets, h: () => showCheck.value = true },{ k: 'export', l: '导出报告', i: Download, h: exportData },{ k: 'print', l: '打印', i: Printer, h: () => window.print() },{ k: 'reset', l: '重置', i: RefreshLeft, t: 'danger', h: async () => { await iso15189WizardApi.resetProgress(); tasks.value = {}; cur.value = 1; ElMessage.success('已重置'); } }];
const planCols = [{ prop: 's', label: '阶段', width: 100, formatter: (_: any, r: any) => `${r.s <= cur.value ? '✅' : '⏳'} 第${r.s}步` },{ prop: 'n', label: '任务' },{ prop: 'd', label: '周期', width: 100 },{ prop: 'start', label: '开始', width: 80 },{ prop: 'end', label: '结束', width: 80 }];
const planData = [{ s: 1, n: '现状评估', d: '2周', start: '第1周', end: '第2周' },{ s: 2, n: '资源配置', d: '4周', start: '第3周', end: '第6周' },{ s: 3, n: '文件编写', d: '6周', start: '第7周', end: '第12周' },{ s: 4, n: '体系实施', d: '8周', start: '第13周', end: '第20周' },{ s: 5, n: '内部审核', d: '2周', start: '第21周', end: '第22周' },{ s: 6, n: '管理评审', d: '1周', start: '第23周', end: '第23周' },{ s: 7, n: '认可申请', d: '4周', start: '第24周', end: '第27周' }];
const colors = [{ color: '#f56c6c', percentage: 20 },{ color: '#e6a23c', percentage: 40 },{ color: '#5cb87a', percentage: 60 },{ color: '#1989fa', percentage: 80 },{ color: '#6f7ad3', percentage: 100 }];
const progress = computed(() => { const total = steps.reduce((s, t) => s + t.tasks.length, 0); return total ? Math.round((Object.values(tasks.value).filter(v => v).length / total) * 100) : 0; });
const checkList = computed(() => checkData[cur.value] || []);
const go = (s: number) => { cur.value = s; save(); };
let timer: any;
const save = () => { if (timer) clearTimeout(timer); timer = setTimeout(async () => { await iso15189WizardApi.saveProgress({ step: cur.value, tasks: tasks.value }); }, 300); };
function exportData() { const data = { title: 'CNAS-CL02:2023进度报告', date: new Date().toLocaleString('zh-CN'), progress: progress.value + '%', tasks: tasks.value }; const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = `ISO15189报告_${new Date().toISOString().split('T')[0]}.json`; a.click(); URL.revokeObjectURL(url); }
const openCNAS = () => window.open('https://www.cnas.org.cn', '_blank');
onMounted(async () => { const saved = await iso15189WizardApi.getProgress(); if (saved) { cur.value = saved.step || 1; tasks.value = saved.tasks || {}; } });
onUnmounted(() => { if (timer) clearTimeout(timer); });
</script>

<style scoped lang="scss">
$primary: var(--medical-blue); $secondary: var(--medical-blue-light); $success: #00b894; $warning: #f59e0b; $danger: #ef4444; $bg: #f0f5f9;
.mr-2 { margin-right: 0.5rem; } .mb-0 { margin-bottom: 0; } .mb-2 { margin-bottom: 0.5rem; } .mb-4 { margin-bottom: 1rem; } .mt-4 { margin-top: 1rem; }
.font-bold { font-weight: bold; } .text-xs { font-size: 0.75rem; } .text-2xl { font-size: 1.5rem; } .text-primary { color: $primary; } .text-gray { color: #64748b; }
.text-center { text-align: center; } .flex-between { display: flex; justify-content: space-between; align-items: center; } .py-1 { padding: 0.25rem 0; }
.page { min-height: 100%; background: $bg; }
.header { background: linear-gradient(135deg, $primary 0%, $secondary 100%); color: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center;
  h3 { margin: 0; display: flex; align-items: center; gap: 0.5rem; font-size: 1.5rem; }
  p { margin: 0.5rem 0 0; opacity: 0.9; }
  :deep(.el-button:not(.el-button--danger)) { background: white; border-color: white; color: $primary; }
}
.content { padding: 2rem; }
.container { max-width: 1200px; margin: 0 auto; }
.progress-box { background: white; border-radius: 12px; padding: 1.5rem; box-shadow: 0 2px 12px rgba($primary, 0.1); margin-bottom: 1.5rem; }
.steps { display: flex; justify-content: space-between; margin-bottom: 1.5rem; position: relative; padding: 1rem 2rem; background: white; border-radius: 12px; box-shadow: 0 2px 12px rgba($primary, 0.1); }
.step-line { position: absolute; top: 28px; left: 8%; right: 8%; height: 2px; background: #e0e7ee; }
.step { display: flex; flex-direction: column; align-items: center; position: relative; z-index: 1; cursor: pointer; flex: 1;
  &.active .num { background: linear-gradient(135deg, $primary 0%, $secondary 100%); color: white; }
  &.active .name { color: $primary; font-weight: bold; }
  &.done .num { background: $success; color: white; }
}
.num { width: 36px; height: 36px; border-radius: 50%; background: #fff; border: 2px solid #e2e8f0; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.875rem; }
.name { margin-top: 8px; font-size: 0.75rem; color: #64748b; text-align: center; max-width: 80px; }
.card { border-radius: 12px; box-shadow: 0 2px 12px rgba($primary, 0.1); margin-bottom: 1.5rem; overflow: visible; :deep(.el-card__header) { padding: 1rem 1.5rem; } }
.card-title { display: flex; align-items: center; gap: 0.5rem; font-weight: 700; font-size: 1.125rem; .el-icon { color: $primary; } :deep(.el-tag) { background: linear-gradient(135deg, $primary 0%, $secondary 100%); color: white; border: none; } }
.sec-title { font-size: 1rem; font-weight: 600; margin: 1.5rem 0 1rem; color: #334155; }
.feat-box { background: linear-gradient(135deg, $primary 0%, $secondary 100%); color: white; border-radius: 12px; padding: 1.5rem; margin-bottom: 1rem; h5 { margin: 0 0 0.5rem; display: flex; align-items: center; gap: 0.5rem; } p { margin: 0 0 1rem; opacity: 0.9; } }
.tasks { display: flex; flex-direction: column; gap: 0.75rem; }
.task { display: flex; align-items: center; justify-content: space-between; padding: 1rem 1.25rem; background: white; border-radius: 10px; border: 1px solid rgba($primary, 0.1); box-shadow: 0 2px 8px rgba($primary, 0.05);
  &.req { border-left: 3px solid $danger; } &.rec { border-left: 3px solid $warning; } &.opt { border-left: 3px solid $success; }
}
.quick { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-top: 1.5rem; }
.qa-card { background: white; border: 1px solid rgba($primary, 0.1); border-radius: 12px; padding: 1.25rem; text-align: center; cursor: pointer; transition: all 0.3s; &:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba($primary, 0.15); } }
.nav { display: flex; justify-content: space-between; margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid rgba($primary, 0.1); }
@media print { .header, .nav { display: none; } }
@media (max-width: 768px) { .header { flex-direction: column; gap: 1rem; align-items: flex-start; } .steps { flex-wrap: wrap; gap: 0.5rem; .step-line { display: none; } } .step { flex: 0 0 30%; } .task { flex-direction: column; align-items: flex-start; gap: 0.5rem; } }
</style>
