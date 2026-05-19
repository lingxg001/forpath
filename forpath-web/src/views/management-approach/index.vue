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
      <el-alert type="info" :closable="false" show-icon>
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
            <span><el-icon><Document /></el-icon> Clause 8.1 简介</span>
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
              <h6><el-icon class="text-warning"><Sunny /></el-icon> 选择建议</h6>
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
        <el-col :md="12">
          <ApproachCard v-bind="approachCardData.a" />
        </el-col>
        <el-col :md="12">
          <ApproachCard v-bind="approachCardData.b" />
        </el-col>
      </el-row>

      <!-- 对比表格 -->
      <el-card class="content-card" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <span><el-icon><Grid /></el-icon> A方式 vs B方式 详细对比</span>
          </div>
        </template>
        <ComparisonTable :data="comparisonTableData" />
      </el-card>

      <!-- 管理体系要素清单 -->
      <el-card class="content-card" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <span><el-icon><List /></el-icon> 管理体系要素清单（Clause 8）</span>
            <span class="clause-badge">8.1-8.9</span>
          </div>
        </template>
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12" :md="8" v-for="element in managementElements" :key="element.number">
            <ElementCard v-bind="element" />
          </el-col>
        </el-row>
      </el-card>

      <!-- 文件架构展示 -->
      <el-row :gutter="20" class="doc-structure-row">
        <el-col :lg="12">
          <el-card class="content-card h-100" shadow="hover">
            <template #header>
              <div class="card-header-custom">
                <span><el-icon><Folder /></el-icon> A方式文件架构</span>
                <el-tag type="success" effect="dark" size="small">简洁结构</el-tag>
              </div>
            </template>
            <DocStructure :items="aDocStructure" />
          </el-card>
        </el-col>
        <el-col :lg="12">
          <el-card class="content-card h-100" shadow="hover">
            <template #header>
              <div class="card-header-custom">
                <span><el-icon><Connection /></el-icon> B方式文件架构</span>
                <el-tag type="warning" effect="dark" size="small">复合结构</el-tag>
              </div>
            </template>
            <DocStructure :items="bDocStructure" />
          </el-card>
        </el-col>
      </el-row>

      <!-- 流程图展示 -->
      <el-card class="content-card" shadow="hover">
        <template #header>
          <div class="card-header-custom">
            <span><el-icon><Share /></el-icon> 管理体系建立流程</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :md="12">
            <h6 class="flow-title text-success">
              <el-icon><Lock /></el-icon> A方式实施流程
            </h6>
            <FlowSteps :steps="aFlowSteps" />
          </el-col>
          <el-col :md="12">
            <h6 class="flow-title text-option-b">
              <el-icon><Folder /></el-icon> B方式实施流程
            </h6>
            <FlowSteps :steps="bFlowSteps" />
          </el-col>
        </el-row>
      </el-card>

      <!-- 底部提示 -->
      <div class="info-box success">
        <div class="info-box-content">
          <el-icon class="info-icon text-success"><Check /></el-icon>
          <div class="info-box-body">
            <h6>重要提示</h6>
            <p>无论选择A方式还是B方式，认可结果完全相同。实验室应根据自身情况选择最适合的方式：</p>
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
    <el-dialog v-model="dialogVisible" title="选择管理方式" width="700px" destroy-on-close>
      <p class="dialog-tip">请选择您实验室采用的管理体系建立方式（可在系统设置中修改）</p>
      <el-row :gutter="16">
        <el-col :md="12">
          <ApproachSelector
            v-model="selectedApproach"
            value="A"
            tag-type="success"
            label="A方式"
            title="按ISO 15189全面实施"
            tip="推荐新建实验室使用"
            :features="['体系结构简洁', '条款对应清晰', '专门针对医学实验室']"
          />
        </el-col>
        <el-col :md="12">
          <ApproachSelector
            v-model="selectedApproach"
            value="B"
            tag-type="warning"
            label="B方式"
            title="按ISO 9001实施+补充"
            tip="推荐已有ISO 9001认证使用"
            :features="['利用现有体系基础', '便于机构整体整合', '需建立条款对照']"
          />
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
import {
  ArrowLeft, Check, Document, Lock, Sunny
} from '@element-plus/icons-vue'
import {
  useManagementApproach
} from './composables/useManagementApproach'
import {
  ApproachCard,
  ComparisonTable,
  FlowSteps,
  ElementCard,
  DocStructure,
  ApproachSelector
} from './components'
import {
  aDocStructure,
  bDocStructure
} from './utils/constants'

// 使用组合式函数
const {
  dialogVisible,
  selectedApproach,
  currentApproachText,
  currentApproachClass,
  showSelectionDialog,
  saveApproachSelection,
  elements: managementElements,
  aFlowSteps,
  bFlowSteps,
  comparisonTableData,
  approachCardData
} = useManagementApproach()
</script>

<style scoped lang="scss">
// 医疗科技蓝色主题配色
$cc-primary: var(--medical-blue);
$cc-secondary: var(--medical-blue-light);
$cc-accent: var(--medical-blue-lighter);
$cc-light: #e8f4f8;
$cc-bg: #f0f5f9;

.management-approach-page {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 页面头部 - 医疗科技蓝色风格
.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 4px solid var(--medical-blue-light);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        font-size: 1.5rem;
        color: var(--medical-blue-lighter);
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
        background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
        border-color: transparent;

        &:hover {
          background: linear-gradient(135deg, #005a8c 0%, #0096c7 100%);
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
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  color: white;
  padding: 4px 12px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;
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
    border-color: var(--medical-blue);
    box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.15);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.text-primary { color: var(--medical-blue); }
.text-success { color: #43a047; }
.text-warning { color: #fb8c00; }
.text-info { color: #00acc1; }
.text-muted { color: #909399; }
.text-option-b { color: #f5576c; }

// 内容卡片
.content-card {
  margin-bottom: 1.5rem;
  border-radius: 12px;
  overflow: hidden;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  }

  :deep(.el-card__header) {
    background: linear-gradient(135deg, #f0f5f9 0%, #e8f4f8 100%);
    padding: 1rem 1.25rem;
    border-bottom: 2px solid var(--medical-blue);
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

// 文件架构行
doc-structure-row {
  margin-bottom: 1.5rem;
}

// 流程标题
.flow-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-weight: 600;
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
}
</style>
