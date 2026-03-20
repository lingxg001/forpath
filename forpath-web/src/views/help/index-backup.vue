<template>
  <div class="help-page">
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><QuestionFilled /></el-icon>系统帮助中心</h3>
        <p>Forpep 病理科质量管理系统 CNAS-CL02:2023 使用指南</p>
      </div>
      <el-button @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon> 返回
      </el-button>
    </div>

    <div class="content-wrapper">
      <el-row :gutter="24">
        <el-col :span="5">
          <div class="toc-title">目录</div>
          <el-menu 
            :default-active="activeSection" 
            @select="activeSection = $event"
            class="help-nav"
          >
            <el-menu-item index="overview" :class="{ 'is-active': activeSection === 'overview' }">
              <el-icon><HomeFilled /></el-icon>
              <span>系统概述</span>
            </el-menu-item>
            <el-menu-item index="getting-started">
              <el-icon><VideoPlay /></el-icon>
              <span>快速入门</span>
            </el-menu-item>
            <el-menu-item index="mock">
              <el-icon><Monitor /></el-icon>
              <span>MOCK模式</span>
            </el-menu-item>
            <el-menu-item index="modules">
              <el-icon><Grid /></el-icon>
              <span>功能模块</span>
            </el-menu-item>
            <el-menu-item index="organization">
              <el-icon><OfficeBuilding /></el-icon>
              <span>组织管理</span>
            </el-menu-item>
            <el-menu-item index="resource">
              <el-icon><Box /></el-icon>
              <span>资源管理</span>
            </el-menu-item>
            <el-menu-item index="process">
              <el-icon><FirstAidKit /></el-icon>
              <span>过程管理</span>
            </el-menu-item>
            <el-menu-item index="quality">
              <el-icon><TrendCharts /></el-icon>
              <span>质量管理</span>
            </el-menu-item>
            <el-menu-item index="dashboard">
              <el-icon><DataAnalysis /></el-icon>
              <span>驾驶舱</span>
            </el-menu-item>
            <el-menu-item index="config">
              <el-icon><Tools /></el-icon>
              <span>系统配置</span>
            </el-menu-item>
            <el-menu-item index="faq">
              <el-icon><ChatDotRound /></el-icon>
              <span>常见问题</span>
            </el-menu-item>
          </el-menu>
        </el-col>

        <el-col :span="19">
          <div class="help-content-wrapper">
            <!-- 系统概述 -->
            <div v-show="activeSection === 'overview'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><HomeFilled /></el-icon>
                <span class="section-title">系统概述</span>
              </div>
              <div class="section-body">
                <p class="intro-text">
                  <strong>Forpep 病理科质量管理系统</strong>是一款基于《CNAS-CL02:2023 医学实验室质量和能力认可准则》和《病理专业医疗质量控制指标（2024版）》开发的专业质量管理软件。
                </p>
                
                <div class="feature-box">
                  <div class="feature-title"><el-icon><InfoFilled /></el-icon> 系统特点</div>
                  <ul class="feature-list">
                    <li><span class="feature-label">标准合规：</span>完全符合 CNAS-CL02:2023 认可准则要求</li>
                    <li><span class="feature-label">指标完善：</span>覆盖国家病理专业13项医疗质量控制指标</li>
                    <li><span class="feature-label">操作简便：</span>直观的界面设计，降低学习成本</li>
                    <li><span class="feature-label">数据安全：</span>本地部署，数据自主可控</li>
                    <li><span class="feature-label">MOCK支持：</span>支持演示模式，无需后端即可运行</li>
                  </ul>
                </div>

                <div class="target-section">
                  <div class="target-title">适用对象</div>
                  <el-row :gutter="16">
                    <el-col :span="6">
                      <div class="target-card">
                        <el-icon :size="32" color="#667eea"><OfficeBuilding /></el-icon>
                        <div class="target-name">三级医院病理科</div>
                        <div class="target-desc">满足大型医院复杂的质控管理需求</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="target-card">
                        <el-icon :size="32" color="#10b981"><FirstAidKit /></el-icon>
                        <div class="target-name">二级医院病理科</div>
                        <div class="target-desc">标准化基础质控流程管理</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="target-card">
                        <el-icon :size="32" color="#f59e0b"><Box /></el-icon>
                        <div class="target-name">独立病理中心</div>
                        <div class="target-desc">支持第三方检验机构质量管理</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="target-card">
                        <el-icon :size="32" color="#8b5cf6"><School /></el-icon>
                        <div class="target-name">教学医院</div>
                        <div class="target-desc">教学与质控并重的管理需求</div>
                      </div>
                    </el-col>
                  </el-row>
                </div>

                <div class="quick-start-section">
                  <div class="quick-start-title">
                    <el-icon color="#10b981"><CircleCheck /></el-icon>
                    快速入门
                  </div>
                  <p>按照以下步骤，您可以快速开始使用系统：</p>
                  <div class="step-item">
                    <div class="step-number">1</div>
                    <div class="step-content">
                      <div class="step-title">访问系统</div>
                      <div class="step-desc">打开浏览器，输入地址 <code>http://localhost:8081/forpath/</code> 进入登录页面。</div>
                    </div>
                  </div>
                  <div class="step-item">
                    <div class="step-number">2</div>
                    <div class="step-content">
                      <div class="step-title">账号登录</div>
                      <div class="step-desc">使用管理员分配的账号密码登录系统。</div>
                    </div>
                  </div>
                  <div class="step-item">
                    <div class="step-number">3</div>
                    <div class="step-content">
                      <div class="step-title">完善信息</div>
                      <div class="step-desc">在"组织管理"中完善科室和人员信息。</div>
                    </div>
                  </div>
                  <div class="step-item">
                    <div class="step-number">4</div>
                    <div class="step-content">
                      <div class="step-title">开始使用</div>
                      <div class="step-desc">根据业务需求使用各功能模块。</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 快速入门 -->
            <div v-show="activeSection === 'getting-started'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><VideoPlay /></el-icon>
                <span class="section-title">快速入门</span>
              </div>
              <div class="section-body">
                <p>欢迎使用 Forpep 病理科质量管理系统！</p>
                <el-steps :active="3" simple>
                  <el-step title="系统登录" />
                  <el-step title="完善基础信息" />
                  <el-step title="开始使用" />
                </el-steps>
                <div class="mt-4">
                  <h4>第一步：系统登录</h4>
                  <p>打开浏览器，输入系统地址，使用分配的账号密码登录。</p>
                  <h4>第二步：完善基础信息</h4>
                  <p>进入"组织管理"模块，完善科室信息和人员档案。</p>
                  <h4>第三步：配置设备试剂</h4>
                  <p>在"资源管理"中录入设备和试剂信息。</p>
                  <h4>第四步：开始使用</h4>
                  <p>根据日常工作流程使用各功能模块。</p>
                </div>
              </div>
            </div>

            <!-- MOCK模式 -->
            <div v-show="activeSection === 'mock'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><Monitor /></el-icon>
                <span class="section-title">MOCK模式</span>
              </div>
              <div class="section-body">
                <p>系统支持 MOCK 模式，无需后端即可体验系统功能。</p>
                <div class="feature-box">
                  <div class="feature-title">MOCK 模式特点</div>
                  <ul class="feature-list">
                    <li>无需配置后端服务器，直接在前端模拟数据</li>
                    <li>支持登录、查询、增删改查等完整操作</li>
                    <li>数据仅保存在浏览器本地，刷新后重置</li>
                    <li>适合演示、培训和功能体验</li>
                  </ul>
                </div>
                <p class="mt-4">默认账号：<code>admin</code> / 密码：<code>admin123</code></p>
              </div>
            </div>

            <!-- 功能模块 -->
            <div v-show="activeSection === 'modules'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><Grid /></el-icon>
                <span class="section-title">功能模块</span>
              </div>
              <div class="section-body">
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="工作台">系统首页，查看待办事项和统计信息</el-descriptions-item>
                  <el-descriptions-item label="资源管理">人员、设备、试剂管理</el-descriptions-item>
                  <el-descriptions-item label="质控管理">室内质控、室间质评</el-descriptions-item>
                  <el-descriptions-item label="文件管理">体系文件、记录控制</el-descriptions-item>
                  <el-descriptions-item label="检验过程">样本处理、报告管理</el-descriptions-item>
                  <el-descriptions-item label="培训管理">人员培训与能力评估</el-descriptions-item>
                </el-descriptions>
              </div>
            </div>

            <!-- 组织管理 -->
            <div v-show="activeSection === 'organization'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><OfficeBuilding /></el-icon>
                <span class="section-title">组织管理</span>
              </div>
              <div class="section-body">
                <p>组织管理模块包括法律实体、实验室主任、质量职责、组织架构等管理功能。</p>
                <ul>
                  <li><strong>法律实体：</strong>管理实验室所属的法律实体信息</li>
                  <li><strong>实验室主任：</strong>管理实验室主任的职责和权限</li>
                  <li><strong>质量职责：</strong>定义质量管理体系中的各项职责</li>
                  <li><strong>人员档案：</strong>管理实验室人员的资质和能力</li>
                </ul>
              </div>
            </div>

            <!-- 资源管理 -->
            <div v-show="activeSection === 'resource'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><Box /></el-icon>
                <span class="section-title">资源管理</span>
              </div>
              <div class="section-body">
                <p>资源管理模块涵盖人员、设施、设备、外部服务等资源的管理。</p>
                <ul>
                  <li><strong>人员管理：</strong>人员档案、培训记录、能力评估</li>
                  <li><strong>设备管理：</strong>设备台账、校准、维护、维修</li>
                  <li><strong>试剂耗材：</strong>试剂验收、库存、使用记录</li>
                  <li><strong>外部服务：</strong>供应商评价、外部服务管理</li>
                </ul>
              </div>
            </div>

            <!-- 过程管理 -->
            <div v-show="activeSection === 'process'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><FirstAidKit /></el-icon>
                <span class="section-title">过程管理</span>
              </div>
              <div class="section-body">
                <p>过程管理模块覆盖检验前、中、后的全流程管理。</p>
                <ul>
                  <li><strong>合同评审：</strong>客户需求的评审和确认</li>
                  <li><strong>检验前过程：</strong>样本采集、运输、接收、前处理</li>
                  <li><strong>检验过程：</strong>检验方法、质控、结果记录</li>
                  <li><strong>检验后过程：</strong>报告审核、发布、样本处置</li>
                </ul>
              </div>
            </div>

            <!-- 质量管理 -->
            <div v-show="activeSection === 'quality'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><TrendCharts /></el-icon>
                <span class="section-title">质量管理</span>
              </div>
              <div class="section-body">
                <p>质量管理模块提供全面的质量控制和质量保证功能。</p>
                <ul>
                  <li><strong>室内质控(IQC)：</strong>质控品管理、质控图分析、失控处理</li>
                  <li><strong>室间质评(EQA)：</strong>质评项目管理、结果上报、分析报告</li>
                  <li><strong>不符合项：</strong>不符合项的识别、记录和处理</li>
                  <li><strong>纠正措施：</strong>问题分析、措施制定、效果验证</li>
                </ul>
              </div>
            </div>

            <!-- 驾驶舱 -->
            <div v-show="activeSection === 'dashboard'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><DataAnalysis /></el-icon>
                <span class="section-title">驾驶舱</span>
              </div>
              <div class="section-body">
                <p>质控驾驶舱提供关键质量指标的实时监控和可视化展示。</p>
                <ul>
                  <li>质量指标仪表盘</li>
                  <li>质控趋势分析图</li>
                  <li>待办事项提醒</li>
                  <li>异常预警提示</li>
                </ul>
              </div>
            </div>

            <!-- 系统配置 -->
            <div v-show="activeSection === 'config'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><Tools /></el-icon>
                <span class="section-title">系统配置</span>
              </div>
              <div class="section-body">
                <p>系统配置模块用于管理系统的各项参数和设置。</p>
                <ul>
                  <li><strong>用户管理：</strong>系统用户的增删改查</li>
                  <li><strong>角色权限：</strong>角色定义、权限分配</li>
                  <li><strong>数据备份：</strong>手动备份、自动备份配置</li>
                  <li><strong>系统参数：</strong>各类业务参数的配置</li>
                </ul>
              </div>
            </div>

            <!-- 常见问题 -->
            <div v-show="activeSection === 'faq'" class="content-section">
              <div class="section-header">
                <el-icon class="section-icon" :size="24" color="#667eea"><ChatDotRound /></el-icon>
                <span class="section-title">常见问题</span>
              </div>
              <div class="section-body">
                <el-collapse>
                  <el-collapse-item title="如何修改密码？" name="1">
                    <p>点击右上角用户头像，选择"个人中心"，在"安全设置"中可以修改密码。</p>
                  </el-collapse-item>
                  <el-collapse-item title="数据如何备份？" name="2">
                    <p>系统管理 - 数据备份模块可以手动备份或设置自动备份。</p>
                  </el-collapse-item>
                  <el-collapse-item title="忘记密码怎么办？" name="3">
                    <p>请联系系统管理员重置密码。</p>
                  </el-collapse-item>
                  <el-collapse-item title="如何导出报表？" name="4">
                    <p>各列表页面通常都有导出按钮，支持导出为Excel格式。</p>
                  </el-collapse-item>
                  <el-collapse-item title="系统支持哪些浏览器？" name="5">
                    <p>推荐使用 Chrome、Edge、Firefox 等现代浏览器。</p>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { 
  ArrowLeft, 
  QuestionFilled, 
  HomeFilled,
  VideoPlay,
  Monitor,
  Grid,
  OfficeBuilding,
  Box,
  FirstAidKit,
  TrendCharts,
  DataAnalysis,
  Tools,
  ChatDotRound,
  InfoFilled,
  School,
  CircleCheck
} from '@element-plus/icons-vue'

