<template>
  <div class="quick-start-page">
    <!-- 科技风格背景 -->
    <div class="tech-bg">
      <div class="tech-grid"></div>
      <div class="tech-glow"></div>
    </div>
    
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-icon-wrap">
          <el-icon><Document /></el-icon>
        </div>
        <div class="header-text">
          <h3>CNAS-CL02:2023 快速入门指南</h3>
          <p>从零开始建立病理科质量管理体系</p>
        </div>
      </div>
      <div class="header-actions">
        <el-button class="tech-btn" @click="handlePrint">
          <el-icon><Printer /></el-icon> 打印指南
        </el-button>
      </div>
    </div>

    <div class="guide-container">
      <el-row :gutter="24">
        <!-- 左侧导航 - 原项目结构 col-md-3 col-lg-2 -->
        <el-col :xs="24" :sm="6" :md="5" :lg="4">
          <nav class="quick-nav">
            <h3 class="nav-header">
              <el-icon><List /></el-icon> 目录
            </h3>
            <ul class="nav-list">
              <li v-for="item in navItems" :key="item.index" 
                  :class="['nav-item', { active: activeSection === item.index }]"
                  @click="scrollToSection(item.index)">
                <el-icon><component :is="item.icon" /></el-icon>
                <span>{{ item.label }}</span>
              </li>
            </ul>
            <div class="nav-footer">
              <el-button type="primary" class="w-100" @click="startAssessment">
                <el-icon><Promotion /></el-icon> 开始体系建立
              </el-button>
            </div>
          </nav>
        </el-col>

        <!-- 右侧内容 -->
        <el-col :xs="24" :sm="18" :md="19" :lg="20">
          <!-- 概述 -->
          <div id="overview" class="content-card">
            <div class="card-header-custom">
              <el-icon class="text-primary"><InfoFilled /></el-icon>
              <span>什么是 CNAS-CL02:2023？</span>
            </div>
            <div class="card-body-custom">
              <div class="info-box">
                <el-icon><Sunny /></el-icon>
                <strong>CNAS-CL02:2023</strong> 是医学实验室质量和能力的专用要求标准，由中国合格评定国家认可委员会（CNAS）负责在中国的认可工作。
              </div>

              <el-row :gutter="20" class="feature-row mb-4">
                <el-col :xs="24" :sm="8">
                  <div class="feature-card">
                    <div class="feature-icon primary">
                      <span>🏥</span>
                    </div>
                    <h5>适用范围</h5>
                    <p>医院病理科、检验科、独立医学实验室</p>
                  </div>
                </el-col>
                <el-col :xs="24" :sm="8">
                  <div class="feature-card">
                    <div class="feature-icon success">
                      <span>📋</span>
                    </div>
                    <h5>核心内容</h5>
                    <p>质量管理、技术能力、人员资质、设备管理</p>
                  </div>
                </el-col>
                <el-col :xs="24" :sm="8">
                  <div class="feature-card">
                    <div class="feature-icon warning">
                      <span>🏆</span>
                    </div>
                    <h5>认可价值</h5>
                    <p>提升质量、增强公信力、国际互认</p>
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
          <div id="conditions" class="content-card">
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
          <div id="preparation" class="content-card">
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
          <div id="process" class="content-card">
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
          <div id="timeline" class="content-card">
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
                <!-- 第一行：前三个阶段 -->
                <el-col :xs="24" :sm="12" :lg="8" class="mb-3">
                  <el-card class="phase-card phase-1">
                    <template #header>
                      <div class="phase-card-header">
                        <span class="phase-name">{{ phases[0].name }}</span>
                        <span class="phase-period">{{ phases[0].period }}</span>
                      </div>
                    </template>
                    <ul class="phase-task-list">
                      <li v-for="(task, tIndex) in phases[0].tasks" :key="tIndex">
                        <el-icon class="task-icon"><Check /></el-icon>
                        <span class="task-text">{{ task }}</span>
                      </li>
                    </ul>
                  </el-card>
                </el-col>
                <el-col :xs="24" :sm="12" :lg="8" class="mb-3">
                  <el-card class="phase-card phase-2">
                    <template #header>
                      <div class="phase-card-header">
                        <span class="phase-name">{{ phases[1].name }}</span>
                        <span class="phase-period">{{ phases[1].period }}</span>
                      </div>
                    </template>
                    <ul class="phase-task-list">
                      <li v-for="(task, tIndex) in phases[1].tasks" :key="tIndex">
                        <el-icon class="task-icon"><Check /></el-icon>
                        <span class="task-text">{{ task }}</span>
                      </li>
                    </ul>
                  </el-card>
                </el-col>
                <el-col :xs="24" :sm="12" :lg="8" class="mb-3">
                  <el-card class="phase-card phase-3">
                    <template #header>
                      <div class="phase-card-header">
                        <span class="phase-name">{{ phases[2].name }}</span>
                        <span class="phase-period">{{ phases[2].period }}</span>
                      </div>
                    </template>
                    <ul class="phase-task-list">
                      <li v-for="(task, tIndex) in phases[2].tasks" :key="tIndex">
                        <el-icon class="task-icon"><Check /></el-icon>
                        <span class="task-text">{{ task }}</span>
                      </li>
                    </ul>
                  </el-card>
                </el-col>
              </el-row>
              <!-- 第二行：后两个阶段（居中） -->
              <el-row :gutter="20" justify="center" style="margin-top: 0.5rem;">
                <el-col :xs="24" :sm="12" :lg="8" class="mb-3">
                  <el-card class="phase-card phase-4">
                    <template #header>
                      <div class="phase-card-header">
                        <span class="phase-name">{{ phases[3].name }}</span>
                        <span class="phase-period">{{ phases[3].period }}</span>
                      </div>
                    </template>
                    <ul class="phase-task-list">
                      <li v-for="(task, tIndex) in phases[3].tasks" :key="tIndex">
                        <el-icon class="task-icon"><Check /></el-icon>
                        <span class="task-text">{{ task }}</span>
                      </li>
                    </ul>
                  </el-card>
                </el-col>
                <el-col :xs="24" :sm="12" :lg="8" class="mb-3">
                  <el-card class="phase-card phase-5">
                    <template #header>
                      <div class="phase-card-header">
                        <span class="phase-name">{{ phases[4].name }}</span>
                        <span class="phase-period">{{ phases[4].period }}</span>
                      </div>
                    </template>
                    <ul class="phase-task-list">
                      <li v-for="(task, tIndex) in phases[4].tasks" :key="tIndex">
                        <el-icon class="task-icon"><Check /></el-icon>
                        <span class="task-text">{{ task }}</span>
                      </li>
                    </ul>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </div>

          <!-- 费用预算 -->
          <div id="costs" class="content-card">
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
          <div id="documents" class="content-card">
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
          <div id="faq" class="content-card">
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

