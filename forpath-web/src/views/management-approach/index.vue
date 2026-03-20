<template>
  <div class="management-approach-page">
    <!-- 页面头部 - 紫色渐变风格 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Lock /></el-icon>
          8.1 管理要求方式
        </h3>
        <p>CNAS-CL02:2023 Clause 8.1 - 管理体系的建立和实施方式</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="showSelectionDialog">
          <el-icon><Check /></el-icon> 选择管理方式
        </el-button>
      </div>
    </div>

    <!-- Clause Reference Tip -->
    <div class="clause-tip">
      <el-alert
        type="info"
        :closable="false"
        show-icon
      >
        <template #title>
          <div class="clause-tip-content">
            <div class="clause-tip-main">
              <strong>8.1 管理要求</strong> 实验室应建立、文件化、实施并持续改进管理体系。CNAS-CL02:2023提供两种方式：A方式（按ISO 15189全面实施）或B方式（按ISO 9001实施+ISO 15189补充要求）
            </div>
            <div class="clause-tip-sub">
              <el-icon><Document /></el-icon> 关联文件: 质量手册
            </div>
          </div>
        </template>
        <template #default>
          <span class="clause-badge">Clause 8.1</span>
        </template>
      </el-alert>
    </div>

    <div class="page-content">
      <!-- 关键指标统计 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-primary">
            <div class="stat-value text-primary">2</div>
            <div class="stat-label">可选实施方式</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-success">
            <div class="stat-value text-success">8</div>
            <div class="stat-label">管理体系要素</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-info">
            <div class="stat-value text-info">4</div>
            <div class="stat-label">文件层级</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-warning">
            <div class="stat-value" :class="currentApproachClass">{{ currentApproachText }}</div>
            <div class="stat-label">当前管理方式</div>
          </div>
        </el-col>
      </el-row>

      <!-- Clause 8.1 简介 -->
      <el-card class="content-card" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <span>
              <el-icon><Document /></el-icon> Clause 8.1 简介
            </span>
            <span class="clause-badge">ISO 15189:2022</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :md="16">
            <h5 class="section-title">管理体系要求概述</h5>
            <p class="text-muted">
              根据CNAS-CL02:2023（等同采用ISO 15189:2022）第8章要求，医学实验室应建立、文件化、实施并持续改进管理体系。
              实验室管理层可以选择以下两种方式之一来满足本章要求：
            </p>
            <ul class="feature-list">
              <li>
                <el-icon class="text-success"><Check /></el-icon>
                <span><strong>A方式</strong>按照ISO 15189的全部要求建立和实施质量管理体系</span>
              </li>
              <li>
                <el-icon class="text-success"><Check /></el-icon>
                <span><strong>B方式</strong>按照ISO 9001建立质量管理体系，并满足ISO 15189的特定要求</span>
              </li>
            </ul>
          </el-col>
          <el-col :md="8">
            <div class="info-box">
              <h6>
                <el-icon class="text-warning"><Sunny /></el-icon> 选择建议
              </h6>
              <p class="small">
                <strong>新建实验室：</strong>推荐选择<strong>A方式</strong>，更加简洁直接，完全针对医学实验室设计
              </p>
              <p class="small mb-0">
                <strong>已有ISO 9001：</strong>推荐选择<strong>B方式</strong>，可在现有体系基础上补充医学实验室特定要求
              </p>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- A方式 vs B方式 详细说明 -->
      <el-row :gutter="20" class="approach-cards">
        <!-- A方式卡片 -->
        <el-col :md="12">
          <div class="approach-card option-a">
            <div class="approach-card-header">
              <div class="approach-icon">
                <el-icon><Lock /></el-icon>
              </div>
              <el-tag type="success" effect="dark">推荐（新建实验室）</el-tag>
            </div>
            <h4 class="approach-title">A方式</h4>
            <p class="approach-desc">
              按照ISO 15189:2022各章的全部要求建立和实施质量管理体系
            </p>

            <h6 class="subsection-title">
              <el-icon><Check /></el-icon> 适用对象
            </h6>
            <ul class="feature-list">
              <li>
                <el-icon><Star /></el-icon>
                <span>新建立的医学实验室</span>
              </li>
              <li>
                <el-icon><Document /></el-icon>
                <span>尚未获得ISO 9001认证的实验室</span>
              </li>
              <li>
                <el-icon><Star /></el-icon>
                <span>希望简化体系结构的实验室</span>
              </li>
            </ul>

            <h6 class="subsection-title">
              <el-icon><Star /></el-icon> 主要特点
            </h6>
            <ul class="feature-list">
              <li>
                <el-icon><Check /></el-icon>
                <span>直接遵循ISO 15189要求，无需对照</span>
              </li>
              <li>
                <el-icon><Check /></el-icon>
                <span>体系结构简洁，条款对应清晰</span>
              </li>
              <li>
                <el-icon><Check /></el-icon>
                <span>专门针对医学实验室场景设计</span>
              </li>
              <li>
                <el-icon><Check /></el-icon>
                <span>评审时条款对应直接</span>
              </li>
            </ul>
          </div>
        </el-col>

        <!-- B方式卡片 -->
        <el-col :md="12">
          <div class="approach-card option-b">
            <div class="approach-card-header">
              <div class="approach-icon">
                <el-icon><Folder /></el-icon>
              </div>
              <el-tag type="warning" effect="dark">适用（已有ISO 9001）</el-tag>
            </div>
            <h4 class="approach-title">B方式</h4>
            <p class="approach-desc">
              按照ISO 9001建立质量管理体系，并满足ISO 15189的医学实验室特定要求
            </p>

            <h6 class="subsection-title text-option-b">
              <el-icon><Check /></el-icon> 适用对象
            </h6>
            <ul class="feature-list">
              <li>
                <el-icon><Medal /></el-icon>
                <span>已获得ISO 9001认证的实验室</span>
              </li>
              <li>
                <el-icon><Star /></el-icon>
                <span>医院整体已通过ISO 9001认证</span>
              </li>
              <li>
                <el-icon><Connection /></el-icon>
                <span>需要与机构整体体系整合的实验室</span>
              </li>
            </ul>

            <h6 class="subsection-title text-option-b">
              <el-icon><Star /></el-icon> 主要特点
            </h6>
            <ul class="feature-list">
              <li>
                <el-icon><Check /></el-icon>
                <span>利用现有ISO 9001体系基础</span>
              </li>
              <li>
                <el-icon><Check /></el-icon>
                <span>需要对照两个标准要求</span>
              </li>
              <li>
                <el-icon><Check /></el-icon>
                <span>便于与医院整体质量管理整合</span>
              </li>
              <li>
                <el-icon><Check /></el-icon>
                <span>需额外关注ISO 15189特定要求</span>
              </li>
            </ul>
          </div>
        </el-col>
      </el-row>

      <!-- 对比表格 -->
      <el-card class="content-card" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <span>
              <el-icon><Grid /></el-icon> A方式 vs B方式 详细对比
            </span>
          </div>
        </template>
        <div class="table-responsive">
          <table class="comparison-table">
            <thead>
              <tr>
                <th style="width: 20%;">对比维度</th>
                <th style="width: 40%;" class="text-center">
                  <el-icon><Lock /></el-icon> A方式
                </th>
                <th style="width: 40%;" class="text-center">
                  <el-icon><Folder /></el-icon> B方式
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="aspect-col">依据标准</td>
                <td class="option-a-col">
                  ISO 15189:2022 各章全部要求
                </td>
                <td class="option-b-col">
                  ISO 9001 + ISO 15189特定要求
                </td>
              </tr>
              <tr>
                <td class="aspect-col">体系基础</td>
                <td class="option-a-col">
                  以ISO 15189为唯一基础标准
                </td>
                <td class="option-b-col">
                  以ISO 9001为基础，补充医学实验室要求
                </td>
              </tr>
              <tr>
                <td class="aspect-col">文件结构</td>
                <td class="option-a-col">
                  <el-icon class="text-success"><Check /></el-icon>
                  结构简洁，直接与条款对应
                </td>
                <td class="option-b-col">
                  <el-icon class="text-warning"><Warning /></el-icon>
                  结构较复杂，需建立对应关系
                </td>
              </tr>
              <tr>
                <td class="aspect-col">实施难度</td>
                <td class="option-a-col">
                  <el-icon class="text-success"><Check /></el-icon>
                  较低，条款要求明确
                </td>
                <td class="option-b-col">
                  <el-icon class="text-warning"><Warning /></el-icon>
                  较高，需整合两个体系
                </td>
              </tr>
              <tr>
                <td class="aspect-col">评审准备</td>
                <td class="option-a-col">
                  <el-icon class="text-success"><Check /></el-icon>
                  准备相对简单，条款对应清晰
                </td>
                <td class="option-b-col">
                  <el-icon class="text-warning"><Warning /></el-icon>
                  需准备ISO 9001和ISO 15189两份对照
                </td>
              </tr>
              <tr>
                <td class="aspect-col">适用范围</td>
                <td class="option-a-col">
                  新建实验室、无ISO 9001认证实验室
                </td>
                <td class="option-b-col">
                  已有ISO 9001认证的实验室
                </td>
              </tr>
              <tr>
                <td class="aspect-col">认可结果</td>
                <td class="option-a-col" colspan="2" style="text-align: center;">
                  <el-icon class="text-success"><Check /></el-icon>
                  两种方式认可结果完全相同，无优劣之分
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </el-card>

      <!-- 管理体系要素清单 -->
      <el-card class="content-card" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <span>
              <el-icon><List /></el-icon> 管理体系要素清单（Clause 8）
            </span>
            <span class="clause-badge">8.1-8.9</span>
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

      <!-- 文件架构展示 -->
      <el-row :gutter="20" class="doc-structure-row">
        <el-col :lg="12">
          <el-card class="content-card h-100" shadow="hover">
            <template #header>
              <div class="card-header-custom">
                <span>
                  <el-icon><Folder /></el-icon> A方式文件架构
                </span>
                <el-tag type="success" effect="dark" size="small">简洁结构</el-tag>
              </div>
            </template>
            <div class="doc-structure">
              <div class="doc-level doc-level-1">
                <div class="doc-icon"><el-icon><Document /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">质量手册</div>
                  <div class="doc-desc">阐述质量方针、目标及体系范围</div>
                </div>
              </div>
              <div class="doc-level doc-level-2">
                <div class="doc-icon"><el-icon><Folder /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">程序文件</div>
                  <div class="doc-desc">描述跨部门活动的流程（约15-20个）</div>
                </div>
              </div>
              <div class="doc-level doc-level-3">
                <div class="doc-icon"><el-icon><Document /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">作业指导书</div>
                  <div class="doc-desc">详细操作说明、SOP、检验方法</div>
                </div>
              </div>
              <div class="doc-level doc-level-4">
                <div class="doc-icon"><el-icon><Document /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">记录表单</div>
                  <div class="doc-desc">质量记录、检验记录、管理记录</div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :lg="12">
          <el-card class="content-card h-100" shadow="hover">
            <template #header>
              <div class="card-header-custom">
                <span>
                  <el-icon><Connection /></el-icon> B方式文件架构
                </span>
                <el-tag type="warning" effect="dark" size="small">复合结构</el-tag>
              </div>
            </template>
            <div class="doc-structure">
              <div class="doc-level doc-level-1">
                <div class="doc-icon"><el-icon><Document /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">质量手册（ISO 9001）</div>
                  <div class="doc-desc">包含ISO 9001要求的全部内容</div>
                </div>
              </div>
              <div class="doc-level doc-level-1 doc-level-special">
                <div class="doc-icon"><el-icon><Link /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">对照与补充文件</div>
                  <div class="doc-desc">ISO 15189与ISO 9001条款对照、补充要求</div>
                </div>
              </div>
              <div class="doc-level doc-level-2">
                <div class="doc-icon"><el-icon><Folder /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">程序文件</div>
                  <div class="doc-desc">ISO 9001程序 + ISO 15189补充程序</div>
                </div>
              </div>
              <div class="doc-level doc-level-3">
                <div class="doc-icon"><el-icon><Document /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">作业指导书</div>
                  <div class="doc-desc">医学实验室特定操作指导书</div>
                </div>
              </div>
              <div class="doc-level doc-level-4">
                <div class="doc-icon"><el-icon><Document /></el-icon></div>
                <div class="doc-info">
                  <div class="doc-name">记录表单</div>
                  <div class="doc-desc">满足两个标准要求的记录</div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>

      <!-- 流程图展示 -->
      <el-card class="content-card" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <span>
              <el-icon><Share /></el-icon> 管理体系建立流程
            </span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :md="12">
            <h6 class="flow-title text-success">
              <el-icon><Lock /></el-icon> A方式实施流程
            </h6>
            <div class="flow-container">
              <div class="flow-step" v-for="(step, index) in aFlowSteps" :key="index">
                <span class="flow-step-number">{{ index + 1 }}</span>
                <span class="flow-step-title">{{ step.title }}</span>
                <div class="flow-step-desc">{{ step.desc }}</div>
              </div>
            </div>
          </el-col>
          <el-col :md="12">
            <h6 class="flow-title text-option-b">
              <el-icon><Folder /></el-icon> B方式实施流程
            </h6>
            <div class="flow-container">
              <div class="flow-step" v-for="(step, index) in bFlowSteps" :key="index">
                <span class="flow-step-number">{{ index + 1 }}</span>
                <span class="flow-step-title">{{ step.title }}</span>
                <div class="flow-step-desc">{{ step.desc }}</div>
              </div>
            </div>
          </el-col>
        </el-row>
      </el-card>

      <!-- 底部提示 -->
      <div class="info-box success">
        <div class="info-box-content">
          <el-icon class="info-icon text-success"><Check /></el-icon>
          <div class="info-box-body">
            <h6>重要提示</h6>
            <p>
              无论选择A方式还是B方式，认可结果完全相同。实验室应根据自身情况选择最适合的方式：
            </p>
            <ul>
              <li><strong>新建实验室</strong>和<strong>无ISO 9001认证</strong>的实验室，推荐选择<strong>A方式</strong>，体系建立更加简洁高效</li>
              <li><strong>已有ISO 9001认证</strong>的实验室，可选择<strong>B方式</strong>，充分利用现有体系基础</li>
              <li>选择后应在<strong>质量手册</strong>中明确声明所采用的管理方式</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <!-- 选择方式对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="选择管理方式"
      width="700px"
      destroy-on-close
    >
      <p class="dialog-tip">请选择您实验室采用的管理体系建立方式（可在系统设置中修改）</p>
      <el-row :gutter="16">
        <el-col :md="12">
          <div
            class="approach-option"
            :class="{ active: selectedApproach === 'A' }"
            @click="selectApproach('A')"
          >
            <el-radio v-model="selectedApproach" label="A" size="large">
              <div class="approach-option-content">
                <div class="approach-option-header">
                  <el-tag type="success">A方式</el-tag>
                  <strong>按ISO 15189全面实施</strong>
                </div>
                <p class="approach-option-tip">推荐新建实验室使用</p>
                <ul class="approach-option-list">
                  <li>体系结构简洁</li>
                  <li>条款对应清晰</li>
                  <li>专门针对医学实验室</li>
                </ul>
              </div>
            </el-radio>
          </div>
        </el-col>
        <el-col :md="12">
          <div
            class="approach-option"
            :class="{ active: selectedApproach === 'B' }"
            @click="selectApproach('B')"
          >
            <el-radio v-model="selectedApproach" label="B" size="large">
              <div class="approach-option-content">
                <div class="approach-option-header">
                  <el-tag type="warning">B方式</el-tag>
                  <strong>按ISO 9001实施+补充</strong>
                </div>
                <p class="approach-option-tip">推荐已有ISO 9001认证使用</p>
                <ul class="approach-option-list">
                  <li>利用现有体系基础</li>
                  <li>便于机构整体整合</li>
                  <li>需建立条款对照</li>
                </ul>
              </div>
            </el-radio>
          </div>
        </el-col>
      </el-row>
      <el-alert type="info" :closable="false" class="dialog-alert">
        <template #title>
          <el-icon><Document /></el-icon>
          <strong>注意</strong>：选择管理方式后，系统将自动调整相关模板和检查表的内容格式
        </template>
      </el-alert>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveApproachSelection">
          <el-icon><Check /></el-icon> 确认选择
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Check, Document, Lock, Star, Edit, View, FolderOpened, List, Download } from '@element-plus/icons-vue'
// 当前管理方式
const currentApproach = ref<string>('')

