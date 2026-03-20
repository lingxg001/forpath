<template>
  <div class="quick-start-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><Document /></el-icon>CNAS-CL02:2023 快速入门指南</h3>
        <p class="mb-0 opacity-75">从零开始建立病理科质量管理体系</p>
      </div>
      <div>
        <el-button @click="handlePrint">
          <el-icon><Printer /></el-icon> 打印指南
        </el-button>
      </div>
    </div>

    <div class="guide-container">
      <el-row :gutter="24">
        <!-- 左侧导航 -->
        <el-col :xs="24" :sm="6" :md="5" :lg="4">
          <div class="guide-nav">
            <div class="nav-title">
              <el-icon><List /></el-icon> 目录
            </div>
            <el-menu
              :default-active="activeSection"
              @select="handleSelect"
              class="guide-menu"
            >
              <el-menu-item index="overview">
                <el-icon><InfoFilled /></el-icon>
                <span>概述</span>
              </el-menu-item>
              <el-menu-item index="conditions">
                <el-icon><CircleCheck /></el-icon>
                <span>申报条件</span>
              </el-menu-item>
              <el-menu-item index="preparation">
                <el-icon><Box /></el-icon>
                <span>准备工作</span>
              </el-menu-item>
              <el-menu-item index="process">
                <el-icon><ArrowRightBold /></el-icon>
                <span>申报流程</span>
              </el-menu-item>
              <el-menu-item index="timeline">
                <el-icon><Calendar /></el-icon>
                <span>时间规划</span>
              </el-menu-item>
              <el-menu-item index="costs">
                <el-icon><Money /></el-icon>
                <span>费用预算</span>
              </el-menu-item>
              <el-menu-item index="documents">
                <el-icon><Document /></el-icon>
                <span>必备文件</span>
              </el-menu-item>
              <el-menu-item index="faq">
                <el-icon><QuestionFilled /></el-icon>
                <span>常见问题</span>
              </el-menu-item>
            </el-menu>

            <el-divider />

            <el-button type="primary" class="w-100" @click="startAssessment">
              <el-icon><Promotion /></el-icon> 开始体系建立
            </el-button>
          </div>
        </el-col>

        <!-- 右侧内容 -->
        <el-col :xs="24" :sm="18" :md="19" :lg="20">
          <!-- 概述 -->
          <div id="overview" class="content-card" v-show="activeSection === 'overview'">
            <div class="card-header-custom">
              <el-icon class="text-primary"><InfoFilled /></el-icon>
              <span>什么是 CNAS-CL02:2023？</span>
            </div>
            <div class="card-body-custom">
              <div class="info-box">
                <el-icon><Sunny /></el-icon>
                <strong>CNAS-CL02:2023</strong> 是医学实验室质量和能力的专用要求标准，由中国合格评定国家认可委员会（CNAS）负责在中国的认可工作。
              </div>

              <el-row :gutter="24" class="mb-4">
                <el-col :xs="24" :sm="8">
                  <div class="text-center p-4">
                    <div class="display-4 text-primary mb-3">🏥</div>
                    <h5>适用范围</h5>
                    <p class="small text-muted">医院病理科、检验科、独立医学实验室</p>
                  </div>
                </el-col>
                <el-col :xs="24" :sm="8">
                  <div class="text-center p-4">
                    <div class="display-4 text-success mb-3">📋</div>
                    <h5>核心内容</h5>
                    <p class="small text-muted">质量管理、技术能力、人员资质、设备管理</p>
                  </div>
                </el-col>
                <el-col :xs="24" :sm="8">
                  <div class="text-center p-4">
                    <div class="display-4 text-warning mb-3">🏆</div>
                    <h5>认可价值</h5>
                    <p class="small text-muted">提升质量、增强公信力、国际互认</p>
                  </div>
                </el-col>
              </el-row>

              <div class="highlight-box">
                <h6><el-icon><Calendar /></el-icon> 认可周期</h6>
                <p class="mb-0">从准备到获得证书通常需要 <strong>12-18个月</strong>，包括体系建立（6-9个月）、试运行（3个月）、内部审核与管理评审（1-2个月）、认可申请与现场评审（3-4个月）。</p>
              </div>
            </div>
          </div>

          <!-- 申报条件 -->
          <div id="conditions" class="content-card" v-show="activeSection === 'conditions'">
            <div class="card-header-custom">
              <el-icon class="text-success"><CircleCheck /></el-icon>
              <span>申报条件</span>
            </div>
            <div class="card-body-custom">
              <div class="danger-box">
                <el-icon><WarningFilled /></el-icon>
                <strong>重要提示：</strong>申请 CNAS-CL02:2023 认可前，必须满足以下所有基本条件，否则申请将被退回。
              </div>

              <h6 class="mb-3">一、法律地位要求</h6>
              <el-table :data="legalRequirements" class="mb-4" border>
                <el-table-column prop="item" label="条件项目" width="200">
                  <template #default="scope">
                    <el-icon><component :is="scope.row.icon" /></el-icon>
                    {{ scope.row.item }}
                  </template>
                </el-table-column>
                <el-table-column prop="requirement" label="具体要求" />
                <el-table-column prop="required" label="必须/推荐" width="120">
                  <template #default="scope">
                    <el-tag v-if="scope.row.required" type="danger" size="small">必须</el-tag>
                    <el-tag v-else type="info" size="small">推荐</el-tag>
                  </template>
                </el-table-column>
              </el-table>

              <h6 class="mb-3">二、技术要求</h6>
              <el-table :data="techRequirements" class="mb-4" border>
                <el-table-column prop="item" label="条件项目" width="200">
                  <template #default="scope">
                    <el-icon><component :is="scope.row.icon" /></el-icon>
                    {{ scope.row.item }}
                  </template>
                </el-table-column>
                <el-table-column prop="requirement" label="具体要求" />
                <el-table-column prop="required" label="必须/推荐" width="120">
                  <template #default="scope">
                    <el-tag v-if="scope.row.required" type="danger" size="small">必须</el-tag>
                    <el-tag v-else type="info" size="small">推荐</el-tag>
                  </template>
                </el-table-column>
              </el-table>

              <h6 class="mb-3">三、体系要求</h6>
              <div class="checklist">
                <div v-for="(item, index) in systemRequirements" :key="index" 
                     class="checklist-item" :class="item.type">
                  <el-checkbox v-model="item.checked" :data-check="item.id" @change="saveChecklist">
                    <div class="checklist-content">
                      <div class="checklist-title">{{ item.title }}</div>
                      <div class="checklist-desc">{{ item.desc }}</div>
                    </div>
                  </el-checkbox>
                </div>
              </div>
            </div>
          </div>

          <!-- 准备工作 -->
          <div id="preparation" class="content-card" v-show="activeSection === 'preparation'">
            <div class="card-header-custom">
              <el-icon class="text-warning"><Box /></el-icon>
              <span>准备工作清单</span>
            </div>
            <div class="card-body-custom">
              <div class="warning-box">
                <el-icon><TrendCharts /></el-icon>
                正式建立体系前，建议先完成以下准备工作，这将大大提高认可成功率。
              </div>

              <h6 class="mb-3"><span class="step-number">1</span> 组织准备</h6>
              <div class="checklist mb-4">
                <div v-for="(item, index) in orgPreparation" :key="index" 
                     class="checklist-item" :class="item.type">
                  <el-checkbox v-model="item.checked" :data-check="item.id" @change="saveChecklist">
                    <div class="checklist-content">
                      <div class="checklist-title">{{ item.title }}</div>
                      <div class="checklist-desc">{{ item.desc }}</div>
                    </div>
                  </el-checkbox>
                </div>
              </div>

              <h6 class="mb-3"><span class="step-number">2</span> 现状评估</h6>
              <el-row :gutter="16" class="mb-4">
                <el-col :xs="24" :sm="12">
                  <div class="action-card" @click="goToResourceCollection">
                    <div class="action-icon">📊</div>
                    <div class="action-title">资源现状</div>
                    <div class="action-desc">使用系统工具全面盘点人员、设备、设施资源</div>
                  </div>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <div class="action-card" @click="goToDocumentHierarchy">
                    <div class="action-icon">📁</div>
                    <div class="action-title">文件体系规划</div>
                    <div class="action-desc">使用文件体系规划工具构建文件架构</div>
                  </div>
                </el-col>
              </el-row>

              <h6 class="mb-3"><span class="step-number">3</span> 资料收集</h6>
              <div class="checklist mb-4">
                <div v-for="(item, index) in dataCollection" :key="index" 
                     class="checklist-item" :class="item.type">
                  <el-checkbox v-model="item.checked" :data-check="item.id" @change="saveChecklist">
                    <div class="checklist-content">
                      <div class="checklist-title">{{ item.title }}</div>
                      <div class="checklist-desc">{{ item.desc }}</div>
                    </div>
                  </el-checkbox>
                </div>
              </div>

              <h6 class="mb-3"><span class="step-number">4</span> 实施计划</h6>
              <div class="highlight-box">
                <h6><el-icon><Calendar /></el-icon> 时间安排建议</h6>
                <el-table :data="timelineData" size="small" :border="true">
                  <el-table-column prop="period" label="阶段" width="150" />
                  <el-table-column prop="content" label="工作内容" />
                </el-table>
              </div>
            </div>
          </div>

          <!-- 申报流程 -->
          <div id="process" class="content-card" v-show="activeSection === 'process'">
            <div class="card-header-custom">
              <el-icon class="text-info"><ArrowRightBold /></el-icon>
              <span>申报流程</span>
            </div>
            <div class="card-body-custom">
              <div class="success-box">
                <el-icon><InfoFilled /></el-icon>
                CNAS 认可申报采用 7 步流程：意向申请 → 正式申请 → 文件评审 → 现场评审 → 整改验收 → 批准发证 → 后续监督
              </div>

              <div class="timeline">
                <div v-for="(step, index) in processSteps" :key="index" class="timeline-item">
                  <div class="timeline-title">{{ step.title }}</div>
                  <div class="timeline-content">
                    <p v-html="step.content"></p>
                    <div v-if="step.alert" class="alert-box" :class="step.alertType">
                      <el-icon v-if="step.alertType === 'warning'"><WarningFilled /></el-icon>
                      <el-icon v-else><InfoFilled /></el-icon>
                      {{ step.alert }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 时间规划 -->
          <div id="timeline" class="content-card" v-show="activeSection === 'timeline'">
            <div class="card-header-custom">
              <el-icon class="text-primary"><Calendar /></el-icon>
              <span>实施时间规划</span>
            </div>
            <div class="card-body-custom">
              <div class="progress-tracker">
                <div class="progress-label">
                  <span>总周期</span>
                  <span>18个月</span>
                </div>
                <el-progress :percentage="100" :stroke-width="10" color="linear-gradient(90deg, #667eea, #764ba2)" />
              </div>

              <el-row :gutter="16">
                <el-col v-for="(phase, index) in phases" :key="index" :xs="24" :sm="12" :lg="8" class="mb-3">
                  <el-card class="h-100">
                    <template #header>
                      <div class="card-header">
                        <span>{{ phase.name }}</span>
                        <span class="text-muted">{{ phase.period }}</span>
                      </div>
                    </template>
                    <ul class="list-unstyled mb-0 small">
                      <li v-for="(task, tIndex) in phase.tasks" :key="tIndex">
                        <el-icon class="text-success"><Check /></el-icon>
                        {{ task }}
                      </li>
                    </ul>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </div>

          <!-- 费用预算 -->
          <div id="costs" class="content-card" v-show="activeSection === 'costs'">
            <div class="card-header-custom">
              <el-icon class="text-success"><Money /></el-icon>
              <span>费用预算</span>
            </div>
            <div class="card-body-custom">
              <div class="warning-box">
                <el-icon><InfoFilled /></el-icon>
                以下为参考值，实际费用因实验室规模、检验项目数量、是否聘请咨询机构等因素而有所不同。
              </div>

              <el-table :data="costData" border>
                <el-table-column prop="item" label="费用项目" />
                <el-table-column prop="small" label="小型实验室" align="center" />
                <el-table-column prop="medium" label="中型实验室" align="center" />
                <el-table-column prop="large" label="大型实验室" align="center" />
              </el-table>
            </div>
          </div>

          <!-- 必备文件 -->
          <div id="documents" class="content-card" v-show="activeSection === 'documents'">
            <div class="card-header-custom">
              <el-icon class="text-secondary"><Document /></el-icon>
              <span>必备文件清单</span>
            </div>
            <div class="card-body-custom">
              <h6 class="mb-3">申请认可时需提交的文件</h6>
              <el-row :gutter="24">
                <el-col :xs="24" :sm="12">
                  <ul class="doc-list">
                    <li v-for="(doc, index) in documents.slice(0, 5)" :key="index" class="doc-item">
                      <el-icon class="text-success me-2"><CircleCheckFilled /></el-icon>
                      {{ doc }}
                    </li>
                  </ul>
                </el-col>
                <el-col :xs="24" :sm="12">
                  <ul class="doc-list">
                    <li v-for="(doc, index) in documents.slice(5)" :key="index" class="doc-item">
                      <el-icon class="text-success me-2"><CircleCheckFilled /></el-icon>
                      {{ doc }}
                    </li>
                  </ul>
                </el-col>
              </el-row>

              <div class="text-center mt-4">
                <el-button type="primary" @click="goToDocumentHierarchy">
                  <el-icon><Folder /></el-icon> 使用文件体系构建器
                </el-button>
              </div>
            </div>
          </div>

          <!-- 常见问题 -->
          <div id="faq" class="content-card" v-show="activeSection === 'faq'">
            <div class="card-header-custom">
              <el-icon class="text-danger"><QuestionFilled /></el-icon>
              <span>常见问题</span>
            </div>
            <div class="card-body-custom">
              <el-collapse v-model="activeFaq">
                <el-collapse-item v-for="(faq, index) in faqs" :key="index" :title="faq.question" :name="index">
                  <p>{{ faq.answer }}</p>
                </el-collapse-item>
              </el-collapse>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Document, Box } from '@element-plus/icons-vue'