// 导航项数据
const navItems = [
  { index: 'overview', label: '概述', icon: 'InfoFilled' },
  { index: 'conditions', label: '申报条件', icon: 'CircleCheck' },
  { index: 'preparation', label: '准备工作', icon: 'Box' },
  { index: 'process', label: '申报流程', icon: 'ArrowRightBold' },
  { index: 'timeline', label: '时间规划', icon: 'Calendar' },
  { index: 'costs', label: '费用预算', icon: 'Money' },
  { index: 'documents', label: '必备文件', icon: 'Document' },
  { index: 'faq', label: '常见问题', icon: 'QuestionFilled' }
]

const scrollToSection = (index: string) => {
  activeSection.value = index
  const element = document.getElementById(index)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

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
  { name: '阶段一：准备期', period: '1-2个月', tasks: ['标准培训', '现状评估', '差距分析', '制定计划'] },
  { name: '阶段二：建设期', period: '3-10个月', tasks: ['资源完善', '文件编写', '人员培训', '体系发布'] },
  { name: '阶段三：运行期', period: '11-13个月', tasks: ['体系试运行', '记录收集', '问题改进'] },
  { name: '阶段四：评审期', period: '14-15个月', tasks: ['内部审核', '管理评审', '不符合整改'] },
  { name: '阶段五：申请期', period: '16-18个月', tasks: ['提交申请', '现场评审', '整改验证', '获得证书'] }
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
  // 平滑滚动到对应章节
  const element = document.getElementById(index)
  if (element) {
    const headerHeight = 80
    const elementPosition = element.getBoundingClientRect().top + window.scrollY
    window.scrollTo({
      top: elementPosition - headerHeight,
      behavior: 'smooth'
    })
  }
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
  
  // 滚动监听高亮当前章节
  const sections = ['overview', 'conditions', 'preparation', 'process', 'timeline', 'costs', 'documents', 'faq']
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        activeSection.value = entry.target.id
      }
    })
  }, { 
    threshold: 0.3, 
    rootMargin: '-80px 0px -50% 0px' 
  })
  
  sections.forEach(id => {
    const el = document.getElementById(id)
    if (el) observer.observe(el)
  })
})
</script>

