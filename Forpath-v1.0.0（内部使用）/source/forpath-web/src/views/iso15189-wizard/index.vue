<template>
  <div class="wizard-page">
    <!-- 头部区域 - 紫色背景 -->
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><Promotion /></el-icon>CNAS-CL02:2023 体系建立向导</h3>
        <p class="mb-0 text-white">按照 CNAS-CL02:2023 要求，一步步建立质量管理体系</p>
      </div>
      <div class="header-actions">
        <el-button-group>
          <el-button @click="saveProgress">
            <el-icon><DocumentChecked /></el-icon> 保存进度
          </el-button>
          <el-button @click="generatePlan">
            <el-icon><Calendar /></el-icon> 实施计划
          </el-button>
          <el-button @click="showChecklist">
            <el-icon><Tickets /></el-icon> 检查清单
          </el-button>
          <el-button @click="exportProgress">
            <el-icon><Download /></el-icon> 导出报告
          </el-button>
          <el-button @click="printReport">
            <el-icon><Printer /></el-icon> 打印
          </el-button>
          <el-button type="danger" @click="resetProgress">
            <el-icon><RefreshLeft /></el-icon> 重置
          </el-button>
        </el-button-group>
      </div>
    </div>

    <!-- 内容区域 - 白色背景 -->
    <div class="page-content">
      <div class="wizard-container">
      <!-- 总体进度 -->
      <div class="progress-section">
        <div class="progress-label">
          <span>总体完成进度</span>
          <span>{{ totalProgress }}%</span>
        </div>
        <el-progress :percentage="totalProgress" :stroke-width="8" :color="progressColors" />
      </div>

      <!-- 步骤指示器 -->
      <div class="step-indicator">
        <div class="step-line"></div>
        <div
          v-for="step in steps"
          :key="step.stepId"
          class="step"
          :class="{ active: currentStep === step.stepId, completed: currentStep > step.stepId }"
          @click="goToStep(step.stepId)"
        >
          <div class="step-number">{{ step.stepId }}</div>
          <div class="step-label">{{ step.stepName }}</div>
        </div>
      </div>

      <!-- Step 1: 现状评估 -->
      <div v-show="currentStep === 1" class="step-content">
        <el-card class="content-card">
          <template #header>
            <div class="card-header-custom">
              <el-icon><CopyDocument /></el-icon>
              <el-tag type="primary" class="iso-badge" size="small">Clause 4-8</el-tag>
              <span>第一步：现状评估与差距分析</span>
            </div>
          </template>
          <div class="card-body-custom">
            <el-alert type="info" :closable="false" class="info-box">
              <template #title>
                <el-icon><InfoFilled /></el-icon>
                <strong>开始之前：</strong>首先进行全面的现状评估，了解实验室与CNAS-CL02:2023标准的差距，这是制定改进计划的基础。
              </template>
            </el-alert>

            <div class="assessment-card">
              <h5><el-icon><DataLine /></el-icon> 创建评估项目</h5>
              <p class="mb-3">系统已为您准备好CNAS-CL02:2023标准评估模板，包含全部5个评估项目。</p>
              <div class="assessment-buttons">
                <el-button type="primary" @click="$router.push('/assessment-resource-collection')">
                  <el-icon><Plus /></el-icon> 开始收集
                </el-button>
                <el-button @click="$router.push('/iso15189/assessment')">
                  <el-icon><CircleCheck /></el-icon> 查看评估
                </el-button>
              </div>
            </div>

            <h5 class="mt-4 mb-3">必须完成的任务</h5>
            <ul class="task-list">
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.assessment_created" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">创建评估项目</div>
                    <div class="task-desc">填写实验室基本信息，创建评估项目</div>
                    <div class="task-meta">
                      <span><el-icon><Clock /></el-icon> 约30分钟</span>
                      <span><el-icon><Warning /></el-icon> 必须完成</span>
                    </div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/assessment-resource-collection')">去创建</el-button>
                </div>
              </li>
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.resources_collected" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">收集资源信息</div>
                    <div class="task-desc">收集人员、设备、场地等现有资源信息</div>
                    <div class="task-meta">
                      <span><el-icon><Clock /></el-icon> 约2小时</span>
                      <span><el-icon><Warning /></el-icon> 推荐完成</span>
                    </div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/assessment-resource-collection')">去收集</el-button>
                </div>
              </li>
              <li class="task-item optional">
                <el-checkbox v-model="taskStatus.gap_analysis" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">完成差距评估</div>
                    <div class="task-desc">基于收集的数据进行差距分析</div>
                    <div class="task-meta">
                      <span><el-icon><Clock /></el-icon> 系统自动生成</span>
                      <span><el-icon><Warning /></el-icon> 可选完成</span>
                    </div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/iso15189/assessment')">去评估</el-button>
                </div>
              </li>
            </ul>
          </div>
        </el-card>
      </div>

      <!-- Step 2: 资源准备 -->
      <div v-show="currentStep === 2" class="step-content">
        <el-card class="content-card">
          <template #header>
            <div class="card-header-custom">
              <el-icon><User /></el-icon>
              <el-tag type="primary" class="iso-badge" size="small">Clause 6</el-tag>
              <span>第二步：资源配置与准备</span>
            </div>
          </template>
          <div class="card-body-custom">
            <el-alert type="warning" :closable="false" class="warning-box">
              <template #title>
                <el-icon><WarningFilled /></el-icon>
                <strong>重要提示</strong>根据差距评估结果，补充和完善人员、设备、设施等资源，确保满足CNAS-CL02:2023标准要求。
              </template>
            </el-alert>

            <h5 class="mb-3">人员资源准备</h5>
            <ul class="task-list">
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.personnel_complete" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">完善人员信息</div>
                    <div class="task-desc">确保所有人员资质证书齐全，培训记录完整</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/personnel-management')">去管理</el-button>
                </div>
              </li>
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.training_plan" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">制定培训计划</div>
                    <div class="task-desc">针对差距制定人员培训计划</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" @click="$router.push('/personnel-competence-verification')">去制定</el-button>
                </div>
              </li>
            </ul>

            <h5 class="mt-4 mb-3">设备设施准备</h5>
            <ul class="task-list">
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.equipment_calibrated" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">设备校准与维护</div>
                    <div class="task-desc">确保所有设备校准有效，维护记录完整</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/equipment-management')">去管理</el-button>
                </div>
              </li>
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.facility_improved" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">设施环境改善</div>
                    <div class="task-desc">根据标准要求改善实验室环境条件</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" @click="$router.push('/facility-management')">去管理</el-button>
                </div>
              </li>
            </ul>

            <div class="quick-actions">
              <div class="action-card" @click="$router.push('/personnel-management')">
                <div class="action-icon">👥</div>
                <div class="action-title">人员管理</div>
                <div class="action-desc">资质、培训、授权</div>
              </div>
              <div class="action-card" @click="$router.push('/equipment-management')">
                <div class="action-icon">🔬</div>
                <div class="action-title">设备管理</div>
                <div class="action-desc">校准、维护、验证</div>
              </div>
              <div class="action-card" @click="$router.push('/reagent-management')">
                <div class="action-icon">🧪</div>
                <div class="action-title">试剂管理</div>
                <div class="action-desc">验收、储存、使用</div>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- Step 3: 文件编写 -->
      <div v-show="currentStep === 3" class="step-content">
        <el-card class="content-card">
          <template #header>
            <div class="card-header-custom">
              <el-icon><Document /></el-icon>
              <el-tag type="primary" class="iso-badge" size="small">Clause 4, 7, 8</el-tag>
              <span>第三步：质量管理体系文件编写</span>
            </div>
          </template>
          <div class="card-body-custom">
            <el-alert type="info" :closable="false" class="info-box">
              <template #title>
                <el-icon><InfoFilled /></el-icon>
                <strong>文件架构</strong>质量手册、程序文件、作业指导书、记录表单。系统已提供标准模板，可直接使用或自定义。
              </template>
            </el-alert>

            <div class="assessment-card">
              <h5><el-icon><FolderOpened /></el-icon> 文件体系构建</h5>
              <p class="mb-3">使用文件体系构建器快速建立完整的文件架构，包含CNAS-CL02:2023要求的全部文件。</p>
              <el-button type="primary" @click="$router.push('/document-hierarchy')">
                <el-icon><FolderAdd /></el-icon> 打开文件体系构建器
              </el-button>
            </div>

            <h5 class="mt-4 mb-3">核心文件清单</h5>
            <ul class="task-list">
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.quality_manual" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">质量手册</div>
                    <div class="task-desc">阐述质量方针、目标和管理体系范围</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/document-hierarchy')">去编辑</el-button>
                </div>
              </li>
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.procedures" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">程序文件</div>
                    <div class="task-desc">覆盖标准要求的全部程序（至少18个）</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/document-hierarchy')">去编辑</el-button>
                </div>
              </li>
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.sop" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">作业指导书</div>
                    <div class="task-desc">检验方法、设备操作、质控程序等</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/document/sop')">去管理</el-button>
                </div>
              </li>
              <li class="task-item optional">
                <el-checkbox v-model="taskStatus.records" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">记录表单</div>
                    <div class="task-desc">各类记录表单设计和发布</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/document-management')">去管理</el-button>
                </div>
              </li>
            </ul>

            <div class="quick-actions">
              <div class="action-card" @click="$router.push('/document-hierarchy')">
                <div class="action-icon">📁</div>
                <div class="action-title">文件体系</div>
                <div class="action-desc">构建文件架构</div>
              </div>
              <div class="action-card" @click="$router.push('/document/sop')">
                <div class="action-icon">📄</div>
                <div class="action-title">SOP管理</div>
                <div class="action-desc">作业指导书</div>
              </div>
              <div class="action-card" @click="$router.push('/document-management')">
                <div class="action-icon">📝</div>
                <div class="action-title">文件管理</div>
                <div class="action-desc">文档和记录</div>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- Step 4: 体系实施 -->
      <div v-show="currentStep === 4" class="step-content">
        <el-card class="content-card">
          <template #header>
            <div class="card-header-custom">
              <el-icon><VideoPlay /></el-icon>
              <el-tag type="primary" class="iso-badge" size="small">Clause 7</el-tag>
              <span>第四步：体系实施与运行</span>
            </div>
          </template>
          <div class="card-body-custom">
            <el-alert type="success" :closable="false" class="success-box">
              <template #title>
                <el-icon><CircleCheckFilled /></el-icon>
                <strong>实施阶段</strong>文件发布后，按照体系要求运行至少3个月，收集运行证据。
              </template>
            </el-alert>

            <h5 class="mb-3">检验过程管理</h5>
            <ul class="task-list">
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.specimen_process" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">标本全流程管理</div>
                    <div class="task-desc">建立从采集到报告的全流程管理</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/specimen-management')">去管理</el-button>
                </div>
              </li>
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.processing_tracking" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">组织处理跟踪</div>
                    <div class="task-desc">制片、染色、诊断全流程跟踪</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/processing-tracking')">去跟踪</el-button>
                </div>
              </li>
              <li class="task-item optional">
                <el-checkbox v-model="taskStatus.pathology_report" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">病理诊断报告</div>
                    <div class="task-desc">三级审核流程建立和运行</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/pathology-report')">去管理</el-button>
                </div>
              </li>
            </ul>

            <h5 class="mt-4 mb-3">质量控制</h5>
            <ul class="task-list">
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.iqc" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">室内质控(IQC)</div>
                    <div class="task-desc">建立质控程序，绘制质控图</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" @click="$router.push('/qc-management')">去设置</el-button>
                </div>
              </li>
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.eqa" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">室间质评(EQA)</div>
                    <div class="task-desc">参加卫生部临检中心室间质评</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" @click="$router.push('/eqa-management')">去管理</el-button>
                </div>
              </li>
            </ul>

            <div class="quick-actions">
              <div class="action-card" @click="$router.push('/specimen-management')">
                <div class="action-icon">📋</div>
                <div class="action-title">标本管理</div>
                <div class="action-desc">登记与接收</div>
              </div>
              <div class="action-card" @click="$router.push('/processing-tracking')">
                <div class="action-icon">⚗️</div>
                <div class="action-title">处理跟踪</div>
                <div class="action-desc">制片染色流程</div>
              </div>
              <div class="action-card" @click="$router.push('/pathology-report')">
                <div class="action-icon">🔍</div>
                <div class="action-title">病理报告</div>
                <div class="action-desc">三级审核</div>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- Step 5: 内部审核 -->
      <div v-show="currentStep === 5" class="step-content">
        <el-card class="content-card">
          <template #header>
            <div class="card-header-custom">
              <el-icon><Search /></el-icon>
              <el-tag type="primary" class="iso-badge" size="small">Clause 8.8</el-tag>
              <span>第五步：内部审核</span>
            </div>
          </template>
          <div class="card-body-custom">
            <el-alert type="info" :closable="false" class="info-box">
              <template #title>
                <el-icon><InfoFilled /></el-icon>
                <strong>审核要求</strong>体系运行至少3个月后，进行完整的内部审核，验证体系符合性和有效性。
              </template>
            </el-alert>

            <ul class="task-list">
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.audit_plan" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">制定审核计划</div>
                    <div class="task-desc">年度审核计划，明确审核范围、准则和方法</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" @click="$router.push('/document/sop')">去制定</el-button>
                </div>
              </li>
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.audit_checklist" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">编制检查表</div>
                    <div class="task-desc">基于CNAS-CL02:2023条款编制审核检查表</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" @click="$router.push('/document-management')">去编辑</el-button>
                </div>
              </li>
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.audit_execute" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">实施内部审核</div>
                    <div class="task-desc">按计划进行现场审核，记录发现</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/internal-audit-management')">去执行</el-button>
                </div>
              </li>
              <li class="task-item optional">
                <el-checkbox v-model="taskStatus.nc_handling" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">不符合项整改</div>
                    <div class="task-desc">对发现的不符合项进行整改和验证</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/nonconformity-management')">去处理</el-button>
                </div>
              </li>
            </ul>

            <div class="quick-actions">
              <div class="action-card" @click="$router.push('/internal-audit-management')">
                <div class="action-icon">🔍</div>
                <div class="action-title">内部审核</div>
                <div class="action-desc">计划与执行</div>
              </div>
              <div class="action-card" @click="$router.push('/nonconformity-management')">
                <div class="action-icon">⚠️</div>
                <div class="action-title">不符合项</div>
                <div class="action-desc">整改与跟踪</div>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- Step 6: 管理评审 -->
      <div v-show="currentStep === 6" class="step-content">
        <el-card class="content-card">
          <template #header>
            <div class="card-header-custom">
              <el-icon><DataAnalysis /></el-icon>
              <el-tag type="primary" class="iso-badge" size="small">Clause 8.9</el-tag>
              <span>第六步：管理评审</span>
            </div>
          </template>
          <div class="card-body-custom">
            <el-alert type="info" :closable="false" class="info-box">
              <template #title>
                <el-icon><InfoFilled /></el-icon>
                <strong>评审时机</strong>内部审核完成后，由实验室主任主持管理评审，确保体系的持续适宜性、充分性和有效性。
              </template>
            </el-alert>

            <ul class="task-list">
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.review_input" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">准备评审输入</div>
                    <div class="task-desc">收集内外部审核结果、客户反馈、质控数据等</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" @click="$router.push('/management-review-management')">去准备</el-button>
                </div>
              </li>
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.review_meeting" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">召开管理评审会议</div>
                    <div class="task-desc">讨论体系运行情况，识别改进机会</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/management-review-management')">去管理</el-button>
                </div>
              </li>
              <li class="task-item optional">
                <el-checkbox v-model="taskStatus.review_output" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">制定改进措施</div>
                    <div class="task-desc">根据评审结果制定改进计划和资源需求</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="$router.push('/continuous-improvement-management')">去制定</el-button>
                </div>
              </li>
            </ul>

            <div class="quick-actions">
              <div class="action-card" @click="$router.push('/management-review-management')">
                <div class="action-icon">📋</div>
                <div class="action-title">管理评审</div>
                <div class="action-desc">会议与记录</div>
              </div>
              <div class="action-card" @click="$router.push('/continuous-improvement-management')">
                <div class="action-icon">📈</div>
                <div class="action-title">持续改进</div>
                <div class="action-desc">改进计划跟踪</div>
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- Step 7: 认可申请 -->
      <div v-show="currentStep === 7" class="step-content">
        <el-card class="content-card">
          <template #header>
            <div class="card-header-custom">
              <el-icon><Trophy /></el-icon>
              <el-tag type="primary" class="iso-badge" size="small">全过程</el-tag>
              <span>第七步：认可申请与现场评审</span>
            </div>
          </template>
          <div class="card-body-custom">
            <el-alert type="success" :closable="false" class="success-box">
              <template #title>
                <el-icon><CircleCheckFilled /></el-icon>
                <strong>恭喜</strong>您已完成体系建立的全部准备工作，现在可以申请CNAS-CL02:2023认可了！
              </template>
            </el-alert>

            <h5 class="mb-3">申请流程</h5>
            <ul class="task-list">
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.application" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">提交认可申请</div>
                    <div class="task-desc">向CNAS提交认可申请，支付申请费用</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button type="primary" size="small" @click="openCNAS">访问CNAS</el-button>
                </div>
              </li>
              <li class="task-item recommended">
                <el-checkbox v-model="taskStatus.document_review" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">文件评审</div>
                    <div class="task-desc">CNAS对提交的文件进行评审，可能提出问题清单</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" disabled>等待评审</el-button>
                </div>
              </li>
              <li class="task-item required">
                <el-checkbox v-model="taskStatus.onsite_audit" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">现场评审</div>
                    <div class="task-desc">评审组进行现场评审，包括现场试验、人员考核等</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" disabled>等待评审</el-button>
                </div>
              </li>
              <li class="task-item optional">
                <el-checkbox v-model="taskStatus.certification" class="task-checkbox" @change="updateProgress">
                  <div class="task-content">
                    <div class="task-title">获得认可证书</div>
                    <div class="task-desc">整改完成后，获得CNAS-CL02:2023认可证书</div>
                  </div>
                </el-checkbox>
                <div class="task-action">
                  <el-button size="small" disabled>等待发证</el-button>
                </div>
              </li>
            </ul>

            <h5 class="mt-4 mb-3">申请资料清单</h5>
            <el-alert type="info" :closable="false">
              <ul class="mb-0">
                <li>法律地位证明文件（医疗机构执业许可证）</li>
                <li>质量手册和程序文件</li>
                <li>内部审核报告</li>
                <li>管理评审报告</li>
                <li>人员资质证明</li>
                <li>设备校准证书</li>
                <li>质控记录（至少6个月）</li>
                <li>室间质评结果</li>
              </ul>
            </el-alert>

            <div class="text-center mt-4">
              <el-button type="success" size="large" @click="exportProgress">
                <el-icon><Download /></el-icon> 导出体系建立报告
              </el-button>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 导航按钮 -->
      <div class="wizard-nav">
        <el-button :disabled="currentStep === 1" @click="prevStep">
          <el-icon><ArrowLeft /></el-icon> 上一步
        </el-button>
        <el-button type="primary" @click="nextStep">
          {{ currentStep === totalSteps ? '完成' : '下一步' }}
          <el-icon v-if="currentStep !== totalSteps"><ArrowRight /></el-icon>
          <el-icon v-else><Check /></el-icon>
        </el-button>
      </div>
    </div>
    </div>

    <!-- 实施计划对话框 -->
    <el-dialog v-model="planDialogVisible" title="CNAS-CL02:2023 实施计划" width="700px">
      <el-table :data="planData" size="small">
        <el-table-column prop="progress" label="阶段" width="80">
          <template #default="{ row }">
            <span>{{ row.step <= currentStep ? '✅' : '⏳' }} 第{{ row.step }}步</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="任务" />
        <el-table-column prop="duration" label="周期" width="100" />
        <el-table-column prop="start" label="开始" width="80" />
        <el-table-column prop="end" label="结束" width="80" />
      </el-table>
    </el-dialog>

    <!-- 检查清单对话框 -->
    <el-dialog v-model="checklistDialogVisible" :title="`第${currentStep}步检查清单`" width="500px">
      <div class="checklist-content">
        <el-checkbox-group v-model="checklistStatus">
          <div v-for="(item, index) in currentChecklist" :key="index" class="checklist-item">
            <el-checkbox :label="item">{{ item }}</el-checkbox>
          </div>
        </el-checkbox-group>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, DocumentChecked, InfoFilled, Check, FolderOpened, Promotion } from '@element-plus/icons-vue'

