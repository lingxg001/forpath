<template>
  <div class="management-approach-page">
    <!-- 页面头部 - 紫色渐变 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Setting /></el-icon>
          管理方式
        </h3>
        <p class="header-subtitle">实验室管理体系运行方式</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="success" @click="openSelectionDialog">
          <el-icon><Select /></el-icon> 选择管理方式
        </el-button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="content-wrapper">
      <!-- CNAS条款提示 -->
      <el-alert
        title="CNAS-CL02:2023 Clause 8.1 - 实验室应建立、文件化、实施并持续改进管理体系。可选择A方式（按ISO 15189全面实施）或B方式（按ISO 9001实施+ISO 15189补充要求）"
        type="info"
        :closable="false"
        show-icon
        class="cnas-alert"
      />

      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-primary">
            <div class="stat-value">2</div>
            <div class="stat-label">可选实施方式</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-success">
            <div class="stat-value">9</div>
            <div class="stat-label">管理体系要素</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-info">
            <div class="stat-value">4</div>
            <div class="stat-label">文件层级</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ selectedApproach || '未选择' }}</div>
            <div class="stat-label">当前管理方式</div>
          </div>
        </el-col>
      </el-row>

      <!-- 两种方式概览卡片 -->
      <el-row :gutter="24" class="approach-cards">
        <!-- A方式卡片 -->
        <el-col :xs="24" :md="12">
          <el-card class="approach-card option-a" shadow="hover">
            <div class="approach-header">
              <div class="approach-icon">
                <el-icon><CircleCheck /></el-icon>
              </div>
              <div class="approach-tag">
                <el-tag type="success" effect="dark">推荐（新建实验室）</el-tag>
              </div>
            </div>
            <h4 class="approach-title">A方式：按要素管理</h4>
            <p class="approach-desc">
              按照ISO 15189:2022第8章的全部要求建立和实施质量管理体系
            </p>
            
            <div class="approach-section">
              <h6><el-icon><User /></el-icon> 适用对象</h6>
              <ul class="feature-list">
                <li><el-icon><Check /></el-icon> 新建立的医学实验室</li>
                <li><el-icon><Check /></el-icon> 尚未获得ISO 9001认证的实验室</li>
                <li><el-icon><Check /></el-icon> 希望简化体系结构的实验室</li>
              </ul>
            </div>

            <div class="approach-section">
              <h6><el-icon><Star /></el-icon> 主要特点</h6>
              <ul class="feature-list">
                <li><el-icon><CircleCheckFilled /></el-icon> 直接遵循ISO 15189要求，无需对照</li>
                <li><el-icon><CircleCheckFilled /></el-icon> 体系结构简洁，条款对应清晰</li>
                <li><el-icon><CircleCheckFilled /></el-icon> 专门针对医学实验室场景设计</li>
                <li><el-icon><CircleCheckFilled /></el-icon> 评审时条款对应直观</li>
              </ul>
            </div>
          </el-card>
        </el-col>

        <!-- B方式卡片 -->
        <el-col :xs="24" :md="12">
          <el-card class="approach-card option-b" shadow="hover">
            <div class="approach-header">
              <div class="approach-icon">
                <el-icon><Connection /></el-icon>
              </div>
              <div class="approach-tag">
                <el-tag type="warning" effect="dark">适用（已有ISO 9001）</el-tag>
              </div>
            </div>
            <h4 class="approach-title">B方式：按过程管理</h4>
            <p class="approach-desc">
              按照ISO 9001建立质量管理体系，并满足ISO 15189的医学实验室特定要求
            </p>
            
            <div class="approach-section">
              <h6><el-icon><User /></el-icon> 适用对象</h6>
              <ul class="feature-list">
                <li><el-icon><Check /></el-icon> 已获得ISO 9001认证的实验室</li>
                <li><el-icon><Check /></el-icon> 医院整体已通过ISO 9001认证</li>
                <li><el-icon><Check /></el-icon> 需要与机构整体体系整合的实验室</li>
              </ul>
            </div>

            <div class="approach-section">
              <h6><el-icon><Star /></el-icon> 主要特点</h6>
              <ul class="feature-list">
                <li><el-icon><CircleCheckFilled /></el-icon> 利用现有ISO 9001体系基础</li>
                <li><el-icon><CircleCheckFilled /></el-icon> 需要对照两个标准要求</li>
                <li><el-icon><CircleCheckFilled /></el-icon> 便于与医院整体质量管理整合</li>
                <li><el-icon><CircleCheckFilled /></el-icon> 需额外关注ISO 15189特定要求</li>
              </ul>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 对比表格 -->
      <el-card class="comparison-section" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <el-icon><Tickets /></el-icon>
            <span>A方式 vs B方式 详细对比</span>
          </div>
        </template>
        <el-table :data="comparisonData" style="width: 100%" border>
          <el-table-column prop="dimension" label="对比维度" width="150" align="center">
            <template #default="{ row }">
              <strong>{{ row.dimension }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="optionA" label="A方式 - 按要素管理" min-width="280">
            <template #default="{ row }">
              <div class="option-a-cell">
                <el-icon v-if="row.aAdvantage" class="advantage-icon"><CircleCheckFilled /></el-icon>
                <el-icon v-if="row.aWarning" class="warning-icon"><WarningFilled /></el-icon>
                {{ row.optionA }}
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="optionB" label="B方式 - 按过程管理" min-width="280">
            <template #default="{ row }">
              <div class="option-b-cell">
                <el-icon v-if="row.bAdvantage" class="advantage-icon"><CircleCheckFilled /></el-icon>
                <el-icon v-if="row.bWarning" class="warning-icon"><WarningFilled /></el-icon>
                {{ row.optionB }}
              </div>
            </template>
          </el-table-column>
        </el-table>
      </el-card>

      <!-- 实验室规模推荐 -->
      <el-card class="recommendation-section" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <el-icon><OfficeBuilding /></el-icon>
            <span>基于实验室规模的推荐</span>
          </div>
        </template>
        <el-row :gutter="24">
          <el-col :xs="24" :md="8" v-for="rec in labSizeRecommendations" :key="rec.size">
            <div class="recommendation-card" :class="rec.recommendedClass">
              <div class="rec-header">
                <el-icon class="rec-icon"><component :is="rec.icon" /></el-icon>
                <h5>{{ rec.size }}</h5>
                <el-tag :type="rec.tagType" effect="light">{{ rec.staffCount }}</el-tag>
              </div>
              <div class="rec-content">
                <div class="rec-recommendation">
                  <strong>推荐方式：</strong>
                  <el-tag :type="rec.recommendTagType" effect="dark" size="large">{{ rec.recommended }}</el-tag>
                </div>
                <p class="rec-reason">{{ rec.reason }}</p>
                <ul class="rec-features">
                  <li v-for="(feature, idx) in rec.features" :key="idx">
                    <el-icon><ArrowRight /></el-icon> {{ feature }}
                  </li>
                </ul>
              </div>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 管理方式选择向导 -->
      <el-card class="wizard-section" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <el-icon><MagicStick /></el-icon>
            <span>管理方式选择向导</span>
          </div>
        </template>
        <div class="wizard-container">
          <el-steps :active="wizardActive" finish-status="success" simple>
            <el-step title="实验室规模" />
            <el-step title="现有认证" />
            <el-step title="管理能力" />
            <el-step title="推荐结果" />
          </el-steps>

          <div class="wizard-content">
            <!-- 步骤1: 实验室规模 -->
            <div v-if="wizardActive === 0" class="wizard-step-content">
              <h5>请选择您实验室的人员规模：</h5>
              <el-radio-group v-model="wizardForm.labSize" class="wizard-options">
                <el-radio-button label="small">
                  <el-icon><OfficeBuilding /></el-icon>
                  小型实验室<br><small>10人以下</small>
                </el-radio-button>
                <el-radio-button label="medium">
                  <el-icon><OfficeBuilding /></el-icon>
                  中型实验室<br><small>10-30人</small>
                </el-radio-button>
                <el-radio-button label="large">
                  <el-icon><OfficeBuilding /></el-icon>
                  大型实验室<br><small>30人以上</small>
                </el-radio-button>
              </el-radio-group>
            </div>

            <!-- 步骤2: 现有认证 -->
            <div v-if="wizardActive === 1" class="wizard-step-content">
              <h5>您实验室是否已获得ISO 9001认证？</h5>
              <el-radio-group v-model="wizardForm.hasISO9001" class="wizard-options">
                <el-radio-button label="yes">
                  <el-icon><CircleCheckFilled /></el-icon>
                  已获得认证
                </el-radio-button>
                <el-radio-button label="no">
                  <el-icon><CircleCloseFilled /></el-icon>
                  未获得认证
                </el-radio-button>
                <el-radio-button label="hospital">
                  <el-icon><FirstAidKit /></el-icon>
                  医院整体已通过
                </el-radio-button>
              </el-radio-group>
            </div>

            <!-- 步骤3: 管理能力 -->
            <div v-if="wizardActive === 2" class="wizard-step-content">
              <h5>请评估您实验室的管理能力水平：</h5>
              <el-radio-group v-model="wizardForm.managementLevel" class="wizard-options">
                <el-radio-button label="basic">
                  <el-icon><HelpFilled /></el-icon>
                  基础水平<br><small>首次建立体系</small>
                </el-radio-button>
                <el-radio-button label="intermediate">
                  <el-icon><StarFilled /></el-icon>
                  中等水平<br><small>有一定体系经验</small>
                </el-radio-button>
                <el-radio-button label="advanced">
                  <el-icon><Trophy /></el-icon>
                  高级水平<br><small>丰富的体系管理经验</small>
                </el-radio-button>
              </el-radio-group>
            </div>

            <!-- 步骤4: 推荐结果 -->
            <div v-if="wizardActive === 3" class="wizard-step-content result-step">
              <el-result
                :icon="wizardResult.recommended === 'A' ? 'success' : 'warning'"
                :title="wizardResult.title"
                :sub-title="wizardResult.subtitle"
              >
                <template #extra>
                  <el-alert
                    :title="wizardResult.description"
                    :type="wizardResult.recommended === 'A' ? 'success' : 'warning'"
                    :closable="false"
                    show-icon
                    style="max-width: 600px; margin: 0 auto; text-align: left;"
                  />
                  <div class="result-actions">
                    <el-button type="primary" @click="selectApproach(wizardResult.recommended)">
                      确认选择 {{ wizardResult.recommended }}方式
                    </el-button>
                    <el-button @click="resetWizard">重新评估</el-button>
                  </div>
                </template>
              </el-result>
            </div>
          </div>

          <div class="wizard-actions" v-if="wizardActive < 3">
            <el-button :disabled="wizardActive === 0" @click="wizardActive--">
              <el-icon><ArrowLeft /></el-icon> 上一步
            </el-button>
            <el-button type="primary" @click="nextWizardStep" :disabled="!canProceed">
              {{ wizardActive === 2 ? '查看推荐' : '下一步' }}
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </div>
      </el-card>

      <!-- 实施时间线 -->
      <el-card class="timeline-section" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <el-icon><Calendar /></el-icon>
            <span>实施时间线</span>
          </div>
        </template>
        <el-row :gutter="32">
          <el-col :xs="24" :md="12">
            <h5 class="timeline-title">
              <el-tag type="success" effect="dark">A方式</el-tag>
              按要素管理实施流程
            </h5>
            <el-timeline>
              <el-timeline-item
                v-for="(item, index) in aApproachTimeline"
                :key="index"
                :type="item.type"
                :color="item.color"
                :icon="item.icon"
                :timestamp="item.duration"
                placement="top"
              >
                <el-card shadow="hover" class="timeline-card">
                  <h6>{{ item.title }}</h6>
                  <p>{{ item.description }}</p>
                  <el-tag size="small" :type="item.tagType">{{ item.phase }}</el-tag>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </el-col>
          <el-col :xs="24" :md="12">
            <h5 class="timeline-title">
              <el-tag type="warning" effect="dark">B方式</el-tag>
              按过程管理实施流程
            </h5>
            <el-timeline>
              <el-timeline-item
                v-for="(item, index) in bApproachTimeline"
                :key="index"
                :type="item.type"
                :color="item.color"
                :icon="item.icon"
                :timestamp="item.duration"
                placement="top"
              >
                <el-card shadow="hover" class="timeline-card">
                  <h6>{{ item.title }}</h6>
                  <p>{{ item.description }}</p>
                  <el-tag size="small" :type="item.tagType">{{ item.phase }}</el-tag>
                </el-card>
              </el-timeline-item>
            </el-timeline>
          </el-col>
        </el-row>
      </el-card>

      <!-- 管理体系要素清单 -->
      <el-card class="elements-section" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <el-icon><List /></el-icon>
            <span>管理体系要素清单（Clause 8）</span>
            <el-tag type="primary" effect="light" class="clause-tag">8.1-8.9</el-tag>
          </div>
        </template>
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12" :md="8" v-for="element in managementElements" :key="element.number">
            <div class="element-card">
              <div class="element-number">{{ element.number }}</div>
              <div class="element-title">{{ element.title }}</div>
              <div class="element-desc">{{ element.description }}</div>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 底部提示 -->
      <el-alert
        :title="importantNotice"
        type="success"
        :closable="false"
        show-icon
        class="final-notice"
      />
    </div>

    <!-- 选择管理方式对话框 -->
    <el-dialog
      v-model="selectionDialogVisible"
      title="选择管理方式"
      width="700px"
      :close-on-click-modal="false"
    >
      <p class="dialog-intro">请选择您实验室采用的管理体系建立方式（可在系统设置中修改）</p>
      <el-row :gutter="16">
        <el-col :span="12">
          <div
            class="selection-card"
            :class="{ selected: tempSelection === 'A' }"
            @click="tempSelection = 'A'"
          >
            <el-radio v-model="tempSelection" label="A" size="large">
              <div class="selection-content">
                <div class="selection-badge">
                  <el-tag type="success" effect="dark">A方式</el-tag>
                </div>
                <strong>按ISO 15189全面实施</strong>
                <p class="selection-desc">推荐新建实验室使用</p>
                <ul class="selection-features">
                  <li>体系结构简洁</li>
                  <li>条款对应清晰</li>
                  <li>专门针对医学实验室</li>
                </ul>
              </div>
            </el-radio>
          </div>
        </el-col>
        <el-col :span="12">
          <div
            class="selection-card"
            :class="{ selected: tempSelection === 'B' }"
            @click="tempSelection = 'B'"
          >
            <el-radio v-model="tempSelection" label="B" size="large">
              <div class="selection-content">
                <div class="selection-badge">
                  <el-tag type="warning" effect="dark">B方式</el-tag>
                </div>
                <strong>按ISO 9001实施+补充</strong>
                <p class="selection-desc">推荐已有ISO 9001认证使用</p>
                <ul class="selection-features">
                  <li>利用现有体系基础</li>
                  <li>便于机构整体整合</li>
                  <li>需建立条款对照</li>
                </ul>
              </div>
            </el-radio>
          </div>
        </el-col>
      </el-row>
      <el-alert
        title="选择管理方式后，系统将自动调整相关模板和检查表的内容格式"
        type="info"
        :closable="false"
        show-icon
        style="margin-top: 16px;"
      />
      <template #footer>
        <el-button @click="selectionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSelection" :disabled="!tempSelection">
          确认选择
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Setting,
  ArrowLeft,
  Select,
  CircleCheck,
  Connection,
  User,
  Star,
  Check,
  CircleCheckFilled,
  Tickets,
  WarningFilled,
  OfficeBuilding,
  MagicStick,
  Calendar,
  List,
  ArrowRight,
  HelpFilled,
  StarFilled,
  Trophy,
  CircleCloseFilled,
  FirstAidKit,
  DocumentChecked,
  FolderOpened,
  EditPen,
  Collection,
  DataAnalysis,
  Stamp
} from '@element-plus/icons-vue'