<style scoped lang="scss">
// 医疗科技风格配色
$primary-color: #0077b6;
$secondary-color: #00b894;
$accent-color: #00b4d8;
$bg-color: #f0f5f9;
$card-bg: #ffffff;
$card-border: rgba(0, 119, 182, 0.08);
$title-color: #0d324d;
$text-color: #3d5a6c;
$text-muted: #6b8fa3;
$shadow-sm: 0 2px 8px rgba(0, 119, 182, 0.06);
$shadow-md: 0 4px 16px rgba(0, 119, 182, 0.1);
$shadow-lg: 0 8px 30px rgba(0, 119, 182, 0.14);

.quick-start-page {
  min-height: 100vh;
  background: $bg-color;
  position: relative;
  color: $text-color;
}

// 医疗科技背景
.tech-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.tech-grid {
  position: absolute;
  inset: 0;
  background-image: 
    linear-gradient(rgba(0, 119, 182, 0.025) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 119, 182, 0.025) 1px, transparent 1px);
  background-size: 80px 80px;
}

.tech-glow {
  position: absolute;
  width: 1000px;
  height: 1000px;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(0, 180, 212, 0.06) 0%, transparent 60%);
  top: -400px;
  right: -300px;
}

@keyframes pulse {
  0%, 100% { opacity: 0.5; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.03); }
}

.page-header {
  position: relative;
  z-index: 1;
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(0, 119, 182, 0.2);

  .header-content {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .header-icon-wrap {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  }

  h3 {
    margin: 0;
    font-weight: 600;
    font-size: 1.5rem;
    color: white;
  }

  p {
    margin: 0.25rem 0 0 0;
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.9);
  }

  .tech-btn {
    background: rgba(255, 255, 255, 0.95);
    border: none;
    color: $primary-color;
    
    &:hover {
      background: white;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
      transform: translateY(-1px);
    }
  }
}

.guide-container {
  max-width: 1600px;
  margin: 0 auto;
  padding: 1.5rem;
}

.quick-nav {
  position: fixed;
  top: 128px;
  left: 319px;
  width: 180px;
  z-index: 9999;
  background: white;
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  
  .nav-header {
    font-size: 16px;
    font-weight: 600;
    color: #333;
    margin: 0 0 12px 0;
    padding-bottom: 12px;
    border-bottom: 1px solid #f0f0f0;
    display: flex;
    align-items: center;
    gap: 8px;
    
    .el-icon {
      color: #0077b6;
    }
  }
  
  .nav-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  .nav-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    margin: 4px 0;
    border-radius: 8px;
    cursor: pointer;
    font-size: 14px;
    color: #666;
    transition: all 0.2s;
    
    &:hover {
      background: #f5f5f5;
      color: #333;
    }
    
    &.active {
      background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
      color: white;
      
      .el-icon {
        color: white;
      }
    }
    
    .el-icon {
      font-size: 16px;
      color: #999;
    }
  }
  
  .nav-footer {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #f0f0f0;
  }
}



/* 右侧内容区 - 留出导航栏空间 */
.guide-container > .el-row > .el-col:last-child {
  padding-left: 432px;  /* 236px(导航栏位置) + 180px(导航栏宽度) + 16px(间距) */
}

.content-card {
  background: $card-bg;
  border: 1px solid $card-border;
  border-radius: 20px;
  margin-bottom: 1.5rem;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: $shadow-sm;
  
  &:hover {
    border-color: rgba(0, 119, 182, 0.2);
    box-shadow: $shadow-md;
    transform: translateY(-3px);
  }
}

.card-header-custom {
  background: linear-gradient(135deg, rgba(0, 119, 182, 0.04) 0%, rgba(0, 184, 148, 0.02) 100%);
  padding: 1.5rem;
  border-bottom: 1px solid $card-border;
  font-weight: 600;
  font-size: 1.15rem;
  color: $title-color;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: 20px 20px 0 0;
  letter-spacing: 0.3px;
  
  .el-icon {
    color: $primary-color;
    font-size: 1.4rem;
    filter: drop-shadow(0 2px 4px rgba(0, 119, 182, 0.2));
  }
}