const router = useRouter()
const activeSection = ref('overview')
const activeFaq = ref([0])

// 法律地位要求
const legalRequirements = [
  { item: '医疗机构执业许可', icon: 'OfficeBuilding', requirement: '有效的《医疗机构执业许可证》，诊疗科目包含病理科', required: true },
  { item: '开展时间', icon: 'Timer', requirement: '开展医学检验工作 1 年以上（以执业许可证发证日期为准）', required: true },
  { item: '实验室负责人', icon: 'UserFilled', requirement: '具有中级以上职称，从事相关工作 3 年以上', required: true },
  { item: '人员配置', icon: 'User', requirement: '人员数量和工作经历满足开展检验项目的需要', required: true }
]

// 技术要求
const techRequirements = [
  { item: '设备设施', icon: 'Tools', requirement: '具备开展检验项目所需的全部设备、设施和环境条件', required: true },
  { item: '检验方法', icon: 'Lock', requirement: '开展的检验项目有标准操作规程（SOP）', required: true },
  { item: '室内质控', icon: 'Aim', requirement: '开展室内质量控制，并有质量控制记录', required: true },
  { item: '室间质评', icon: 'Trophy', requirement: '参加省级以上室间质量评价，成绩合格', required: true }
]

// 体系要求
const systemRequirements = ref([
  { id: 'docs', title: '体系文件建立', desc: '质量手册、程序文件、作业指导书、记录表格', type: 'required', checked: false },
  { id: 'run', title: '体系运行', desc: '体系运行至少 3 个月，有完整运行记录', type: 'required', checked: false },
  { id: 'audit', title: '内部审核', desc: '完成至少一次全面的内部审核，发现的不符合已关闭', type: 'required', checked: false },
  { id: 'review', title: '管理评审', desc: '完成至少一次管理评审', type: 'required', checked: false }
])

