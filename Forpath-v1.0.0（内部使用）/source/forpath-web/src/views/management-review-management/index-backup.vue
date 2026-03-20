<template>
  <div class="management-review-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><TrendCharts /></el-icon> 管理评审管理</h3>
        <p>CNAS-CL02:2023 Clause 8.9 管理评审</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增评审计划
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
              <strong>8.9 管理评审</strong> 管理层应定期评审体系，确保持续适宜性、充分性和有效性
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 管理评审程序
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
            <div class="stat-value">{{ statistics.totalReviews }}</div>
            <div class="stat-label">评审次数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.totalActions }}</div>
            <div class="stat-label">改进措施数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.completedActions }}</div>
            <div class="stat-label">已完成措施</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statistics.pendingActions }}</div>
            <div class="stat-label">待完成措施</div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签页 -->
      <el-tabs v-model="activeTab" class="nav-tabs-custom" @tab-change="handleTabChange">
        <!-- 管理评审列表 -->
        <el-tab-pane name="list">
          <template #label>
            <span><el-icon><List /></el-icon> 评审列表</span>
          </template>
          <!-- 搜索筛选 -->
          <div class="filter-section">
            <el-row :gutter="12" class="mb-3">
              <el-col :span="6">
                <el-input
                  v-model="searchForm.keyword"
                  placeholder="搜索评审编号/主持人..."
                  clearable
                  @keyup.enter="searchReviews"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="searchReviews">
                  <el-option label="全部状态" value="" />
                  <el-option label="待召开" value="待召开" />
                  <el-option label="进行中" value="进行中" />
                  <el-option label="已完成" value="已完成" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.year" placeholder="全部年份" clearable @change="searchReviews">
                  <el-option label="全部年份" value="" />
                  <el-option label="2024年" value="2024" />
                  <el-option label="2023年" value="2023" />
                  <el-option label="2022年" value="2022" />
                </el-select>
              </el-col>
              <el-col :span="10" class="text-end">
                <el-dropdown>
                  <el-button type="primary" plain>
                    <el-icon><Download /></el-icon> 导出
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="exportReviews">
                        <el-icon><DocumentChecked /></el-icon> 导出评审记录
                      </el-dropdown-item>
                      <el-dropdown-item @click="exportActions">
                        <el-icon><TrendCharts /></el-icon> 导出措施跟踪
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </el-col>
            </el-row>
          </div>

          <!-- 评审列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><List /></el-icon> 管理评审列表</span>
              <span class="text-muted small">共 {{ pagination.total }} 条记录</span>
            </div>
            <el-table :data="reviewList" class="table-modern" v-loading="loading">
              <el-table-column prop="code" label="评审编号" min-width="120">
                <template #default="{ row }">
                  <span class="fw-medium text-primary">{{ row.code }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="date" label="评审日期" min-width="110" />
              <el-table-column prop="host" label="主持人" min-width="100" />
              <el-table-column prop="participants" label="参与人员" min-width="150" show-overflow-tooltip />
              <el-table-column prop="inputs" label="评审输入" min-width="200" show-overflow-tooltip>
                <template #default="{ row }">
                  <el-tag v-for="(input, idx) in row.inputs.slice(0, 2)" :key="idx" size="small" class="me-1">
                    {{ input }}
                  </el-tag>
                  <el-tag v-if="row.inputs.length > 2" size="small" type="info">+{{ row.inputs.length - 2 }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="conclusion" label="评审结论" min-width="150" show-overflow-tooltip>
                <template #default="{ row }">
                  {{ row.conclusion || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="200">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewReviewDetail(row)">查看</el-button>
                  <el-button size="small" type="success" plain @click="openEditModal(row)">编辑</el-button>
                  <el-button size="small" type="danger" plain @click="deleteReview(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="card-footer">
              <span class="text-muted small">
                显示 {{ pagination.start }} - {{ pagination.end }} 中
              </span>
              <el-pagination
                v-model:current-page="pagination.current"
                v-model:page-size="pagination.size"
                :total="pagination.total"
                layout="prev, pager, next"
                @current-change="handlePageChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 评审输入 -->
        <el-tab-pane name="inputs">
          <template #label>
            <span><el-icon><Document /></el-icon> 评审输入</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><Document /></el-icon> 评审输入要素 (CNAS-CL02:2023 8.9)</span>
            </div>
            <el-row :gutter="16" class="p-4">
              <el-col :span="8" v-for="(input, index) in reviewInputItems" :key="index" class="mb-4">
                <el-card shadow="hover" class="input-card">
                  <template #header>
                    <div class="d-flex align-items-center">
                      <el-icon :size="20" class="me-2 text-primary"><component :is="input.icon" /></el-icon>
                      <span class="fw-medium">{{ input.title }}</span>
                    </div>
                  </template>
                  <div class="text-muted small">
                    {{ input.description }}
                  </div>
                  <div class="mt-3">
                    <el-tag v-for="(item, idx) in input.items" :key="idx" size="small" class="me-2 mb-2">
                      {{ item }}
                    </el-tag>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 评审输出 -->
        <el-tab-pane name="outputs">
          <template #label>
            <span><el-icon><DocumentChecked /></el-icon> 评审输出</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><DocumentChecked /></el-icon> 评审输出决议</span>
            </div>
            <el-row :gutter="16" class="p-4">
              <el-col :span="8">
                <el-card shadow="hover" class="output-card">
                  <template #header>
                    <div class="d-flex align-items-center">
                      <el-icon :size="20" class="me-2 text-success"><CircleCheck /></el-icon>
                      <span class="fw-medium">改进措施</span>
                      <el-tag type="success" size="small" class="ms-auto">{{ outputStats.improvements }}</el-tag>
                    </div>
                  </template>
                  <el-timeline>
                    <el-timeline-item
                      v-for="(item, idx) in recentImprovements"
                      :key="idx"
                      :type="item.status === '已完成' ? 'success' : 'warning'"
                    >
                      <div class="fw-medium">{{ item.title }}</div>
                      <div class="text-muted small">{{ item.reviewCode }} | {{ item.deadline }}</div>
                    </el-timeline-item>
                  </el-timeline>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card shadow="hover" class="output-card">
                  <template #header>
                    <div class="d-flex align-items-center">
                      <el-icon :size="20" class="me-2 text-primary"><Box /></el-icon>
                      <span class="fw-medium">资源需求</span>
                      <el-tag type="primary" size="small" class="ms-auto">{{ outputStats.resources }}</el-tag>
                    </div>
                  </template>
                  <el-timeline>
                    <el-timeline-item
                      v-for="(item, idx) in recentResources"
                      :key="idx"
                      :type="item.status === '已批准' ? 'success' : 'primary'"
                    >
                      <div class="fw-medium">{{ item.title }}</div>
                      <div class="text-muted small">{{ item.reviewCode }} | {{ item.amount }}</div>
                    </el-timeline-item>
                  </el-timeline>
                </el-card>
              </el-col>
              <el-col :span="8">
                <el-card shadow="hover" class="output-card">
                  <template #header>
                    <div class="d-flex align-items-center">
                      <el-icon :size="20" class="me-2 text-warning"><Refresh /></el-icon>
                      <span class="fw-medium">体系变更</span>
                      <el-tag type="warning" size="small" class="ms-auto">{{ outputStats.changes }}</el-tag>
                    </div>
                  </template>
                  <el-timeline>
                    <el-timeline-item
                      v-for="(item, idx) in recentChanges"
                      :key="idx"
                      :type="item.status === '已实施' ? 'success' : 'warning'"
                    >
                      <div class="fw-medium">{{ item.title }}</div>
                      <div class="text-muted small">{{ item.reviewCode }} | {{ item.type }}</div>
                    </el-timeline-item>
                  </el-timeline>
                </el-card>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- 措施跟踪 -->
        <el-tab-pane name="tracking">
          <template #label>
            <span>
              <el-icon><FirstAidKit /></el-icon> 措施跟踪
              <el-badge v-if="pendingActionCount > 0" :value="pendingActionCount" class="ms-1" type="danger" />
            </span>
          </template>
          <div class="filter-section">
            <el-row :gutter="12" class="mb-3">
              <el-col :span="6">
                <el-input
                  v-model="actionSearch.keyword"
                  placeholder="搜索措施内容/责任人..."
                  clearable
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="actionSearch.status" placeholder="全部状态" clearable>
                  <el-option label="全部状态" value="" />
                  <el-option label="待处理" value="待处理" />
                  <el-option label="进行中" value="进行中" />
                  <el-option label="已完成" value="已完成" />
                  <el-option label="已延期" value="已延期" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="actionSearch.priority" placeholder="全部优先级" clearable>
                  <el-option label="全部优先级" value="" />
                  <el-option label="高" value="高" />
                  <el-option label="中" value="中" />
                  <el-option label="低" value="低" />
                </el-select>
              </el-col>
              <el-col :span="10" class="text-end">
                <el-button type="primary" plain @click="exportActions">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
              </el-col>
            </el-row>
          </div>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><FirstAidKit /></el-icon> 改进措施跟踪</span>
            </div>
            <el-table :data="actionList" class="table-modern" v-loading="actionLoading">
              <el-table-column prop="code" label="措施编号" min-width="120" />
              <el-table-column prop="content" label="措施内容" min-width="250" show-overflow-tooltip>
                <template #default="{ row }">
                  <div class="fw-medium">{{ row.content }}</div>
                  <div class="text-muted small">来源: {{ row.sourceReview }}</div>
                </template>
              </el-table-column>
              <el-table-column prop="responsible" label="责任人" min-width="100" />
              <el-table-column prop="deadline" label="完成期限" min-width="110" />
              <el-table-column prop="priority" label="优先级" min-width="80">
                <template #default="{ row }">
                  <el-tag :type="getPriorityType(row.priority)" size="small">
                    {{ row.priority }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="progress" label="进度" min-width="120">
                <template #default="{ row }">
                  <el-progress :percentage="row.progress" :status="row.progress === 100 ? 'success' : ''" />
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getActionStatusType(row.status)" size="small">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="150">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewActionDetail(row)">查看</el-button>
                  <el-button size="small" type="success" plain @click="updateActionProgress(row)">更新</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑评审弹窗 -->
    <el-dialog
      v-model="reviewModal.visible"
      :title="reviewModal.title"
      width="850px"
      destroy-on-close
    >
      <el-form ref="reviewFormRef" :model="reviewForm" :rules="reviewRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="评审编号" prop="code">
              <el-input v-model="reviewForm.code" placeholder="如：MR-2024-004" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评审日期" prop="date">
              <el-date-picker v-model="reviewForm.date" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="主持人" prop="host">
              <el-input v-model="reviewForm.host" placeholder="如：总经理" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参与人员" prop="participants">
              <el-input v-model="reviewForm.participants" placeholder="如：各部门经理" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="评审输入">
              <el-checkbox-group v-model="reviewForm.inputs">
                <el-checkbox label="政策和目标适宜性">政策和目标适宜性</el-checkbox>
                <el-checkbox label="监督结果">监督结果</el-checkbox>
                <el-checkbox label="审核结果">审核结果</el-checkbox>
                <el-checkbox label="纠正措施">纠正措施</el-checkbox>
                <el-checkbox label="外部评审">外部评审</el-checkbox>
                <el-checkbox label="工作量变化">工作量变化</el-checkbox>
                <el-checkbox label="客户反馈">客户反馈</el-checkbox>
                <el-checkbox label="投诉处理">投诉处理</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="评审内容">
              <el-input v-model="reviewForm.content" type="textarea" :rows="3" placeholder="请详细描述评审内容..." />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="评审结论">
              <el-input v-model="reviewForm.conclusion" type="textarea" :rows="2" placeholder="评审结论..." />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="reviewForm.status" placeholder="请选择" style="width: 100%">
                <el-option label="待召开" value="待召开" />
                <el-option label="进行中" value="进行中" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="行动项数量">
              <el-input-number v-model="reviewForm.actionCount" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="reviewForm.remarks" type="textarea" :rows="2" placeholder="其他说明..." />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="reviewModal.visible = false">取消</el-button>
        <el-button type="primary" class="btn-action" @click="saveReview">保存</el-button>
      </template>
    </el-dialog>

    <!-- 评审详情弹窗 -->
    <el-dialog v-model="detailModal.visible" title="管理评审详情" width="900px" destroy-on-close>
      <el-row :gutter="20">
        <el-col :span="12">
          <h6 class="text-primary mb-3">基本信息</h6>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="评审编号">
              <span class="fw-medium text-primary">{{ detailModal.data.code }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="评审日期">{{ detailModal.data.date }}</el-descriptions-item>
            <el-descriptions-item label="主持人">{{ detailModal.data.host }}</el-descriptions-item>
            <el-descriptions-item label="参与人员">{{ detailModal.data.participants }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(detailModal.data.status)">{{ detailModal.data.status }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-col>
        <el-col :span="12">
          <h6 class="text-primary mb-3">评审统计</h6>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="评审输入项">{{ detailModal.data.inputs?.length || 0 }} 项</el-descriptions-item>
            <el-descriptions-item label="行动项数量">{{ detailModal.data.actionCount || 0 }} 项</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ detailModal.data.createTime || '-' }}</el-descriptions-item>
            <el-descriptions-item label="最后更新">{{ detailModal.data.updateTime || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>
      <el-divider />
      <el-row>
        <el-col :span="24">
          <h6 class="text-primary mb-3">评审输入</h6>
          <div class="p-3 bg-light rounded">
            <el-tag v-for="(input, idx) in detailModal.data.inputs" :key="idx" class="me-2 mb-2">
              {{ input }}
            </el-tag>
          </div>
        </el-col>
      </el-row>
      <el-divider />
      <el-row>
        <el-col :span="24">
          <h6 class="text-primary mb-3">评审内容</h6>
          <div class="p-3 bg-light rounded">{{ detailModal.data.content || '暂无内容' }}</div>
        </el-col>
      </el-row>
      <el-divider />
      <el-row>
        <el-col :span="24">
          <h6 class="text-primary mb-3">评审结论</h6>
          <div class="p-3 bg-light rounded">{{ detailModal.data.conclusion || '暂无结论' }}</div>
        </el-col>
      </el-row>
      <template #footer>
        <el-button @click="detailModal.visible = false">关闭</el-button>
        <el-button type="primary" @click="editCurrentReview">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
      </template>
    </el-dialog>

    <!-- 措施更新弹窗 -->
    <el-dialog v-model="actionModal.visible" title="更新措施进度" width="600px" destroy-on-close>
      <el-form ref="actionFormRef" :model="actionForm" label-width="100px">
        <el-form-item label="措施内容">
          <div class="p-2 bg-light rounded">{{ actionForm.content }}</div>
        </el-form-item>
        <el-form-item label="当前进度">
          <el-slider v-model="actionForm.progress" :max="100" show-stops />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="actionForm.status" placeholder="请选择" style="width: 100%">
            <el-option label="待处理" value="待处理" />
            <el-option label="进行中" value="进行中" />
            <el-option label="已完成" value="已完成" />
            <el-option label="已延期" value="已延期" />
          </el-select>
        </el-form-item>
        <el-form-item label="更新说明">
          <el-input v-model="actionForm.updateRemark" type="textarea" :rows="3" placeholder="请输入进度更新说明..." />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="actionModal.visible = false">取消</el-button>
        <el-button type="primary" @click="saveActionUpdate">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  TrendCharts, ArrowLeft, Plus, List, Search, Download, DocumentChecked,
  Collection, Document, CircleCheck, Box, Refresh, FirstAidKit,
  Edit, Flag, Calendar, View, Warning
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface Review {
  id: number
  code: string
  date: string
  host: string
  participants: string
  content: string
  conclusion: string
  inputs: string[]
  status: '待召开' | '进行中' | '已完成'
  actionCount: number
  remarks?: string
  createTime?: string
  updateTime?: string
}

interface ActionItem {
  id: number
  code: string
  content: string
  sourceReview: string
  responsible: string
  deadline: string
  priority: '高' | '中' | '低'
  progress: number
  status: '待处理' | '进行中' | '已完成' | '已延期'
}

// ==================== 响应式数据 ====================
const activeTab = ref('list')
const loading = ref(false)
const actionLoading = ref(false)

// 统计数据
const statistics = reactive({
  totalReviews: 0,
  totalActions: 0,
  completedActions: 0,
  pendingActions: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  year: ''
})

const actionSearch = reactive({
  keyword: '',
  status: '',
  priority: ''
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0,
  start: 0,
  end: 0
})

// 数据列表
const reviewList = ref<Review[]>([])
const actionList = ref<ActionItem[]>([])

// 评审输入项
const reviewInputItems = [
  {
    title: '政策和目标适宜性',
    icon: 'Flag',
    description: '质量方针和目标的适宜性、充分性和有效性评估',
    items: ['方针执行', '目标达成', '资源配置']
  },
  {
    title: '监督结果',
    icon: 'View',
    description: '日常监督活动的结果分析',
    items: ['质控数据', '能力验证', '监督记录']
  },
  {
    title: '审核结果',
    icon: 'Search',
    description: '内部审核和外部审核的结果',
    items: ['内审发现', '外审发现', '整改情况']
  },
  {
    title: '纠正措施',
    icon: 'CircleCheck',
    description: '纠正措施的实施情况和有效性',
    items: ['措施实施', '效果验证', '趋势分析']
  },
  {
    title: '外部评审',
    icon: 'DocumentChecked',
    description: '来自外部的评审和认可结果',
    items: ['CNAS评审', '室间质评', '客户审核']
  },
  {
    title: '工作量和变化',
    icon: 'TrendCharts',
    description: '工作量变化和工作类型的变动',
    items: ['样本量变化', '新项目开展', '人员变动']
  }
]

// 输出统计
const outputStats = reactive({
  improvements: 12,
  resources: 5,
  changes: 3
})

const recentImprovements = [
  { title: '完善室内质控流程', reviewCode: 'MR-2024-003', deadline: '2024-11-30', status: '进行中' },
  { title: '更新设备维护计划', reviewCode: 'MR-2024-003', deadline: '2024-10-15', status: '已完成' },
  { title: '加强人员培训考核', reviewCode: 'MR-2024-002', deadline: '2024-09-30', status: '已完成' }
]

const recentResources = [
  { title: '采购新的显微镜设备', reviewCode: 'MR-2024-003', amount: '¥150,000', status: '已批准' },
  { title: '增加质控品储备', reviewCode: 'MR-2024-002', amount: '¥30,000', status: '已批准' },
  { title: '信息系统升级', reviewCode: 'MR-2024-001', amount: '¥80,000', status: '已批准' }
]

const recentChanges = [
  { title: '修订样品管理程序', reviewCode: 'MR-2024-003', type: '程序文件', status: '已实施' },
  { title: '调整组织架构', reviewCode: 'MR-2024-002', type: '组织结构', status: '已实施' },
  { title: '更新质量目标', reviewCode: 'MR-2024-002', type: '质量目标', status: '已实施' }
]

// 弹窗状态
const reviewModal = reactive({
  visible: false,
  title: '新增管理评审',
  isEdit: false
})

const detailModal = reactive({
  visible: false,
  data: {} as Review
})

const actionModal = reactive({
  visible: false,
  data: {} as ActionItem
})

// 表单数据
const reviewFormRef = ref<FormInstance>()
const actionFormRef = ref<FormInstance>()

const reviewForm = reactive({
  id: undefined as number | undefined,
  code: '',
  date: '',
  host: '',
  participants: '',
  content: '',
  conclusion: '',
  inputs: [] as string[],
  status: '待召开',
  actionCount: 0,
  remarks: ''
})

const actionForm = reactive({
  id: 0,
  content: '',
  progress: 0,
  status: '进行中',
  updateRemark: ''
})

// 校验规则
const reviewRules: FormRules = {
  code: [{ required: true, message: '请输入评审编号', trigger: 'blur' }],
  date: [{ required: true, message: '请选择评审日期', trigger: 'change' }],
  host: [{ required: true, message: '请输入主持人', trigger: 'blur' }],
  participants: [{ required: true, message: '请输入参与人员', trigger: 'blur' }]
}

// 待处理措施数量
const pendingActionCount = computed(() => {
  return actionList.value.filter(item => item.status !== '已完成').length
})

// ==================== 方法 ====================
// 初始化模拟数据
const initMockData = () => {
  // 评审列表数据
  reviewList.value = [
    {
      id: 1,
      code: 'MR-2024-001',
      date: '2024-03-31',
      host: '总经理',
      participants: '各部门经理、质量负责人、技术负责人',
      content: '2024年第一季度体系运行总体评价，包括质量目标达成情况、内部审核结果、纠正措施完成情况等',
      conclusion: '体系运行良好，需改进室内质控流程',
      inputs: ['监督结果', '审核结果', '纠正措施', '客户反馈'],
      status: '已完成',
      actionCount: 3,
      remarks: '',
      createTime: '2024-03-01 09:00:00',
      updateTime: '2024-04-05 16:30:00'
    },
    {
      id: 2,
      code: 'MR-2024-002',
      date: '2024-06-30',
      host: '质量负责人',
      participants: '技术负责人、质量主管、各组组长',
      content: '上半年质量目标达成情况评审，重点分析室间质评结果和人员能力评估',
      conclusion: '资源配置需要优化，建议增加培训投入',
      inputs: ['政策和目标适宜性', '监督结果', '外部评审', '工作量变化'],
      status: '已完成',
      actionCount: 5,
      remarks: '',
      createTime: '2024-06-01 10:00:00',
      updateTime: '2024-07-10 14:20:00'
    },
    {
      id: 3,
      code: 'MR-2024-003',
      date: '2024-09-30',
      host: '总经理',
      participants: '全体管理层、部门负责人',
      content: '为迎接外审进行的管理评审，评审体系文件的适宜性和资源配置的充分性',
      conclusion: '体系基本符合要求，需完善设备管理程序',
      inputs: ['监督结果', '审核结果', '外部评审', '纠正措施', '投诉处理'],
      status: '已完成',
      actionCount: 4,
      remarks: '外审前准备评审',
      createTime: '2024-09-15 09:00:00',
      updateTime: '2024-10-08 11:00:00'
    },
    {
      id: 4,
      code: 'MR-2024-004',
      date: '2024-12-31',
      host: '总经理',
      participants: '各部门经理、质量负责人、技术负责人',
      content: '年度管理评审，全面评价质量管理体系的适宜性、充分性和有效性',
      conclusion: '',
      inputs: ['政策和目标适宜性', '监督结果', '审核结果', '外部评审'],
      status: '待召开',
      actionCount: 0,
      remarks: '预计12月下旬召开',
      createTime: '2024-11-01 08:00:00',
      updateTime: '2024-11-01 08:00:00'
    },
    {
      id: 5,
      code: 'MR-2023-004',
      date: '2023-12-28',
      host: '总经理',
      participants: '各部门经理',
      content: '2023年度管理评审',
      conclusion: '体系持续有效，提出4项改进措施',
      inputs: ['监督结果', '审核结果', '纠正措施'],
      status: '已完成',
      actionCount: 4,
      remarks: '',
      createTime: '2023-12-01 09:00:00',
      updateTime: '2024-01-15 10:00:00'
    }
  ]

  // 措施跟踪数据
  actionList.value = [
    {
      id: 1,
      code: 'AC-2024-001',
      content: '完善室内质控流程，增加质控频次',
      sourceReview: 'MR-2024-003',
      responsible: '质量主管',
      deadline: '2024-11-30',
      priority: '高',
      progress: 75,
      status: '进行中'
    },
    {
      id: 2,
      code: 'AC-2024-002',
      content: '更新设备维护计划，增加预防性维护项目',
      sourceReview: 'MR-2024-003',
      responsible: '设备管理员',
      deadline: '2024-10-15',
      priority: '中',
      progress: 100,
      status: '已完成'
    },
    {
      id: 3,
      code: 'AC-2024-003',
      content: '加强人员培训考核，提高操作规范性',
      sourceReview: 'MR-2024-002',
      responsible: '培训专员',
      deadline: '2024-09-30',
      priority: '中',
      progress: 100,
      status: '已完成'
    },
    {
      id: 4,
      code: 'AC-2024-004',
      content: '建立供应商评价机制，优化采购流程',
      sourceReview: 'MR-2024-002',
      responsible: '采购主管',
      deadline: '2024-11-15',
      priority: '低',
      progress: 30,
      status: '进行中'
    },
    {
      id: 5,
      code: 'AC-2024-005',
      content: '改进样品接收流程，减少标识错误',
      sourceReview: 'MR-2024-001',
      responsible: '前台组长',
      deadline: '2024-08-31',
      priority: '高',
      progress: 100,
      status: '已完成'
    },
    {
      id: 6,
      code: 'AC-2024-006',
      content: '完善生物安全应急预案',
      sourceReview: 'MR-2024-001',
      responsible: '安全员',
      deadline: '2024-12-31',
      priority: '中',
      progress: 0,
      status: '待处理'
    }
  ]

  updateStatistics()
  updatePagination()
}

// 更新统计数据
const updateStatistics = () => {
  statistics.totalReviews = reviewList.value.length
  statistics.totalActions = actionList.value.length
  statistics.completedActions = actionList.value.filter(item => item.status === '已完成').length
  statistics.pendingActions = actionList.value.filter(item => item.status !== '已完成').length
}

// 更新分页
const updatePagination = () => {
  pagination.total = reviewList.value.length
  pagination.start = (pagination.current - 1) * pagination.size + 1
  pagination.end = Math.min(pagination.current * pagination.size, pagination.total)
}

// 获取状态标签类型
const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    '已完成': 'success',
    '待召开': 'warning',
    '进行中': 'primary'
  }
  return types[status] || 'info'
}

// 获取优先级标签类型
const getPriorityType = (priority: string) => {
  const types: Record<string, string> = {
    '高': 'danger',
    '中': 'warning',
    '低': 'info'
  }
  return types[priority] || 'info'
}

// 获取措施状态标签类型
const getActionStatusType = (status: string) => {
  const types: Record<string, string> = {
    '已完成': 'success',
    '进行中': 'primary',
    '待处理': 'warning',
    '已延期': 'danger'
  }
  return types[status] || 'info'
}

// 搜索评审
const searchReviews = () => {
  loading.value = true
  setTimeout(() => {
    // 模拟搜索过滤
    let filtered = reviewList.value
    if (searchForm.keyword) {
      filtered = filtered.filter(item =>
        item.code.includes(searchForm.keyword) ||
        item.host.includes(searchForm.keyword)
      )
    }
    if (searchForm.status) {
      filtered = filtered.filter(item => item.status === searchForm.status)
    }
    if (searchForm.year) {
      filtered = filtered.filter(item => item.date.startsWith(searchForm.year))
    }
    // 重新赋值以触发更新
    reviewList.value = [...filtered]
    loading.value = false
  }, 300)
}

// 分页切换
const handlePageChange = (page: number) => {
  pagination.current = page
  updatePagination()
}

// 标签页切换
const handleTabChange = (tab: string) => {
  console.log('切换到标签页:', tab)
}

// 打开新增弹窗
const openAddModal = () => {
  reviewModal.title = '新增管理评审'
  reviewModal.isEdit = false
  resetReviewForm()
  reviewForm.date = new Date().toISOString().split('T')[0]
  reviewModal.visible = true
}

// 打开编辑弹窗
const openEditModal = (row: Review) => {
  reviewModal.title = '编辑管理评审'
  reviewModal.isEdit = true
  Object.assign(reviewForm, row)
  reviewModal.visible = true
}

// 重置表单
const resetReviewForm = () => {
  reviewForm.id = undefined
  reviewForm.code = ''
  reviewForm.date = ''
  reviewForm.host = ''
  reviewForm.participants = ''
  reviewForm.content = ''
  reviewForm.conclusion = ''
  reviewForm.inputs = []
  reviewForm.status = '待召开'
  reviewForm.actionCount = 0
  reviewForm.remarks = ''
}

// 保存评审
const saveReview = async () => {
  if (!reviewFormRef.value) return
  
  await reviewFormRef.value.validate((valid) => {
    if (valid) {
      if (reviewModal.isEdit && reviewForm.id) {
        // 更新
        const index = reviewList.value.findIndex(item => item.id === reviewForm.id)
        if (index !== -1) {
          reviewList.value[index] = { ...reviewList.value[index], ...reviewForm }
          ElMessage.success('修改成功！')
        }
      } else {
        // 新增
        const newId = Math.max(...reviewList.value.map(item => item.id), 0) + 1
        reviewList.value.unshift({
          ...reviewForm,
          id: newId,
          createTime: new Date().toLocaleString(),
          updateTime: new Date().toLocaleString()
        } as Review)
        ElMessage.success('新增成功！')
      }
      reviewModal.visible = false
      updateStatistics()
      updatePagination()
    }
  })
}

// 查看评审详情
const viewReviewDetail = (row: Review) => {
  detailModal.data = row
  detailModal.visible = true
}

// 编辑当前评审
const editCurrentReview = () => {
  detailModal.visible = false
  Object.assign(reviewForm, detailModal.data)
  reviewModal.title = '编辑管理评审'
  reviewModal.isEdit = true
  reviewModal.visible = true
}

// 删除评审
const deleteReview = (row: Review) => {
  ElMessageBox.confirm(
    `确定要删除评审 "${row.code}" 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    const index = reviewList.value.findIndex(item => item.id === row.id)
    if (index !== -1) {
      reviewList.value.splice(index, 1)
      updateStatistics()
      updatePagination()
      ElMessage.success('删除成功！')
    }
  })
}

// 查看措施详情
const viewActionDetail = (row: ActionItem) => {
  ElMessageBox.alert(
    `<div>
      <p><strong>措施编号：</strong>${row.code}</p>
      <p><strong>措施内容：</strong>${row.content}</p>
      <p><strong>来源评审：</strong>${row.sourceReview}</p>
      <p><strong>责任人：</strong>${row.responsible}</p>
      <p><strong>完成期限：</strong>${row.deadline}</p>
      <p><strong>优先级：</strong>${row.priority}</p>
      <p><strong>当前进度：</strong>${row.progress}%</p>
      <p><strong>状态：</strong>${row.status}</p>
    </div>`,
    '措施详情',
    {
      confirmButtonText: '关闭',
      dangerouslyUseHTMLString: true
    }
  )
}

// 更新措施进度
const updateActionProgress = (row: ActionItem) => {
  Object.assign(actionForm, row)
  actionModal.visible = true
}

// 保存措施更新
const saveActionUpdate = () => {
  const index = actionList.value.findIndex(item => item.id === actionForm.id)
  if (index !== -1) {
    actionList.value[index].progress = actionForm.progress
    actionList.value[index].status = actionForm.status as ActionItem['status']
    updateStatistics()
    ElMessage.success('更新成功！')
  }
  actionModal.visible = false
}

// 导出功能
const exportReviews = () => {
  ElMessage.success('评审记录导出成功！')
}

const exportActions = () => {
  ElMessage.success('措施跟踪导出成功！')
}

// ==================== 生命周期 ====================
onMounted(() => {
  initMockData()
})
</script>

<style scoped lang="scss">
.management-review-management-page {
  min-height: 100vh;
  background: #f8fafc;

  .page-header {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      h3 {
        margin: 0;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.5rem;
      }
      p {
        margin: 0.25rem 0 0 0;
        opacity: 0.95;
        font-size: 0.9rem;
      }
    }

    .btn-outline-light {
      background: transparent;
      border-color: rgba(255,255,255,0.5);
      color: white;
      &:hover {
        background: rgba(255,255,255,0.9);
        color: #6b46c1;
      }
    }

    .btn-action {
      margin-left: 0.5rem;
    }
  }

  .alert-clause {
    :deep(.el-alert__title) {
      font-size: 0.9rem;
    }
  }

  .stat-card {
    background: white;
    border-radius: 10px;
    padding: 1.25rem;
    text-align: center;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    border-left: 4px solid #6b46c1;

    &.border-primary { border-left-color: #5a67d8; }
    &.border-warning { border-left-color: #f59e0b; }
    &.border-success { border-left-color: #10b981; }
    &.border-info { border-left-color: #0ea5e9; }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: #1e293b;
    }
    .stat-label {
      font-size: 0.85rem;
      color: #64748b;
      margin-top: 0.25rem;
    }
  }

  .content-card {
    background: white;
    border-radius: 10px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    border: 1px solid #e2e8f0;

    .card-header {
      padding: 1rem 1.25rem;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
      border-radius: 10px 10px 0 0;
      font-weight: 500;
      color: #374151;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .card-footer {
      padding: 0.75rem 1.25rem;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-radius: 0 0 10px 10px;
    }
  }

  .table-modern {
    font-size: 0.875rem;

    :deep(th) {
      background: #f8fafc;
      color: #475569;
      font-weight: 600;
    }

    :deep(td) {
      padding: 0.75rem 1rem;
    }

    .fw-medium {
      font-weight: 500;
    }

    .text-primary {
      color: #5a67d8;
    }
  }

  .filter-section {
    margin-bottom: 1rem;
  }

  .nav-tabs-custom {
    :deep(.el-tabs__header) {
      margin-bottom: 1rem;
    }
  }

  .input-card, .output-card {
    height: 100%;
    transition: transform 0.2s;

    &:hover {
      transform: translateY(-2px);
    }
  }

  .bg-light {
    background-color: #f8fafc;
  }

  .me-1 { margin-right: 0.25rem; }
  .me-2 { margin-right: 0.5rem; }
  .ms-1 { margin-left: 0.25rem; }
  .ms-auto { margin-left: auto; }
  .mt-1 { margin-top: 0.25rem; }
  .mt-3 { margin-top: 0.75rem; }
  .mb-2 { margin-bottom: 0.5rem; }
  .mb-3 { margin-bottom: 0.75rem; }
  .mb-4 { margin-bottom: 1rem; }
  .p-2 { padding: 0.5rem; }
  .p-3 { padding: 0.75rem; }
  .p-4 { padding: 1rem; }
  .py-4 { padding-top: 1rem; padding-bottom: 1rem; }
  .px-4 { padding-left: 1rem; padding-right: 1rem; }
  .mx-4 { margin-left: 1rem; margin-right: 1rem; }
}
</style>