// 步骤定义
interface WizardStep {
  stepId: number;
  stepName: string;
  description: string;
  status: string;
  completionRate: number;
  requirements: string[];
  tasks: WizardTask[];
}

interface WizardTask {
  taskId: string;
  taskName: string;
  required: boolean;
  completed: boolean;
}

// 默认步骤数据
const defaultWizardSteps: WizardStep[] = [
  {
    stepId: 1,
    stepName: '现状评估',
    description: '进行全面的现状评估，了解实验室与CNAS-CL02:2023标准的差距',
    status: 'in_progress',
    completionRate: 0,
    requirements: ['Clause 4-8'],
    tasks: [
      { taskId: 'assessment_created', taskName: '创建评估项目', required: true, completed: false },
      { taskId: 'resources_collected', taskName: '收集资源信息', required: true, completed: false },
      { taskId: 'gap_analysis', taskName: '完成差距评估', required: true, completed: false }
    ]
  },
  {
    stepId: 2,
    stepName: '资源准备',
    description: '根据差距评估结果，补充和完善人员、设备、设施等资源',
    status: 'pending',
    completionRate: 0,
    requirements: ['Clause 6'],
    tasks: [
      { taskId: 'personnel_complete', taskName: '完善人员信息', required: true, completed: false },
      { taskId: 'training_plan', taskName: '制定培训计划', required: true, completed: false },
      { taskId: 'equipment_calibrated', taskName: '设备校准与维护', required: true, completed: false },
      { taskId: 'facility_improved', taskName: '设施环境改善', required: false, completed: false }
    ]
  },
  {
    stepId: 3,
    stepName: '文件编写',
    description: '建立质量管理体系文件，包括质量手册、程序文件、作业指导书等',
    status: 'pending',
    completionRate: 0,
    requirements: ['Clause 4', 'Clause 7', 'Clause 8'],
    tasks: [
      { taskId: 'quality_manual', taskName: '质量手册', required: true, completed: false },
      { taskId: 'procedures', taskName: '程序文件', required: true, completed: false },
      { taskId: 'sop', taskName: '作业指导书', required: true, completed: false },
      { taskId: 'records', taskName: '记录表单', required: true, completed: false }
    ]
  },
  {
    stepId: 4,
    stepName: '体系实施',
    description: '文件发布后，按照体系要求运行至少3个月，收集运行证据',
    status: 'pending',
    completionRate: 0,
    requirements: ['Clause 7'],
    tasks: [
      { taskId: 'specimen_process', taskName: '标本全流程管理', required: true, completed: false },
      { taskId: 'processing_tracking', taskName: '组织处理跟踪', required: true, completed: false },
      { taskId: 'pathology_report', taskName: '病理诊断报告', required: true, completed: false },
      { taskId: 'iqc', taskName: '室内质控(IQC)', required: true, completed: false },
      { taskId: 'eqa', taskName: '室间质评(EQA)', required: true, completed: false }
    ]
  },
  {
    stepId: 5,
    stepName: '内部审核',
    description: '体系运行至少3个月后，进行完整的内部审核',
    status: 'pending',
    completionRate: 0,
    requirements: ['Clause 8.8'],
    tasks: [
      { taskId: 'audit_plan', taskName: '制定审核计划', required: true, completed: false },
      { taskId: 'audit_checklist', taskName: '编制检查表', required: true, completed: false },
      { taskId: 'audit_execute', taskName: '实施内部审核', required: true, completed: false },
      { taskId: 'nc_handling', taskName: '不符合项整改', required: true, completed: false }
    ]
  },
  {
    stepId: 6,
    stepName: '管理评审',
    description: '内部审核完成后，由实验室主任主持管理评审',
    status: 'pending',
    completionRate: 0,
    requirements: ['Clause 8.9'],
    tasks: [
      { taskId: 'review_input', taskName: '准备评审输入', required: true, completed: false },
      { taskId: 'review_meeting', taskName: '召开管理评审会议', required: true, completed: false },
      { taskId: 'review_output', taskName: '制定改进措施', required: true, completed: false }
    ]
  },
  {
    stepId: 7,
    stepName: '认可申请',
    description: '完成体系建立的全部准备工作，申请CNAS-CL02:2023认可',
    status: 'pending',
    completionRate: 0,
    requirements: ['全过程'],
    tasks: [
      { taskId: 'application', taskName: '提交认可申请', required: true, completed: false },
      { taskId: 'document_review', taskName: '文件评审', required: true, completed: false },
      { taskId: 'onsite_audit', taskName: '现场评审', required: true, completed: false },
      { taskId: 'certification', taskName: '获得认可证书', required: true, completed: false }
    ]
  }
];