// 组织准备
const orgPreparation = ref([
  { id: 'leader', title: '确定体系负责人', desc: '指定项目负责人，明确小组成员、工作职责、时间表', type: 'required', checked: false },
  { id: 'training', title: '组织标准培训', desc: '全员学习 CNAS-CL02:2023 标准要求，可参加 CNAS 举办的培训班', type: 'required', checked: false },
  { id: 'consultant', title: '确定咨询方式（可选）', desc: '可聘请专业咨询机构协助，也可选择自行建立体系', type: 'optional', checked: false }
])

// 资料收集
const dataCollection = ref([
  { id: 'collect-docs', title: '收集现有文件', desc: '整理现有的规章制度、操作规程、记录表单等', type: 'required', checked: false },
  { id: 'collect-laws', title: '收集法律法规', desc: '整理适用的法律法规、行业标准、规范文件', type: 'required', checked: false },
  { id: 'collect-certs', title: '收集资质证明', desc: '整理人员资质证书、设备校准证书、室间质评证书等', type: 'required', checked: false }
])

// 实施计划时间
const timelineData = [
  { period: '1-2个月', content: '标准培训、现状评估、组建团队' },
  { period: '3-6个月', content: '资源建设（人员招聘培训、设备配置）' },
  { period: '7-10个月', content: '文件编写与发布' },
  { period: '11-13个月', content: '体系运行（至少3个月）、记录收集' },
  { period: '14-15个月', content: '内部审核、管理评审' },
  { period: '16-18个月', content: '申请提交、现场评审、整改发证' }
]