// ==================== 响应式状态 ====================
const selectedApproach = ref<string>('')
const selectionDialogVisible = ref(false)
const tempSelection = ref<string>('')

// 向导相关状态
const wizardActive = ref(0)
const wizardForm = ref({
  labSize: '',
  hasISO9001: '',
  managementLevel: ''
})

// ==================== 计算属性 ====================
const canProceed = computed(() => {
  switch (wizardActive.value) {
    case 0: return !!wizardForm.value.labSize
    case 1: return !!wizardForm.value.hasISO9001
    case 2: return !!wizardForm.value.managementLevel
    default: return true
  }
})

const wizardResult = computed(() => {
  const { hasISO9001, managementLevel } = wizardForm.value
  
  if (hasISO9001 === 'yes' || hasISO9001 === 'hospital') {
    return {
      recommended: 'B',
      title: '推荐选择 B方式',
      subtitle: '按ISO 9001实施 + ISO 15189补充要求',
      description: '鉴于您已有ISO 9001认证基础，建议选择B方式。这样可以充分利用现有的质量管理体系，只需补充ISO 15189的特定要求即可。'
    }
  } else if (managementLevel === 'basic') {
    return {
      recommended: 'A',
      title: '推荐选择 A方式',
      subtitle: '按ISO 15189全面实施',
      description: '作为首次建立体系的实验室，A方式结构更清晰、要求更明确，有助于您更顺利地建立和运行质量管理体系。'
    }
  } else {
    return {
      recommended: 'A',
      title: '推荐选择 A方式',
      subtitle: '按ISO 15189全面实施',
      description: 'A方式体系结构简洁，专门针对医学实验室设计，认可评审时条款对应更直观。建议采用A方式建立质量管理体系。'
    }
  }
})