// 检查清单数据
const checklists: Record<number, string[]> = {
  1: ['完成组织架构评估', '完成人员资质评估', '完成设备设施评估', '完成检测方法评估', '识别差距并形成报告'],
  2: ['人员招聘/调配完成', '人员培训计划制定', '设备校准完成', '设施环境改造完成', '信息系统配置完成'],
  3: ['质量手册发布', '程序文件编写完成', '作业指导书编写完成', '记录表单设计完成', '文件培训完成'],
  4: ['体系文件试运行', '室内质控计划实施', '室间质评计划实施', '不符合项纠正', '持续改进机制建立'],
  5: ['内审计划批准', '内审员培训完成', '内审实施完成', '内审报告编制', '不符合项关闭'],
  6: ['管评输入准备', '管理评审会议召开', '管评决议形成', '改进措施落实', '体系文件更新'],
  7: ['申请材料准备', '认可机构申请提交', '文审资料准备', '现场评审准备', '整改完成']
};

// 响应式数据
const currentStep = ref(1);
const totalSteps = 7;
const steps = ref<WizardStep[]>(JSON.parse(JSON.stringify(defaultWizardSteps)));
const taskStatus = ref<Record<string, boolean>>({});
const planDialogVisible = ref(false);
const checklistDialogVisible = ref(false);
const checklistStatus = ref<string[]>([]);