// 申报流程步骤
const processSteps = [
  { 
    title: '第一步：意向申请', 
    content: '登录 CNAS 官网 www.cnas.org.cn，下载认可申请书和相关资料，了解认可流程和要求。<br><a href="https://www.cnas.org.cn" target="_blank" class="el-button el-button--small el-button--primary">访问 CNAS 官网</a>' 
  },
  { 
    title: '第二步：正式申请', 
    content: '<h6>需提交资料清单</h6><ul><li>认可申请书（CNAS 模板）</li><li>医疗机构执业许可证复印件</li><li>实验室平面图</li><li>内审报告</li><li>管理评审报告</li><li>人员一览表及资质证书</li><li>设备清单及校准证书</li><li>室间质评证书</li></ul>',
    alert: '申请费：500元',
    alertType: 'warning'
  },
  { 
    title: '第三步：文件评审', 
    content: '<p>CNAS 对申请文件进行评审，通常 1-2 个月。</p><p><strong>可能结果：</strong></p><ul><li>✓ 文件符合要求 → 安排现场评审</li><li>? 需要补充/修改 → 补充资料</li><li>✗ 不符合基本要求 → 申请被退回</li></ul>' 
  },
  { 
    title: '第四步：现场评审', 
    content: '<p>评审组到实验室进行现场评审，通常 2-3 天。</p><p><strong>评审内容：</strong></p><ul><li>管理体系运行情况</li><li>技术能力（现场试验、人员考核）</li><li>设施环境条件</li><li>设备管理</li><li>记录和文件</li></ul>',
    alert: '评审费：按人日计算，通常 2-5 万元',
    alertType: 'info'
  },
  { 
    title: '第五步：整改验收', 
    content: '<p>针对评审发现的不符合项，在规定时间内完成整改并提交整改报告。</p><p>通常为 <strong>2 个月</strong>。</p>' 
  },
  { 
    title: '第六步：认可决定', 
    content: '<p>CNAS 评定委员会审议批准。</p><p>批准后颁发认可证书，有效期 <strong>3 年</strong>。</p>' 
  },
  { 
    title: '第七步：后续监督', 
    content: '<p>证书有效期内接受定期监督：</p><ul class="mb-0"><li>第 1 年：监督评审（现场）</li><li>第 2 年：监督评审（现场）</li><li>第 3 年：复评审（换发证书）</li></ul>' }
]