.card-body-custom {
  padding: 1.5rem;
  color: $text-color;
  line-height: 1.7;

  h5 {
    color: $title-color;
    font-weight: 600;
    font-size: 1.05rem;
    margin-bottom: 1rem;
    letter-spacing: 0.2px;
  }
  
  h6 {
    color: $title-color;
    font-weight: 600;
    font-size: 0.95rem;
    margin-bottom: 0.875rem;
    letter-spacing: 0.2px;
  }
  
  p {
    margin-bottom: 1rem;
    line-height: 1.8;
  }
  
  strong {
    color: $primary-color;
    font-weight: 600;
  }
}

.info-box {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border: 1px solid rgba(14, 165, 233, 0.2);
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
  border-radius: 14px;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  transition: all 0.3s ease;
  color: $text-color;
  box-shadow: $shadow-sm;

  &:hover {
    border-color: rgba(14, 165, 233, 0.35);
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }

  strong {
    color: #0369a1;
  }
  
  .el-icon {
    color: #0ea5e9;
    font-size: 1.4rem;
    margin-top: 2px;
    filter: drop-shadow(0 2px 3px rgba(14, 165, 233, 0.2));
  }
}

.warning-box {
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  border: 1px solid rgba(245, 158, 11, 0.25);
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
  border-radius: 14px;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  transition: all 0.3s ease;
  color: $text-color;
  box-shadow: $shadow-sm;

  &:hover {
    border-color: rgba(245, 158, 11, 0.4);
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }
  
  .el-icon {
    color: #f59e0b;
    font-size: 1.4rem;
    margin-top: 2px;
    filter: drop-shadow(0 2px 3px rgba(245, 158, 11, 0.2));
  }
}

.danger-box {
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border: 1px solid rgba(239, 68, 68, 0.2);
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
  border-radius: 14px;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  transition: all 0.3s ease;
  color: $text-color;
  box-shadow: $shadow-sm;

  &:hover {
    border-color: rgba(239, 68, 68, 0.35);
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }

  strong {
    color: #b91c1c;
  }
  
  .el-icon {
    color: #ef4444;
    font-size: 1.4rem;
    margin-top: 2px;
    filter: drop-shadow(0 2px 3px rgba(239, 68, 68, 0.2));
  }
}

.success-box {
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
  border: 1px solid rgba(16, 185, 129, 0.2);
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
  border-radius: 14px;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  transition: all 0.3s ease;
  color: $text-color;
  box-shadow: $shadow-sm;

  &:hover {
    border-color: rgba(16, 185, 129, 0.35);
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }
  
  .el-icon {
    color: #10b981;
    font-size: 1.4rem;
    margin-top: 2px;
    filter: drop-shadow(0 2px 3px rgba(16, 185, 129, 0.2));
  }
}

.highlight-box {
  background: linear-gradient(135deg, #f0f9ff 0%, #ecfdf5 100%);
  border: 1px solid rgba(0, 119, 182, 0.12);
  border-radius: 16px;
  padding: 1.75rem;
  margin: 1.5rem 0;
  box-shadow: $shadow-sm;

  h6 {
    margin-bottom: 1.25rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: $title-color;
    font-size: 1rem;
    
    .el-icon {
      color: $primary-color;
      filter: drop-shadow(0 2px 3px rgba(0, 119, 182, 0.2));
    }
  }

  p {
    color: $text-color;
    line-height: 1.8;
  }

  strong {
    color: #0369a1;
  }
}

.display-4 {
  font-size: 3.5rem;
  font-weight: 400;
  line-height: 1;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1));
  margin-bottom: 1rem;
}

// 特色功能卡片
.feature-row {
  margin-top: 0.5rem;
}