// 进度条颜色
const progressColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 }
];

// 实施计划数据
const planData = [
  { step: 1, name: '现状评估', duration: '2周', start: '第1周', end: '第2周' },
  { step: 2, name: '资源配置', duration: '4周', start: '第3周', end: '第6周' },
  { step: 3, name: '文件编写', duration: '6周', start: '第7周', end: '第12周' },
  { step: 4, name: '体系实施', duration: '8周', start: '第13周', end: '第20周' },
  { step: 5, name: '内部审核', duration: '2周', start: '第21周', end: '第22周' },
  { step: 6, name: '管理评审', duration: '1周', start: '第23周', end: '第23周' },
  { step: 7, name: '认可申请', duration: '4周', start: '第24周', end: '第27周' }
];

// 计算属性
const totalProgress = computed(() => {
  const totalTasks = steps.value.reduce((sum, step) => sum + step.tasks.length, 0);
  const completedCount = Object.values(taskStatus.value).filter(v => v).length;
  return totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
});

const currentChecklist = computed(() => {
  return checklists[currentStep.value] || [];
});

// 方法
const goToStep = (step: number) => {
  currentStep.value = step;
  saveCurrentStep();
};

const nextStep = () => {
  if (currentStep.value < totalSteps) {
    currentStep.value++;
    saveCurrentStep();
  } else {
    ElMessage.success('恭喜完成全部步骤！');
  }
};