// 阶段数据
const phases = [
  { name: '第一阶段：准备', period: '1-2月', tasks: ['标准培训', '现状评估', '组建团队', '制定实施计划'] },
  { name: '第二阶段：建设', period: '3-10月', tasks: ['资源配置', '文件编写', '人员培训', '体系试运行'] },
  { name: '第三阶段：运行', period: '11-13月', tasks: ['体系正式运行', '记录收集整理', '室内质控/EQA'] },
  { name: '第四阶段：审核', period: '14-15月', tasks: ['内部审核', '管理评审', '申请准备'] },
  { name: '第五阶段：获证', period: '16-18月', tasks: ['提交申请', '现场评审', '整改', '获发证书'] }
]

// 费用数据
const costData = [
  { item: '申请费', small: '500元（固定）', medium: '500元（固定）', large: '500元（固定）' },
  { item: '评审费', small: '2-3万元', medium: '3-4万元', large: '4-6万元' },
  { item: '年金', small: '1000元/年', medium: '1000元/年', large: '1000元/年' },
  { item: '咨询费（可选）', small: '5-8万元', medium: '8-15万元', large: '15-25万元' },
  { item: '设备/整改投入', small: '视情况而定', medium: '视情况而定', large: '视情况而定' },
  { item: '合计（含咨询）', small: '8-12万元', medium: '12-20万元', large: '20-32万元' }
]