// ==================== Mock 数据 ====================
const comparisonData = ref([
  {
    dimension: '依据标准',
    optionA: 'ISO 15189:2022 第8章全部要求',
    optionB: 'ISO 9001 + ISO 15189特定要求',
    aAdvantage: true,
    bWarning: false
  },
  {
    dimension: '体系基础',
    optionA: '以ISO 15189为唯一基础标准',
    optionB: '以ISO 9001为基础，补充医学实验室要求',
    aAdvantage: false,
    bWarning: false
  },
  {
    dimension: '文件结构',
    optionA: '结构简洁，直接与条款对应',
    optionB: '结构较复杂，需建立对应关系',
    aAdvantage: true,
    bWarning: true
  },
  {
    dimension: '实施难度',
    optionA: '较低，条款要求明确',
    optionB: '较高，需整合两个体系',
    aAdvantage: true,
    bWarning: true
  },
  {
    dimension: '评审准备',
    optionA: '准备相对简单，条款对应清晰',
    optionB: '需准备ISO 9001和ISO 15189两份对照',
    aAdvantage: true,
    bWarning: true
  },
  {
    dimension: '适用范围',
    optionA: '新建实验室、无ISO 9001认证实验室',
    optionB: '已有ISO 9001认证的实验室',
    aAdvantage: false,
    bWarning: false
  },
  {
    dimension: '认可结果',
    optionA: '两种方式认可结果完全相同，无优劣之分',
    optionB: '两种方式认可结果完全相同，无优劣之分',
    aAdvantage: true,
    bAdvantage: true
  }
])