const prevStep = () => {
  if (currentStep.value > 1) {
    currentStep.value--;
    saveCurrentStep();
  }
};

const updateProgress = () => {
  // 自动保存进度
  debouncedSave();
};

let saveTimeout: ReturnType<typeof setTimeout> | null = null;

const debouncedSave = () => {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveProgress, 300);
};

const saveProgress = async () => {
  try {
    const progress = {
      currentStep: currentStep.value,
      tasks: taskStatus.value,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem('iso15189_wizard_progress', JSON.stringify(progress));
    
    // 同步更新步骤状态
    updateStepStatus();
    
    ElMessage.success('进度已保存！');
  } catch (error) {
    console.error('保存进度失败:', error);
  }
};

const saveCurrentStep = () => {
  try {
    const saved = localStorage.getItem('iso15189_wizard_progress');
    const progress = saved ? JSON.parse(saved) : {};
    progress.currentStep = currentStep.value;
    localStorage.setItem('iso15189_wizard_progress', JSON.stringify(progress));
  } catch (e) {
    console.warn('保存进度失败:', e);
  }
};

const updateStepStatus = () => {
  steps.value.forEach(step => {
    const stepTasks = step.tasks.map(t => t.taskId);
    const completedInStep = stepTasks.filter(tid => taskStatus.value[tid]);
    step.completionRate = Math.round((completedInStep.length / step.tasks.length) * 100);
    
    if (step.completionRate === 100) {
      step.status = 'completed';
    } else if (step.completionRate > 0) {
      step.status = 'in_progress';
    } else {
      step.status = 'pending';
    }
    
    // 更新任务完成状态
    step.tasks.forEach(task => {
      task.completed = taskStatus.value[task.taskId] || false;
    });
  });
};

const loadProgress = () => {
  try {
    const saved = localStorage.getItem('iso15189_wizard_progress');
    if (saved) {
      const progress = JSON.parse(saved);
      currentStep.value = progress.currentStep || 1;
      if (progress.tasks) {
        taskStatus.value = progress.tasks;
      }
    }
    updateStepStatus();
  } catch (error) {
    console.error('加载进度失败:', error);
  }
};

const generatePlan = () => {
  planDialogVisible.value = true;
};

const showChecklist = () => {
  checklistDialogVisible.value = true;
};

const exportProgress = () => {
  const completedTasks: string[] = [];
  steps.value.forEach(step => {
    step.tasks.forEach(task => {
      if (taskStatus.value[task.taskId]) {
        completedTasks.push(task.taskName);
      }
    });
  });
  
  const report = {
    title: 'CNAS-CL02:2023体系建立进度报告',
    date: new Date().toLocaleString('zh-CN'),
    progress: totalProgress.value + '%',
    completedTasks,
    nextSteps: getNextSteps(),
    detailedProgress: steps.value.map(step => ({
      stepId: step.stepId,
      stepName: step.stepName,
      status: step.status,
      completionRate: step.completionRate + '%',
      requirements: step.requirements,
      tasks: step.tasks.map(t => ({
        taskName: t.taskName,
        completed: taskStatus.value[t.taskId] || false,
        required: t.required
      }))
    }))
  };
  
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ISO15189进度报告_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

const getNextSteps = () => {
  const nextSteps: string[] = [];
  for (const step of steps.value) {
    for (const task of step.tasks) {
      if (!taskStatus.value[task.taskId] && nextSteps.length < 3) {
        nextSteps.push(task.taskName);
      }
    }
  }
  return nextSteps;
};

const resetProgress = async () => {
  try {
    await ElMessageBox.confirm('确定要重置所有进度吗？此操作不可恢复。', '确认重置', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    
    localStorage.removeItem('iso15189_wizard_progress');
    taskStatus.value = {};
    currentStep.value = 1;
    steps.value = JSON.parse(JSON.stringify(defaultWizardSteps));
    ElMessage.success('进度已重置');
  } catch {
    // 用户取消
  }
};

const printReport = () => {
  window.print();
};

const openCNAS = () => {
  window.open('https://www.cnas.org.cn', '_blank');
};

// 监听taskStatus变化
watch(taskStatus, () => {
  updateStepStatus();
}, { deep: true });

// 生命周期
onMounted(() => {
  loadProgress();
});
</script>

<style scoped lang="scss">
// 新科技风格配色 - 医疗蓝主题
$sky-primary: #0077b6;
$sky-secondary: #00b4d8;
$sky-light: #e0f2fe;
$sky-bg: #f0f5f9;

// 颜色变量
$primary-color: #0077b6;
$secondary-color: #00b4d8;
$success-color: #00b894;
$warning-color: #f59e0b;
$danger-color: #ef4444;

// 文字配色体系 - 优化对比度和层次感
$text-primary: #0f172a;      // 主标题 - 深色提高对比
$text-secondary: #334155;    // 次标题/正文 - slate-700
$text-body: #475569;         // 正文内容 - slate-600
$text-muted: #64748b;        // 辅助文字 - slate-500
$text-hint: #94a3b8;         // 提示文字 - slate-400

// 字体大小体系
$font-size-xs: 0.75rem;      // 12px - 标签/时间
$font-size-sm: 0.8125rem;    // 13px - 辅助文字
$font-size-base: 0.9375rem;  // 15px - 正文
$font-size-lg: 1.0625rem;    // 17px - 小标题
$font-size-xl: 1.25rem;      // 20px - 卡片标题
$font-size-2xl: 1.5rem;      // 24px - 页面标题

// 页面根容器
.wizard-page {
  min-height: 100%;
  background: $sky-bg;
}

// 页面头部 - 新科技风格医疗蓝
.page-header {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  color: white;
  padding: 1.75rem 2.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(0, 119, 182, 0.25);

  h3 {
    font-weight: 700;
    color: white;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: $font-size-2xl;
    letter-spacing: -0.01em;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  p {
    margin: 0.5rem 0 0 0;
    color: rgba(255, 255, 255, 0.92);
    font-size: $font-size-base;
    font-weight: 400;
    letter-spacing: 0.01em;
  }

  // 头部按钮组 - 白色背景
  .header-actions {
    .el-button-group {
      .el-button {
        background: white;
        border-color: white;
        color: #0077b6;
        font-weight: 500;
        
        &:hover {
          background: #f0f5f9;
          border-color: #f0f5f9;
        }
        
        &.el-button--danger {
          background: white;
          border-color: white;
          color: #ef4444;
          
          &:hover {
            background: #fef2f2;
            border-color: #fef2f2;
          }
        }
      }
    }
  }
}

.text-white {
  color: white;
}

.me-2 {
  margin-right: 0.5rem;
}

.mb-0 {
  margin-bottom: 0;
}

.mt-4 {
  margin-top: 1.5rem;
}

.mb-3 {
  margin-bottom: 1rem;
}

// 内容区域 - 新科技风格背景
.page-content {
  background: #f0f5f9;
  padding: 2rem 2.5rem;
  min-height: calc(100vh - 200px);
}

// 向导容器
.wizard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
}

// 进度区域 - 新科技风格
.progress-section {
  background: white;
  border: 1px solid rgba(0, 119, 182, 0.08);
  border-radius: 16px;
  padding: 1.75rem 2rem;
  box-shadow: 0 4px 20px rgba(0, 119, 182, 0.06);
  margin-bottom: 2rem;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 8px 30px rgba(0, 119, 182, 0.1);
  }
}

.progress-label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
  font-weight: 600;
  font-size: $font-size-base;
  color: $text-secondary;
  
  span:last-child {
    color: $primary-color;
    font-weight: 700;
    font-size: $font-size-lg;
  }
}

// 步骤指示器 - 新科技风格
.step-indicator {
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
  position: relative;
  padding: 1.25rem 2.5rem;
  background: white;
  border: 1px solid rgba(0, 119, 182, 0.08);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 119, 182, 0.06);
}