// 对话框显示状态
const dialogVisible = ref(false)

// 选择的管理方式
const selectedApproach = ref<string>('')

// 计算当前管理方式显示文本
const currentApproachText = computed(() => {
  if (currentApproach.value === 'A') return 'A方式'
  if (currentApproach.value === 'B') return 'B方式'
  return '未选择'
})

// 计算当前管理方式样式类
const currentApproachClass = computed(() => {
  if (currentApproach.value === 'A') return 'text-success'
  if (currentApproach.value === 'B') return 'text-warning'
  return 'text-muted'
})

// 管理体系要素清单
const managementElements = [
  {
    number: '8.1',
    title: '管理要求方式',
    description: '选择A方式或B方式建立管理体系，明确实施路径'
  },
  {
    number: '8.2',
    title: '管理体系文件',
    description: '质量手册、程序文件、作业指导书等体系文件'
  },
  {
    number: '8.3',
    title: '文件控制',
    description: '文件的编制、审核、批准、发放、修订和作废控制'
  },
  {
    number: '8.4',
    title: '记录控制',
    description: '记录的标识、存储、保护、检索、保存期限和处置'
  },
  {
    number: '8.5',
    title: '风险和机遇管理',
    description: '识别、评估和应对风险和机遇的措施'
  },
  {
    number: '8.6',
    title: '改进',
    description: '持续改进质量管理体系的适宜性、充分性和有效性'
  },
  {
    number: '8.7',
    title: '纠正措施',
    description: '不符合项的根本原因分析、纠正措施制定与实施'
  },
  {
    number: '8.8',
    title: '内部审核',
    description: '定期审核体系运行情况，确保符合性和有效性'
  },
  {
    number: '8.9',
    title: '管理评审',
    description: '管理层定期评审体系，确保持续适宜性和有效性'
  }
]