const labSizeRecommendations = ref([
  {
    size: '小型实验室',
    staffCount: '10人以下',
    recommended: 'A方式',
    recommendTagType: 'success',
    recommendedClass: 'rec-a',
    tagType: 'info',
    icon: 'OfficeBuilding',
    reason: '人员较少，体系结构越简单越好，A方式更易于理解和执行。',
    features: ['体系文件简洁', '职责划分清晰', '易于维护', '实施成本低']
  },
  {
    size: '中型实验室',
    staffCount: '10-30人',
    recommended: 'A方式',
    recommendTagType: 'success',
    recommendedClass: 'rec-a',
    tagType: 'success',
    icon: 'OfficeBuilding',
    reason: '适中的规模下，A方式能提供清晰的管理框架，同时保持灵活性。',
    features: ['管理框架清晰', '流程规范', '易于扩展', '认可通过率高']
  },
  {
    size: '大型实验室',
    staffCount: '30人以上',
    recommended: '视情况而定',
    recommendTagType: 'warning',
    recommendedClass: 'rec-b',
    tagType: 'warning',
    icon: 'OfficeBuilding',
    reason: '大型实验室若已有ISO 9001可考虑B方式，否则仍推荐A方式。',
    features: ['需评估现有体系', '可能需要整合', 'B方式可复用资源', 'A方式更专注']
  }
])