// 必备文件
const documents = [
  '认可申请书（CNAS-AL01）',
  '医疗机构执业许可证',
  '质量手册',
  '程序文件清单',
  '内部审核报告',
  '管理评审报告',
  '人员一览表',
  '设备清单',
  '检测能力一览表',
  '室间质评证书'
]

// FAQ
const faqs = [
  { question: 'Q1：没有经验可以自行建立体系吗？', answer: '可以，但难度较大。建议至少参加一次 CNAS 组织的标准培训，并仔细研读认可准则和应用说明。也可以参考本系统的向导功能，按步骤完成。' },
  { question: 'Q2：体系试运行期间可以开展新业务吗？', answer: '试运行期间应保持正常业务运行，但建议不要大规模扩展新项目。重点是验证体系的适用性和有效性，收集运行证据。' },
  { question: 'Q3：现场评审不通过怎么办？', answer: '现场评审通常会发现不符合项，需要在规定时间内（通常2个月）完成整改并提交证据。如果存在严重不符合，可能会被推迟推荐或不予推荐。' },
  { question: 'Q4：认可证书有效期多久？需要年审吗？', answer: '认可证书有效期3年。期间需要接受定期监督评审（每年1次）和不定期的飞行检查。第3年需要进行复评审以换发新证。' },
  { question: 'Q5：可以先申请部分项目吗？', answer: '可以。CNAS 允许分阶段申请，先申请成熟的项目，后续通过扩大认可范围的方式增加项目。这样可以降低首次申请的难度。' }
]

const handleSelect = (index: string) => {
  activeSection.value = index
}

const handlePrint = () => {
  window.print()
}

const goToResourceCollection = () => {
  router.push('/assessment/resource-collection')
}

const goToDocumentHierarchy = () => {
  router.push('/document-hierarchy')
}

const startAssessment = () => {
  if (confirm('准备好开始 CNAS-CL02:2023 体系建立之旅了吗？\n\n系统将引导您完成从资源评估到获证的全过程。')) {
    router.push('/iso15189-wizard')
  }
}