.feature-card {
  background: linear-gradient(135deg, #f8fbfd 0%, #f0f9ff 100%);
  border: 1px solid $card-border;
  border-radius: 16px;
  padding: 1.75rem 1.25rem;
  text-align: center;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  height: 100%;
  box-shadow: $shadow-sm;
  
  &:hover {
    transform: translateY(-5px);
    box-shadow: $shadow-md;
    border-color: rgba(0, 119, 182, 0.15);
  }
  
  h5 {
    font-size: 1.1rem;
    font-weight: 600;
    color: $title-color;
    margin-bottom: 0.625rem;
    letter-spacing: 0.3px;
  }
  
  p {
    font-size: 0.9rem;
    color: $text-muted;
    margin: 0;
    line-height: 1.6;
  }
}

.feature-icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.25rem;
  font-size: 2.25rem;
  transition: all 0.3s ease;
  
  &.primary {
    background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
    box-shadow: 0 4px 15px rgba(14, 165, 233, 0.25);
  }
  
  &.success {
    background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
    box-shadow: 0 4px 15px rgba(16, 185, 129, 0.25);
  }
  
  &.warning {
    background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    box-shadow: 0 4px 15px rgba(245, 158, 11, 0.25);
  }
  
  span {
    display: block;
    line-height: 1;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
  }
}

.feature-card:hover .feature-icon {
  transform: scale(1.08);
}

.checklist {
  list-style: none;
  padding: 0;
  margin: 0;
}