const aApproachTimeline = ref([
  {
    title: '选择管理方式',
    description: '确定采用A方式，直接依据ISO 15189',
    duration: '第1周',
    phase: '准备阶段',
    type: 'primary',
    tagType: 'primary',
    color: '#5a67d8',
    icon: 'Select'
  },
  {
    title: '制定质量方针和目标',
    description: '根据Clause 8.2要求编写质量手册',
    duration: '第2-3周',
    phase: '策划阶段',
    type: 'success',
    tagType: 'success',
    color: '#43a047',
    icon: 'EditPen'
  },
  {
    title: '建立体系文件',
    description: '编写程序文件、作业指导书、记录表单',
    duration: '第4-8周',
    phase: '文件阶段',
    type: 'warning',
    tagType: 'warning',
    color: '#fb8c00',
    icon: 'FolderOpened'
  },
  {
    title: '实施与运行',
    description: '体系宣贯、试运行、记录保存',
    duration: '第9-20周',
    phase: '运行阶段',
    type: 'info',
    tagType: 'info',
    color: '#00acc1',
    icon: 'Collection'
  },
  {
    title: '监视与改进',
    description: '内审、管理评审、持续改进',
    duration: '第21-24周',
    phase: '改进阶段',
    type: 'success',
    tagType: 'success',
    color: '#43a047',
    icon: 'DataAnalysis'
  }
])