const saveChecklist = () => {
  const checked: string[] = []
  systemRequirements.value.forEach(item => { if (item.checked && item.id) checked.push(item.id) })
  orgPreparation.value.forEach(item => { if (item.checked && item.id) checked.push(item.id) })
  dataCollection.value.forEach(item => { if (item.checked && item.id) checked.push(item.id) })
  localStorage.setItem('iso15189_checklist', JSON.stringify(checked))
}

onMounted(() => {
  const saved = localStorage.getItem('iso15189_checklist')
  if (saved) {
    const checked = JSON.parse(saved)
    systemRequirements.value.forEach(item => { if (checked.includes(item.id)) item.checked = true })
    orgPreparation.value.forEach(item => { if (checked.includes(item.id)) item.checked = true })
    dataCollection.value.forEach(item => { if (checked.includes(item.id)) item.checked = true })
  }
})
</script>

<style scoped lang="scss">
// 紫色主题配色（参考Tomcat）
$primary-color: #667eea;
$secondary-color: #6b46c1;
$light-color: #ede9fe;
$bg-color: #f8fafc;
$title-color: #1e293b;
$text-color: #64748b;

.quick-start-page {
  min-height: 100vh;
  background: $bg-color;
}

.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.9;
    font-size: 0.9rem;
    color: white;
  }

  .el-button {
    background: white;
    color: $primary-color;
    border: none;

    &:hover {
      background: #f1f5f9;
      color: $secondary-color;
    }
  }
}

.guide-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 1.5rem;
}

.guide-nav {
  position: sticky;
  top: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  padding: 1.25rem 1rem;
  transition: all 0.25s ease;

  .nav-title {
    font-weight: 600;
    padding: 0.5rem;
    margin-bottom: 0.75rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: $title-color;
  }

  .w-100 {
    width: 100%;
  }

  .el-button--primary {
    background: $primary-color;
    border-color: $primary-color;

    &:hover {
      background: $secondary-color;
      border-color: $secondary-color;
    }
  }
}

.guide-menu {
  border-right: none;

  .el-menu-item {
    color: $text-color;

    &:hover {
      color: $primary-color;
      background: $light-color;
    }

    &.is-active {
      color: $primary-color;
      background: $light-color;
      font-weight: 600;
    }
  }
}

.content-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.card-header-custom {
  background: #f8fafc;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  font-weight: 600;
  font-size: 1.25rem;
  color: $title-color;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: 12px 12px 0 0;
}

.card-body-custom {
  padding: 1.5rem;
  color: $text-color;

  h5, h6 {
    color: $title-color;
  }
}

.info-box {
  background: white;
  border: 1px solid #e2e8f0;
  padding: 1rem 1.25rem;
  margin-bottom: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.25s ease;
  color: $text-color;

  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(102, 126, 234, 0.15);
    transform: translateY(-2px);
  }

  strong {
    color: $title-color;
  }
}

.warning-box {
  background: #fffbeb;
  border: 1px solid #fbbf24;
  padding: 1rem 1.25rem;
  margin-bottom: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.25s ease;
  color: $text-color;

  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(102, 126, 234, 0.15);
    transform: translateY(-2px);
  }
}

.danger-box {
  background: #fef2f2;
  border: 1px solid #f87171;
  padding: 1rem 1.25rem;
  margin-bottom: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.25s ease;
  color: $text-color;

  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }

  strong {
    color: $title-color;
  }
}