// A方式实施流程
const aFlowSteps = [
  { title: '选择管理方式', desc: '确定采用A方式，直接依据ISO 15189' },
  { title: '制定质量方针和目标', desc: '根据Clause 8.2要求编写质量手册' },
  { title: '建立体系文件', desc: '按4层文件结构编写手册、程序、SOP' },
  { title: '实施与运行', desc: '体系宣贯、试运行、记录保存' },
  { title: '监视与改进', desc: '内审、管理评审、持续改进' }
]

// B方式实施流程
const bFlowSteps = [
  { title: '评估现有体系', desc: '审查现有ISO 9001体系文件' },
  { title: '编制条款对照', desc: '建立ISO 15189与ISO 9001条款对应关系' },
  { title: '识别补充要求', desc: '找出ISO 15189特有的、ISO 9001未覆盖的要求' },
  { title: '修订体系文件', desc: '在现有文件中融入ISO 15189补充要求' },
  { title: '验证与整合', desc: '确保两个标准要求均得到满足' }
]

// 加载当前选择的管理方式
const loadCurrentApproach = () => {
  const savedApproach = localStorage.getItem('managementApproach')
  if (savedApproach) {
    currentApproach.value = savedApproach
  }
}

// 显示选择对话框
const showSelectionDialog = () => {
  selectedApproach.value = currentApproach.value || ''
  dialogVisible.value = true
}