const bApproachTimeline = ref([
  {
    title: '评估现有体系',
    description: '审查现有ISO 9001体系文件和运行情况',
    duration: '第1-2周',
    phase: '评估阶段',
    type: 'primary',
    tagType: 'primary',
    color: '#5a67d8',
    icon: 'DocumentChecked'
  },
  {
    title: '编制条款对照',
    description: '建立ISO 15189与ISO 9001条款对应关系表',
    duration: '第3-4周',
    phase: '对照阶段',
    type: 'warning',
    tagType: 'warning',
    color: '#fb8c00',
    icon: 'Tickets'
  },
  {
    title: '识别补充要求',
    description: '找出ISO 15189特有而ISO 9001未覆盖的要求',
    duration: '第5-6周',
    phase: '分析阶段',
    type: 'danger',
    tagType: 'danger',
    color: '#e53935',
    icon: 'WarningFilled'
  },
  {
    title: '修订体系文件',
    description: '在现有文件中融入ISO 15189补充要求',
    duration: '第7-12周',
    phase: '修订阶段',
    type: 'info',
    tagType: 'info',
    color: '#00acc1',
    icon: 'EditPen'
  },
  {
    title: '验证与整合',
    description: '确保两个标准要求均得到满足',
    duration: '第13-24周',
    phase: '验证阶段',
    type: 'success',
    tagType: 'success',
    color: '#43a047',
    icon: 'Stamp'
  }
])

const managementElements = ref([
  { number: '8.1', title: '管理要求方式', description: '选择A方式或B方式建立管理体系，明确实施路径' },
  { number: '8.2', title: '管理体系文件', description: '质量手册、程序文件、作业指导书等体系文件' },
  { number: '8.3', title: '文件控制', description: '文件的编制、审核、批准、发放、修订和作废控制' },
  { number: '8.4', title: '记录控制', description: '记录的标识、存储、保护、检索、保存期限和处置' },
  { number: '8.5', title: '风险和机遇管理', description: '识别、评估和应对风险和机遇的措施' },
  { number: '8.6', title: '改进', description: '持续改进质量管理体系的适宜性、充分性和有效性' },
  { number: '8.7', title: '纠正措施', description: '不符合项的根本原因分析、纠正措施制定与实施' },
  { number: '8.8', title: '内部审核', description: '定期审核体系运行情况，确保符合性和有效性' },
  { number: '8.9', title: '管理评审', description: '管理层定期评审体系，确保持续适宜性和有效性' }
])

const importantNotice = '重要提示：无论选择A方式还是B方式，认可结果完全相同。实验室应根据自身情况选择最适合的方式：新建实验室或无ISO 9001认证的实验室推荐选择A方式；已有ISO 9001认证的实验室可选择B方式。选择后应在质量手册中明确声明所采用的管理方式。'

// ==================== 方法 ====================
const openSelectionDialog = () => {
  tempSelection.value = selectedApproach.value
  selectionDialogVisible.value = true
}

const confirmSelection = () => {
  selectedApproach.value = tempSelection.value
  selectionDialogVisible.value = false
  ElMessage.success(`已选择 ${tempSelection.value}方式 作为实验室管理方式`)
  localStorage.setItem('management_approach', tempSelection.value)
}

const selectApproach = (approach: string) => {
  selectedApproach.value = approach
  ElMessage.success(`已选择 ${approach}方式`)
  localStorage.setItem('management_approach', approach)
}

const nextWizardStep = () => {
  if (wizardActive.value < 3) {
    wizardActive.value++
  }
}

const resetWizard = () => {
  wizardActive.value = 0
  wizardForm.value = {
    labSize: '',
    hasISO9001: '',
    managementLevel: ''
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  const saved = localStorage.getItem('management_approach')
  if (saved) {
    selectedApproach.value = saved
  }
})
</script>