const activeSection = ref('overview')
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.help-page {
  min-height: 100vh;
  background: $cc-bg;

  .page-header {
    background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;

    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.9;
      font-size: 0.9rem;
    }

    .me-2 {
      margin-right: 0.5rem;
    }
  }
}

.content-wrapper {
  padding: 1.5rem;
}

.toc-title {
  font-weight: 600;
  font-size: 1.1rem;
  color: #333;
  margin-bottom: 1rem;
  padding-left: 0.5rem;
}

.help-page-nav {
  background: white;
  border-radius: 8px;
  padding: 0.5rem 0;
  
  .el-menu {
    border-right: none;
  }
  
  .el-menu-item {
    height: 44px;
    line-height: 44px;
    border-radius: 4px;
    margin: 0 0.5rem;
    
    &:hover {
      background-color: $cc-bg;
    }
    
    &.is-active {
      background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
      color: white;
      
      .el-icon {
        color: white;
      }
    }
  }
}

.help-page-content-wrapper {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  min-height: 600px;
}

.content-section {
  .section-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #ebeef5;
    margin-bottom: 1.5rem;

    .section-icon {
      color: #667eea;
    }

    .section-title {
      font-size: 1.25rem;
      font-weight: 600;
      color: #303133;
    }
  }
}

.section-body {
  color: #606266;
  line-height: 1.8;

  .intro-text {
    font-size: 1rem;
    margin-bottom: 1.5rem;
    
    strong {
      color: #303133;
    }
  }
}

