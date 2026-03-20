<template>
  <div class="corrective-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Tools /></el-icon> 纠正措施管理</h3>
        <p>CNAS-CL02:2023 Clause 8.7 - 纠正措施</p>
      </div>
      <div class="header-right">
        <el-button @click="$router.back()" type="info" plain>
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button @click="openAddModal" type="primary" class="btn-action">
          <el-icon><Plus /></el-icon> 新增纠正措施
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      class="cnas-tip"
      type="info"
      :closable="false"
      show-icon
    >
      <template #title>
        <strong>8.7 纠正措施</strong> 当发生不符合或风险时，实验室应采取纠正措施消除原因，防止再发生
      </template>
      <template #default>
        <div class="cnas-files">
          <el-icon><Document /></el-icon> 关联文件: 纠正措施控制程序、不符合工作控制程序
        </div>
      </template>
    </el-alert>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-card-pending">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-card-progress">
            <div class="stat-value">{{ stats.inProgress }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-card-verification">
            <div class="stat-value">{{ stats.verification }}</div>
            <div class="stat-label">待验证</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6" :lg="6">
          <div class="stat-card stat-card-completed">
            <div class="stat-value">{{ stats.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
      </el-row>

      <!-- 搜索过滤 -->
      <el-card class="search-filter-card" shadow="never">
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12" :md="6" :lg="6">
            <el-form-item label="关键词搜索">
              <el-input
                v-model="searchForm.keyword"
                placeholder="措施编号/描述"
                clearable
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4" :lg="4">
            <el-form-item label="来源类型">
              <el-select v-model="searchForm.sourceType" placeholder="全部" clearable>
                <el-option label="不符合项" value="NONCONFORMITY" />
                <el-option label="内部审核" value="AUDIT" />
                <el-option label="投诉" value="COMPLAINT" />
                <el-option label="室间质评" value="EQA" />
                <el-option label="风险评估" value="RISK" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4" :lg="4">
            <el-form-item label="状态">
              <el-select v-model="searchForm.status" placeholder="全部" clearable>
                <el-option label="待处理" value="PENDING" />
                <el-option label="进行中" value="IN_PROGRESS" />
                <el-option label="待验证" value="VERIFICATION" />
                <el-option label="已完成" value="COMPLETED" />
                <el-option label="已关闭" value="CLOSED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :md="4" :lg="4">
            <el-form-item label="责任人">
              <el-select v-model="searchForm.assignee" placeholder="全部" clearable>
                <el-option
                  v-for="user in userOptions"
                  :key="user.id"
                  :label="user.name"
                  :value="user.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="24" :md="6" :lg="6">
            <el-form-item label="&nbsp;">
              <div class="search-btns">
                <el-button type="primary" @click="loadCorrectiveActions">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button @click="resetFilters">
                  <el-icon><CircleClose /></el-icon> 重置
                </el-button>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <!-- 纠正措施列表 -->
      <el-card class="content-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 纠正措施列表</span>
            <div>
              <el-button type="primary" plain size="small" @click="exportData">
                <el-icon><Download /></el-icon> 导出
              </el-button>
              <el-button type="success" plain size="small" @click="showStatistics">
                <el-icon><TrendCharts /></el-icon> 统计报表
              </el-button>
            </div>
          </div>
        </template>

        <el-table
          v-loading="loading"
          :data="tableData"
          stripe
          border
          style="width: 100%"
        >
          <el-table-column prop="code" label="措施编号" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <strong>{{ row.code }}</strong>
            </template>
          </el-table-column>
          <el-table-column label="来源" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getSourceTypeType(row.sourceType)" size="small">
                {{ getSourceTypeText(row.sourceType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="problemDescription" label="问题描述" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.problemDescription?.substring(0, 30) }}...
            </template>
          </el-table-column>
          <el-table-column prop="rootCause" label="根本原因" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.rootCause?.substring(0, 30) }}...
            </template>
          </el-table-column>
          <el-table-column prop="actionDescription" label="纠正措施" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.actionDescription?.substring(0, 30) }}...
            </template>
          </el-table-column>
          <el-table-column prop="assignee.name" label="责任人" min-width="100" />
          <el-table-column prop="dueDate" label="期限" min-width="100" />
          <el-table-column label="状态" min-width="90">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="验证结果" min-width="100">
            <template #default="{ row }">
              <el-tag v-if="row.verificationResult" :type="getVerificationType(row.verificationResult)" size="small">
                {{ getVerificationText(row.verificationResult) }}
              </el-tag>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button-group>
                <el-button type="primary" size="small" plain @click="editCorrectiveAction(row.id)" title="编辑">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button type="info" size="small" plain @click="viewCorrectiveAction(row.id)" title="查看">
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button type="danger" size="small" plain @click="deleteCorrectiveAction(row.id)" title="删除">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-button-group>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="90%"
      destroy-on-close
      class="ca-dialog"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="ca-form"
      >
        <input type="hidden" v-model="formData.id" />

        <!-- 基本信息 -->
        <el-row :gutter="16">
          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="措施编号" prop="code" required>
              <el-input v-model="formData.code" placeholder="请输入措施编号" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="来源类型" prop="sourceType" required>
              <el-select v-model="formData.sourceType" placeholder="请选择" @change="onSourceTypeChange">
                <el-option label="不符合项" value="NONCONFORMITY" />
                <el-option label="内部审核" value="AUDIT" />
                <el-option label="投诉" value="COMPLAINT" />
                <el-option label="室间质评" value="EQA" />
                <el-option label="风险评估" value="RISK" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="24" :md="8" v-if="showSourceRef">
            <el-form-item label="关联来源">
              <el-select v-model="formData.sourceRef" placeholder="请选择">
                <el-option
                  v-for="nc in nonconformityOptions"
                  :key="nc.id"
                  :label="nc.code"
                  :value="nc.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="问题描述" prop="problemDescription" required>
              <el-input
                v-model="formData.problemDescription"
                type="textarea"
                :rows="3"
                placeholder="描述发现的问题..."
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 根本原因分析 -->
        <div class="analysis-section">
          <div class="section-label required">根本原因分析</div>
          <el-tabs v-model="activeAnalysisTab" type="border-card">
            <!-- 5 Why分析 -->
            <el-tab-pane name="fiveWhy">
              <template #label>
                <el-icon><QuestionFilled /></el-icon> 5 Why分析
              </template>
              <div class="five-why-container">
                <div v-for="(_, index) in fiveWhyItems" :key="index" class="five-why-item">
                  <div class="five-why-number">{{ index + 1 }}</div>
                  <div class="flex-grow-1">
                    <el-input
                      v-model="fiveWhyItems[index]"
                      :placeholder="getFiveWhyPlaceholder(index)"
                    />
                  </div>
                </div>
              </div>
              <div class="root-cause-summary">
                <el-form-item label="识别出的根本原因" prop="rootCause">
                  <el-input
                    v-model="formData.rootCause"
                    type="textarea"
                    :rows="2"
                    placeholder="总结根本原因..."
                  />
                </el-form-item>
              </div>
            </el-tab-pane>

            <!-- 鱼骨图 -->
            <el-tab-pane name="fishbone">
              <template #label>
                <el-icon><Share /></el-icon> 鱼骨图
              </template>
              <el-row :gutter="16">
                <!-- 左侧：6M输入区 -->
                <el-col :xs="24" :lg="10">
                  <el-row :gutter="8">
                    <!-- 人 -->
                    <el-col :xs="12" :span="12">
                      <div class="fishbone-input-card">
                        <div class="card-icon man">
                          <el-icon><User /></el-icon>
                        </div>
                        <label class="card-label man">人 Man</label>
                        <el-input
                          v-model="fishboneData.man"
                          type="textarea"
                          :rows="3"
                          placeholder="技能、培训、疲劳..."
                        />
                      </div>
                    </el-col>
                    <!-- 机 -->
                    <el-col :xs="12" :span="12">
                      <div class="fishbone-input-card">
                        <div class="card-icon machine">
                          <el-icon><Setting /></el-icon>
                        </div>
                        <label class="card-label machine">机 Machine</label>
                        <el-input
                          v-model="fishboneData.machine"
                          type="textarea"
                          :rows="3"
                          placeholder="故障、维护、精度..."
                        />
                      </div>
                    </el-col>
                    <!-- 料 -->
                    <el-col :xs="12" :span="12">
                      <div class="fishbone-input-card">
                        <div class="card-icon material">
                          <el-icon><Box /></el-icon>
                        </div>
                        <label class="card-label material">料 Material</label>
                        <el-input
                          v-model="fishboneData.material"
                          type="textarea"
                          :rows="3"
                          placeholder="质量、供应商..."
                        />
                      </div>
                    </el-col>
                    <!-- 法 -->
                    <el-col :xs="12" :span="12">
                      <div class="fishbone-input-card">
                        <div class="card-icon method">
                          <el-icon><Document /></el-icon>
                        </div>
                        <label class="card-label method">法 Method</label>
                        <el-input
                          v-model="fishboneData.method"
                          type="textarea"
                          :rows="3"
                          placeholder="流程、标准..."
                        />
                      </div>
                    </el-col>
                    <!-- 环 -->
                    <el-col :xs="12" :span="12">
                      <div class="fishbone-input-card">
                        <div class="card-icon environment">
                          <el-icon><OfficeBuilding /></el-icon>
                        </div>
                        <label class="card-label environment">环 Environment</label>
                        <el-input
                          v-model="fishboneData.environment"
                          type="textarea"
                          :rows="3"
                          placeholder="温湿度、照明..."
                        />
                      </div>
                    </el-col>
                    <!-- 测 -->
                    <el-col :xs="12" :span="12">
                      <div class="fishbone-input-card">
                        <div class="card-icon measurement">
                          <el-icon><ScaleToOriginal /></el-icon>
                        </div>
                        <label class="card-label measurement">测 Measurement</label>
                        <el-input
                          v-model="fishboneData.measurement"
                          type="textarea"
                          :rows="3"
                          placeholder="仪器、校准..."
                        />
                      </div>
                    </el-col>
                  </el-row>
                </el-col>
                <!-- 右侧：SVG鱼骨图 -->
                <el-col :xs="24" :lg="14">
                  <div class="fishbone-svg-container">
                    <svg class="fishbone-svg" viewBox="0 0 600 320" id="fishboneSvg">
                      <!-- 背景网格 -->
                      <defs>
                        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" stroke-width="0.5"/>
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#grid)" opacity="0.3"/>
                      
                      <!-- 主干 -->
                      <line x1="50" y1="160" x2="480" y2="160" stroke="#667eea" stroke-width="4" stroke-linecap="round"/>
                      
                      <!-- 上排分支 (人/机/料) -->
                      <!-- 人 -->
                      <line x1="150" y1="160" x2="120" y2="80" stroke="#0d6efd" stroke-width="2"/>
                      <rect x="70" y="50" width="90" height="28" rx="4" fill="#0d6efd" opacity="0.1"/>
                      <text x="115" y="68" text-anchor="middle" fill="#0d6efd" font-size="12" font-weight="bold">人 Man</text>
                      
                      <!-- 机 -->
                      <line x1="260" y1="160" x2="230" y2="80" stroke="#198754" stroke-width="2"/>
                      <rect x="180" y="50" width="90" height="28" rx="4" fill="#198754" opacity="0.1"/>
                      <text x="225" y="68" text-anchor="middle" fill="#198754" font-size="12" font-weight="bold">机 Machine</text>
                      
                      <!-- 料 -->
                      <line x1="370" y1="160" x2="340" y2="80" stroke="#ffc107" stroke-width="2"/>
                      <rect x="290" y="50" width="90" height="28" rx="4" fill="#ffc107" opacity="0.1"/>
                      <text x="335" y="68" text-anchor="middle" fill="#b8860b" font-size="12" font-weight="bold">料 Material</text>
                      
                      <!-- 下排分支 (法/环/测) -->
                      <!-- 法 -->
                      <line x1="150" y1="160" x2="120" y2="240" stroke="#0dcaf0" stroke-width="2"/>
                      <rect x="70" y="242" width="90" height="28" rx="4" fill="#0dcaf0" opacity="0.1"/>
                      <text x="115" y="260" text-anchor="middle" fill="#0dcaf0" font-size="12" font-weight="bold">法 Method</text>
                      
                      <!-- 环 -->
                      <line x1="260" y1="160" x2="230" y2="240" stroke="#6c757d" stroke-width="2"/>
                      <rect x="180" y="242" width="90" height="28" rx="4" fill="#6c757d" opacity="0.1"/>
                      <text x="225" y="260" text-anchor="middle" fill="#6c757d" font-size="12" font-weight="bold">环 Env</text>
                      
                      <!-- 测 -->
                      <line x1="370" y1="160" x2="340" y2="240" stroke="#dc3545" stroke-width="2"/>
                      <rect x="290" y="242" width="90" height="28" rx="4" fill="#dc3545" opacity="0.1"/>
                      <text x="335" y="260" text-anchor="middle" fill="#dc3545" font-size="12" font-weight="bold">测 Measure</text>
                      
                      <!-- 鱼头 -->
                      <circle cx="510" cy="160" r="35" fill="#dc3545" opacity="0.9"/>
                      <text x="510" y="155" text-anchor="middle" fill="white" font-size="11" font-weight="bold">问题</text>
                      <text x="510" y="168" text-anchor="middle" fill="white" font-size="9">Problem</text>
                      
                      <!-- 提示文字 -->
                      <text x="300" y="305" text-anchor="middle" fill="#6c757d" font-size="11">在左侧输入各维度因素，自动生成鱼骨图</text>
                    </svg>
                  </div>
                </el-col>
              </el-row>
            </el-tab-pane>

            <!-- 文字描述 -->
            <el-tab-pane name="textAnalysis">
              <template #label>
                <el-icon><Document /></el-icon> 文字描述
              </template>
              <el-input
                v-model="formData.rootCauseText"
                type="textarea"
                :rows="8"
                placeholder="详细描述根本原因分析过程..."
              />
            </el-tab-pane>
          </el-tabs>
        </div>

        <!-- 纠正措施描述 -->
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item label="纠正措施描述" prop="actionDescription" required>
              <el-input
                v-model="formData.actionDescription"
                type="textarea"
                :rows="3"
                placeholder="描述将要采取的纠正措施..."
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 责任人和日期 -->
        <el-row :gutter="16">
          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="责任人" prop="assigneeId" required>
              <el-select v-model="formData.assigneeId" placeholder="请选择">
                <el-option
                  v-for="user in userOptions"
                  :key="user.id"
                  :label="user.name"
                  :value="user.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="计划完成日期" prop="dueDate" required>
              <el-date-picker
                v-model="formData.dueDate"
                type="date"
                placeholder="请选择"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="优先级">
              <el-select v-model="formData.priority" placeholder="请选择">
                <el-option label="高" value="HIGH" />
                <el-option label="中" value="MEDIUM" />
                <el-option label="低" value="LOW" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 预防措施关联 -->
        <div class="prevention-section">
          <el-form-item label="预防措施关联">
            <div class="prevention-input-group">
              <el-input
                v-model="preventionInput"
                placeholder="输入预防措施..."
                @keyup.enter="addPrevention"
              >
                <template #append>
                  <el-button @click="addPrevention">
                    <el-icon><Plus /></el-icon> 添加
                  </el-button>
                </template>
              </el-input>
            </div>
            <div class="prevention-tags">
              <el-tag
                v-for="(item, index) in preventionMeasures"
                :key="index"
                closable
                type="primary"
                @close="removePrevention(index)"
              >
                {{ item }}
              </el-tag>
            </div>
          </el-form-item>
        </div>

        <!-- 状态和验证 -->
        <el-row :gutter="16">
          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="当前状态">
              <el-select v-model="formData.status" placeholder="请选择">
                <el-option label="待处理" value="PENDING" />
                <el-option label="进行中" value="IN_PROGRESS" />
                <el-option label="待验证" value="VERIFICATION" />
                <el-option label="已完成" value="COMPLETED" />
                <el-option label="已关闭" value="CLOSED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="实际完成日期">
              <el-date-picker
                v-model="formData.completionDate"
                type="date"
                placeholder="请选择"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="24" :md="8">
            <el-form-item label="验证人">
              <el-select v-model="formData.verifierId" placeholder="请选择">
                <el-option
                  v-for="user in userOptions"
                  :key="user.id"
                  :label="user.name"
                  :value="user.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 措施有效性验证 -->
        <div class="effectiveness-check">
          <div class="effectiveness-title">
            <el-icon><CircleCheck /></el-icon> 措施有效性验证
          </div>
          <el-row :gutter="16">
            <el-col :xs="24" :sm="24" :md="12">
              <el-form-item label="验证结果">
                <el-select v-model="formData.verificationResult" placeholder="请选择">
                  <el-option label="待验证" value="" />
                  <el-option label="有效" value="EFFECTIVE" />
                  <el-option label="部分有效" value="PARTIAL" />
                  <el-option label="无效" value="INEFFECTIVE" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :xs="24" :sm="24" :md="12">
              <el-form-item label="验证日期">
                <el-date-picker
                  v-model="formData.verificationDate"
                  type="date"
                  placeholder="请选择"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="验证说明">
                <el-input
                  v-model="formData.verificationNote"
                  type="textarea"
                  :rows="2"
                  placeholder="描述验证过程和结果..."
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 处理记录 -->
        <div class="timeline-section">
          <div class="timeline-label">处理记录</div>
          <div class="timeline">
            <div class="timeline-item">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <div class="timeline-time text-muted">创建</div>
                <div class="timeline-text">{{ timelineCreated }}</div>
              </div>
            </div>
          </div>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveCorrectiveAction">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="查看纠正措施"
      width="700px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="编号" :span="1">
          <strong>{{ viewData.code }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="来源类型" :span="1">
          {{ getSourceTypeText(viewData.sourceType) }}
          {{ viewData.sourceRef ? `(${viewData.sourceRef})` : '' }}
        </el-descriptions-item>
        <el-descriptions-item label="问题描述" :span="2">
          <div class="view-content">{{ viewData.problemDescription || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="根本原因" :span="2">
          <div class="view-content">{{ viewData.rootCause || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="纠正措施" :span="2">
          <div class="view-content">{{ viewData.actionDescription || '-' }}</div>
        </el-descriptions-item>
        <el-descriptions-item label="责任人" :span="1">
          {{ viewData.assignee?.name || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="期限" :span="1">
          {{ viewData.dueDate || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态" :span="1">
          <el-tag :type="getStatusType(viewData.status)" size="small">
            {{ getStatusText(viewData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="验证结果" :span="1">
          {{ viewData.verificationResult ? getVerificationText(viewData.verificationResult) : '未验证' }}
        </el-descriptions-item>
        <el-descriptions-item label="有效性" :span="2">
          {{ viewData.effectiveness || '-' }}
        </el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="editFromView">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
      </template>
    </el-dialog>

    <!-- 统计报表弹窗 -->
    <el-dialog
      v-model="statisticsDialogVisible"
      title="纠正措施统计报表"
      width="900px"
      destroy-on-close
    >
      <el-row :gutter="16">
        <el-col :xs="24" :sm="24" :md="12">
          <el-card shadow="never">
            <template #header>
              <strong>按状态分布</strong>
            </template>
            <div ref="statusChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :xs="24" :sm="24" :md="12">
          <el-card shadow="never">
            <template #header>
              <strong>按来源分布</strong>
            </template>
            <div ref="sourceChartRef" class="chart-container"></div>
          </el-card>
        </el-col>
        <el-col :span="24" class="mt-4">
          <el-card shadow="never">
            <template #header>
              <strong>月度趋势</strong>
            </template>
            <div ref="trendChartRef" class="chart-container-large"></div>
          </el-card>
        </el-col>
      </el-row>
      
      <!-- 统计摘要表 -->
      <div class="statistics-summary mt-4">
        <h6 class="fw-bold">统计分析摘要</h6>
        <el-table :data="statisticsData" border size="small">
          <el-table-column prop="indicator" label="指标" />
          <el-table-column prop="value" label="数量" width="100" />
          <el-table-column prop="trend" label="占比/趋势" width="150" />
        </el-table>
      </div>
      <template #footer>
        <el-button type="primary" @click="exportStatistics">
          <el-icon><Download /></el-icon> 导出报表
        </el-button>
        <el-button @click="statisticsDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Tools, ArrowLeft, Plus, Document, Search, CircleClose, List, Download, TrendCharts,
  Edit, View, Delete, QuestionFilled, Share, Check, CircleCheck, Box
} from '@element-plus/icons-vue'

// 类型定义
interface CorrectiveAction {
  id?: number
  code: string
  sourceType: string
  sourceRef?: string | number
  problemDescription: string
  rootCause: string
  actionDescription: string
  assigneeId?: number | string
  assignee?: { id?: number; name?: string }
  dueDate: string
  priority?: string
  status: string
  completionDate?: string
  verifierId?: number | string
  verifier?: { id?: number; name?: string }
  verificationResult?: string
  verificationDate?: string
  verificationNote?: string
  preventionMeasures?: string[]
  effectiveness?: string
  rootCauseText?: string
}

interface UserOption {
  id: number
  name: string
}

interface NonconformityOption {
  id: number
  code: string
  description?: string
}

// 模拟数据
const USE_MOCK = true

const MOCK_USERS: UserOption[] = [
  { id: 1, name: '张医生' },
  { id: 2, name: '李主任' },
  { id: 3, name: '王技师' }
]

const MOCK_NONCONFORMITIES: NonconformityOption[] = [
  { id: 1, code: 'NC-2026-001', description: '质控失控未及时处理' },
  { id: 2, code: 'NC-2026-002', description: '设备校准过期' }
]

// 状态
const loading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const statisticsDialogVisible = ref(false)
const dialogTitle = ref('新增纠正措施')
const formRef = ref()
const currentEditId = ref<number | null>(null)

// 搜索表单
const searchForm = reactive({
  keyword: '',
  sourceType: '',
  status: '',
  assignee: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 统计数据
const stats = reactive({
  pending: 0,
  inProgress: 0,
  verification: 0,
  completed: 0
})

// 表格数据
const tableData = ref<CorrectiveAction[]>([])

// 选项数据
const userOptions = ref<UserOption[]>(MOCK_USERS)
const nonconformityOptions = ref<NonconformityOption[]>(MOCK_NONCONFORMITIES)

// 表单数据
const formData = reactive<CorrectiveAction>({
  code: '',
  sourceType: '',
  sourceRef: '',
  problemDescription: '',
  rootCause: '',
  actionDescription: '',
  assigneeId: '',
  dueDate: '',
  priority: 'MEDIUM',
  status: 'PENDING',
  completionDate: '',
  verifierId: '',
  verificationResult: '',
  verificationDate: '',
  verificationNote: ''
})

// 表单验证规则
const formRules = {
  code: [{ required: true, message: '请输入措施编号', trigger: 'blur' }],
  sourceType: [{ required: true, message: '请选择来源类型', trigger: 'change' }],
  problemDescription: [{ required: true, message: '请输入问题描述', trigger: 'blur' }],
  actionDescription: [{ required: true, message: '请输入纠正措施描述', trigger: 'blur' }],
  assigneeId: [{ required: true, message: '请选择责任人', trigger: 'change' }],
  dueDate: [{ required: true, message: '请选择计划完成日期', trigger: 'change' }]
}

// 5Why分析
const activeAnalysisTab = ref('fiveWhy')
const fiveWhyItems = ref(['', '', '', '', ''])
const getFiveWhyPlaceholder = (index: number) => {
  const placeholders = [
    '为什么发生这个问题？',
    '为什么会这样',
    '继续问为什么...',
    '继续问为什么...',
    '根本原因是什么？'
  ]
  return placeholders[index]
}

// 鱼骨图数据
const fishboneData = reactive({
  man: '',
  machine: '',
  material: '',
  method: '',
  environment: '',
  measurement: ''
})

// 预防措施
const preventionInput = ref('')
const preventionMeasures = ref<string[]>([])
const showSourceRef = ref(false)

// 时间线
const timelineCreated = ref('')

// 查看数据
const viewData = ref<CorrectiveAction>({} as CorrectiveAction)

// 统计图表引用
const statusChartRef = ref<HTMLElement>()
const sourceChartRef = ref<HTMLElement>()
const trendChartRef = ref<HTMLElement>()

// 统计数据
const statisticsData = ref([
  { indicator: '纠正措施总数', value: 32, trend: '-' },
  { indicator: '本月新增', value: 6, trend: '+20%' },
  { indicator: '完成率', value: '75%', trend: '±5%' },
  { indicator: '平均处理天数', value: 12, trend: '中2' },
  { indicator: '验证有效率', value: '92%', trend: '±3%' }
])

// 加载纠正措施列表
const loadCorrectiveActions = async () => {
  loading.value = true
  
  if (USE_MOCK) {
    // 模拟数据
    const mockData: CorrectiveAction[] = [
      {
        id: 1,
        code: 'CA-2026-001',
        sourceType: 'NONCONFORMITY',
        sourceRef: 'NC-2026-003',
        problemDescription: '室内质控失控未及时处理',
        rootCause: '人员培训不足，质控规则理解不透彻',
        actionDescription: '加强质控培训，建立失控处理SOP',
        assignee: { name: '张医生' },
        dueDate: '2026-02-15',
        status: 'IN_PROGRESS',
        verificationResult: undefined
      },
      {
        id: 2,
        code: 'CA-2026-002',
        sourceType: 'AUDIT',
        sourceRef: 'AUD-2026-001',
        problemDescription: '文件控制程序执行不到位',
        rootCause: '文件管理系统不完善',
        actionDescription: '升级文件管理系统，加强培训',
        assignee: { name: '李主管' },
        dueDate: '2026-02-20',
        status: 'VERIFICATION',
        verificationResult: 'PENDING'
      },
      {
        id: 3,
        code: 'CA-2026-003',
        sourceType: 'COMPLAINT',
        sourceRef: 'CMP-2026-005',
        problemDescription: '报告发放延迟',
        rootCause: '工作流程不合理',
        actionDescription: '优化报告审核流程',
        assignee: { name: '王技师' },
        dueDate: '2026-02-10',
        status: 'COMPLETED',
        verificationResult: 'EFFECTIVE'
      },
      {
        id: 4,
        code: 'CA-2026-004',
        sourceType: 'EQA',
        sourceRef: 'EQA-2026-002',
        problemDescription: '室间质评结果偏差',
        rootCause: '校准品保存不当',
        actionDescription: '改善校准品存储条件',
        assignee: { name: '赵技师' },
        dueDate: '2026-02-25',
        status: 'PENDING',
        verificationResult: undefined
      }
    ]
    
    // 过滤逻辑
    let filtered = [...mockData]
    if (searchForm.keyword) {
      filtered = filtered.filter(ca => 
        ca.problemDescription?.includes(searchForm.keyword) ||
        ca.code?.includes(searchForm.keyword)
      )
    }
    if (searchForm.sourceType) {
      filtered = filtered.filter(ca => ca.sourceType === searchForm.sourceType)
    }
    if (searchForm.status) {
      filtered = filtered.filter(ca => ca.status === searchForm.status)
    }
    
    tableData.value = filtered
    pagination.total = filtered.length
    
    // 更新统计
    stats.pending = filtered.filter(ca => ca.status === 'PENDING').length
    stats.inProgress = filtered.filter(ca => ca.status === 'IN_PROGRESS').length
    stats.verification = filtered.filter(ca => ca.status === 'VERIFICATION').length
    stats.completed = filtered.filter(ca => ca.status === 'COMPLETED' || ca.status === 'CLOSED').length
    
    loading.value = false
    return
  }

  try {
    // API调用
    const params = new URLSearchParams()
    params.append('page', String(pagination.page - 1))
    params.append('size', String(pagination.pageSize))
    if (searchForm.keyword) params.append('keyword', searchForm.keyword)
    if (searchForm.sourceType) params.append('sourceType', searchForm.sourceType)
    if (searchForm.status) params.append('status', searchForm.status)
    if (searchForm.assignee) params.append('assignee', searchForm.assignee)

    const response = await fetch(`/api/corrective-actions?${params.toString()}`, {
      credentials: 'include'
    })
    const data = await response.json()

    if (data.success) {
      tableData.value = data.data.content
      pagination.total = data.data.totalElements
      stats.pending = data.data.stats?.pending || 0
      stats.inProgress = data.data.stats?.inProgress || 0
      stats.verification = data.data.stats?.verification || 0
      stats.completed = data.data.stats?.completed || 0
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置过滤
const resetFilters = () => {
  searchForm.keyword = ''
  searchForm.sourceType = ''
  searchForm.status = ''
  searchForm.assignee = ''
  loadCorrectiveActions()
}

// 打开新增弹窗
const openAddModal = () => {
  currentEditId.value = null
  dialogTitle.value = '新增纠正措施'
  resetForm()
  timelineCreated.value = new Date().toLocaleString('zh-CN')
  dialogVisible.value = true
}

// 编辑纠正措施
const editCorrectiveAction = (id: number) => {
  const item = tableData.value.find(ca => ca.id === id)
  if (item) {
    currentEditId.value = id
    dialogTitle.value = '编辑纠正措施'
    Object.assign(formData, item)
    if (item.assignee?.id) {
      formData.assigneeId = item.assignee.id
    }
    timelineCreated.value = new Date().toLocaleString('zh-CN')
    dialogVisible.value = true
  }
}

// 查看纠正措施
const viewCorrectiveAction = (id: number) => {
  const item = tableData.value.find(ca => ca.id === id)
  if (item) {
    viewData.value = item
    currentEditId.value = id
    viewDialogVisible.value = true
  }
}

// 从查看切换到编辑
const editFromView = () => {
  viewDialogVisible.value = false
  if (currentEditId.value) {
    setTimeout(() => editCorrectiveAction(currentEditId.value!), 200)
  }
}

// 保存纠正措施
const saveCorrectiveAction = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  const data = {
    ...formData,
    preventionMeasures: preventionMeasures.value,
    fiveWhyAnalysis: fiveWhyItems.value,
    fishboneAnalysis: { ...fishboneData }
  }

  if (USE_MOCK) {
    if (currentEditId.value) {
      // 更新
      const index = tableData.value.findIndex(ca => ca.id === currentEditId.value)
      if (index !== -1) {
        tableData.value[index] = { ...tableData.value[index], ...data }
      }
    } else {
      // 新增
      const newId = Math.max(...tableData.value.map(ca => ca.id || 0), 0) + 1
      tableData.value.push({
        ...data,
        id: newId,
        code: data.code || `CA-2026-${String(newId).padStart(3, '0')}`
      })
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadCorrectiveActions()
    return
  }

  try {
    const url = currentEditId.value 
      ? `/api/corrective-actions/${currentEditId.value}` 
      : '/api/corrective-actions'
    const method = currentEditId.value ? 'PUT' : 'POST'

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data)
    })

    const result = await response.json()
    if (result.success) {
      ElMessage.success('保存成功')
      dialogVisible.value = false
      loadCorrectiveActions()
    } else {
      ElMessage.error(result.message || '保存失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

// 删除纠正措施
const deleteCorrectiveAction = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这条纠正措施吗？', '提示', {
      type: 'warning'
    })

    if (USE_MOCK) {
      tableData.value = tableData.value.filter(ca => ca.id !== id)
      ElMessage.success('删除成功')
      loadCorrectiveActions()
      return
    }

    const response = await fetch(`/api/corrective-actions/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    })
    const result = await response.json()
    if (result.success) {
      ElMessage.success('删除成功')
      loadCorrectiveActions()
    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
    }
  }
}

// 来源类型改变
const onSourceTypeChange = (val: string) => {
  showSourceRef.value = ['NONCONFORMITY', 'AUDIT', 'COMPLAINT'].includes(val)
  if (!showSourceRef.value) {
    formData.sourceRef = ''
  }
}

// 添加预防措施
const addPrevention = () => {
  const value = preventionInput.value.trim()
  if (value) {
    preventionMeasures.value.push(value)
    preventionInput.value = ''
  }
}

// 移除预防措施
const removePrevention = (index: number) => {
  preventionMeasures.value.splice(index, 1)
}

// 导出数据
const exportData = () => {
  ElMessage.info('导出功能开发中...')
}

// 显示统计报表
const showStatistics = () => {
  statisticsDialogVisible.value = true
  nextTick(() => {
    initCharts()
  })
}

// 初始化图表
const initCharts = () => {
  // 状态分布图
  if (statusChartRef.value) {
    const statusChart = echarts.init(statusChartRef.value)
    statusChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: 5, name: '待处理', itemStyle: { color: '#e53935' } },
          { value: 8, name: '进行中', itemStyle: { color: '#fb8c00' } },
          { value: 3, name: '待验证', itemStyle: { color: '#00acc1' } },
          { value: 12, name: '已完成', itemStyle: { color: '#43a047' } },
          { value: 4, name: '已关闭', itemStyle: { color: '#78909c' } }
        ]
      }]
    })
  }

  // 来源分布图
  if (sourceChartRef.value) {
    const sourceChart = echarts.init(sourceChartRef.value)
    sourceChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: 0 },
      series: [{
        type: 'pie',
        radius: '65%',
        data: [
          { value: 10, name: '不符合项', itemStyle: { color: '#e53935' } },
          { value: 6, name: '内部审核', itemStyle: { color: '#5a67d8' } },
          { value: 4, name: '投诉', itemStyle: { color: '#fb8c00' } },
          { value: 3, name: '室间质评', itemStyle: { color: '#00acc1' } },
          { value: 2, name: '风险', itemStyle: { color: '#78909c' } },
          { value: 7, name: '其他', itemStyle: { color: '#9e9e9e' } }
        ]
      }]
    })
  }

  // 趋势图
  if (trendChartRef.value) {
    const trendChart = echarts.init(trendChartRef.value)
    trendChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0 },
      xAxis: {
        type: 'category',
        data: ['2025-08', '2025-09', '2025-10', '2025-11', '2025-12', '2026-01']
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          name: '新增纠正措施',
          type: 'line',
          data: [4, 6, 3, 8, 5, 6],
          smooth: true,
          areaStyle: { opacity: 0.1 },
          itemStyle: { color: '#667eea' }
        },
        {
          name: '已完成',
          type: 'line',
          data: [3, 5, 4, 6, 4, 5],
          smooth: true,
          areaStyle: { opacity: 0.1 },
          itemStyle: { color: '#43a047' }
        }
      ]
    })
  }
}

// 导出统计
const exportStatistics = () => {
  ElMessage.info('导出报表功能开发中...')
}

// 分页处理
const handleSizeChange = (val: number) => {
  pagination.pageSize = val
  loadCorrectiveActions()
}

const handlePageChange = (val: number) => {
  pagination.page = val
  loadCorrectiveActions()
}

// 重置表单
const resetForm = () => {
  formData.id = undefined
  formData.code = ''
  formData.sourceType = ''
  formData.sourceRef = ''
  formData.problemDescription = ''
  formData.rootCause = ''
  formData.actionDescription = ''
  formData.assigneeId = ''
  formData.dueDate = ''
  formData.priority = 'MEDIUM'
  formData.status = 'PENDING'
  formData.completionDate = ''
  formData.verifierId = ''
  formData.verificationResult = ''
  formData.verificationDate = ''
  formData.verificationNote = ''
  formData.rootCauseText = ''
  fiveWhyItems.value = ['', '', '', '', '']
  fishboneData.man = ''
  fishboneData.machine = ''
  fishboneData.material = ''
  fishboneData.method = ''
  fishboneData.environment = ''
  fishboneData.measurement = ''
  preventionMeasures.value = []
  activeAnalysisTab.value = 'fiveWhy'
  showSourceRef.value = false
}

// 获取来源类型文本
const getSourceTypeText = (sourceType?: string) => {
  const map: Record<string, string> = {
    'NONCONFORMITY': '不符合项',
    'AUDIT': '内部审核',
    'COMPLAINT': '投诉',
    'EQA': '室间质评',
    'RISK': '风险评估',
    'OTHER': '其他',
    'INTERNAL_AUDIT': '内部审核',
    'EXTERNAL_AUDIT': '外部审核',
    'CUSTOMER_COMPLAINT': '客户投诉',
    'MANAGEMENT_REVIEW': '管理评审'
  }
  return map[sourceType || ''] || sourceType || '-'
}

// 获取来源类型标签样式
const getSourceTypeType = (sourceType?: string) => {
  const map: Record<string, any> = {
    'NONCONFORMITY': 'danger',
    'AUDIT': 'primary',
    'COMPLAINT': 'warning',
    'EQA': 'info',
    'RISK': 'info',
    'OTHER': ''
  }
  return map[sourceType || ''] || ''
}

// 获取状态文本
const getStatusText = (status?: string) => {
  const map: Record<string, string> = {
    'PENDING': '待处理',
    'IN_PROGRESS': '进行中',
    'VERIFICATION': '待验证',
    'COMPLETED': '已完成',
    'CLOSED': '已关闭'
  }
  return map[status || ''] || status || '-'
}

// 获取状态标签样式 - 天蓝色主题
const getStatusType = (status?: string) => {
  const map: Record<string, any> = {
    'PENDING': 'warning',      // 待处理-黄色
    'IN_PROGRESS': 'primary',  // 进行中-蓝色(#667eea)
    'VERIFICATION': 'info',    // 待验证
    'COMPLETED': 'success',    // 已完成-绿色
    'CLOSED': 'info'           // 已关闭
  }
  return map[status || ''] || ''
}

// 获取验证结果文本
const getVerificationText = (result?: string) => {
  const map: Record<string, string> = {
    'EFFECTIVE': '有效',
    'PARTIAL': '部分有效',
    'PARTIALLY_EFFECTIVE': '部分有效',
    'INEFFECTIVE': '无效',
    'PENDING': '待验证'
  }
  return map[result || ''] || result || '-'
}

// 获取验证结果标签样式
const getVerificationType = (result?: string) => {
  const map: Record<string, any> = {
    'EFFECTIVE': 'success',
    'PARTIAL': 'warning',
    'PARTIALLY_EFFECTIVE': 'warning',
    'INEFFECTIVE': 'danger',
    'PENDING': 'info'
  }
  return map[result || ''] || ''
}

onMounted(() => {
  loadCorrectiveActions()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-blue: #667eea;
$secondary-blue: #6b46c1;
$light-blue: #f0f9ff;
$bg-color: #f8fafc;
$text-dark: #1e293b;

.corrective-page {
  background: $bg-color;
  min-height: 100vh;

  // Element Plus 主题色覆盖
  :deep(.el-button--primary) {
    background-color: #667eea;
    border-color: #667eea;
    &:hover {
      background-color: #6b46c1;
      border-color: #6b46c1;
    }
  }

  :deep(.el-tag--primary) {
    background-color: #ede9fe;
    border-color: #ddd6fe;
    color: #6b46c1;
  }

  :deep(.el-tag--success) {
    background-color: #d1fae5;
    border-color: #a7f3d0;
    color: #059669;
  }

  :deep(.el-tag--warning) {
    background-color: #fef3c7;
    border-color: #fde68a;
    color: #d97706;
  }

  .page-header {
    background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: 0 2px 8px rgba(0,0,0,0.15);

    .header-left {
      h3 {
        margin: 0;
        font-weight: 600;
        
        display: flex;
        align-items: center;
        gap: 8px;
      }

      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
        
      }
    }

    .header-right {
      display: flex;
      gap: 8px;

      :deep(.el-button--primary) {
        background-color: #667eea;
        border-color: #667eea;
      }
    }
  }

  .cnas-tip {
    margin: 1rem 2rem 0;

    .cnas-files {
      margin-top: 4px;
      font-size: 0.85rem;
      opacity: 0.8;
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }

  .page-content {
    padding: 1.5rem 2rem;
  }

  .stats-row {
    margin-bottom: 1.5rem;

    .stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.stat-card-pending {
  border-left: 4px solid #f59e0b;
  .stat-value { color: #f59e0b; }
}

.stat-card-progress {
  border-left: 4px solid #667eea;
  .stat-value { color: #667eea; }
}

.stat-card-verification {
  border-left: 4px solid #8b5cf6;
  .stat-value { color: #8b5cf6; }
}

.stat-card-completed {
  border-left: 4px solid #10b981;
  .stat-value { color: #10b981; }
}
  }

  .search-filter-card {
    margin-bottom: 1.5rem;

    .search-btns {
      display: flex;
      gap: 8px;
    }
  }

  .content-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .pagination-container {
      display: flex;
      justify-content: flex-end;
      padding: 1rem;
      border-top: 1px solid #ebeef5;
    }
  }

  .text-muted {
    color: #909399;
  }

  // 弹窗样式
  .ca-dialog {
    :deep(.el-dialog__header) {
      background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
      color: white;
      margin-right: 0;
      padding: 15px 20px;

      .el-dialog__title {
        color: white;
      }

      .el-dialog__headerbtn .el-dialog__close {
        color: white;
      }
    }
  }

  .ca-form {
    max-height: 70vh;
    overflow-y: auto;
    padding-right: 10px;

    .analysis-section {
      margin-bottom: 1.5rem;

      .section-label {
        font-weight: 500;
        color: #37474f;
        margin-bottom: 0.5rem;

        &.required::after {
          content: ' *';
          color: #f56c6c;
        }
      }
    }

    .five-why-container {
      .five-why-item {
        display: flex;
        align-items: flex-start;
        margin-bottom: 12px;
        padding: 10px;
        background: #f8f9fa;
        border-radius: 8px;

        .five-why-number {
          width: 30px;
          height: 30px;
          background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          margin-right: 15px;
          flex-shrink: 0;
        }

        .flex-grow-1 {
          flex-grow: 1;
        }
      }
    }

    .root-cause-summary {
      margin-top: 1rem;
      padding: 1rem;
      background: $bg-color;
      border-radius: 8px;
    }

    .fishbone-input-card {
      background: white;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      padding: 12px;
      transition: all 0.2s ease;
      margin-bottom: 8px;

      &:hover {
        box-shadow: 0 4px 12px rgba(14, 165, 233, 0.15);
        border-color: #667eea;
      }

      .card-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.1rem;
        margin-bottom: 8px;

        &.man {
          background: rgba(13, 110, 253, 0.1);
          color: #0d6efd;
        }

        &.machine {
          background: rgba(25, 135, 84, 0.1);
          color: #198754;
        }

        &.material {
          background: rgba(255, 193, 7, 0.1);
          color: #ffc107;
        }

        &.method {
          background: rgba(13, 202, 240, 0.1);
          color: #0dcaf0;
        }

        &.environment {
          background: rgba(108, 117, 125, 0.1);
          color: #6c757d;
        }

        &.measurement {
          background: rgba(220, 53, 69, 0.1);
          color: #dc3545;
        }
      }

      .card-label {
        display: block;
        font-weight: 600;
        font-size: 0.8rem;
        margin-bottom: 6px;

        &.man { color: #0d6efd; }
        &.machine { color: #198754; }
        &.material { color: #b8860b; }
        &.method { color: #0dcaf0; }
        &.environment { color: #6c757d; }
        &.measurement { color: #dc3545; }
      }

      :deep(.el-textarea__inner) {
        resize: none;
        font-size: 0.85rem;
      }
    }

    .fishbone-svg-container {
      background: linear-gradient(135deg, #f8f9fa 0%, #f1f5f9 100%);
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      padding: 20px;
      min-height: 320px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .prevention-section {
      margin: 1rem 0;

      .prevention-input-group {
        margin-bottom: 8px;
      }

      .prevention-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    }

    .effectiveness-check {
      background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%);
      border-radius: 8px;
      padding: 15px;
      margin: 1rem 0;

      .effectiveness-title {
        font-weight: 600;
        margin-bottom: 12px;
        display: flex;
        align-items: center;
        gap: 8px;
      }
    }

    .timeline-section {
      margin-top: 1rem;

      .timeline-label {
        font-weight: 500;
        margin-bottom: 12px;
      }

      .timeline {
        .timeline-item {
          position: relative;
          padding-left: 30px;
          margin-bottom: 15px;

          .timeline-dot {
            position: absolute;
            left: 0;
            top: 5px;
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: #667eea;
            border: 3px solid white;
            box-shadow: 0 0 0 2px #667eea;
          }

          .timeline-content {
            .timeline-time {
              font-size: 0.85rem;
              color: #909399;
            }

            .timeline-text {
              color: #606266;
            }
          }
        }
      }
    }
  }

  .view-content {
    background: $bg-color;
    padding: 10px;
    border-radius: 4px;
    white-space: pre-wrap;
  }

  .chart-container {
    height: 200px;
  }

  .chart-container-large {
    height: 250px;
  }

  .statistics-summary {
    h6 {
      margin-bottom: 12px;
      font-weight: 600;
    }
  }
}

// 响应式处理
@media (max-width: 768px) {
  .corrective-page {
    .page-header {
      flex-direction: column;
      gap: 1rem;
      text-align: center;

      .header-right {
        width: 100%;
        justify-content: center;
      }
    }

    .page-content {
      padding: 1rem;
    }

    .stats-row {
      .el-col {
        margin-bottom: 1rem;
      }
    }

    .fishbone-svg-container {
      margin-top: 15px;
      min-height: 240px;
    }
  }
}
</style>