<style scoped lang="scss">
// 紫色渐变主题
$primary-purple: #5a67d8;
$secondary-purple: #6b46c1;
$accent-purple: #7c3aed;
$light-purple: #ede9fe;
$bg-gray: #f8fafc;

.management-approach-page {
  min-height: 100vh;
  background: $bg-gray;
}

// 页面头部
.page-header {
  background: linear-gradient(135deg, $primary-purple 0%, $secondary-purple 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        font-size: 1.75rem;
      }
    }

    .header-subtitle {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .btn-outline-light {
    background: transparent;
    border-color: rgba(255, 255, 255, 0.5);
    color: white;

    &:hover {
      background: rgba(255, 255, 255, 0.9);
      color: $secondary-purple;
    }
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem;
}

// CNAS提示
.cnas-alert {
  margin-bottom: 1.5rem;
  border-radius: 8px;
}

// 统计卡片
.stats-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 10px;
  padding: 1.25rem;
  border: 1px solid #e0e6ed;
  transition: all 0.2s;
  text-align: center;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  &.border-primary { border-top: 3px solid $primary-purple; }
  &.border-success { border-top: 3px solid #43a047; }
  &.border-info { border-top: 3px solid #00acc1; }
  &.border-warning { border-top: 3px solid #fb8c00; }

  .stat-value {
    font-size: 2rem;
    font-weight: 700;
    color: #2c3e50;
    margin-bottom: 0.25rem;
  }

  .stat-label {
    font-size: 0.875rem;
    color: #78909c;
  }
}

// 方式卡片
.approach-cards {
  margin-bottom: 1.5rem;
}

.approach-card {
  height: 100%;
  border-radius: 12px;
  transition: all 0.3s ease;

  &.option-a {
    border: 2px solid #11998e;

    .approach-icon {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    }

    .approach-title {
      color: #11998e;
    }

    .feature-list {
      li {
        .el-icon {
          color: #11998e;
        }
      }
    }
  }

  &.option-b {
    border: 2px solid #f5576c;

    .approach-icon {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    .approach-title {
      color: #f5576c;
    }

    .feature-list {
      li {
        .el-icon {
          color: #f5576c;
        }
      }
    }
  }

  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    transform: translateY(-4px);
  }
}

.approach-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.approach-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.approach-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.approach-desc {
  color: #6b7280;
  margin-bottom: 1.5rem;
  line-height: 1.6;
}

.approach-section {
  margin-bottom: 1.25rem;

  h6 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    font-weight: 600;
    color: #374151;

    .el-icon {
      color: $primary-purple;
    }
  }
}

.feature-list {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    padding: 0.5rem 0;
    border-bottom: 1px solid #f0f0f0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;

    &:last-child {
      border-bottom: none;
    }

    .el-icon {
      font-size: 1rem;
    }
  }
}

// 通用卡片头部
.card-header-custom {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 600;
  color: #334155;

  .clause-tag {
    margin-left: auto;
  }
}

// 对比表格
.comparison-section {
  margin-bottom: 1.5rem;

  .option-a-cell {
    .advantage-icon {
      color: #11998e;
      margin-right: 4px;
    }

    .warning-icon {
      color: #fb8c00;
      margin-right: 4px;
    }
  }

  .option-b-cell {
    .advantage-icon {
      color: #f5576c;
      margin-right: 4px;
    }

    .warning-icon {
      color: #fb8c00;
      margin-right: 4px;
    }
  }
}

// 实验室规模推荐
.recommendation-section {
  margin-bottom: 1.5rem;
}

.recommendation-card {
  background: white;
  border-radius: 12px;
  border: 2px solid #e0e6ed;
  padding: 1.25rem;
  transition: all 0.3s ease;
  height: 100%;

  &.rec-a {
    border-color: #11998e;
  }

  &.rec-b {
    border-color: #f5576c;
  }

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  .rec-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid #f0f0f0;

    .rec-icon {
      font-size: 1.5rem;
      color: $primary-purple;
    }

    h5 {
      margin: 0;
      flex: 1;
      font-weight: 600;
    }
  }

  .rec-content {
    .rec-recommendation {
      margin-bottom: 0.75rem;
    }

    .rec-reason {
      color: #6b7280;
      font-size: 0.9rem;
      margin-bottom: 0.75rem;
      line-height: 1.5;
    }

    .rec-features {
      list-style: none;
      padding: 0;
      margin: 0;

      li {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.25rem 0;
        font-size: 0.85rem;
        color: #4b5563;

        .el-icon {
          color: $primary-purple;
          font-size: 0.8rem;
        }
      }
    }
  }
}