.feature-box {
  background: $cc-light;
  border: 1px solid #d0e3f0;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  margin: 1.5rem 0;

  .feature-title {
    font-weight: 600;
    color: #303133;
    margin-bottom: 0.75rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .feature-list {
    margin: 0;
    padding-left: 1.25rem;
    
    li {
      margin-bottom: 0.5rem;
    }
  }

  .feature-label {
    font-weight: 600;
    color: #303133;
  }
}

.target-section {
  margin: 2rem 0;

  .target-title {
    font-weight: 600;
    font-size: 1.1rem;
    color: #303133;
    margin-bottom: 1rem;
  }
}

.target-card {
  text-align: center;
  padding: 1.5rem 1rem;
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  .target-name {
    font-weight: 600;
    color: #303133;
    margin-top: 0.75rem;
    margin-bottom: 0.5rem;
  }

  .target-desc {
    font-size: 0.85rem;
    color: #909399;
    line-height: 1.5;
  }
}

.quick-start-section {
  margin-top: 2rem;

  .quick-start-title {
    font-weight: 600;
    font-size: 1.1rem;
    color: #303133;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

.step-item {
  display: flex;
  gap: 1rem;
  margin: 1rem 0;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;

  .step-number {
    width: 32px;
    height: 32px;
    background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    flex-shrink: 0;
  }

  .step-content {
    .step-title {
      font-weight: 600;
      color: #303133;
      margin-bottom: 0.25rem;
    }

    .step-desc {
      color: #606266;
      font-size: 0.9rem;

      code {
        background: #f4f4f5;
        padding: 0.2rem 0.4rem;
        border-radius: 4px;
        color: #409eff;
        font-family: monospace;
      }
    }
  }
}

.mt-4 {
  margin-top: 1rem;
}

ul {
  padding-left: 1.5rem;
  
  li {
    margin-bottom: 0.5rem;
  }
}

code {
  background: #f4f4f5;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  color: #409eff;
  font-family: monospace;
}
</style>