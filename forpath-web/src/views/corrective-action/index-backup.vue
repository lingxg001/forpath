<template>
  <div class="corrective-action-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><FirstAidKit /></el-icon> 纠正措施</h3>
        <p>CNAS-CL02:2023 Clause 8.7 纠正措施</p>
      </div>
      <div class="header-actions">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增纠正措施
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><Collection /></el-icon>
            <div>
              <strong>8.7 纠正措施</strong> 当发生不符合或风险时，实验室应采取纠正措施消除原因，防止再发生
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 纠正措施控制程序、不符合工作控制程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statistics.total }}</div>
            <div class="stat-label">措施总数</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.inProgress }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statistics.pendingVerification }}</div>
            <div class="stat-label">待验证</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签页 -->
      <el-tabs v-model="activeTab" class="nav-tabs-custom" type="border-card">
        <!-- 措施列表 -->
        <el-tab-pane name="actionList">
          <template #label>
            <span><el-icon><List /></el-icon> 措施列表</span>
          </template>
          
          <!-- 搜索筛选 -->
          <div class="filter-section mb-3">
            <el-row :gutter="12">
              <el-col :xs="24" :sm="8" :md="6">
                <el-input v-model="searchForm.keyword" placeholder="措施编号/问题描述..." clearable @keyup.enter="searchData">
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :xs="12" :sm="6" :md="4">
                <el-select v-model="searchForm.sourceType" placeholder="来源类型" clearable @change="searchData">
                  <el-option label="全部来源" value="" />
                  <el-option label="不符合项" value="NONCONFORMITY" />
                  <el-option label="内部审核" value="INTERNAL_AUDIT" />
                  <el-option label="外部审核" value="EXTERNAL_AUDIT" />
                  <el-option label="客户投诉" value="CUSTOMER_COMPLAINT" />
                  <el-option label="管理评审" value="MANAGEMENT_REVIEW" />
                  <el-option label="室间质评" value="EQA" />
                  <el-option label="其他" value="OTHER" />
                </el-select>
              </el-col>
              <el-col :xs="12" :sm="6" :md="4">
                <el-select v-model="searchForm.status" placeholder="状态" clearable @change="searchData">
                  <el-option label="全部状态" value="" />
                  <el-option label="待处理" value="PENDING" />
                  <el-option label="进行中" value="IN_PROGRESS" />
                  <el-option label="待验证" value="VERIFICATION" />
                  <el-option label="已完成" value="COMPLETED" />
                  <el-option label="已关闭" value="CLOSED" />
                </el-select>
              </el-col>
              <el-col :xs="24" :sm="6" :md="6" class="text-end">
                <el-button type="primary" plain @click="searchData">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button type="success" plain @click="exportData">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 措施列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><List /></el-icon> 纠正措施列表</span>
              <span class="text-muted small">共 {{ pagination.total }} 条记录</span>
            </div>
            <el-table :data="actionList" class="table-modern" v-loading="loading" stripe>
              <el-table-column prop="code" label="措施编号" min-width="130">
                <template #default="{ row }">
                  <span class="fw-medium text-primary">{{ row.code }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="sourceType" label="来源" min-width="100">
                <template #default="{ row }">
                  <el-tag :type="getSourceTypeType(row.sourceType)" size="small">
                    {{ getSourceTypeText(row.sourceType) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="problemDescription" label="问题描述" min-width="200" show-overflow-tooltip />
              <el-table-column prop="assignee" label="责任人" min-width="100">
                <template #default="{ row }">
                  <el-tag size="small" type="info">{{ row.assignee?.name || '-' }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="dueDate" label="完成期限" min-width="110" />
              <el-table-column prop="status" label="状态" min-width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
                    {{ getStatusText(row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="verificationResult" label="验证结果" min-width="100">
                <template #default="{ row }">
                  <el-tag v-if="row.verificationResult" :type="getVerificationType(row.verificationResult)" size="small">
                    {{ getVerificationText(row.verificationResult) }}
                  </el-tag>
                  <span v-else class="text-muted">-</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="220">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewDetail(row)">
                    <el-icon><View /></el-icon> 查看
                  </el-button>
                  <el-button size="small" type="success" plain @click="editAction(row)">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button size="small" type="danger" plain @click="deleteAction(row)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="card-footer">
              <el-pagination
                v-model:current-page="pagination.current"
                v-model:page-size="pagination.size"
                :total="pagination.total"
                layout="prev, pager, next, sizes, total"
                :page-sizes="[10, 20, 50]"
                @current-change="handlePageChange"
                @size-change="handleSizeChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 8D方法论 -->
        <el-tab-pane name="eightD">
          <template #label>
            <span><el-icon><Coordinate /></el-icon> 8D方法论</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><Coordinate /></el-icon> 8D 团队导向问题解决方法</span>
              <el-button type="primary" size="small" plain @click="startEightD">
                <el-icon><Plus /></el-icon> 启动8D
              </el-button>
            </div>
            <div class="eight-d-container p-4">
              <el-steps :active="eightDActiveStep" finish-status="success" process-status="process" direction="vertical">
                <el-step title="D0: 应急措施">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">识别问题，采取紧急遏制措施</p>
                      <el-card v-if="eightDActiveStep >= 0" class="step-card mt-2">
                        <el-form :model="eightDForm.d0" label-position="top" size="small">
                          <el-form-item label="症状描述">
                            <el-input v-model="eightDForm.d0.symptom" type="textarea" :rows="2" placeholder="描述问题的症状..." />
                          </el-form-item>
                          <el-form-item label="应急措施">
                            <el-input v-model="eightDForm.d0.containment" type="textarea" :rows="2" placeholder="采取的紧急遏制措施..." />
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </template>
                </el-step>
                <el-step title="D1: 组建团队">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">组建跨部门问题解决团队</p>
                      <el-card v-if="eightDActiveStep >= 1" class="step-card mt-2">
                        <el-form :model="eightDForm.d1" label-position="top" size="small">
                          <el-form-item label="团队负责人">
                            <el-select v-model="eightDForm.d1.leader" placeholder="选择负责人" style="width: 100%">
                              <el-option v-for="user in userList" :key="user.id" :label="user.name" :value="user.id" />
                            </el-select>
                          </el-form-item>
                          <el-form-item label="团队成员">
                            <el-select v-model="eightDForm.d1.members" multiple placeholder="选择团队成员" style="width: 100%">
                              <el-option v-for="user in userList" :key="user.id" :label="user.name" :value="user.id" />
                            </el-select>
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </template>
                </el-step>
                <el-step title="D2: 问题描述">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">使用5W2H方法详细描述问题</p>
                      <el-card v-if="eightDActiveStep >= 2" class="step-card mt-2">
                        <el-form :model="eightDForm.d2" label-position="top" size="small">
                          <el-row :gutter="12">
                            <el-col :span="12">
                              <el-form-item label="What (什么)">
                                <el-input v-model="eightDForm.d2.what" placeholder="发生了什么问题" />
                              </el-form-item>
                            </el-col>
                            <el-col :span="12">
                              <el-form-item label="Where (哪里)">
                                <el-input v-model="eightDForm.d2.where" placeholder="在哪里发生" />
                              </el-form-item>
                            </el-col>
                            <el-col :span="12">
                              <el-form-item label="When (何时)">
                                <el-input v-model="eightDForm.d2.when" placeholder="何时发生" />
                              </el-form-item>
                            </el-col>
                            <el-col :span="12">
                              <el-form-item label="Who (谁)">
                                <el-input v-model="eightDForm.d2.who" placeholder="涉及人员" />
                              </el-form-item>
                            </el-col>
                            <el-col :span="12">
                              <el-form-item label="Why (为什么)">
                                <el-input v-model="eightDForm.d2.why" placeholder="为什么重要" />
                              </el-form-item>
                            </el-col>
                            <el-col :span="12">
                              <el-form-item label="How (如何)">
                                <el-input v-model="eightDForm.d2.how" placeholder="如何发现" />
                              </el-form-item>
                            </el-col>
                            <el-col :span="24">
                              <el-form-item label="How Much (多少)">
                                <el-input v-model="eightDForm.d2.howMuch" placeholder="影响范围/数量" />
                              </el-form-item>
                            </el-col>
                          </el-row>
                        </el-form>
                      </el-card>
                    </div>
                  </template>
                </el-step>
                <el-step title="D3: 临时措施">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">实施临时措施隔离问题</p>
                      <el-card v-if="eightDActiveStep >= 3" class="step-card mt-2">
                        <el-form :model="eightDForm.d3" label-position="top" size="small">
                          <el-form-item label="临时措施描述">
                            <el-input v-model="eightDForm.d3.interimAction" type="textarea" :rows="3" placeholder="描述临时措施..." />
                          </el-form-item>
                          <el-form-item label="实施日期">
                            <el-date-picker v-model="eightDForm.d3.implementationDate" type="date" placeholder="选择日期" style="width: 100%" />
                          </el-form-item>
                          <el-form-item label="有效性验证">
                            <el-input v-model="eightDForm.d3.validation" type="textarea" :rows="2" placeholder="如何验证临时措施有效..." />
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </template>
                </el-step>
                <el-step title="D4: 根本原因">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">使用5Why或鱼骨图分析根本原因</p>
                      <el-card v-if="eightDActiveStep >= 4" class="step-card mt-2">
                        <el-tabs v-model="rootCauseTab" type="border-card" size="small">
                          <el-tab-pane label="5Why分析" name="fiveWhy">
                            <div class="five-why-container">
                              <div v-for="(item, index) in fiveWhyList" :key="index" class="five-why-item">
                                <div class="five-why-number">{{ index + 1 }}</div>
                                <div class="flex-grow-1">
                                  <el-input v-model="fiveWhyList[index]" :placeholder="getFiveWhyPlaceholder(index)" size="small" />
                                </div>
                              </div>
                            </div>
                            <div class="mt-3">
                              <el-form-item label="识别出的根本原因">
                                <el-input v-model="eightDForm.d4.rootCause" type="textarea" :rows="2" placeholder="总结根本原因..." />
                              </el-form-item>
                            </div>
                          </el-tab-pane>
                          <el-tab-pane label="鱼骨图(6M)" name="fishbone">
                            <el-row :gutter="12">
                              <el-col :span="12" v-for="(category, key) in fishboneCategories" :key="key">
                                <div class="fishbone-card">
                                  <div class="fishbone-icon" :class="'bg-' + category.color">
                                    <el-icon><component :is="category.icon" /></el-icon>
                                  </div>
                                  <div class="fishbone-content">
                                    <label>{{ category.label }}</label>
                                    <el-input v-model="fishboneData[key]" type="textarea" :rows="2" size="small" :placeholder="category.placeholder" />
                                  </div>
                                </div>
                              </el-col>
                            </el-row>
                          </el-tab-pane>
                        </el-tabs>
                      </el-card>
                    </div>
                  </template>
                </el-step>
                <el-step title="D5: 纠正措施">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">制定并验证纠正措施</p>
                      <el-card v-if="eightDActiveStep >= 5" class="step-card mt-2">
                        <el-form :model="eightDForm.d5" label-position="top" size="small">
                          <el-form-item label="纠正措施描述">
                            <el-input v-model="eightDForm.d5.correctiveAction" type="textarea" :rows="3" placeholder="描述纠正措施..." />
                          </el-form-item>
                          <el-form-item label="验证方法">
                            <el-input v-model="eightDForm.d5.verificationMethod" type="textarea" :rows="2" placeholder="如何验证措施有效..." />
                          </el-form-item>
                          <el-form-item label="计划完成日期">
                            <el-date-picker v-model="eightDForm.d5.dueDate" type="date" placeholder="选择日期" style="width: 100%" />
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </template>
                </el-step>
                <el-step title="D6: 实施验证">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">实施并验证纠正措施</p>
                      <el-card v-if="eightDActiveStep >= 6" class="step-card mt-2">
                        <el-form :model="eightDForm.d6" label-position="top" size="small">
                          <el-form-item label="实施证据">
                            <el-upload action="#" :auto-upload="false" :limit="3" list-type="text">
                              <el-button type="primary" size="small">
                                <el-icon><Upload /></el-icon> 上传证据
                              </el-button>
                            </el-upload>
                          </el-form-item>
                          <el-form-item label="验证结果">
                            <el-radio-group v-model="eightDForm.d6.verificationResult">
                              <el-radio label="EFFECTIVE">有效</el-radio>
                              <el-radio label="PARTIAL">部分有效</el-radio>
                              <el-radio label="INEFFECTIVE">无效</el-radio>
                            </el-radio-group>
                          </el-form-item>
                          <el-form-item label="验证说明">
                            <el-input v-model="eightDForm.d6.verificationNote" type="textarea" :rows="2" placeholder="验证过程和结果..." />
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </template>
                </el-step>
                <el-step title="D7: 预防措施">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">采取预防措施防止再发生</p>
                      <el-card v-if="eightDActiveStep >= 7" class="step-card mt-2">
                        <el-form :model="eightDForm.d7" label-position="top" size="small">
                          <el-form-item label="预防措施">
                            <el-input v-model="eightDForm.d7.preventiveAction" type="textarea" :rows="3" placeholder="描述预防措施..." />
                          </el-form-item>
                          <el-form-item label="系统化改进">
                            <el-checkbox-group v-model="eightDForm.d7.systemImprovements">
                              <el-checkbox label="procedure">更新程序文件</el-checkbox>
                              <el-checkbox label="training">更新培训材料</el-checkbox>
                              <el-checkbox label="checklist">更新检查表</el-checkbox>
                              <el-checkbox label="fmea">更新FMEA</el-checkbox>
                            </el-checkbox-group>
                          </el-form-item>
                          <el-form-item label="横向展开">
                            <el-input v-model="eightDForm.d7.horizontalDeployment" type="textarea" :rows="2" placeholder="类似区域/过程的展开情况..." />
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </template>
                </el-step>
                <el-step title="D8: 团队表彰">
                  <template #description>
                    <div class="step-content">
                      <p class="text-muted">总结并表彰团队贡献</p>
                      <el-card v-if="eightDActiveStep >= 8" class="step-card mt-2">
                        <el-form :model="eightDForm.d8" label-position="top" size="small">
                          <el-form-item label="经验教训">
                            <el-input v-model="eightDForm.d8.lessonsLearned" type="textarea" :rows="3" placeholder="总结的经验教训..." />
                          </el-form-item>
                          <el-form-item label="团队贡献">
                            <el-input v-model="eightDForm.d8.teamContribution" type="textarea" :rows="2" placeholder="团队成员贡献..." />
                          </el-form-item>
                          <el-form-item label="关闭日期">
                            <el-date-picker v-model="eightDForm.d8.closureDate" type="date" placeholder="选择日期" style="width: 100%" />
                          </el-form-item>
                        </el-form>
                      </el-card>
                    </div>
                  </template>
                </el-step>
              </el-steps>
              <div class="step-actions mt-4">
                <el-button v-if="eightDActiveStep > 0" @click="eightDActiveStep--">上一步</el-button>
                <el-button v-if="eightDActiveStep < 8" type="primary" @click="eightDActiveStep++">下一步</el-button>
                <el-button v-if="eightDActiveStep === 8" type="success" @click="completeEightD">完成8D</el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- PDCA循环 -->
        <el-tab-pane name="pdca">
          <template #label>
            <span><el-icon><RefreshRight /></el-icon> PDCA循环</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><RefreshRight /></el-icon> PDCA 持续改进循环</span>
            </div>
            <div class="pdca-container p-4">
              <el-row :gutter="24">
                <el-col :span="12">
                  <div class="pdca-visual">
                    <div class="pdca-circle">
                      <div class="pdca-quarter pdca-plan">
                        <span class="pdca-letter">P</span>
                        <span class="pdca-text">计划</span>
                      </div>
                      <div class="pdca-quarter pdca-do">
                        <span class="pdca-letter">D</span>
                        <span class="pdca-text">执行</span>
                      </div>
                      <div class="pdca-quarter pdca-check">
                        <span class="pdca-letter">C</span>
                        <span class="pdca-text">检查</span>
                      </div>
                      <div class="pdca-quarter pdca-act">
                        <span class="pdca-letter">A</span>
                        <span class="pdca-text">处置</span>
                      </div>
                      <div class="pdca-center">
                        <el-icon><Aim /></el-icon>
                        <span>持续改进</span>
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <el-timeline>
                    <el-timeline-item type="primary" :hollow="pdcaActiveStep !== 0">
                      <template #dot>
                        <el-icon :size="20" color="#5a67d8"><Document /></el-icon>
                      </template>
                      <el-card :class="{ 'active-step': pdcaActiveStep === 0 }">
                        <h4>P - 计划 (Plan)</h4>
                        <ul class="pdca-list">
                          <li>识别问题或改进机会</li>
                          <li>分析现状，找出根本原因</li>
                          <li>制定改进目标和行动计划</li>
                          <li>确定资源和时间表</li>
                        </ul>
                      </el-card>
                    </el-timeline-item>
                    <el-timeline-item type="success" :hollow="pdcaActiveStep !== 1">
                      <template #dot>
                        <el-icon :size="20" color="#43a047"><VideoPlay /></el-icon>
                      </template>
                      <el-card :class="{ 'active-step': pdcaActiveStep === 1 }">
                        <h4>D - 执行 (Do)</h4>
                        <ul class="pdca-list">
                          <li>按照计划实施改进措施</li>
                          <li>收集数据和记录</li>
                          <li>监控实施过程</li>
                          <li>记录遇到的问题</li>
                        </ul>
                      </el-card>
                    </el-timeline-item>
                    <el-timeline-item type="warning" :hollow="pdcaActiveStep !== 2">
                      <template #dot>
                        <el-icon :size="20" color="#fb8c00"><Search /></el-icon>
                      </template>
                      <el-card :class="{ 'active-step': pdcaActiveStep === 2 }">
                        <h4>C - 检查 (Check)</h4>
                        <ul class="pdca-list">
                          <li>评估实施效果</li>
                          <li>对比目标与实际结果</li>
                          <li>分析差异原因</li>
                          <li>识别剩余问题</li>
                        </ul>
                      </el-card>
                    </el-timeline-item>
                    <el-timeline-item type="danger" :hollow="pdcaActiveStep !== 3">
                      <template #dot>
                        <el-icon :size="20" color="#e53935"><CircleCheck /></el-icon>
                      </template>
                      <el-card :class="{ 'active-step': pdcaActiveStep === 3 }">
                        <h4>A - 处置 (Act)</h4>
                        <ul class="pdca-list">
                          <li>标准化有效措施</li>
                          <li>更新相关文件和程序</li>
                          <li>处理剩余问题</li>
                          <li>启动下一个PDCA循环</li>
                        </ul>
                      </el-card>
                    </el-timeline-item>
                  </el-timeline>
                </el-col>
              </el-row>
              <div class="pdca-actions mt-4 text-center">
                <el-radio-group v-model="pdcaActiveStep" size="large">
                  <el-radio-button :label="0">计划阶段</el-radio-button>
                  <el-radio-button :label="1">执行阶段</el-radio-button>
                  <el-radio-button :label="2">检查阶段</el-radio-button>
                  <el-radio-button :label="3">处置阶段</el-radio-button>
                </el-radio-group>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="900px" :close-on-click-modal="false">
      <el-form ref="formRef" :model="form" :rules="formRules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="措施编号" prop="code">
              <el-input v-model="form.code" placeholder="系统自动生成" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="来源类型" prop="sourceType">
              <el-select v-model="form.sourceType" placeholder="选择来源类型" style="width: 100%">
                <el-option label="不符合项" value="NONCONFORMITY" />
                <el-option label="内部审核" value="INTERNAL_AUDIT" />
                <el-option label="外部审核" value="EXTERNAL_AUDIT" />
                <el-option label="客户投诉" value="CUSTOMER_COMPLAINT" />
                <el-option label="管理评审" value="MANAGEMENT_REVIEW" />
                <el-option label="室间质评" value="EQA" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="问题描述" prop="problemDescription">
          <el-input v-model="form.problemDescription" type="textarea" :rows="3" placeholder="详细描述发现的问题..." />
        </el-form-item>
        <el-form-item label="根本原因分析" prop="rootCause">
          <el-input v-model="form.rootCause" type="textarea" :rows="3" placeholder="使用5Why或鱼骨图分析的根本原因..." />
        </el-form-item>
        <el-form-item label="纠正措施" prop="correctiveAction">
          <el-input v-model="form.correctiveAction" type="textarea" :rows="3" placeholder="描述将要采取的纠正措施..." />
        </el-form-item>
        <el-form-item label="预防措施">
          <el-input v-model="form.preventiveAction" type="textarea" :rows="2" placeholder="描述防止问题再发生的预防措施..." />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="责任人" prop="assigneeId">
              <el-select v-model="form.assigneeId" placeholder="选择责任人" style="width: 100%">
                <el-option v-for="user in userList" :key="user.id" :label="user.name" :value="user.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="计划完成日期" prop="dueDate">
              <el-date-picker v-model="form.dueDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="优先级">
              <el-select v-model="form.priority" placeholder="选择优先级" style="width: 100%">
                <el-option label="高" value="HIGH" />
                <el-option label="中" value="MEDIUM" />
                <el-option label="低" value="LOW" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-divider content-position="left">验证信息</el-divider>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="验证人">
              <el-select v-model="form.verifierId" placeholder="选择验证人" style="width: 100%">
                <el-option v-for="user in userList" :key="user.id" :label="user.name" :value="user.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="验证结果">
              <el-select v-model="form.verificationResult" placeholder="选择结果" style="width: 100%">
                <el-option label="待验证" value="" />
                <el-option label="有效" value="EFFECTIVE" />
                <el-option label="部分有效" value="PARTIAL" />
                <el-option label="无效" value="INEFFECTIVE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="验证日期">
              <el-date-picker v-model="form.verificationDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="验证说明">
          <el-input v-model="form.verificationNote" type="textarea" :rows="2" placeholder="验证过程和结果说明..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveAction">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="viewDialogVisible" title="纠正措施详情" width="800px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="措施编号">{{ currentRow?.code }}</el-descriptions-item>
        <el-descriptions-item label="来源类型">
          <el-tag :type="getSourceTypeType(currentRow?.sourceType)" size="small">
            {{ getSourceTypeText(currentRow?.sourceType) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="责任人">{{ currentRow?.assignee?.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="完成期限">{{ currentRow?.dueDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentRow?.status)" size="small" effect="dark">
            {{ getStatusText(currentRow?.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="优先级">
          <el-tag :type="getPriorityType(currentRow?.priority)" size="small">{{ getPriorityText(currentRow?.priority) }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <el-divider content-position="left">问题与原因</el-divider>
      <div class="detail-section">
        <h4>问题描述</h4>
        <p class="detail-content">{{ currentRow?.problemDescription || '-' }}</p>
      </div>
      <div class="detail-section">
        <h4>根本原因</h4>
        <p class="detail-content">{{ currentRow?.rootCause || '-' }}</p>
      </div>
      <el-divider content-position="left">措施方案</el-divider>
      <div class="detail-section">
        <h4>纠正措施</h4>
        <p class="detail-content">{{ currentRow?.correctiveAction || '-' }}</p>
      </div>
      <div class="detail-section">
        <h4>预防措施</h4>
        <p class="detail-content">{{ currentRow?.preventiveAction || '-' }}</p>
      </div>
      <el-divider content-position="left">验证信息</el-divider>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="验证人">{{ currentRow?.verifier?.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="验证日期">{{ currentRow?.verificationDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="验证结果">
          <el-tag v-if="currentRow?.verificationResult" :type="getVerificationType(currentRow?.verificationResult)" size="small">
            {{ getVerificationText(currentRow?.verificationResult) }}
          </el-tag>
          <span v-else class="text-muted">待验证</span>
        </el-descriptions-item>
      </el-descriptions>
      <div class="detail-section mt-3">
        <h4>验证说明</h4>
        <p class="detail-content">{{ currentRow?.verificationNote || '-' }}</p>
      </div>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="editFromView">编辑</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  FirstAidKit,
  ArrowLeft,
  Plus,
  Collection,
  Document,
  List,
  Search,
  Download,
  View,
  Edit,
  Delete,
  Coordinate,
  RefreshRight,
  Upload,
  User,
  Tools,
  Box,
  DocumentCopy,
  OfficeBuilding,
  EditPen,
  Aim,
  VideoPlay,
  CircleCheck,
  DocumentChecked
} from '@element-plus/icons-vue'

const router = useRouter()
const loading = ref(false)
const activeTab = ref('actionList')
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增纠正措施')
const formRef = ref<FormInstance>()
const currentRow = ref<any>(null)
const isEdit = ref(false)

// 搜索表单
const searchForm = reactive({
  keyword: '',
  sourceType: '',
  status: ''
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 统计数据
const statistics = reactive({
  total: 12,
  inProgress: 5,
  pendingVerification: 2,
  completed: 5
})

// 用户列表
const userList = ref([
  { id: 1, name: '张医生' },
  { id: 2, name: '李主任' },
  { id: 3, name: '王技师' },
  { id: 4, name: '赵技师' },
  { id: 5, name: '刘主管' }
])

// 措施列表数据
const actionList = ref([
  {
    id: 1,
    code: 'CAR-2026-001',
    sourceType: 'NONCONFORMITY',
    problemDescription: '室内质控失控未及时处理，影响检验结果准确性',
    rootCause: '人员培训不足，质控规则理解不透彻，缺乏有效的质控监控机制',
    correctiveAction: '加强质控培训，建立失控处理SOP，设置质控提醒机制',
    preventiveAction: '定期更新质控培训材料，将质控处理纳入绩效考核',
    assignee: { id: 1, name: '张医生' },
    dueDate: '2026-03-15',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    verifier: null,
    verificationDate: null,
    verificationResult: null,
    verificationNote: ''
  },
  {
    id: 2,
    code: 'CAR-2026-002',
    sourceType: 'INTERNAL_AUDIT',
    problemDescription: '文件控制程序执行不到位，现场发现过期文件',
    rootCause: '文件管理系统不完善，文件更新流程繁琐，责任人意识不强',
    correctiveAction: '升级文件管理系统，简化文件更新流程，加强培训',
    preventiveAction: '建立文件定期审查机制，实施电子文件管理',
    assignee: { id: 2, name: '李主任' },
    dueDate: '2026-03-20',
    priority: 'MEDIUM',
    status: 'VERIFICATION',
    verifier: { id: 3, name: '王技师' },
    verificationDate: '2026-03-18',
    verificationResult: 'EFFECTIVE',
    verificationNote: '文件管理系统已升级，所有文件已更新，现场检查符合要求'
  },
  {
    id: 3,
    code: 'CAR-2026-003',
    sourceType: 'EXTERNAL_AUDIT',
    problemDescription: '设备校准计划执行不到位，部分设备超期未校准',
    rootCause: '校准计划制定不合理，缺乏有效跟踪机制',
    correctiveAction: '重新评估校准需求，优化校准计划，建立提醒机制',
    preventiveAction: '导入设备管理系统，自动提醒校准到期',
    assignee: { id: 3, name: '王技师' },
    dueDate: '2026-03-10',
    priority: 'HIGH',
    status: 'COMPLETED',
    verifier: { id: 2, name: '李主任' },
    verificationDate: '2026-03-12',
    verificationResult: 'EFFECTIVE',
    verificationNote: '所有设备已校准，校准证书已归档'
  },
  {
    id: 4,
    code: 'CAR-2026-004',
    sourceType: 'CUSTOMER_COMPLAINT',
    problemDescription: '检验报告出具延迟，客户投诉增多',
    rootCause: '工作流程不合理，审核环节过多，信息系统效率低下',
    correctiveAction: '优化报告审核流程，升级信息系统，增加审核人员',
    preventiveAction: '建立报告时效监控机制，定期评估流程效率',
    assignee: { id: 4, name: '赵技师' },
    dueDate: '2026-03-25',
    priority: 'HIGH',
    status: 'PENDING',
    verifier: null,
    verificationDate: null,
    verificationResult: null,
    verificationNote: ''
  },
  {
    id: 5,
    code: 'CAR-2026-005',
    sourceType: 'MANAGEMENT_REVIEW',
    problemDescription: '人员培训计划完成率低于目标值',
    rootCause: '培训计划制定不合理，培训时间与工作时间冲突',
    correctiveAction: '调整培训计划，采用线上与线下结合方式',
    preventiveAction: '建立培训需求调研机制，合理安排培训时间',
    assignee: { id: 5, name: '刘主管' },
    dueDate: '2026-03-30',
    priority: 'MEDIUM',
    status: 'IN_PROGRESS',
    verifier: null,
    verificationDate: null,
    verificationResult: null,
    verificationNote: ''
  },
  {
    id: 6,
    code: 'CAR-2026-006',
    sourceType: 'EQA',
    problemDescription: '室间质评结果偏差，PT得分低于可接受标准',
    rootCause: '校准品保存不当，质控品批号更换未验证',
    correctiveAction: '改善校准品存储条件，验证新批号质控品',
    preventiveAction: '建立校准品存储监控机制，规范质控品更换流程',
    assignee: { id: 1, name: '张医生' },
    dueDate: '2026-03-18',
    priority: 'HIGH',
    status: 'VERIFICATION',
    verifier: { id: 2, name: '李主任' },
    verificationDate: null,
    verificationResult: null,
    verificationNote: ''
  }
])

// 表单数据
const form = reactive({
  id: null as number | null,
  code: '',
  sourceType: '',
  problemDescription: '',
  rootCause: '',
  correctiveAction: '',
  preventiveAction: '',
  assigneeId: null as number | null,
  dueDate: '',
  priority: 'MEDIUM',
  verifierId: null as number | null,
  verificationDate: '',
  verificationResult: '',
  verificationNote: ''
})

// 表单验证规则
const formRules: FormRules = {
  sourceType: [{ required: true, message: '请选择来源类型', trigger: 'change' }],
  problemDescription: [{ required: true, message: '请输入问题描述', trigger: 'blur' }],
  rootCause: [{ required: true, message: '请输入根本原因', trigger: 'blur' }],
  correctiveAction: [{ required: true, message: '请输入纠正措施', trigger: 'blur' }],
  assigneeId: [{ required: true, message: '请选择责任人', trigger: 'change' }],
  dueDate: [{ required: true, message: '请选择计划完成日期', trigger: 'change' }]
}

// 8D方法论相关
const eightDActiveStep = ref(0)
const rootCauseTab = ref('fiveWhy')
const fiveWhyList = ref(['', '', '', '', ''])

const fishboneCategories = {
  man: { label: '人 Man', icon: User, color: 'primary', placeholder: '技能、培训、疲劳、经验...' },
  machine: { label: '机 Machine', icon: Tools, color: 'success', placeholder: '故障、维护、精度、老化...' },
  material: { label: '料 Material', icon: Box, color: 'warning', placeholder: '质量、供应商、存储...' },
  method: { label: '法 Method', icon: DocumentCopy, color: 'info', placeholder: '流程、标准、指导书...' },
  environment: { label: '环 Environment', icon: OfficeBuilding, color: 'secondary', placeholder: '温湿度、照明、洁净度...' },
  measurement: { label: '测 Measurement', icon: EditPen, color: 'danger', placeholder: '仪器、校准、方法...' }
}

const fishboneData = reactive({
  man: '',
  machine: '',
  material: '',
  method: '',
  environment: '',
  measurement: ''
})

const eightDForm = reactive({
  d0: { symptom: '', containment: '' },
  d1: { leader: null, members: [] },
  d2: { what: '', where: '', when: '', who: '', why: '', how: '', howMuch: '' },
  d3: { interimAction: '', implementationDate: '', validation: '' },
  d4: { rootCause: '' },
  d5: { correctiveAction: '', verificationMethod: '', dueDate: '' },
  d6: { verificationResult: '', verificationNote: '' },
  d7: { preventiveAction: '', systemImprovements: [], horizontalDeployment: '' },
  d8: { lessonsLearned: '', teamContribution: '', closureDate: '' }
})

// PDCA相关
const pdcaActiveStep = ref(0)

// 状态映射
const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    PENDING: 'danger',
    IN_PROGRESS: 'warning',
    VERIFICATION: 'info',
    COMPLETED: 'success',
    CLOSED: ''
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    PENDING: '待处理',
    IN_PROGRESS: '进行中',
    VERIFICATION: '待验证',
    COMPLETED: '已完成',
    CLOSED: '已关闭'
  }
  return map[status] || status
}

const getSourceTypeType = (type: string) => {
  const map: Record<string, string> = {
    NONCONFORMITY: 'danger',
    INTERNAL_AUDIT: 'primary',
    EXTERNAL_AUDIT: 'warning',
    CUSTOMER_COMPLAINT: 'info',
    MANAGEMENT_REVIEW: 'success',
    EQA: '',
    OTHER: 'info'
  }
  return map[type] || 'info'
}

const getSourceTypeText = (type: string) => {
  const map: Record<string, string> = {
    NONCONFORMITY: '不符合项',
    INTERNAL_AUDIT: '内部审核',
    EXTERNAL_AUDIT: '外部审核',
    CUSTOMER_COMPLAINT: '客户投诉',
    MANAGEMENT_REVIEW: '管理评审',
    EQA: '室间质评',
    OTHER: '其他'
  }
  return map[type] || type
}

const getVerificationType = (result: string) => {
  const map: Record<string, string> = {
    EFFECTIVE: 'success',
    PARTIAL: 'warning',
    INEFFECTIVE: 'danger'
  }
  return map[result] || 'info'
}

const getVerificationText = (result: string) => {
  const map: Record<string, string> = {
    EFFECTIVE: '有效',
    PARTIAL: '部分有效',
    INEFFECTIVE: '无效'
  }
  return map[result] || result
}

const getPriorityType = (priority: string) => {
  const map: Record<string, string> = {
    HIGH: 'danger',
    MEDIUM: 'warning',
    LOW: 'info'
  }
  return map[priority] || 'info'
}

const getPriorityText = (priority: string) => {
  const map: Record<string, string> = {
    HIGH: '高',
    MEDIUM: '中',
    LOW: '低'
  }
  return map[priority] || priority
}

const getFiveWhyPlaceholder = (index: number) => {
  const placeholders = [
    '为什么发生这个问题？',
    '为什么会这样？',
    '继续问为什么...',
    '继续深入分析...',
    '根本原因是什么？'
  ]
  return placeholders[index] || '为什么？'
}

// 方法
const searchData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    updateStatistics()
  }, 300)
}

const updateStatistics = () => {
  statistics.total = actionList.value.length
  statistics.inProgress = actionList.value.filter(item => item.status === 'IN_PROGRESS').length
  statistics.pendingVerification = actionList.value.filter(item => item.status === 'VERIFICATION').length
  statistics.completed = actionList.value.filter(item => item.status === 'COMPLETED' || item.status === 'CLOSED').length
  pagination.total = actionList.value.length
}

const handlePageChange = (page: number) => {
  pagination.current = page
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.current = 1
}

const exportData = () => {
  ElMessage.success('数据导出成功')
}

const openAddModal = () => {
  isEdit.value = false
  dialogTitle.value = '新增纠正措施'
  resetForm()
  form.code = generateCode()
  dialogVisible.value = true
}

const generateCode = () => {
  const date = new Date()
  const year = date.getFullYear()
  const nextId = Math.max(...actionList.value.map(item => item.id), 0) + 1
  return `CAR-${year}-${String(nextId).padStart(3, '0')}`
}

const resetForm = () => {
  form.id = null
  form.code = ''
  form.sourceType = ''
  form.problemDescription = ''
  form.rootCause = ''
  form.correctiveAction = ''
  form.preventiveAction = ''
  form.assigneeId = null
  form.dueDate = ''
  form.priority = 'MEDIUM'
  form.verifierId = null
  form.verificationDate = ''
  form.verificationResult = ''
  form.verificationNote = ''
}

const editAction = (row: any) => {
  isEdit.value = true
  dialogTitle.value = '编辑纠正措施'
  currentRow.value = row
  Object.assign(form, {
    id: row.id,
    code: row.code,
    sourceType: row.sourceType,
    problemDescription: row.problemDescription,
    rootCause: row.rootCause,
    correctiveAction: row.correctiveAction,
    preventiveAction: row.preventiveAction,
    assigneeId: row.assignee?.id,
    dueDate: row.dueDate,
    priority: row.priority,
    verifierId: row.verifier?.id,
    verificationDate: row.verificationDate,
    verificationResult: row.verificationResult,
    verificationNote: row.verificationNote
  })
  dialogVisible.value = true
}

const viewDetail = (row: any) => {
  currentRow.value = row
  viewDialogVisible.value = true
}

const editFromView = () => {
  viewDialogVisible.value = false
  if (currentRow.value) {
    editAction(currentRow.value)
  }
}

const deleteAction = (row: any) => {
  ElMessageBox.confirm(
    '确定要删除这条纠正措施吗？',
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = actionList.value.findIndex(item => item.id === row.id)
    if (index > -1) {
      actionList.value.splice(index, 1)
      updateStatistics()
      ElMessage.success('删除成功')
    }
  })
}

const saveAction = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (valid) {
      const assignee = userList.value.find(u => u.id === form.assigneeId)
      const verifier = form.verifierId ? userList.value.find(u => u.id === form.verifierId) : null
      
      const data = {
        id: form.id || Date.now(),
        code: form.code,
        sourceType: form.sourceType,
        problemDescription: form.problemDescription,
        rootCause: form.rootCause,
        correctiveAction: form.correctiveAction,
        preventiveAction: form.preventiveAction,
        assignee: assignee ? { id: assignee.id, name: assignee.name } : null,
        dueDate: form.dueDate,
        priority: form.priority,
        status: form.id ? actionList.value.find(a => a.id === form.id)?.status || 'PENDING' : 'PENDING',
        verifier: verifier ? { id: verifier.id, name: verifier.name } : null,
        verificationDate: form.verificationDate,
        verificationResult: form.verificationResult || null,
        verificationNote: form.verificationNote
      }
      
      if (isEdit.value && form.id) {
        const index = actionList.value.findIndex(item => item.id === form.id)
        if (index > -1) {
          actionList.value[index] = data
        }
      } else {
        actionList.value.unshift(data)
      }
      
      updateStatistics()
      dialogVisible.value = false
      ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
    }
  })
}

// 8D方法
const startEightD = () => {
  eightDActiveStep.value = 0
  ElMessage.info('开始新的8D问题解决流程')
}

const completeEightD = () => {
  ElMessage.success('8D流程完成！已生成纠正措施记录。')
  eightDActiveStep.value = 0
}

onMounted(() => {
  updateStatistics()
})
</script>

<style scoped lang="scss">
.corrective-action-page {
  min-height: 100vh;
  background: #f8fafc;

  .page-header {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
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
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.5rem;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      }
      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
      }
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }

    .btn-action {
      background: #48bb78;
      border-color: #48bb78;
      &:hover {
        background: #38a169;
        border-color: #38a169;
      }
    }
  }

  .alert-clause {
    :deep(.el-alert__title) {
      font-size: 14px;
      line-height: 1.5;
    }
  }

  .stat-card {
    background: white;
    border-radius: 8px;
    padding: 1.25rem;
    text-align: center;
    border-left: 4px solid;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: transform 0.2s;

    &:hover {
      transform: translateY(-2px);
    }

    &.border-primary {
      border-left-color: #5a67d8;
      .stat-value {
        color: #5a67d8;
      }
    }
    &.border-success {
      border-left-color: #48bb78;
      .stat-value {
        color: #48bb78;
      }
    }
    &.border-warning {
      border-left-color: #ed8936;
      .stat-value {
        color: #ed8936;
      }
    }
    &.border-info {
      border-left-color: #4299e1;
      .stat-value {
        color: #4299e1;
      }
    }
    &.border-danger {
      border-left-color: #e53e3e;
      .stat-value {
        color: #e53e3e;
      }
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }
    .stat-label {
      color: #718096;
      font-size: 0.875rem;
    }
  }

  .filter-section {
    background: white;
    border-radius: 8px;
    padding: 1rem;
    border: 1px solid #e2e8f0;
  }

  .content-card {
    background: white;
    border-radius: 8px;
    border: 1px solid #e2e8f0;
    overflow: hidden;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.25rem;
      background: #f7fafc;
      border-bottom: 1px solid #e2e8f0;
      font-weight: 600;
      color: #2d3748;

      .el-icon {
        margin-right: 0.5rem;
        color: #5a67d8;
      }
    }

    .card-footer {
      padding: 1rem;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: flex-end;
    }
  }

  .table-modern {
    :deep(th) {
      background: #f7fafc;
      color: #4a5568;
      font-weight: 600;
      font-size: 0.875rem;
    }
    :deep(td) {
      font-size: 0.875rem;
    }
  }

  .fw-medium {
    font-weight: 500;
  }

  .text-primary {
    color: #5a67d8;
  }

  // 8D样式
  .eight-d-container {
    max-width: 900px;
    margin: 0 auto;

    :deep(.el-step__description) {
      padding-right: 0;
    }

    .step-content {
      margin-top: 8px;
    }

    .step-card {
      background: #f8fafc;
    }

    .step-actions {
      display: flex;
      justify-content: center;
      gap: 1rem;
    }
  }

  .five-why-container {
    .five-why-item {
      display: flex;
      align-items: center;
      margin-bottom: 12px;
      gap: 12px;

      .five-why-number {
        width: 28px;
        height: 28px;
        background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 12px;
        flex-shrink: 0;
      }
    }
  }

  .fishbone-card {
    display: flex;
    gap: 8px;
    padding: 12px;
    background: white;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    margin-bottom: 12px;
    transition: all 0.2s;

    &:hover {
      box-shadow: 0 4px 12px rgba(107, 70, 193, 0.1);
      border-color: #6b46c1;
    }

    .fishbone-icon {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      &.bg-primary {
        background: rgba(90, 103, 216, 0.1);
        color: #5a67d8;
      }
      &.bg-success {
        background: rgba(72, 187, 120, 0.1);
        color: #48bb78;
      }
      &.bg-warning {
        background: rgba(237, 137, 54, 0.1);
        color: #ed8936;
      }
      &.bg-info {
        background: rgba(66, 153, 225, 0.1);
        color: #4299e1;
      }
      &.bg-secondary {
        background: rgba(160, 174, 192, 0.1);
        color: #718096;
      }
      &.bg-danger {
        background: rgba(229, 62, 62, 0.1);
        color: #e53e3e;
      }
    }

    .fishbone-content {
      flex: 1;
      label {
        display: block;
        font-size: 12px;
        font-weight: 600;
        color: #4a5568;
        margin-bottom: 4px;
      }
    }
  }

  // PDCA样式
  .pdca-container {
    .pdca-visual {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      min-height: 400px;
    }

    .pdca-circle {
      width: 280px;
      height: 280px;
      border-radius: 50%;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

      .pdca-quarter {
        position: absolute;
        width: 50%;
        height: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s;

        &:hover {
          filter: brightness(1.1);
        }

        .pdca-letter {
          font-size: 32px;
          font-weight: 700;
          color: white;
        }
        .pdca-text {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.9);
        }

        &.pdca-plan {
          top: 0;
          left: 0;
          background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
          border-radius: 140px 0 0 0;
        }
        &.pdca-do {
          top: 0;
          right: 0;
          background: linear-gradient(225deg, #48bb78 0%, #38a169 100%);
          border-radius: 0 140px 0 0;
        }
        &.pdca-check {
          bottom: 0;
          right: 0;
          background: linear-gradient(315deg, #ed8936 0%, #dd6b20 100%);
          border-radius: 0 0 140px 0;
        }
        &.pdca-act {
          bottom: 0;
          left: 0;
          background: linear-gradient(45deg, #e53e3e 0%, #c53030 100%);
          border-radius: 0 0 0 140px;
        }
      }

      .pdca-center {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 80px;
        height: 80px;
        background: white;
        border-radius: 50%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);

        .el-icon {
          font-size: 24px;
          color: #5a67d8;
          margin-bottom: 4px;
        }
        span {
          font-size: 10px;
          color: #4a5568;
          font-weight: 600;
        }
      }
    }

    .pdca-list {
      padding-left: 20px;
      margin: 0;
      li {
        margin-bottom: 8px;
        color: #4a5568;
        font-size: 14px;
      }
    }

    .active-step {
      border: 2px solid #5a67d8;
      box-shadow: 0 0 0 3px rgba(90, 103, 216, 0.1);
    }
  }

  // 详情弹窗样式
  .detail-section {
    h4 {
      font-size: 14px;
      color: #718096;
      margin-bottom: 8px;
      font-weight: 600;
    }
    .detail-content {
      background: #f7fafc;
      padding: 12px;
      border-radius: 6px;
      color: #2d3748;
      line-height: 1.6;
      margin: 0;
    }
  }
}

:deep(.nav-tabs-custom) {
  .el-tabs__header {
    margin-bottom: 0;
  }
  .el-tabs__content {
    padding: 1rem;
    background: white;
    border: 1px solid #e2e8f0;
    border-top: none;
    border-radius: 0 0 8px 8px;
  }
}

.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.mt-3 {
  margin-top: 1rem;
}

.mt-4 {
  margin-top: 1.5rem;
}

.mb-3 {
  margin-bottom: 1rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

.p-4 {
  padding: 1.5rem;
}

.text-end {
  text-align: right;
}

.text-center {
  text-align: center;
}

.text-muted {
  color: #718096;
}

.me-1 {
  margin-right: 0.25rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-2 {
  margin-top: 0.5rem;
}

.flex-grow-1 {
  flex-grow: 1;
}

@media (max-width: 768px) {
  .corrective-action-page {
    .page-header {
      flex-direction: column;
      gap: 1rem;
      text-align: center;

      .header-actions {
        width: 100%;
        justify-content: center;
      }
    }

    .pdca-container {
      .pdca-visual {
        min-height: 250px;
      }
      .pdca-circle {
        width: 200px;
        height: 200px;

        .pdca-quarter {
          .pdca-letter {
            font-size: 24px;
          }
          .pdca-text {
            font-size: 10px;
          }
        }

        .pdca-center {
          width: 60px;
          height: 60px;

          .el-icon {
            font-size: 18px;
          }
          span {
            font-size: 8px;
          }
        }
      }
    }
  }
}
</style>