// 向导部分
.wizard-section {
  margin-bottom: 1.5rem;
}

.wizard-container {
  padding: 1rem 0;
}

.wizard-content {
  margin: 2rem 0;
  min-height: 200px;
}

.wizard-step-content {
  text-align: center;

  h5 {
    margin-bottom: 1.5rem;
    color: #374151;
  }

  &.result-step {
    .result-actions {
      margin-top: 1.5rem;
      display: flex;
      gap: 1rem;
      justify-content: center;
    }
  }
}

.wizard-options {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: center;

  :deep(.el-radio-button__inner) {
    padding: 1.5rem 2rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;

    .el-icon {
      font-size: 1.5rem;
      margin-bottom: 0.25rem;
    }

    small {
      color: #6b7280;
    }
  }
}

.wizard-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

// 时间线部分
.timeline-section {
  margin-bottom: 1.5rem;
}

.timeline-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  font-weight: 600;
  color: #374151;
}

.timeline-card {
  margin-bottom: 0.5rem;

  h6 {
    margin: 0 0 0.5rem 0;
    font-weight: 600;
    color: #374151;
  }

  p {
    margin: 0 0 0.75rem 0;
    color: #6b7280;
    font-size: 0.9rem;
  }
}

// 要素清单
.elements-section {
  margin-bottom: 1.5rem;
}

.element-card {
  background: white;
  border-radius: 10px;
  border: 1px solid #e0e6ed;
  padding: 1rem;
  transition: all 0.2s;
  height: 100%;
  margin-bottom: 1rem;

  &:hover {
    border-color: $primary-purple;
    box-shadow: 0 4px 12px rgba(90, 103, 216, 0.1);
    transform: translateY(-2px);
  }

  .element-number {
    width: 36px;
    height: 36px;
    border-radius: 8px;
    background: linear-gradient(135deg, $primary-purple 0%, $secondary-purple 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 14px;
    margin-bottom: 0.75rem;
  }

  .element-title {
    font-weight: 600;
    color: #374151;
    margin-bottom: 0.5rem;
    font-size: 0.95rem;
  }

  .element-desc {
    font-size: 0.85rem;
    color: #6b7280;
    line-height: 1.5;
  }
}

// 底部提示
.final-notice {
  margin-top: 1rem;
  border-radius: 8px;
}

// 选择对话框
.dialog-intro {
  color: #6b7280;
  margin-bottom: 1rem;
}

.selection-card {
  border: 2px solid #e0e6ed;
  border-radius: 12px;
  padding: 1.25rem;
  cursor: pointer;
  transition: all 0.3s ease;
  height: 100%;

  &:hover {
    border-color: $primary-purple;
    box-shadow: 0 4px 12px rgba(90, 103, 216, 0.1);
  }

  &.selected {
    border-color: $primary-purple;
    background: $light-purple;
  }

  :deep(.el-radio) {
    height: auto;
    align-items: flex-start;

    .el-radio__input {
      margin-top: 0.25rem;
    }

    .el-radio__label {
      padding-left: 0.75rem;
    }
  }
}

.selection-content {
  .selection-badge {
    margin-bottom: 0.5rem;
  }

  strong {
    display: block;
    margin-bottom: 0.25rem;
    color: #374151;
  }

  .selection-desc {
    color: #6b7280;
    font-size: 0.85rem;
    margin-bottom: 0.75rem;
  }

  .selection-features {
    list-style: none;
    padding: 0;
    margin: 0;

    li {
      padding: 0.25rem 0;
      font-size: 0.85rem;
      color: #4b5563;
      position: relative;
      padding-left: 1rem;

      &::before {
        content: '•';
        position: absolute;
        left: 0;
        color: $primary-purple;
      }
    }
  }
}

// 响应式
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .approach-cards {
    .el-col {
      margin-bottom: 1rem;
    }
  }

  .wizard-options {
    :deep(.el-radio-button__inner) {
      padding: 1rem;
    }
  }
}
</style>