// 选择管理方式
const selectApproach = (approach: string) => {
  selectedApproach.value = approach
}

// 保存选择
const saveApproachSelection = () => {
  if (!selectedApproach.value) {
    ElMessage.warning('请选择一种管理方式')
    return
  }

  currentApproach.value = selectedApproach.value
  localStorage.setItem('managementApproach', selectedApproach.value)
  dialogVisible.value = false
  ElMessage.success(`已选择${selectedApproach.value === 'A' ? 'A方式' : 'B方式'}作为管理方式`)
}

// 页面加载时初始化
onMounted(() => {
  loadCurrentApproach()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.management-approach-page {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 页面头部 - Cleveland Clinic风格
.page-header {
  background: $cc-primary;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 4px solid $cc-accent;

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        font-size: 1.5rem;
        color: $cc-accent;
      }
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;

    .el-button {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.5);
      color: white;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        border-color: white;
      }

      &.el-button--primary {
        background: white;
        border-color: white;
        color: $cc-primary;

        &:hover {
          background: $cc-light;
        }
      }
    }
  }
}

// 条款提示
.clause-tip {
  margin: 1rem 2rem 0;

  .el-alert {
    padding: 1rem 1.25rem;
  }

  .clause-tip-content {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .clause-tip-main {
    line-height: 1.6;
  }

  .clause-tip-sub {
    font-size: 0.85rem;
    color: #909399;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  :deep(.el-alert__description) {
    display: flex;
    justify-content: flex-end;
    margin-top: -1.5rem;
  }
}

// 条款徽章
.clause-badge {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;

  &.option-a {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  }

  &.option-b {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  }
}

// 页面内容
.page-content {
  padding: 1.5rem 2rem;
}

// 统计卡片
.stat-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $cc-primary;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.text-primary { color: #5a67d8; }
.text-success { color: #43a047; }
.text-warning { color: #fb8c00; }
.text-info { color: #00acc1; }
.text-muted { color: #909399; }

// 内容卡片
.content-card {
  margin-bottom: 1.5rem;
  border-radius: 12px;
  overflow: hidden;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  :deep(.el-card__header) {
    background: #fafbfc;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e0e6ed;
  }
}

.card-header-custom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #334155;

  .el-icon {
    margin-right: 0.5rem;
    vertical-align: middle;
  }
}

// 方式卡片
.approach-cards {
  margin-bottom: 1.5rem;
}

.approach-card {
  background: white;
  border-radius: 12px;
  border: 2px solid #e0e6ed;
  padding: 1.5rem;
  height: 100%;
  transition: all 0.3s ease;

  &.option-a {
    border-color: #11998e;

    &:hover {
      box-shadow: 0 8px 20px rgba(17, 153, 142, 0.15);
    }

    .approach-icon {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    }

    .approach-title {
      color: #11998e;
    }

    .feature-list li .el-icon {
      color: #11998e;
    }
  }

  &.option-b {
    border-color: #f5576c;

    &:hover {
      box-shadow: 0 8px 20px rgba(245, 87, 108, 0.15);
    }

    .approach-icon {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    }

    .approach-title {
      color: #f5576c;
    }

    .feature-list li .el-icon {
      color: #f5576c;
    }
  }
}

.approach-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
  color: #909399;
  margin-bottom: 1rem;
}

.subsection-title {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
  font-weight: 600;

  &.text-option-b {
    color: #f5576c;
  }
}

.text-option-b {
  color: #f5576c;
}

// 特性列表
.feature-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1rem 0;

  li {
    padding: 0.5rem 0;
    border-bottom: 1px solid #f0f0f0;
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;

    &:last-child {
      border-bottom: none;
    }

    .el-icon {
      margin-top: 0.25rem;
      flex-shrink: 0;
    }
  }
}

.section-title {
  margin-bottom: 1rem;
  font-weight: 600;
}

.text-muted {
  color: #6b7280;
  line-height: 1.6;
}

// 信息框
.info-box {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border: 1px solid #bae6fd;
  border-radius: 10px;
  padding: 1.25rem;
  height: 100%;

  h6 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.75rem;
    font-weight: 600;
  }

  p {
    font-size: 0.875rem;
    color: #4b5563;
    margin-bottom: 0.5rem;
    line-height: 1.5;

    &:last-child {
      margin-bottom: 0;
    }
  }

  &.success {
    background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
    border-color: #86efac;
  }
}

// 对比表格
.table-responsive {
  overflow-x: auto;
}

.comparison-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;

  th {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    color: white;
    padding: 1rem;
    font-weight: 600;
    text-align: center;

    &:first-child {
      border-radius: 8px 0 0 0;
      text-align: left;
    }

    &:last-child {
      border-radius: 0 8px 0 0;
    }

    .el-icon {
      margin-right: 0.25rem;
      vertical-align: middle;
    }
  }

  td {
    padding: 1rem;
    border-bottom: 1px solid #e0e6ed;
    background: white;
  }

  tr:hover td {
    background: #f8fafc;
  }

  .aspect-col {
    font-weight: 600;
    color: #374151;
    background: #f9fafb;
    width: 20%;
  }

  .option-a-col {
  }

  .option-b-col {
  }

  .text-success {
    color: #43a047;
  }

  .text-warning {
    color: #fb8c00;
  }
}

// 体系要素
.element-card {
  background: white;
  border-radius: 10px;
  border: 1px solid #e0e6ed;
  padding: 1rem;
  transition: all 0.2s;
  height: 100%;
  margin-bottom: 1rem;

  &:hover {
    border-color: #5a67d8;
    box-shadow: 0 4px 12px rgba(90, 103, 216, 0.1);
  }
}

.element-number {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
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

// 文件架构
doc-structure-row {
  margin-bottom: 1.5rem;
}

.doc-structure {
  padding: 1rem;
}

.doc-level {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  transition: all 0.2s;

  &:hover {
    transform: translateX(5px);
  }

  &.doc-level-1 {
    background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  }

  &.doc-level-2 {
    background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
    margin-left: 1.5rem;
  }

  &.doc-level-3 {
    background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
    margin-left: 3rem;
  }

  &.doc-level-4 {
    background: linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%);
    margin-left: 4.5rem;
  }

  &.doc-level-special {
    background: linear-gradient(135deg, #fce7f3 0%, #fbcfe8 100%);
    border-left-color: #be185d;
  }
}

.doc-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 0.75rem;
  font-size: 14px;
  color: white;

  .doc-level-1 & { background: #1565c0; }
  .doc-level-2 & { background: #2e7d32; }
  .doc-level-3 & { background: #ef6c00; }
  .doc-level-4 & { background: #7b1fa2; }
  .doc-level-special & { background: #be185d; }
}

.doc-info {
  flex: 1;
}

.doc-name {
  font-weight: 600;
  color: #374151;
}

.doc-desc {
  font-size: 0.8rem;
  color: #6b7280;
}

// 流程图
.flow-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.flow-container {
  background: #f8fafc;
  border-radius: 12px;
  padding: 1.5rem;
}

.flow-step {
  background: white;
  border-radius: 10px;
  padding: 1rem 1.5rem;
  margin-bottom: 1rem;
  border: 2px solid #e0e6ed;
  position: relative;
  transition: all 0.2s;

  &:hover {
    border-color: #5a67d8;
    box-shadow: 0 4px 12px rgba(90, 103, 216, 0.1);
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -1rem;
    left: 50%;
    transform: translateX(-50%);
    width: 2px;
    height: 1rem;
    background: #e0e6ed;
  }

  &:last-child::after {
    display: none;
  }
}

.flow-step-number {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  margin-right: 0.75rem;
}

.flow-step-title {
  font-weight: 600;
  color: #374151;
}

.flow-step-desc {
  font-size: 0.85rem;
  color: #6b7280;
  margin-left: 2.5rem;
  margin-top: 0.25rem;
}

// 底部信息框
.info-box-content {
  display: flex;
  align-items: flex-start;
  gap: 1rem;

  .info-icon {
    font-size: 2rem;
    flex-shrink: 0;
  }

  .info-box-body {
    flex: 1;

    h6 {
      margin-bottom: 0.5rem;
      font-weight: 600;
    }

    p {
      margin-bottom: 0.5rem;
      line-height: 1.6;
    }

    ul {
      margin: 0;
      padding-left: 1.5rem;

      li {
        margin-bottom: 0.25rem;
        line-height: 1.6;
      }
    }
  }
}

// 对话框样式
.dialog-tip {
  color: #909399;
  margin-bottom: 1rem;
}

.approach-option {
  border: 2px solid #e0e6ed;
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  margin-bottom: 1rem;

  &:hover {
    border-color: #5a67d8;
  }

  &.active {
    border-color: #5a67d8;
    background: #f0f5ff;
  }

  :deep(.el-radio) {
    height: auto;
    align-items: flex-start;

    .el-radio__label {
      padding-left: 0.5rem;
    }
  }
}

.approach-option-content {
  .approach-option-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .approach-option-tip {
    color: #909399;
    font-size: 0.875rem;
    margin-bottom: 0.5rem;
  }

  .approach-option-list {
    margin: 0;
    padding-left: 1.25rem;
    color: #6b7280;
    font-size: 0.875rem;

    li {
      margin-bottom: 0.25rem;
    }
  }
}

.dialog-alert {
  margin-top: 1rem;
}

// 响应式适配
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .page-content {
    padding: 1rem;
  }

  .clause-tip {
    margin: 1rem 1rem 0;
  }

  .comparison-table {
    font-size: 0.85rem;

    th,
    td {
      padding: 0.75rem 0.5rem;
    }
  }

  .doc-level {
    &.doc-level-2 { margin-left: 0.75rem; }
    &.doc-level-3 { margin-left: 1.5rem; }
    &.doc-level-4 { margin-left: 2.25rem; }
  }
}
</style>