.step-line {
  position: absolute;
  top: 35px;
  left: 8%;
  right: 8%;
  height: 3px;
  background: #e0e7ee;
  z-index: 0;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
  cursor: pointer;
  flex: 1;

  &.active {
    .step-number {
      background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
      border-color: #0077b6;
      color: white;
      box-shadow: 0 4px 15px rgba(0, 119, 182, 0.4);
    }

    .step-label {
      color: #0077b6;
      font-weight: bold;
    }
  }

  &.completed {
    .step-number {
      background: $success-color;
      border-color: $success-color;
      color: white;
    }
  }
}

.step-number {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #fff;
  border: 2.5px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: $font-size-base;
  color: $text-hint;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.step-label {
  margin-top: 12px;
  font-size: $font-size-sm;
  color: $text-muted;
  text-align: center;
  font-weight: 500;
  max-width: 85px;
  line-height: 1.4;
  letter-spacing: 0.01em;
}

// 内容卡片 - 新科技风格
.content-card {
  background: white;
  border: 1px solid rgba(0, 119, 182, 0.08);
  border-radius: 18px;
  margin-bottom: 2rem;
  overflow: visible;
  box-shadow: 0 4px 24px rgba(0, 119, 182, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  
  &:hover {
    box-shadow: 0 8px 32px rgba(0, 119, 182, 0.1);
    transform: translateY(-2px);
  }
  
  :deep(.el-card__header) {
    padding: 1.25rem 2rem;
    border-bottom: 1px solid rgba(0, 119, 182, 0.06);
  }
}

.card-header-custom {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  font-weight: 700;
  color: $text-primary;
  font-size: $font-size-xl;
  letter-spacing: -0.01em;
  
  .el-icon {
    font-size: 1.25rem;
    color: $primary-color;
  }
}

.card-body-custom {
  padding: 2rem;
  
  h5 {
    font-size: $font-size-lg;
    font-weight: 600;
    color: $text-secondary;
    margin-bottom: 1rem;
    letter-spacing: -0.01em;
  }
}

// ISO 条款标签 - 新科技风格
.iso-badge {
  margin-right: 10px;
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0.25rem 0.625rem;
  font-weight: 600;
  font-size: $font-size-xs;
  letter-spacing: 0.02em;
}

// 提示框 - 新科技风格
.info-box {
  margin-bottom: 1.75rem;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-radius: 14px;
  border: 1px solid rgba(14, 165, 233, 0.2);
  padding: 1.25rem 1.75rem;
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba(0, 119, 182, 0.35);
    box-shadow: 0 4px 15px rgba(0, 119, 182, 0.1);
    transform: translateY(-2px);
  }

  :deep(.el-alert__title) {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    color: #0369a1;
    font-size: $font-size-base;
    font-weight: 500;
    line-height: 1.6;
  }
}

.warning-box {
  margin-bottom: 1.75rem;
  background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
  border-radius: 14px;
  border: 1px solid rgba(245, 158, 11, 0.25);
  padding: 1.25rem 1.75rem;
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba(245, 158, 11, 0.4);
    box-shadow: 0 4px 15px rgba(245, 158, 11, 0.1);
    transform: translateY(-2px);
  }

  :deep(.el-alert__title) {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    color: #92400e;
    font-size: $font-size-base;
    font-weight: 500;
    line-height: 1.6;
  }
}