.success-box {
  background: #f0fdf4;
  border: 1px solid #4ade80;
  padding: 1rem 1.25rem;
  margin-bottom: 1.5rem;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.25s ease;
  color: $text-color;

  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

.highlight-box {
  background: $light-color;
  border: 1px solid #c4b5fd;
  border-radius: 12px;
  padding: 1.5rem;
  margin: 1.5rem 0;

  h6 {
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: $title-color;
  }

  p {
    color: $text-color;
  }

  strong {
    color: $primary-color;
  }
}

.display-4 {
  font-size: 3rem;
  font-weight: 300;
}

.checklist {
  list-style: none;
  padding: 0;
  margin: 0;
}

.checklist-item {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  margin-bottom: 0.75rem;
  background: white;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  transition: all 0.25s ease;

  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(102, 126, 234, 0.15);
    transform: translateY(-2px);
  }

  &.required { 
    border-left: 4px solid #f44336;
  }
  &.important { 
    border-left: 4px solid #ff9800;
  }
  &.optional { 
    border-left: 4px solid #4caf50;
  }

  :deep(.el-checkbox) {
    align-items: flex-start;
    height: auto;
    white-space: normal;

    .el-checkbox__input {
      margin-top: 3px;
    }

    .el-checkbox__label {
      white-space: normal;
      line-height: 1.5;
    }
  }
}

.checklist-content {
  flex: 1;
}

.checklist-title {
  font-weight: 600;
  margin-bottom: 0.25rem;
  color: $title-color;
}

.checklist-desc {
  font-size: 0.875rem;
  color: $text-color;
}

.action-card {
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  height: 100%;

  &:hover {
    border-color: $primary-color;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
  }
}

.action-icon {
  font-size: 2.5rem;
  margin-bottom: 0.75rem;
}

.action-title {
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: $title-color;
}

.action-desc {
  font-size: 0.875rem;
  color: $text-color;
}

.timeline {
  position: relative;
  padding-left: 30px;

  &::before {
    content: '';
    position: absolute;
    left: 10px;
    top: 0;
    bottom: 0;
    width: 2px;
    background: #e2e8f0;
  }
}

.timeline-item {
  position: relative;
  padding-bottom: 2rem;

  &::before {
    content: '';
    position: absolute;
    left: -24px;
    top: 0;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: $primary-color;
    border: 2px solid white;
    box-shadow: 0 0 0 2px $primary-color;
  }
}

.timeline-title {
  font-weight: 600;
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
  color: $title-color;
}

.timeline-content {
  background: white;
  padding: 1rem;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  color: $text-color;

  ul {
    padding-left: 1.5rem;
  }

  strong {
    color: $primary-color;
  }
}

.alert-box {
  padding: 0.75rem 1rem;
  border-radius: 4px;
  margin-top: 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;

  &.warning {
    background: #fffbeb;
    color: #b45309;
  }

  &.info {
    background: $light-color;
    color: $secondary-color;
  }
}

.progress-tracker {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: $title-color;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: $title-color;
}

.list-unstyled {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    padding: 0.25rem 0;
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: $text-color;
  }
}

.me-2 {
  margin-right: 0.5rem;
}

.doc-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.doc-item {
  padding: 0.5rem 0;
  display: flex;
  align-items: center;
  color: $text-color;
}

.step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: $primary-color;
  color: white;
  border-radius: 50%;
  font-size: 14px;
  font-weight: 600;
  margin-right: 8px;
}

.text-primary { color: $primary-color; }
.text-success { color: #4caf50; }
.text-warning { color: #ff9800; }
.text-danger { color: #f44336; }
.text-secondary { color: #6c757d; }
.text-info { color: $primary-color; }
.text-muted { color: $text-color; }

.opacity-75 {
  opacity: 0.75;
}

// Element Plus 组件样式覆盖
:deep(.el-table) {
  color: $text-color;

  th {
    color: $title-color;
    background: #f8fafc;
  }
}

:deep(.el-collapse-item__header) {
  color: $title-color;
  font-weight: 500;
}

:deep(.el-collapse-item__content) {
  color: $text-color;
}

:deep(.el-progress-bar__inner) {
  background: linear-gradient(90deg, #667eea, #6b46c1);
}

:deep(.el-tag--danger) {
  background: #fef2f2;
  border-color: #f87171;
  color: #dc2626;
}

:deep(.el-tag--info) {
  background: #f1f5f9;
  border-color: #cbd5e1;
  color: $text-color;
}
</style>
