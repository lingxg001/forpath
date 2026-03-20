<template>
  <div class="internal-audit-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><DocumentChecked /></el-icon> 内部审核管理</h3>
        <p>CNAS-CL02:2023 Clause 8.8 内部审核</p>
      </div>
      <div>
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增审核计划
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
              <strong>8.8 内部审核</strong> 定期进行内部审核，验证体系的符合性和有效性
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 内部审核程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statistics.totalPlans }}</div>
            <div class="stat-label">审核计划数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.completed }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.totalNc }}</div>
            <div class="stat-label">发现不符合项数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statistics.rectificationRate }}%</div>
            <div class="stat-label">整改完成率</div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签页 -->
      <el-tabs v-model="activeTab" class="nav-tabs-custom" type="border-card">
        <!-- 审核计划 -->
        <el-tab-pane name="auditList">
          <template #label>
            <span><el-icon><List /></el-icon> 审核计划</span>
          </template>
          
          <!-- 搜索筛选 -->
          <div class="filter-section mb-3">
            <el-row :gutter="12">
              <el-col :span="6">
                <el-input v-model="searchForm.keyword" placeholder="搜索审核编号/范围..." clearable @keyup.enter="searchData">
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="searchData">
                  <el-option label="全部状态" value="" />
                  <el-option label="计划中" value="计划中" />
                  <el-option label="实施中" value="实施中" />
                  <el-option label="报告阶段" value="报告阶段" />
                  <el-option label="整改中" value="整改中" />
                  <el-option label="已完成" value="已完成" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.type" placeholder="全部类型" clearable @change="searchData">
                  <el-option label="全部类型" value="" />
                  <el-option label="年度计划" value="年度计划" />
                  <el-option label="季度审核" value="季度审核" />
                  <el-option label="月度审核" value="月度审核" />
                  <el-option label="专项审核" value="专项审核" />
                </el-select>
              </el-col>
              <el-col :span="6" class="text-end">
                <el-button type="primary" plain @click="searchData">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button type="success" plain @click="exportData">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 审核列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><List /></el-icon> 审核计划列表</span>
              <span class="text-muted small">共 {{ pagination.total }} 条记录</span>
            </div>
            <el-table :data="auditList" class="table-modern" v-loading="loading" stripe>
              <el-table-column prop="auditNo" label="审核编号" min-width="130">
                <template #default="{ row }">
                  <span class="fw-medium text-primary">{{ row.auditNo }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="auditDate" label="审核日期" min-width="110" />
              <el-table-column prop="scope" label="审核范围" min-width="200" show-overflow-tooltip />
              <el-table-column prop="leader" label="审核组长" min-width="100" />
              <el-table-column prop="auditors" label="审核员" min-width="150" show-overflow-tooltip>
                <template #default="{ row }">
                  <el-tag v-for="(auditor, index) in row.auditors?.split(',')" :key="index" size="small" class="me-1">
                    {{ auditor.trim() }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" min-width="100">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small" effect="dark">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="ncCount" label="不符合项" min-width="90" align="center">
                <template #default="{ row }">
                  <el-badge :value="row.ncCount" :type="row.ncCount > 0 ? 'danger' : 'success'" class="nc-badge" />
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="220">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewAuditDetail(row)">
                    <el-icon><View /></el-icon> 查看
                  </el-button>
                  <el-button size="small" type="success" plain @click="editAudit(row)">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button size="small" type="danger" plain @click="deleteAudit(row)">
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

        <!-- 审核流程 -->
        <el-tab-pane name="process">
          <template #label>
            <span><el-icon><VideoPlay /></el-icon> 审核流程</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><VideoPlay /></el-icon> 审核流程跟踪</span>
            </div>
            <div class="process-flow p-4">
              <el-steps :active="activeProcessStep" finish-status="success" process-status="process">
                <el-step title="计划" description="制定审核计划">
                  <template #icon>
                    <el-icon><Document /></el-icon>
                  </template>
                </el-step>
                <el-step title="实施" description="现场审核实施">
                  <template #icon>
                    <el-icon><VideoPlay /></el-icon>
                  </template>
                </el-step>
                <el-step title="报告" description="编写审核报告">
                  <template #icon>
                    <el-icon><DocumentChecked /></el-icon>
                  </template>
                </el-step>
                <el-step title="整改" description="不符合项整改">
                  <template #icon>
                    <el-icon><FirstAidKit /></el-icon>
                  </template>
                </el-step>
                <el-step title="验证" description="整改效果验证">
                  <template #icon>
                    <el-icon><CircleCheck /></el-icon>
                  </template>
                </el-step>
              </el-steps>
            </div>
            
            <!-- 流程状态详情 -->
            <div class="process-details p-4">
              <el-row :gutter="20">
                <el-col :span="12" v-for="(step, index) in processSteps" :key="index">
                  <el-card :class="['step-card', step.status]" shadow="hover">
                    <div class="step-header">
                      <el-icon :size="24" :class="step.status"><component :is="step.icon" /></el-icon>
                      <div class="step-info">
                        <h4>{{ step.title }}</h4>
                        <p class="text-muted">{{ step.description }}</p>
                      </div>
                      <el-tag :type="step.status === 'completed' ? 'success' : step.status === 'active' ? 'primary' : 'info'" size="small">
                        {{ step.statusText }}
                      </el-tag>
                    </div>
                    <div class="step-content" v-if="step.status !== 'pending'">
                      <p><strong>负责人:</strong> {{ step.responsible || '-' }}</p>
                      <p><strong>日期:</strong> {{ step.date || '-' }}</p>
                      <p v-if="step.notes"><strong>备注:</strong> {{ step.notes }}</p>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </div>
        </el-tab-pane>

        <!-- 不符合项跟踪 -->
        <el-tab-pane name="nonconformity">
          <template #label>
            <span>
              <el-icon><Warning /></el-icon> 不符合项跟踪
              <el-badge v-if="totalNcCount > 0" :value="totalNcCount" class="ms-1" type="danger" />
            </span>
          </template>
          <div class="filter-section mb-3">
            <el-row :gutter="12">
              <el-col :span="6">
                <el-input v-model="ncSearch.keyword" placeholder="搜索不符合项编号..." clearable>
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="ncSearch.status" placeholder="全部状态" clearable>
                  <el-option label="全部状态" value="" />
                  <el-option label="待整改" value="待整改" />
                  <el-option label="整改中" value="整改中" />
                  <el-option label="待验证" value="待验证" />
                  <el-option label="已关闭" value="已关闭" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="ncSearch.severity" placeholder="严重程度" clearable>
                  <el-option label="全部" value="" />
                  <el-option label="严重" value="严重" />
                  <el-option label="一般" value="一般" />
                  <el-option label="轻微" value="轻微" />
                </el-select>
              </el-col>
              <el-col :span="6" class="text-end">
                <el-button type="primary" plain @click="searchNcData">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button type="success" plain @click="exportNcData">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
              </el-col>
            </el-row>
          </div>
          
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><Warning /></el-icon> 不符合项列表</span>
            </div>
            <el-table :data="nonconformityList" class="table-modern" v-loading="ncLoading" stripe>
              <el-table-column prop="ncNo" label="不符合项编号" min-width="130">
                <template #default="{ row }">
                  <span class="fw-medium text-danger">{{ row.ncNo }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="auditNo" label="关联审核" min-width="120" />
              <el-table-column prop="description" label="不符合描述" min-width="250" show-overflow-tooltip />
              <el-table-column prop="clause" label="涉及条款" min-width="120" />
              <el-table-column prop="severity" label="严重程度" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getSeverityType(row.severity)" size="small" effect="dark">
                    {{ row.severity }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="responsible" label="责任人" min-width="100" />
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getNcStatusType(row.status)" size="small">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="dueDate" label="限期整改" min-width="110" />
              <el-table-column label="操作" fixed="right" min-width="180">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewNcDetail(row)">查看</el-button>
                  <el-button size="small" type="warning" plain @click="handleRectification(row)">整改</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 审核检查表 -->
        <el-tab-pane name="checklist">
          <template #label>
            <span><el-icon><CircleCheck /></el-icon> 审核检查表</span>
          </template>
          <div class="content-card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <span><el-icon><CircleCheck /></el-icon> CNAS-CL02:2023 审核检查表</span>
              <el-button type="primary" size="small" @click="addChecklistItem">
                <el-icon><Plus /></el-icon> 新增检查项
              </el-button>
            </div>
            <el-collapse v-model="activeChecklistGroups" class="checklist-collapse">
              <el-collapse-item v-for="(group, index) in checklistGroups" :key="index" :title="group.title" :name="index">
                <el-table :data="group.items" class="table-modern" size="small">
                  <el-table-column type="index" width="50" />
                  <el-table-column prop="item" label="检查内容" min-width="300" show-overflow-tooltip />
                  <el-table-column prop="clause" label="对应条款" min-width="100" />
                  <el-table-column prop="method" label="检查方法" min-width="150" show-overflow-tooltip />
                  <el-table-column label="检查结果" min-width="120">
                    <template #default="{ row }">
                      <el-radio-group v-model="row.result" size="small">
                        <el-radio-button label="符合">符合</el-radio-button>
                        <el-radio-button label="不符合">不符合</el-radio-button>
                        <el-radio-button label="N/A">N/A</el-radio-button>
                      </el-radio-group>
                    </template>
                  </el-table-column>
                  <el-table-column prop="notes" label="备注" min-width="150">
                    <template #default="{ row }">
                      <el-input v-model="row.notes" size="small" placeholder="输入备注..." />
                    </template>
                  </el-table-column>
                </el-table>
              </el-collapse-item>
            </el-collapse>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑审核计划弹窗 -->
    <el-dialog v-model="auditModal.visible" :title="auditModal.title" width="750px" destroy-on-close>
      <el-form ref="auditFormRef" :model="auditForm" :rules="auditRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="审核编号" prop="auditNo">
              <el-input v-model="auditForm.auditNo" placeholder="如：IA-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核类型" prop="auditType">
              <el-select v-model="auditForm.auditType" placeholder="请选择" style="width: 100%">
                <el-option label="年度计划" value="年度计划" />
                <el-option label="季度审核" value="季度审核" />
                <el-option label="月度审核" value="月度审核" />
                <el-option label="专项审核" value="专项审核" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="审核日期" prop="auditDate">
              <el-date-picker v-model="auditForm.auditDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="auditForm.status" placeholder="请选择" style="width: 100%">
                <el-option label="计划中" value="计划中" />
                <el-option label="实施中" value="实施中" />
                <el-option label="报告阶段" value="报告阶段" />
                <el-option label="整改中" value="整改中" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="审核范围" prop="scope">
          <el-input v-model="auditForm.scope" type="textarea" :rows="2" placeholder="请输入审核范围" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="审核组长" prop="leader">
              <el-input v-model="auditForm.leader" placeholder="请输入审核组长" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="审核员" prop="auditors">
              <el-input v-model="auditForm.auditors" placeholder="多个审核员用逗号分隔" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="不符合项数">
              <el-input-number v-model="auditForm.ncCount" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="整改完成率">
              <el-input-number v-model="auditForm.rectificationRate" :min="0" :max="100" style="width: 100%">
                <template #append>%</template>
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="审核结论">
          <el-input v-model="auditForm.conclusion" type="textarea" :rows="2" placeholder="请输入审核结论" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="auditForm.remarks" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="auditModal.visible = false">取消</el-button>
        <el-button type="primary" @click="saveAudit">保存</el-button>
      </template>
    </el-dialog>

    <!-- 审核详情弹窗 -->
    <el-dialog v-model="detailModal.visible" title="审核详情" width="850px" destroy-on-close>
      <el-row :gutter="20">
        <el-col :span="12">
          <h4 class="section-title">基本信息</h4>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="审核编号">{{ detailModal.data.auditNo }}</el-descriptions-item>
            <el-descriptions-item label="审核类型">{{ detailModal.data.auditType }}</el-descriptions-item>
            <el-descriptions-item label="审核日期">{{ detailModal.data.auditDate }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(detailModal.data.status)" size="small">{{ detailModal.data.status }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="审核范围">{{ detailModal.data.scope }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
        <el-col :span="12">
          <h4 class="section-title">人员信息</h4>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="审核组长">{{ detailModal.data.leader }}</el-descriptions-item>
            <el-descriptions-item label="审核员">{{ detailModal.data.auditors }}</el-descriptions-item>
            <el-descriptions-item label="不符合项数">
              <el-badge :value="detailModal.data.ncCount || 0" :type="(detailModal.data.ncCount || 0) > 0 ? 'danger' : 'success'" />
            </el-descriptions-item>
            <el-descriptions-item label="整改完成率">{{ detailModal.data.rectificationRate || 0 }}%</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ detailModal.data.createTime }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>
      <el-divider />
      <h4 class="section-title">审核流程进度</h4>
      <el-steps :active="getProcessStep(detailModal.data.status)" finish-status="success" simple>
        <el-step title="计划" />
        <el-step title="实施" />
        <el-step title="报告" />
        <el-step title="整改" />
        <el-step title="验证" />
      </el-steps>
      <el-divider />
      <h4 class="section-title">审核结论</h4>
      <p class="text-muted">{{ detailModal.data.conclusion || '暂无结论' }}</p>
      <h4 class="section-title mt-3">备注</h4>
      <p class="text-muted">{{ detailModal.data.remarks || '无' }}</p>
      
      <!-- 关联不符合项 -->
      <template v-if="detailModal.relatedNc && detailModal.relatedNc.length > 0">
        <el-divider />
        <h4 class="section-title">关联不符合项</h4>
        <el-table :data="detailModal.relatedNc" size="small" border>
          <el-table-column prop="ncNo" label="编号" width="120" />
          <el-table-column prop="description" label="描述" show-overflow-tooltip />
          <el-table-column prop="severity" label="严重程度" width="90">
            <template #default="{ row }">
              <el-tag :type="getSeverityType(row.severity)" size="small">{{ row.severity }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="getNcStatusType(row.status)" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template #footer>
        <el-button @click="detailModal.visible = false">关闭</el-button>
        <el-button type="primary" @click="editFromDetail">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
      </template>
    </el-dialog>

    <!-- 不符合项详情弹窗 -->
    <el-dialog v-model="ncDetailModal.visible" title="不符合项详情" width="700px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="不符合项编号" :span="2">{{ ncDetailModal.data.ncNo }}</el-descriptions-item>
        <el-descriptions-item label="关联审核">{{ ncDetailModal.data.auditNo }}</el-descriptions-item>
        <el-descriptions-item label="严重程度">
          <el-tag :type="getSeverityType(ncDetailModal.data.severity)" size="small">{{ ncDetailModal.data.severity }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="涉及条款">{{ ncDetailModal.data.clause }}</el-descriptions-item>
        <el-descriptions-item label="责任人">{{ ncDetailModal.data.responsible }}</el-descriptions-item>
        <el-descriptions-item label="限期整改">{{ ncDetailModal.data.dueDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getNcStatusType(ncDetailModal.data.status)" size="small">{{ ncDetailModal.data.status }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建日期">{{ ncDetailModal.data.createDate }}</el-descriptions-item>
        <el-descriptions-item label="不符合描述" :span="2">{{ ncDetailModal.data.description }}</el-descriptions-item>
        <el-descriptions-item label="原因分析" :span="2">{{ ncDetailModal.data.rootCause || '待填写' }}</el-descriptions-item>
        <el-descriptions-item label="纠正措施" :span="2">{{ ncDetailModal.data.correctiveAction || '待填写' }}</el-descriptions-item>
        <el-descriptions-item label="预防措施" :span="2">{{ ncDetailModal.data.preventiveAction || '待填写' }}</el-descriptions-item>
        <el-descriptions-item label="验证结果" :span="2">{{ ncDetailModal.data.verificationResult || '待验证' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="ncDetailModal.visible = false">关闭</el-button>
        <el-button type="warning" @click="startRectification">开始整改</el-button>
      </template>
    </el-dialog>

    <!-- 整改处理弹窗 -->
    <el-dialog v-model="rectificationModal.visible" title="不符合项整改" width="650px" destroy-on-close>
      <el-form ref="rectificationFormRef" :model="rectificationForm" label-width="100px">
        <el-form-item label="不符合项">
          <el-input :model-value="rectificationForm.ncNo" disabled />
        </el-form-item>
        <el-form-item label="原因分析" prop="rootCause">
          <el-input v-model="rectificationForm.rootCause" type="textarea" :rows="3" placeholder="分析不符合项产生的根本原因" />
        </el-form-item>
        <el-form-item label="纠正措施" prop="correctiveAction">
          <el-input v-model="rectificationForm.correctiveAction" type="textarea" :rows="3" placeholder="制定纠正措施消除不符合" />
        </el-form-item>
        <el-form-item label="预防措施" prop="preventiveAction">
          <el-input v-model="rectificationForm.preventiveAction" type="textarea" :rows="3" placeholder="制定预防措施防止再发生" />
        </el-form-item>
        <el-form-item label="整改期限" prop="completionDate">
          <el-date-picker v-model="rectificationForm.completionDate" type="date" placeholder="选择完成日期" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="附件">
          <el-upload action="#" :auto-upload="false" :limit="3">
            <el-button type="primary">
              <el-icon><Upload /></el-icon> 上传附件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">支持PDF、Word、图片等格式，单个文件不超过10MB</div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rectificationModal.visible = false">取消</el-button>
        <el-button type="primary" @click="submitRectification">提交整改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  DocumentChecked, ArrowLeft, Plus, List, Search, Download, View, Edit, Delete,
  Collection, Document, VideoPlay, FirstAidKit, CircleCheck,
  Warning, Upload
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface AuditPlan {
  id?: number
  auditNo: string
  auditType: string
  scope: string
  auditDate: string
  leader: string
  auditors: string
  status: '计划中' | '实施中' | '报告阶段' | '整改中' | '已完成' | '报告中'
  ncCount: number
  rectificationRate: number
  conclusion: string
  remarks: string
  createTime?: string
}

interface Nonconformity {
  id?: number
  ncNo: string
  auditNo: string
  description: string
  clause: string
  severity: '严重' | '一般' | '轻微'
  responsible: string
  status: '待整改' | '整改中' | '待验证' | '已关闭'
  dueDate: string
  createDate?: string
  rootCause?: string
  correctiveAction?: string
  preventiveAction?: string
  verificationResult?: string
}

interface ChecklistItem {
  id?: number
  item: string
  clause: string
  method: string
  result?: '符合' | '不符合' | 'N/A'
  notes?: string
}

interface ChecklistGroup {
  title: string
  items: ChecklistItem[]
}

interface ProcessStep {
  title: string
  description: string
  icon: any
  status: 'completed' | 'active' | 'pending'
  statusText: string
  responsible?: string
  date?: string
  notes?: string
}

// ==================== Mock 数据 ====================
const defaultAuditList: AuditPlan[] = [
  {
    id: 1,
    auditNo: 'IA-2024-001',
    auditType: '年度计划',
    scope: '质量管理体系全要素审核',
    auditDate: '2024-01-15',
    leader: '张三',
    auditors: '张三, 李四, 王五',
    status: '已完成',
    ncCount: 2,
    rectificationRate: 100,
    conclusion: '体系运行有效，符合CNAS-CL02:2023要求',
    remarks: '已完成所有不符合项整改',
    createTime: '2024-01-01 10:00:00'
  },
  {
    id: 2,
    auditNo: 'IA-2024-002',
    auditType: '季度审核',
    scope: '样本采集与处理流程',
    auditDate: '2024-03-20',
    leader: '李四',
    auditors: '李四, 赵六',
    status: '已完成',
    ncCount: 1,
    rectificationRate: 100,
    conclusion: '样本处理流程符合规范',
    remarks: '1项轻微不符合已整改',
    createTime: '2024-03-01 09:00:00'
  },
  {
    id: 3,
    auditNo: 'IA-2024-003',
    auditType: '年度计划',
    scope: '设备管理与校准程序',
    auditDate: '2024-06-10',
    leader: '王五',
    auditors: '王五, 钱七, 孙八',
    status: '整改中',
    ncCount: 3,
    rectificationRate: 67,
    conclusion: '',
    remarks: '2项已整改，1项整改中',
    createTime: '2024-05-15 14:00:00'
  },
  {
    id: 4,
    auditNo: 'IA-2024-004',
    auditType: '专项审核',
    scope: '信息系统与数据安全',
    auditDate: '2024-08-05',
    leader: '赵六',
    auditors: '赵六, 周九',
    status: '实施中',
    ncCount: 0,
    rectificationRate: 0,
    conclusion: '',
    remarks: '正在实施中',
    createTime: '2024-07-20 11:00:00'
  },
  {
    id: 5,
    auditNo: 'IA-2024-005',
    auditType: '月度审核',
    scope: '质量控制程序执行',
    auditDate: '2024-09-15',
    leader: '钱七',
    auditors: '钱七',
    status: '计划中',
    ncCount: 0,
    rectificationRate: 0,
    conclusion: '',
    remarks: '计划阶段',
    createTime: '2024-09-01 08:30:00'
  },
  {
    id: 6,
    auditNo: 'IA-2024-006',
    auditType: '季度审核',
    scope: '人员培训与能力评估',
    auditDate: '2024-10-20',
    leader: '孙八',
    auditors: '孙八, 吴十',
    status: '报告阶段',
    ncCount: 1,
    rectificationRate: 0,
    conclusion: '',
    remarks: '编写审核报告中',
    createTime: '2024-10-01 10:00:00'
  }
]

const defaultNcList: Nonconformity[] = [
  {
    id: 1,
    ncNo: 'NC-2024-001',
    auditNo: 'IA-2024-001',
    description: '部分设备校准记录未及时更新',
    clause: '6.4 设备',
    severity: '一般',
    responsible: '设备管理员',
    status: '已关闭',
    dueDate: '2024-01-30',
    createDate: '2024-01-15',
    rootCause: '校准提醒机制不完善',
    correctiveAction: '建立校准到期预警系统',
    preventiveAction: '每月检查校准计划',
    verificationResult: '已验证有效'
  },
  {
    id: 2,
    ncNo: 'NC-2024-002',
    auditNo: 'IA-2024-001',
    description: '新员工培训记录不完整',
    clause: '6.2 人员',
    severity: '轻微',
    responsible: '培训主管',
    status: '已关闭',
    dueDate: '2024-01-25',
    createDate: '2024-01-15',
    rootCause: '培训档案管理不规范',
    correctiveAction: '补充完整培训记录',
    preventiveAction: '建立培训档案检查清单',
    verificationResult: '已验证有效'
  },
  {
    id: 3,
    ncNo: 'NC-2024-003',
    auditNo: 'IA-2024-003',
    description: '质控品存储温度记录缺失',
    clause: '7.3.7 检验过程',
    severity: '严重',
    responsible: '质控专员',
    status: '整改中',
    dueDate: '2024-07-10',
    createDate: '2024-06-10',
    rootCause: '温度监控系统故障',
    correctiveAction: '维修监控系统，补录温度记录',
    preventiveAction: '定期维护监控设备',
    verificationResult: ''
  },
  {
    id: 4,
    ncNo: 'NC-2024-004',
    auditNo: 'IA-2024-003',
    description: '室间质评结果分析不及时',
    clause: '7.3.7.2 室内质控',
    severity: '一般',
    responsible: '质控主管',
    status: '待验证',
    dueDate: '2024-07-05',
    createDate: '2024-06-10',
    rootCause: '分析流程不明确',
    correctiveAction: '制定室间质评结果分析SOP',
    preventiveAction: '设置结果分析提醒',
    verificationResult: ''
  },
  {
    id: 5,
    ncNo: 'NC-2024-005',
    auditNo: 'IA-2024-006',
    description: '某技术员操作考核未通过',
    clause: '6.2 人员',
    severity: '一般',
    responsible: '技术主管',
    status: '待整改',
    dueDate: '2024-11-05',
    createDate: '2024-10-20',
    rootCause: '培训不足',
    correctiveAction: '安排再培训和考核',
    preventiveAction: '加强岗前培训',
    verificationResult: ''
  }
]

const defaultChecklistGroups: ChecklistGroup[] = [
 {
    title: '4 通用要求',
    items: [
      { item: '实验室是否公正地实施实验室活动，并从结构和管理上保证公正性？', clause: '4.1.1', method: '查看质量手册、组织结构', result: '符合', notes: '' },
      { item: '实验室管理层是否对公正性做出承诺？', clause: '4.1.2', method: '查看公正性声明', result: '符合', notes: '' },
      { item: '实验室是否持续识别影响公正性的风险？', clause: '4.1.4', method: '查看风险评估记录', result: '符合', notes: '' }
    ]
  },
  {
    title: '5 结构和管理要求',
    items: [
      { item: '实验室或其所属组织是否为法律实体，或法律实体中被明确界定的一部分？', clause: '5.1', method: '查看营业执照、法人证书', result: '符合', notes: '' },
      { item: '实验室管理层是否对实验室活动全权负责？', clause: '5.2', method: '查看任命文件、职责分工', result: '符合', notes: '' },
      { item: '实验室是否建立并维护一套与各项工作相适应的管理体系？', clause: '5.4', method: '查看体系文件清单', result: '符合', notes: '' }
    ]
  },
  {
    title: '6 资源要求',
    items: [
      { item: '实验室是否配备与所开展检验活动相适应的人员？', clause: '6.2.1', method: '查看人员花名册、资质证明', result: '符合', notes: '' },
      { item: '实验室是否有足够的人力资源满足检验工作量需求？', clause: '6.2.2', method: '查看工作量统计、人员排班', result: '符合', notes: '' },
      { item: '设备是否能够达到所要求的计量学性能？', clause: '6.4.4', method: '查看设备校准证书', result: '符合', notes: '' },
      { item: '测量结果是否能够溯源至SI单位？', clause: '6.4.7', method: '查看溯源图、校准证书', result: '符合', notes: '' }
    ]
  },
  {
    title: '7 过程要求',
    items: [
      { item: '检验前过程是否满足患者和临床医护部门的需求？', clause: '7.1', method: '查看服务协议、满意度调查', result: '符合', notes: '' },
      { item: '样本采集和处理是否符合相应要求？', clause: '7.2', method: '查看SOP、现场观察', result: '符合', notes: '' },
      { item: '检验方法是否经过确认或验证？', clause: '7.3.1', method: '查看方法验证报告', result: '符合', notes: '' },
      { item: '是否建立室内质控程序？', clause: '7.3.7.2', method: '查看质控SOP、质控图', result: '符合', notes: '' },
      { item: '是否参加室间质量评价？', clause: '7.3.7.3', method: '查看EQA报告', result: '符合', notes: '' }
    ]
  },
  {
    title: '8 管理体系要求',
    items: [
      { item: '是否定期进行内部审核？', clause: '8.8', method: '查看内审计划、内审报告', result: '符合', notes: '' },
      { item: '是否定期进行管理评审？', clause: '8.9', method: '查看管理评审记录', result: '符合', notes: '' },
      { item: '是否建立纠正措施程序？', clause: '8.10', method: '查看程序文件、纠正措施记录', result: '符合', notes: '' },
      { item: '是否持续改进管理体系的有效性？', clause: '8.11', method: '查看改进记录', result: '符合', notes: '' }
    ]
  }
]

// ==================== 响应式状态 ====================
const loading = ref(false)
const ncLoading = ref(false)
const activeTab = ref('auditList')
const activeProcessStep = ref(2)
const activeChecklistGroups = ref([0, 1, 2, 3, 4])

// 统计数据
const statistics = reactive({
  totalPlans: 0,
  completed: 0,
  totalNc: 0,
  rectificationRate: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  type: ''
})

const ncSearch = reactive({
  keyword: '',
  status: '',
  severity: ''
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 数据列表
const auditList = ref<AuditPlan[]>([])
const nonconformityList = ref<Nonconformity[]>([])
const checklistGroups = ref<ChecklistGroup[]>([])

// 流程步骤
const processSteps = ref<ProcessStep[]>([
  { title: '计划', description: '制定审核计划', icon: Document, status: 'completed', statusText: '已完成', responsible: '张三', date: '2024-06-01', notes: '已批准' },
  { title: '实施', description: '现场审核实施', icon: VideoPlay, status: 'completed', statusText: '已完成', responsible: '张三、李四', date: '2024-06-10', notes: '按计划完成' },
  { title: '报告', description: '编写审核报告', icon: DocumentChecked, status: 'active', statusText: '进行中', responsible: '张三', date: '2024-06-15', notes: '编写中' },
  { title: '整改', description: '不符合项整改', icon: FirstAidKit, status: 'pending', statusText: '待开始', responsible: '各责任部门', date: '', notes: '' },
  { title: '验证', description: '整改效果验证', icon: CircleCheck, status: 'pending', statusText: '待开始', responsible: '审核组', date: '', notes: '' }
])

// 弹窗状态
const auditModal = reactive({
  visible: false,
  title: '新增审核计划',
  isEdit: false,
  editId: null as number | null
})

const detailModal = reactive({
  visible: false,
  data: {} as AuditPlan,
  relatedNc: [] as Nonconformity[]
})

const ncDetailModal = reactive({
  visible: false,
  data: {} as Nonconformity
})

const rectificationModal = reactive({
  visible: false,
  ncId: null as number | null
})

// 表单数据
const auditForm = reactive<AuditPlan>({
  auditNo: '',
  auditType: '年度计划',
  scope: '',
  auditDate: '',
  leader: '',
  auditors: '',
  status: '计划中',
  ncCount: 0,
  rectificationRate: 0,
  conclusion: '',
  remarks: ''
})

const rectificationForm = reactive({
  ncNo: '',
  rootCause: '',
  correctiveAction: '',
  preventiveAction: '',
  completionDate: ''
})

// 表单引用
const auditFormRef = ref<FormInstance>()
const rectificationFormRef = ref<FormInstance>()

// 表单校验规则
const auditRules: FormRules = {
  auditNo: [{ required: true, message: '请输入审核编号', trigger: 'blur' }],
  auditType: [{ required: true, message: '请选择审核类型', trigger: 'change' }],
  auditDate: [{ required: true, message: '请选择审核日期', trigger: 'change' }],
  scope: [{ required: true, message: '请输入审核范围', trigger: 'blur' }],
  leader: [{ required: true, message: '请输入审核组长', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// ==================== 计算属性 ====================
const totalNcCount = computed(() => {
  return nonconformityList.value.filter(nc => nc.status !== '已关闭').length
})

// ==================== 方法 ====================
const initMockData = () => {
  const storedAudits = localStorage.getItem('mockInternalAudits')
  const storedNcs = localStorage.getItem('mockNonconformities')
  const storedChecklist = localStorage.getItem('mockChecklist')
  
  if (storedAudits) {
    auditList.value = JSON.parse(storedAudits)
  } else {
    auditList.value = [...defaultAuditList]
    localStorage.setItem('mockInternalAudits', JSON.stringify(auditList.value))
  }
  
  if (storedNcs) {
    nonconformityList.value = JSON.parse(storedNcs)
  } else {
    nonconformityList.value = [...defaultNcList]
    localStorage.setItem('mockNonconformities', JSON.stringify(nonconformityList.value))
  }
  
  if (storedChecklist) {
    checklistGroups.value = JSON.parse(storedChecklist)
  } else {
    checklistGroups.value = JSON.parse(JSON.stringify(defaultChecklistGroups))
    localStorage.setItem('mockChecklist', JSON.stringify(checklistGroups.value))
  }
  
  pagination.total = auditList.value.length
  calculateStatistics()
}

const calculateStatistics = () => {
  statistics.totalPlans = auditList.value.length
  statistics.completed = auditList.value.filter(a => a.status === '已完成').length
  statistics.totalNc = nonconformityList.value.length
  
  const closedNc = nonconformityList.value.filter(nc => nc.status === '已关闭').length
  statistics.rectificationRate = nonconformityList.value.length > 0 
    ? Math.round((closedNc / nonconformityList.value.length) * 100) 
    : 100
}

const getStatusType = (status: string): 'success' | 'warning' | 'primary' | 'info' | 'danger' => {
  const map: Record<string, 'success' | 'warning' | 'primary' | 'info' | 'danger'> = {
    '已完成': 'success',
    '整改中': 'warning',
    '报告中': 'info',
    '实施中': 'primary',
    '计划中': 'info'
  }
  return map[status] || ''
}

const getSeverityType = (severity: string): 'danger' | 'warning' | 'success' => {
  const map: Record<string, 'danger' | 'warning' | 'success'> = {
    '严重': 'danger',
    '一般': 'warning',
    '轻微': 'success'
  }
  return map[severity] || 'info'
}

const getNcStatusType = (status: string): 'success' | 'warning' | 'primary' | 'danger' => {
  const map: Record<string, 'success' | 'warning' | 'primary' | 'danger'> = {
    '已关闭': 'success',
    '待验证': 'warning',
    '整改中': 'primary',
    '待整改': 'danger'
  }
  return map[status] || ''
}

const getProcessStep = (status: string): number => {
  const map: Record<string, number> = {
    '计划中': 0,
    '实施中': 1,
    '报告中': 2,
    '整改中': 3,
    '已完成': 5
  }
  return map[status] || 0
}

const searchData = () => {
  loading.value = true
  setTimeout(() => {
    let result = [...auditList.value]
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(item => 
        item.auditNo.toLowerCase().includes(keyword) ||
        item.scope.toLowerCase().includes(keyword)
      )
    }
    
    if (searchForm.status) {
      result = result.filter(item => item.status === searchForm.status)
    }
    
    if (searchForm.type) {
      result = result.filter(item => item.auditType === searchForm.type)
    }
    
    pagination.total = result.length
    loading.value = false
  }, 300)
}

const searchNcData = () => {
  ncLoading.value = true
  setTimeout(() => {
    let result = [...nonconformityList.value]
    
    if (ncSearch.keyword) {
      const keyword = ncSearch.keyword.toLowerCase()
      result = result.filter(item => 
        item.ncNo.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword)
      )
    }
    
    if (ncSearch.status) {
      result = result.filter(item => item.status === ncSearch.status)
    }
    
    if (ncSearch.severity) {
      result = result.filter(item => item.severity === ncSearch.severity)
    }
    
    ncLoading.value = false
  }, 300)
}

const handlePageChange = (page: number) => {
  pagination.current = page
}

const handleSizeChange = (size: number) => {
  pagination.size = size
  pagination.current = 1
}

const openAddModal = () => {
  auditModal.isEdit = false
  auditModal.title = '新增审核计划'
  auditModal.editId = null
  
  auditForm.auditNo = `IA-${new Date().getFullYear()}-${String(auditList.value.length + 1).padStart(3, '0')}`
  auditForm.auditType = '年度计划'
  auditForm.scope = ''
  auditForm.auditDate = ''
  auditForm.leader = ''
  auditForm.auditors = ''
  auditForm.status = '计划中'
  auditForm.ncCount = 0
  auditForm.rectificationRate = 0
  auditForm.conclusion = ''
  auditForm.remarks = ''
  
  auditModal.visible = true
}

const editAudit = (row: AuditPlan) => {
  auditModal.isEdit = true
  auditModal.title = '编辑审核计划'
  auditModal.editId = row.id || null
  Object.assign(auditForm, row)
  auditModal.visible = true
}

const saveAudit = async () => {
  if (!auditFormRef.value) return
  
  await auditFormRef.value.validate((valid) => {
    if (valid) {
      if (auditModal.isEdit && auditModal.editId) {
        const index = auditList.value.findIndex(a => a.id === auditModal.editId)
        if (index !== -1) {
          auditList.value[index] = { ...auditForm, id: auditModal.editId }
          ElMessage.success('审核计划更新成功')
        }
      } else {
        const newAudit: AuditPlan = {
          ...auditForm,
          id: Date.now(),
          createTime: new Date().toLocaleString()
        }
        auditList.value.push(newAudit)
        ElMessage.success('审核计划创建成功')
      }
      
      localStorage.setItem('mockInternalAudits', JSON.stringify(auditList.value))
      calculateStatistics()
      auditModal.visible = false
    }
  })
}

const deleteAudit = (row: AuditPlan) => {
  ElMessageBox.confirm('确定要删除这条审核记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = auditList.value.findIndex(a => a.id === row.id)
    if (index !== -1) {
      auditList.value.splice(index, 1)
      localStorage.setItem('mockInternalAudits', JSON.stringify(auditList.value))
      calculateStatistics()
      pagination.total = auditList.value.length
      ElMessage.success('删除成功')
    }
  })
}

const viewAuditDetail = (row: AuditPlan) => {
  detailModal.data = row
  detailModal.relatedNc = nonconformityList.value.filter(nc => nc.auditNo === row.auditNo)
  detailModal.visible = true
}

const editFromDetail = () => {
  detailModal.visible = false
  if (detailModal.data.id) {
    editAudit(detailModal.data)
  }
}

const viewNcDetail = (row: Nonconformity) => {
  ncDetailModal.data = row
  ncDetailModal.visible = true
}

const handleRectification = (row: Nonconformity) => {
  rectificationModal.ncId = row.id || null
  rectificationForm.ncNo = row.ncNo
  rectificationForm.rootCause = row.rootCause || ''
  rectificationForm.correctiveAction = row.correctiveAction || ''
  rectificationForm.preventiveAction = row.preventiveAction || ''
  rectificationForm.completionDate = ''
  rectificationModal.visible = true
}

const startRectification = () => {
  ncDetailModal.visible = false
  if (ncDetailModal.data.id) {
    handleRectification(ncDetailModal.data)
  }
}

const submitRectification = () => {
  if (rectificationModal.ncId) {
    const index = nonconformityList.value.findIndex(nc => nc.id === rectificationModal.ncId)
    if (index !== -1) {
      nonconformityList.value[index].rootCause = rectificationForm.rootCause
      nonconformityList.value[index].correctiveAction = rectificationForm.correctiveAction
      nonconformityList.value[index].preventiveAction = rectificationForm.preventiveAction
      nonconformityList.value[index].status = '待验证'
      
      localStorage.setItem('mockNonconformities', JSON.stringify(nonconformityList.value))
      calculateStatistics()
      ElMessage.success('整改方案提交成功')
      rectificationModal.visible = false
    }
  }
}

const exportData = () => {
  ElMessage.success('数据导出成功')
}

const exportNcData = () => {
  ElMessage.success('不符合项数据导出成功')
}

const addChecklistItem = () => {
  ElMessage.info('新增检查项功能开发中')
}

// ==================== 生命周期 ====================
onMounted(() => {
  initMockData()
})
</script>

<style scoped lang="scss">
$primary-color: #5a67d8;
$primary-dark: #6b46c1;
$accent-green: #10b981;
$accent-warning: #f59e0b;
$accent-info: #0ea5e9;
$accent-danger: #ef4444;
$bg-color: #f8fafc;

.internal-audit-management {
  min-height: 100vh;
  background-color: $bg-color;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, $primary-color 0%, $primary-dark 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }

  .btn-action {
    margin-left: 0.5rem;
  }
}

// CNAS条款提示
.alert-clause {
  :deep(.el-alert__title) {
    width: 100%;
  }
}

.me-2 {
  margin-right: 0.5rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

// 统计卡片
.stat-card {
  background: white;
  border-radius: 10px;
  padding: 1.25rem;
  text-align: center;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  
  &:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    transform: translateY(-2px);
  }
  
  &.border-primary {
    border-left: 4px solid $primary-color;
  }
  
  &.border-success {
    border-left: 4px solid $accent-green;
  }
  
  &.border-warning {
    border-left: 4px solid $accent-warning;
  }
  
  &.border-info {
    border-left: 4px solid $accent-info;
  }
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: $primary-color;
}

.stat-label {
  font-size: 0.85rem;
  color: #64748b;
  margin-top: 0.25rem;
}

// 内容卡片
.content-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  border: 1px solid #e2e8f0;
  overflow: hidden;

  .card-header {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
    font-weight: 500;
    color: #374151;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
  }

  .card-footer {
    padding: 1rem 1.25rem;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: flex-end;
    align-items: center;
  }
}

// 表格样式
.table-modern {
  font-size: 0.875rem;

  :deep(.el-table__header) {
    th {
      background: #f8fafc;
      color: #475569;
      font-weight: 600;
    }
  }

  :deep(.el-table__body) {
    td {
      padding: 0.75rem 0;
    }
  }
}

.fw-medium {
  font-weight: 500;
}

.text-primary {
  color: $primary-color;
}

.text-danger {
  color: $accent-danger;
}

// 标签页样式
.nav-tabs-custom {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }
  
  :deep(.el-tabs__content) {
    padding: 1rem;
    background: white;
    border: 1px solid #e4e7ed;
    border-top: none;
    border-radius: 0 0 4px 4px;
  }
}

// 流程样式
.process-flow {
  background: #f8fafc;
  border-radius: 8px;
  padding: 2rem;
}

.process-details {
  .step-card {
    margin-bottom: 1rem;
    
    .step-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
      
      .el-icon {
        padding: 0.5rem;
        border-radius: 50%;
        background: #e2e8f0;
        color: #64748b;
        
        &.completed {
          background: #d1fae5;
          color: $accent-green;
        }
        
        &.active {
          background: #dbeafe;
          color: $accent-info;
        }
      }
      
      .step-info {
        flex: 1;
        
        h4 {
          margin: 0;
          font-size: 1rem;
        }
        
        p {
          margin: 0.25rem 0 0 0;
          font-size: 0.875rem;
        }
      }
    }
    
    .step-content {
      padding-left: 3rem;
      font-size: 0.875rem;
      color: #64748b;
      
      p {
        margin: 0.25rem 0;
      }
    }
    
    &.completed {
      border-left: 4px solid $accent-green;
    }
    
    &.active {
      border-left: 4px solid $accent-info;
    }
    
    &.pending {
      border-left: 4px solid #e2e8f0;
      opacity: 0.7;
    }
  }
}

// 检查表样式
.checklist-collapse {
  :deep(.el-collapse-item__header) {
    font-weight: 500;
    padding-left: 1rem;
  }
  
  :deep(.el-collapse-item__content) {
    padding: 0 1rem 1rem;
  }
}

// 不符合项徽章
.nc-badge {
  :deep(.el-badge__content) {
    font-size: 0.75rem;
  }
}

// 详情弹窗样式
.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: $primary-color;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid #e2e8f0;
}

.mt-3 {
  margin-top: 1rem;
}

// 工具类
.me-1 {
  margin-right: 0.25rem;
}

.ms-1 {
  margin-left: 0.25rem;
}

.text-muted {
  color: #6c757d;
}

.text-end {
  text-align: end;
}

.d-flex {
  display: flex;
}

.align-items-start {
  align-items: flex-start;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-center {
  align-items: center;
}

.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.mt-3 {
  margin-top: 0.75rem;
}

.mb-0 {
  margin-bottom: 0;
}

.mb-3 {
  margin-bottom: 0.75rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.p-4 {
  padding: 1.5rem;
}

.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

.small {
  font-size: 0.875rem;
}
</style>