.success-box {
  margin-bottom: 1.75rem;
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
  border-radius: 14px;
  border: 1px solid rgba(16, 185, 129, 0.2);
  padding: 1.25rem 1.75rem;
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba(16, 185, 129, 0.35);
    box-shadow: 0 4px 15px rgba(16, 185, 129, 0.1);
    transform: translateY(-2px);
  }

  :deep(.el-alert__title) {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    color: #065f46;
    font-size: $font-size-base;
    font-weight: 500;
    line-height: 1.6;
  }
}

// 评估卡片 - 新科技风格
.assessment-card {
  background: linear-gradient(135deg, #0077b6 0%, #00b4d8 100%);
  color: white;
  border-radius: 16px;
  padding: 1.75rem 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 119, 182, 0.3);

  h5 {
    margin-bottom: 0.75rem;
    display: flex;
    align-items: center;
    gap: 0.625rem;
    font-size: $font-size-lg;
    font-weight: 600;
    letter-spacing: -0.01em;
  }

  p {
    font-size: $font-size-base;
    line-height: 1.6;
    opacity: 0.95;
    margin-bottom: 1.25rem;
  }
}

.assessment-buttons {
  display: flex;
  gap: 12px;
}

// 任务列表 - 新科技风格
.task-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.task-item {
  display: flex;
  align-items: flex-start;
  padding: 1.25rem 1.5rem;
  margin-bottom: 1rem;
  background: white;
  border-radius: 14px;
  border: 1px solid rgba(0, 119, 182, 0.1);
  box-shadow: 0 2px 12px rgba(0, 119, 182, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 4px;
    background: $primary-color;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:hover {
    border-color: rgba(0, 119, 182, 0.25);
    box-shadow: 0 8px 24px rgba(0, 119, 182, 0.12);
    transform: translateY(-2px);
    
    &::before {
      opacity: 1;
    }
  }

  &.required {
    border-color: rgba(239, 68, 68, 0.35);
    background: linear-gradient(135deg, #fef2f2 0%, #fff9f9 100%);
    box-shadow: 0 2px 12px rgba(239, 68, 68, 0.08);
    
    &::before {
      background: #ef4444;
      opacity: 1;
    }
    
    &:hover {
      border-color: rgba(239, 68, 68, 0.5);
      box-shadow: 0 8px 24px rgba(239, 68, 68, 0.15);
    }
    
    .task-title {
      color: #991b1b;
    }
  }

  &.recommended {
    border-color: rgba(245, 158, 11, 0.35);
    background: linear-gradient(135deg, #fffbeb 0%, #fffdf5 100%);
    box-shadow: 0 2px 12px rgba(245, 158, 11, 0.08);
    
    &::before {
      background: #f59e0b;
      opacity: 1;
    }
    
    &:hover {
      border-color: rgba(245, 158, 11, 0.5);
      box-shadow: 0 8px 24px rgba(245, 158, 11, 0.15);
    }
    
    .task-title {
      color: #92400e;
    }
  }

  &.optional {
    border-color: rgba(16, 185, 129, 0.35);
    background: linear-gradient(135deg, #ecfdf5 0%, #f5fdf9 100%);
    box-shadow: 0 2px 12px rgba(16, 185, 129, 0.08);
    
    &::before {
      background: #10b981;
      opacity: 1;
    }
    
    &:hover {
      border-color: rgba(16, 185, 129, 0.5);
      box-shadow: 0 8px 24px rgba(16, 185, 129, 0.15);
    }
    
    .task-title {
      color: #065f46;
    }
  }
}

.task-checkbox {
  margin-right: 1rem;
  margin-top: 2px;

  :deep(.el-checkbox__label) {
    display: flex;
    flex: 1;
    padding-left: 0;
  }
}

.task-content {
  flex: 1;
  padding-left: 0.5rem;
}

.task-title {
  font-weight: 700;
  margin-bottom: 0.5rem;
  color: $text-secondary;
  font-size: $font-size-lg;
  letter-spacing: -0.01em;
}

.task-desc {
  font-size: $font-size-base;
  color: $text-body;
  line-height: 1.6;
  margin-bottom: 0.5rem;
}

.task-meta {
  display: flex;
  gap: 1.25rem;
  margin-top: 0.625rem;
  font-size: $font-size-xs;
  color: $text-hint;
  font-weight: 500;

  span {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    
    .el-icon {
      font-size: 0.875rem;
    }
  }
}

.task-action {
  margin-left: 1rem;
  display: flex;
  align-items: center;
}

// 快捷操作 - 新科技风格
.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.25rem;
  margin-top: 2rem;
}

.action-card {
  background: white;
  border: 1px solid rgba(0, 119, 182, 0.08);
  border-radius: 16px;
  padding: 1.75rem 1.25rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.35s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    border-color: rgba(0, 119, 182, 0.25);
    transform: translateY(-4px);
    box-shadow: 0 8px 28px rgba(0, 119, 182, 0.12);
  }
}

.action-icon {
  font-size: 2rem;
  margin-bottom: 0.75rem;
  color: $primary-color;
}

.action-title {
  font-weight: 600;
  margin-bottom: 0.375rem;
  color: $text-secondary;
  font-size: $font-size-base;
}

.action-desc {
  font-size: $font-size-xs;
  color: $text-hint;
  line-height: 1.4;
}

// 导航按钮 - 新科技风格
.wizard-nav {
  display: flex;
  justify-content: space-between;
  margin-top: 2.5rem;
  padding-top: 1.75rem;
  border-top: 1px solid rgba(0, 119, 182, 0.1);
  
  .el-button {
    padding: 0.625rem 1.75rem;
    font-weight: 500;
    font-size: $font-size-base;
  }
}

// 检查清单
.checklist-content {
  .checklist-item {
    margin-bottom: 0.75rem;
  }
}

// 文本居中
.text-center {
  text-align: center;
}

// 响应式
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;

    .header-actions {
      width: 100%;
      overflow-x: auto;
    }
  }

  .step-indicator {
    flex-wrap: wrap;
    gap: 1rem;

    .step-line {
      display: none;
    }
  }

  .step {
    flex: 0 0 30%;
  }

  .quick-actions {
    grid-template-columns: 1fr;
  }

  .wizard-container {
    padding: 1rem;
  }
}

// Element Plus 按钮主题覆盖 - 新科技风格医疗蓝
:deep(.el-button--primary) {
  background-color: #0077b6;
  border-color: #0077b6;

  &:hover,
  &:focus {
    background-color: #00b4d8;
    border-color: #00b4d8;
  }

  &:active {
    background-color: #005a8c;
    border-color: #005a8c;
  }
}

:deep(.el-button--primary.is-plain) {
  background-color: #f0f9ff;
  border-color: #0077b6;
  color: #0077b6;

  &:hover,
  &:focus {
    background-color: #0077b6;
    border-color: #0077b6;
    color: white;
  }
}

:deep(.el-tag--primary) {
  background-color: #f0f9ff;
  border-color: #bae6fd;
  color: #0077b6;
}

// 打印样式
@media print {
  .page-header,
  .wizard-nav,
  .header-actions {
    display: none;
  }

  .step-content {
    display: block !important;
  }
}
</style>