.checklist-item {
  display: flex;
  align-items: flex-start;
  padding: 1.125rem 1.25rem;
  margin-bottom: 0.875rem;
  background: linear-gradient(135deg, #f8fbfd 0%, #f0f9ff 100%);
  border-radius: 14px;
  border: 1px solid $card-border;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: $shadow-sm;

  &:hover {
    border-color: rgba(0, 119, 182, 0.2);
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }

  &.required { 
    border-left: 4px solid #ef4444;
    background: linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%);
    
    &:hover {
      background: linear-gradient(135deg, #ffe4e6 0%, #fecdd3 100%);
    }
  }
  // 第二个 required - 橙红色
  &.required:nth-of-type(2) {
    background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
    border-left-color: #f97316;
    
    &:hover {
      background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%);
    }
  }
  // 第三个 required - 紫红色
  &.required:nth-of-type(3) {
    background: linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%);
    border-left-color: #a855f7;
    
    &:hover {
      background: linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%);
    }
  }
  // 第四个 required - 青红色
  &.required:nth-of-type(4) {
    background: linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%);
    border-left-color: #14b8a6;
    
    &:hover {
      background: linear-gradient(135deg, #ccfbf1 0%, #99f6e4 100%);
    }
  }
  &.important { 
    border-left: 4px solid #f59e0b;
    background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
    
    &:hover {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
    }
  }
  &.important:nth-child(even) {
    background: linear-gradient(135deg, #fffdf5 0%, #fef9c3 100%);
    border-left-color: #fbbf24;
    
    &:hover {
      background: linear-gradient(135deg, #fef9c3 0%, #fde047 100%);
    }
  }
  &.optional { 
    border-left: 4px solid #00b894;
    background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
    
    &:hover {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
    }
  }
  &.optional:nth-child(even) {
    background: linear-gradient(135deg, #f0fdf9 0%, #ccfbf1 100%);
    border-left-color: #34d399;
    
    &:hover {
      background: linear-gradient(135deg, #ccfbf1 0%, #99f6e4 100%);
    }
  }

  :deep(.el-checkbox) {
    align-items: flex-start;
    height: auto;
    white-space: normal;
    
    .el-checkbox__label {
      color: $text-color;
    }

    .el-checkbox__input {
      margin-top: 3px;
    }

    .el-checkbox__label {
      white-space: normal;
      line-height: 1.6;
    }
  }
}

.checklist-content {
  flex: 1;
}

.checklist-title {
  font-weight: 600;
  margin-bottom: 0.375rem;
  color: $title-color;
  font-size: 0.95rem;
  letter-spacing: 0.2px;
}

.checklist-desc {
  font-size: 0.875rem;
  color: $text-muted;
  line-height: 1.6;
}

.action-card {
  background: linear-gradient(135deg, #f8fbfd 0%, #f0f9ff 100%);
  border: 1px solid $card-border;
  border-radius: 16px;
  padding: 2rem 1.5rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  height: 100%;
  box-shadow: $shadow-sm;

  &:hover {
    border-color: rgba(0, 119, 182, 0.25);
    transform: translateY(-4px) scale(1.02);
    box-shadow: $shadow-lg;
    background: white;
  }
}

.action-icon {
  font-size: 2.75rem;
  margin-bottom: 1rem;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.08));
}

.action-title {
  font-weight: 600;
  margin-bottom: 0.625rem;
  color: $title-color;
  font-size: 1.05rem;
  letter-spacing: 0.3px;
}

.action-desc {
  font-size: 0.875rem;
  color: $text-muted;
  line-height: 1.6;
}

.timeline {
  position: relative;
  padding-left: 36px;

  &::before {
    content: '';
    position: absolute;
    left: 12px;
    top: 0;
    bottom: 0;
    width: 3px;
    background: linear-gradient(180deg, #0077b6 0%, #00b894 100%);
    border-radius: 3px;
  }
}

.timeline-item {
  position: relative;
  padding-bottom: 2.5rem;

  &::before {
    content: '';
    position: absolute;
    left: -28px;
    top: 2px;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: linear-gradient(135deg, #0077b6 0%, #00b894 100%);
    border: 3px solid $bg-color;
    box-shadow: 0 0 0 2px rgba(0, 119, 182, 0.3), 0 2px 8px rgba(0, 119, 182, 0.2);
    transition: all 0.3s ease;
  }
  
  &:hover::before {
    transform: scale(1.1);
    box-shadow: 0 0 0 3px rgba(0, 119, 182, 0.2), 0 4px 12px rgba(0, 119, 182, 0.3);
  }
}

.timeline-title {
  font-weight: 600;
  font-size: 1.1rem;
  margin-bottom: 0.75rem;
  color: $title-color;
  letter-spacing: 0.3px;
}

.timeline-content {
  background: linear-gradient(135deg, #f8fbfd 0%, #f0f9ff 100%);
  padding: 1.25rem;
  border-radius: 12px;
  border: 1px solid $card-border;
  color: $text-color;
  box-shadow: $shadow-sm;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: $shadow-md;
    border-color: rgba(0, 119, 182, 0.15);
  }

  ul {
    padding-left: 1.25rem;
    margin: 0.75rem 0;
    
    li {
      margin-bottom: 0.5rem;
      line-height: 1.7;
    }
  }

  strong {
    color: #0369a1;
  }
}

.alert-box {
  padding: 0.875rem 1.125rem;
  border-radius: 10px;
  margin-top: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.625rem;
  font-size: 0.875rem;
  font-weight: 500;

  &.warning {
    background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
    color: #92400e;
    border: 1px solid rgba(245, 158, 11, 0.25);
  }

  &.info {
    background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
    color: #0369a1;
    border: 1px solid rgba(14, 165, 233, 0.25);
  }
}

.progress-tracker {
  background: linear-gradient(135deg, #f8fbfd 0%, #f0f9ff 100%);
  border: 1px solid $card-border;
  border-radius: 16px;
  padding: 1.75rem;
  margin-bottom: 2rem;
  box-shadow: $shadow-sm;
}

.progress-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.625rem;
  font-weight: 600;
  color: $title-color;
  font-size: 0.95rem;
  letter-spacing: 0.3px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: $title-color;
  font-weight: 600;
}

// 阶段卡片样式
.phase-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.25s ease;
  height: 200px;
  background: white;
  border: 1px solid #e8e8e8;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  :deep(.el-card__header) {
    padding: 0.875rem 1rem;
    border-bottom: 1px solid #f0f0f0;
    background: #fafafa;
  }
  
  :deep(.el-card__body) {
    padding: 0.75rem 1rem;
  }
}

.phase-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .phase-name {
    font-weight: 600;
    font-size: 0.95rem;
    color: #333;
  }
  
  .phase-period {
    font-size: 0.8rem;
    color: #666;
  }
}

.phase-task-list {
  list-style: none;
  padding: 0;
  margin: 0;
  
  li {
    padding: 0.375rem 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.85rem;
    color: #555;
    line-height: 1.5;
    
    .task-icon {
      color: #52c41a;
      font-size: 0.9rem;
      flex-shrink: 0;
    }
    
    .task-text {
      flex: 1;
    }
  }
}

// 医疗科技风格滚动条
html {
  scroll-behavior: smooth;
}

// 阶段卡片分行间距
.phase-row-1 {
  margin-bottom: 1.5rem;
}

.phase-row-2 {
  margin-top: 0.5rem;
}

.list-unstyled {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    padding: 0.5rem 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: $text-color;
    font-size: 0.95rem;
    
    .el-icon {
      color: #00b894;
      font-size: 1.1rem;
    }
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
  padding: 0.625rem 0;
  display: flex;
  align-items: center;
  color: $text-color;
  font-size: 0.95rem;
  border-bottom: 1px dashed rgba(0, 119, 182, 0.1);
  transition: all 0.2s ease;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:hover {
    color: $primary-color;
    padding-left: 4px;
  }
  
  .el-icon {
    color: #00b894;
    margin-right: 0.5rem;
    font-size: 1.1rem;
  }
}

.step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  background: linear-gradient(135deg, #0077b6 0%, #00b894 100%);
  color: white;
  border-radius: 50%;
  font-size: 13px;
  font-weight: 700;
  margin-right: 10px;
  box-shadow: 0 4px 12px rgba(0, 119, 182, 0.25);
}

.text-primary { color: #0077b6; font-weight: 500; }
.text-success { color: #00b894; font-weight: 500; }
.text-warning { color: #f59e0b; font-weight: 500; }
.text-danger { color: #ef4444; font-weight: 500; }
.text-secondary { color: #6b8fa3; }
.text-info { color: #0ea5e9; font-weight: 500; }
.text-muted { color: $text-muted; }

.opacity-75 {
  opacity: 0.75;
}

// Element Plus 组件样式覆盖
:deep(.el-table) {
  color: $text-color;
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-fill-color-lighter: #f0f7ff;

  th {
    color: $title-color;
    background: #e8f4fd;
  }
  
  td {
    border-bottom: 1px solid $card-border;
  }
}

:deep(.el-collapse) {
  border-color: $card-border;
}

:deep(.el-collapse-item__header) {
  color: $title-color;
  font-weight: 500;
  background: transparent;
  border-color: $card-border;
}

:deep(.el-collapse-item__content) {
  color: $text-color;
  background: transparent;
}

:deep(.el-collapse-item__wrap) {
  background: transparent;
  border-color: $card-border;
}

:deep(.el-progress-bar__inner) {
  background: linear-gradient(90deg, #0077b6, #00d4aa);
}

:deep(.el-progress-bar__outer) {
  background: rgba(0, 119, 182, 0.1);
}

:deep(.el-tag--danger) {
  background: #fef2f2;
  border-color: rgba(239, 68, 68, 0.3);
  color: #dc2626;
}

:deep(.el-tag--info) {
  background: #f0f7ff;
  border-color: rgba(0, 119, 182, 0.2);
  color: rgba(255, 255, 255, 0.7);
}

:deep(.el-divider) {
  background: $card-border;
  margin: 1.5rem 0;
}

// 增强表格美观性
:deep(.el-table) {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: $shadow-sm;
  
  th {
    font-weight: 600;
    letter-spacing: 0.5px;
    font-size: 0.9rem;
  }
  
  td {
    padding: 1rem 0.75rem;
  }
  
  tr:hover td {
    background: rgba(0, 119, 182, 0.03);
  }
}

// 折叠面板美化
:deep(.el-collapse-item__header) {
  padding: 1.125rem 1.25rem;
  font-size: 0.95rem;
  border-radius: 10px;
  transition: all 0.2s ease;
  
  &:hover {
    background: rgba(0, 119, 182, 0.03);
  }
}

:deep(.el-collapse-item__content) {
  padding: 1.25rem;
  line-height: 1.8;
}

// 进度条美化
:deep(.el-progress-bar__outer) {
  border-radius: 10px;
  height: 10px !important;
}

:deep(.el-progress-bar__inner) {
  border-radius: 10px;
}

// 按钮美化
:deep(.el-button) {
  border-radius: 10px;
  font-weight: 500;
  letter-spacing: 0.3px;
  transition: all 0.25s ease;
}

// 标签美化
:deep(.el-tag) {
  border-radius: 8px;
  font-weight: 500;
  padding: 0.25rem 0.75rem;
}

// 文本链接美化
a {
  color: #0077b6;
  text-decoration: none;
  transition: all 0.2s ease;
  font-weight: 500;
  
  &:hover {
    color: #00b894;
    text-decoration: underline;
  }
}

// 段落列表美化
card-body-custom ul {
  padding-left: 1.5rem;
  margin: 1rem 0;
  
  li {
    margin-bottom: 0.625rem;
    line-height: 1.7;
    position: relative;
    
    &::marker {
      color: #0077b6;
    }
  }
}
</style>
