<template>
  <div class="risk-management-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><WarningFilled /></el-icon> 风险管理</h3>
        <p>CNAS-CL02:2023 Clause 8.5 风险和机遇管理</p>
      </div>
      <div>
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增风险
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
              <strong>8.5 风险和机遇的管理</strong> 实验室应识别和管理与实验室活动相关的风险和机遇，以提升管理体系的有效性、取得改进机会、预防或减少不期望的影响。
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 风险管理程序、风险评估指南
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
            <div class="stat-value">{{ statistics.totalRisks }}</div>
            <div class="stat-label">风险总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statistics.highRisks }}</div>
            <div class="stat-label">高风险数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.controlled }}</div>
            <div class="stat-label">已控制</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.pending }}</div>
            <div class="stat-label">待评估</div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签页 -->
      <el-tabs v-model="activeTab" class="nav-tabs-custom" type="border-card">
        <!-- 风险矩阵 -->
        <el-tab-pane name="matrix">
          <template #label>
            <span><el-icon><Grid /></el-icon> 风险矩阵</span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><Grid /></el-icon> 风险评估矩阵 (5×5)</span>
              <div class="risk-legend">
                <span class="legend-item"><span class="dot extreme"></span>极高</span>
                <span class="legend-item"><span class="dot high"></span>高</span>
                <span class="legend-item"><span class="dot medium"></span>中</span>
                <span class="legend-item"><span class="dot low"></span>低</span>
              </div>
            </div>
            <div class="risk-matrix p-4">
              <div class="matrix-container">
                <div class="matrix-y-label">可能性 →</div>
                <div class="matrix-content">
                  <div class="matrix-row header-row">
                    <div class="matrix-cell corner"></div>
                    <div class="matrix-cell header" v-for="impact in impactLevels" :key="impact.value">
                      {{ impact.label }}
                    </div>
                  </div>
                  <div class="matrix-row" v-for="(probability, pIndex) in probabilityLevels" :key="probability.value">
                    <div class="matrix-cell row-header">{{ probability.label }}</div>
                    <div 
                      class="matrix-cell risk-cell" 
                      v-for="(impact, iIndex) in impactLevels" 
                      :key="impact.value"
                      :class="getRiskLevelClass(pIndex + 1, iIndex + 1)"
                      @click="showMatrixRisks(pIndex + 1, iIndex + 1)"
                    >
                      <div class="risk-count">{{ getRiskCount(pIndex + 1, iIndex + 1) }}</div>
                      <div class="risk-level">{{ getRiskLevelText(pIndex + 1, iIndex + 1) }}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="matrix-x-label">影响 →</div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 风险登记列表 -->
        <el-tab-pane name="riskList">
          <template #label>
            <span><el-icon><List /></el-icon> 风险登记</span>
          </template>
          
          <!-- 搜索筛选 -->
          <div class="filter-section mb-3">
            <el-row :gutter="12">
              <el-col :span="5">
                <el-input v-model="searchForm.keyword" placeholder="搜索风险编号/描述..." clearable @keyup.enter="searchData">
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.category" placeholder="风险类别" clearable @change="searchData">
                  <el-option label="全部类别" value="" />
                  <el-option label="质量风险" value="质量风险" />
                  <el-option label="安全风险" value="安全风险" />
                  <el-option label="环境风险" value="环境风险" />
                  <el-option label="法律风险" value="法律风险" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.level" placeholder="风险等级" clearable @change="searchData">
                  <el-option label="全部等级" value="" />
                  <el-option label="极高" value="极高" />
                  <el-option label="高" value="高" />
                  <el-option label="中" value="中" />
                  <el-option label="低" value="低" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.status" placeholder="处理状态" clearable @change="searchData">
                  <el-option label="全部状态" value="" />
                  <el-option label="待评估" value="待评估" />
                  <el-option label="处理中" value="处理中" />
                  <el-option label="已控制" value="已控制" />
                  <el-option label="已关闭" value="已关闭" />
                </el-select>
              </el-col>
              <el-col :span="7" class="text-end">
                <el-button type="primary" plain @click="searchData">
                  <el-icon><Search /></el-icon> 查询
                </el-button>
                <el-button type="success" plain @click="exportData">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 风险列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><List /></el-icon> 风险登记列表</span>
              <span class="text-muted small">共 {{ pagination.total }} 条记录</span>
            </div>
            <el-table :data="riskList" class="table-modern" v-loading="loading" stripe>
              <el-table-column prop="riskNo" label="风险编号" min-width="120">
                <template #default="{ row }">
                  <span class="fw-medium text-primary">{{ row.riskNo }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="风险描述" min-width="220" show-overflow-tooltip />
              <el-table-column prop="category" label="类别" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getCategoryType(row.category)" size="small">
                    {{ row.category }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="probability" label="可能性" min-width="80" align="center" />
              <el-table-column prop="impact" label="影响" min-width="80" align="center" />
              <el-table-column prop="level" label="风险等级" min-width="90" align="center">
                <template #default="{ row }">
                  <el-tag :type="getLevelType(row.level)" size="small" effect="dark">
                    {{ row.level }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="treatment" label="应对措施" min-width="90">
                <template #default="{ row }">
                  <el-tag :type="getTreatmentType(row.treatment)" size="small">
                    {{ row.treatment }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="responsible" label="责任人" min-width="90" />
              <el-table-column prop="status" label="状态" min-width="80">
                <template #default="{ row }">
                  <el-tag :type="getStatusType(row.status)" size="small">
                    {{ row.status }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="220">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewRiskDetail(row)">
                    <el-icon><View /></el-icon> 查看
                  </el-button>
                  <el-button size="small" type="success" plain @click="editRisk(row)">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button size="small" type="danger" plain @click="deleteRisk(row)">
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

        <!-- 风险分类统计 -->
        <el-tab-pane name="category">
          <template #label>
            <span><el-icon><PieChart /></el-icon> 分类统计</span>
          </template>
          <el-row :gutter="16">
            <el-col :span="12">
              <div class="content-card">
                <div class="card-header">
                  <span><el-icon><PieChart /></el-icon> 风险类别分布</span>
                </div>
                <div class="p-4">
                  <div class="category-list">
                    <div class="category-item" v-for="cat in categoryStats" :key="cat.name">
                      <div class="category-info">
                        <el-tag :type="getCategoryType(cat.name)" size="small">{{ cat.name }}</el-tag>
                        <span class="category-count">{{ cat.count }} 项</span>
                      </div>
                      <el-progress 
                        :percentage="cat.percentage" 
                        :color="getCategoryColor(cat.name)"
                        :stroke-width="16"
                        :format="() => ''"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="content-card">
                <div class="card-header">
                  <span><el-icon><TrendCharts /></el-icon> 应对措施统计</span>
                </div>
                <div class="p-4">
                  <div class="treatment-stats">
                    <div class="treatment-item" v-for="treat in treatmentStats" :key="treat.name">
                      <div class="treatment-info">
                        <span class="treatment-name">{{ treat.name }}</span>
                        <span class="treatment-count">{{ treat.count }} 项</span>
                      </div>
                      <div class="treatment-bar">
                        <div 
                          class="treatment-progress" 
                          :style="{ width: treat.percentage + '%', backgroundColor: treat.color }"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑风险弹窗 -->
    <el-dialog v-model="riskModal.visible" :title="riskModal.title" width="750px" destroy-on-close>
      <el-form ref="riskFormRef" :model="riskForm" :rules="riskRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="风险编号" prop="riskNo">
              <el-input v-model="riskForm.riskNo" placeholder="如：RSK-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="风险类别" prop="category">
              <el-select v-model="riskForm.category" placeholder="请选择" style="width: 100%">
                <el-option label="质量风险" value="质量风险" />
                <el-option label="安全风险" value="安全风险" />
                <el-option label="环境风险" value="环境风险" />
                <el-option label="法律风险" value="法律风险" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="风险描述" prop="description">
          <el-input v-model="riskForm.description" type="textarea" :rows="2" placeholder="请详细描述风险内容" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="可能性" prop="probability">
              <el-select v-model="riskForm.probability" placeholder="请选择" style="width: 100%">
                <el-option label="1-极低" :value="1" />
                <el-option label="2-低" :value="2" />
                <el-option label="3-中" :value="3" />
                <el-option label="4-高" :value="4" />
                <el-option label="5-极高" :value="5" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="影响程度" prop="impact">
              <el-select v-model="riskForm.impact" placeholder="请选择" style="width: 100%">
                <el-option label="1-轻微" :value="1" />
                <el-option label="2-较小" :value="2" />
                <el-option label="3-一般" :value="3" />
                <el-option label="4-较大" :value="4" />
                <el-option label="5-严重" :value="5" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="应对措施" prop="treatment">
              <el-select v-model="riskForm.treatment" placeholder="请选择" style="width: 100%">
                <el-option label="规避" value="规避" />
                <el-option label="减轻" value="减轻" />
                <el-option label="接受" value="接受" />
                <el-option label="转移" value="转移" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任人" prop="responsible">
              <el-input v-model="riskForm.responsible" placeholder="请输入责任人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="riskForm.status" placeholder="请选择" style="width: 100%">
                <el-option label="待评估" value="待评估" />
                <el-option label="处理中" value="处理中" />
                <el-option label="已控制" value="已控制" />
                <el-option label="已关闭" value="已关闭" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发现日期" prop="discoveryDate">
              <el-date-picker v-model="riskForm.discoveryDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="控制措施">
          <el-input v-model="riskForm.controlMeasures" type="textarea" :rows="3" placeholder="请描述具体的控制措施" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="riskForm.remarks" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="riskModal.visible = false">取消</el-button>
        <el-button type="primary" @click="saveRisk">保存</el-button>
      </template>
    </el-dialog>

    <!-- 风险详情弹窗 -->
    <el-dialog v-model="detailModal.visible" title="风险详情" width="800px" destroy-on-close>
      <el-row :gutter="20">
        <el-col :span="12">
          <h4 class="section-title">基本信息</h4>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="风险编号">{{ detailModal.data.riskNo }}</el-descriptions-item>
            <el-descriptions-item label="风险类别">
              <el-tag :type="getCategoryType(detailModal.data.category)" size="small">{{ detailModal.data.category }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="风险等级">
              <el-tag :type="getLevelType(detailModal.data.level)" size="small" effect="dark">{{ detailModal.data.level }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="发现日期">{{ detailModal.data.discoveryDate }}</el-descriptions-item>
            <el-descriptions-item label="应对策略">
              <el-tag :type="getTreatmentType(detailModal.data.treatment)" size="small">{{ detailModal.data.treatment }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-col>
        <el-col :span="12">
          <h4 class="section-title">评估信息</h4>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="可能性">{{ detailModal.data.probability }}</el-descriptions-item>
            <el-descriptions-item label="影响程度">{{ detailModal.data.impact }}</el-descriptions-item>
            <el-descriptions-item label="风险分值">{{ (detailModal.data.probability || 0) * (detailModal.data.impact || 0) }}</el-descriptions-item>
            <el-descriptions-item label="责任人">{{ detailModal.data.responsible }}</el-descriptions-item>
            <el-descriptions-item label="当前状态">
              <el-tag :type="getStatusType(detailModal.data.status)" size="small">{{ detailModal.data.status }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>
      <el-divider />
      <h4 class="section-title">风险描述</h4>
      <p class="text-muted">{{ detailModal.data.description }}</p>
      <h4 class="section-title mt-3">控制措施</h4>
      <p class="text-muted">{{ detailModal.data.controlMeasures || '暂无控制措施' }}</p>
      <h4 class="section-title mt-3">备注</h4>
      <p class="text-muted">{{ detailModal.data.remarks || '无' }}</p>
      <template #footer>
        <el-button @click="detailModal.visible = false">关闭</el-button>
        <el-button type="primary" @click="editFromDetail">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
      </template>
    </el-dialog>

    <!-- 矩阵风险列表弹窗 -->
    <el-dialog v-model="matrixModal.visible" title="风险矩阵详情" width="700px" destroy-on-close>
      <div class="mb-3">
        <el-tag :type="getLevelType(matrixModal.level)" effect="dark" size="large">{{ matrixModal.level }}</el-tag>
        <span class="ms-2 text-muted">可能性: {{ probabilityLevels[matrixModal.probability - 1]?.label }} | 影响: {{ impactLevels[matrixModal.impact - 1]?.label }}</span>
      </div>
      <el-table :data="matrixModal.risks" class="table-modern" max-height="400">
        <el-table-column prop="riskNo" label="风险编号" width="120" />
        <el-table-column prop="description" label="风险描述" show-overflow-tooltip />
        <el-table-column prop="category" label="类别" width="90">
          <template #default="{ row }">
            <el-tag :type="getCategoryType(row.category)" size="small">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="treatment" label="应对" width="70">
          <template #default="{ row }">
            <span class="text-small">{{ row.treatment }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="responsible" label="责任人" width="90" />
      </el-table>
      <template #footer>
        <el-button @click="matrixModal.visible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  WarningFilled, ArrowLeft, Plus, List, Search, Download, View, Edit, Delete,
  Collection, Document, Grid, PieChart, TrendCharts
} from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface Risk {
  id?: number
  riskNo: string
  description: string
  category: '质量风险' | '安全风险' | '环境风险' | '法律风险'
  probability: number
  impact: number
  level: '极高' | '高' | '中' | '低'
  treatment: '规避' | '减轻' | '接受' | '转移'
  responsible: string
  status: '待评估' | '处理中' | '已控制' | '已关闭'
  discoveryDate: string
  controlMeasures: string
  remarks: string
}

interface CategoryStat {
  name: string
  count: number
  percentage: number
  color: string
}

interface TreatmentStat {
  name: string
  count: number
  percentage: number
  color: string
}

// ==================== Mock 数据 ====================
const defaultRiskList: Risk[] = [
  {
    id: 1,
    riskNo: 'RSK-2024-001',
    description: '样本采集标识错误可能导致检测结果与患者不匹配',
    category: '质量风险',
    probability: 3,
    impact: 5,
    level: '高',
    treatment: '减轻',
    responsible: '王主任',
    status: '处理中',
    discoveryDate: '2024-01-15',
    controlMeasures: '实施双人核对制度，引入条码扫描系统',
    remarks: '条码系统采购中'
  },
  {
    id: 2,
    riskNo: 'RSK-2024-002',
    description: '关键检测设备故障导致检测工作中断',
    category: '质量风险',
    probability: 4,
    impact: 4,
    level: '高',
    treatment: '转移',
    responsible: '设备科',
    status: '已控制',
    discoveryDate: '2024-02-10',
    controlMeasures: '购买设备延保服务，建立备用设备机制',
    remarks: '延保已生效'
  },
  {
    id: 3,
    riskNo: 'RSK-2024-003',
    description: '危险化学品储存不当可能引发安全事故',
    category: '安全风险',
    probability: 2,
    impact: 5,
    level: '高',
    treatment: '规避',
    responsible: '安全员',
    status: '已控制',
    discoveryDate: '2024-01-20',
    controlMeasures: '升级储存设施，安装气体报警系统',
    remarks: '设施已通过验收'
  },
  {
    id: 4,
    riskNo: 'RSK-2024-004',
    description: '实验室废弃物处理不符合环保要求',
    category: '环境风险',
    probability: 3,
    impact: 3,
    level: '中',
    treatment: '减轻',
    responsible: '后勤部',
    status: '处理中',
    discoveryDate: '2024-03-05',
    controlMeasures: '与有资质单位签订处置合同，建立台账',
    remarks: '合同已签订'
  },
  {
    id: 5,
    riskNo: 'RSK-2024-005',
    description: '未按新版法规要求更新检验项目资质',
    category: '法律风险',
    probability: 2,
    impact: 4,
    level: '中',
    treatment: '规避',
    responsible: '质量主管',
    status: '已控制',
    discoveryDate: '2024-02-28',
    controlMeasures: '建立法规跟踪机制，定期更新资质清单',
    remarks: '已完成年度资质审核'
  },
  {
    id: 6,
    riskNo: 'RSK-2024-006',
    description: '新员工操作不熟练可能导致检测误差',
    category: '质量风险',
    probability: 4,
    impact: 3,
    level: '中',
    treatment: '减轻',
    responsible: '培训主管',
    status: '处理中',
    discoveryDate: '2024-03-10',
    controlMeasures: '加强岗前培训，建立导师带教制度',
    remarks: '导师制度已实施'
  },
  {
    id: 7,
    riskNo: 'RSK-2024-007',
    description: '信息系统故障导致数据丢失',
    category: '质量风险',
    probability: 2,
    impact: 5,
    level: '高',
    treatment: '减轻',
    responsible: '信息科',
    status: '已控制',
    discoveryDate: '2024-01-08',
    controlMeasures: '建立自动备份机制，定期恢复演练',
    remarks: '每日自动备份'
  },
  {
    id: 8,
    riskNo: 'RSK-2024-008',
    description: '生物安全柜过滤器过期未更换',
    category: '安全风险',
    probability: 3,
    impact: 4,
    level: '中',
    treatment: '规避',
    responsible: '生物安全员',
    status: '待评估',
    discoveryDate: '2024-03-15',
    controlMeasures: '建立过滤器更换提醒机制',
    remarks: '待制定SOP'
  },
  {
    id: 9,
    riskNo: 'RSK-2024-009',
    description: '外部服务供应商资质不符影响检测结果',
    category: '质量风险',
    probability: 2,
    impact: 3,
    level: '低',
    treatment: '转移',
    responsible: '采购部',
    status: '已控制',
    discoveryDate: '2024-02-20',
    controlMeasures: '建立供应商评审制度，定期审核',
    remarks: '供应商评审已完成'
  },
  {
    id: 10,
    riskNo: 'RSK-2024-010',
    description: '客户隐私数据泄露',
    category: '法律风险',
    probability: 1,
    impact: 5,
    level: '中',
    treatment: '规避',
    responsible: '信息科',
    status: '已控制',
    discoveryDate: '2024-01-25',
    controlMeasures: '加强访问控制，数据加密存储',
    remarks: '已通过等保测评'
  }
]

// ==================== 常量定义 ====================
const probabilityLevels = [
  { value: 1, label: '极低' },
  { value: 2, label: '低' },
  { value: 3, label: '中' },
  { value: 4, label: '高' },
  { value: 5, label: '极高' }
]

const impactLevels = [
  { value: 1, label: '轻微' },
  { value: 2, label: '较小' },
  { value: 3, label: '一般' },
  { value: 4, label: '较大' },
  { value: 5, label: '严重' }
]

// ==================== 响应式状态 ====================
const loading = ref(false)
const activeTab = ref('matrix')

// 统计数据
const statistics = reactive({
  totalRisks: 0,
  highRisks: 0,
  controlled: 0,
  pending: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  category: '',
  level: '',
  status: ''
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 数据列表
const riskList = ref<Risk[]>([])

// 弹窗状态
const riskModal = reactive({
  visible: false,
  title: '新增风险',
  isEdit: false,
  editId: null as number | null
})

const detailModal = reactive({
  visible: false,
  data: {} as Risk
})

const matrixModal = reactive({
  visible: false,
  level: '',
  probability: 1,
  impact: 1,
  risks: [] as Risk[]
})

// 表单数据
const riskForm = reactive<Risk>({
  riskNo: '',
  description: '',
  category: '质量风险',
  probability: 3,
  impact: 3,
  level: '中',
  treatment: '减轻',
  responsible: '',
  status: '待评估',
  discoveryDate: '',
  controlMeasures: '',
  remarks: ''
})

// 表单引用
const riskFormRef = ref<FormInstance>()

// 表单校验规则
const riskRules: FormRules = {
  riskNo: [{ required: true, message: '请输入风险编号', trigger: 'blur' }],
  description: [{ required: true, message: '请输入风险描述', trigger: 'blur' }],
  category: [{ required: true, message: '请选择风险类别', trigger: 'change' }],
  probability: [{ required: true, message: '请选择可能性', trigger: 'change' }],
  impact: [{ required: true, message: '请选择影响程度', trigger: 'change' }],
  treatment: [{ required: true, message: '请选择应对措施', trigger: 'change' }],
  responsible: [{ required: true, message: '请输入责任人', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// ==================== 计算属性 ====================
const categoryStats = computed(() => {
  const categories = ['质量风险', '安全风险', '环境风险', '法律风险']
  const colors: Record<string, string> = {
    '质量风险': '#5a67d8',
    '安全风险': '#ef4444',
    '环境风险': '#10b981',
    '法律风险': '#f59e0b'
  }
  const total = riskList.value.length || 1
  
  return categories.map(cat => {
    const count = riskList.value.filter(r => r.category === cat).length
    return {
      name: cat,
      count,
      percentage: Math.round((count / total) * 100),
      color: colors[cat]
    }
  })
})

const treatmentStats = computed(() => {
  const treatments = ['规避', '减轻', '接受', '转移']
  const colors: Record<string, string> = {
    '规避': '#dc2626',
    '减轻': '#3b82f6',
    '接受': '#10b981',
    '转移': '#f59e0b'
  }
  const total = riskList.value.length || 1
  
  return treatments.map(treat => {
    const count = riskList.value.filter(r => r.treatment === treat).length
    return {
      name: treat,
      count,
      percentage: Math.round((count / total) * 100),
      color: colors[treat]
    }
  })
})

// ==================== 方法 ====================
const initMockData = () => {
  const storedRisks = localStorage.getItem('mockRisks')
  
  if (storedRisks) {
    riskList.value = JSON.parse(storedRisks)
  } else {
    riskList.value = [...defaultRiskList]
    localStorage.setItem('mockRisks', JSON.stringify(riskList.value))
  }
  
  pagination.total = riskList.value.length
  calculateStatistics()
}

const calculateStatistics = () => {
  statistics.totalRisks = riskList.value.length
  statistics.highRisks = riskList.value.filter(r => r.level === '极高' || r.level === '高').length
  statistics.controlled = riskList.value.filter(r => r.status === '已控制' || r.status === '已关闭').length
  statistics.pending = riskList.value.filter(r => r.status === '待评估').length
}

const getCategoryType = (category: string): 'primary' | 'danger' | 'success' | 'warning' => {
  const map: Record<string, 'primary' | 'danger' | 'success' | 'warning'> = {
    '质量风险': 'primary',
    '安全风险': 'danger',
    '环境风险': 'success',
    '法律风险': 'warning'
  }
  return map[category] || 'info'
}

const getCategoryColor = (category: string): string => {
  const map: Record<string, string> = {
    '质量风险': '#5a67d8',
    '安全风险': '#ef4444',
    '环境风险': '#10b981',
    '法律风险': '#f59e0b'
  }
  return map[category] || '#909399'
}

const getLevelType = (level: string): 'danger' | 'warning' | 'success' => {
  const map: Record<string, 'danger' | 'warning' | 'success'> = {
    '极高': 'danger',
    '高': 'danger',
    '中': 'warning',
    '低': 'success'
  }
  return map[level] || 'info'
}

const getTreatmentType = (treatment: string): 'danger' | 'primary' | 'success' | 'warning' => {
  const map: Record<string, 'danger' | 'primary' | 'success' | 'warning'> = {
    '规避': 'danger',
    '减轻': 'primary',
    '接受': 'success',
    '转移': 'warning'
  }
  return map[treatment] || 'info'
}

const getStatusType = (status: string): 'danger' | 'primary' | 'success' | 'info' => {
  const map: Record<string, 'danger' | 'primary' | 'success' | 'info'> = {
    '待评估': 'danger',
    '处理中': 'primary',
    '已控制': 'success',
    '已关闭': 'info'
  }
  return map[status] || ''
}

const getRiskLevel = (probability: number, impact: number): { level: string, class: string } => {
  const score = probability * impact
  if (score >= 15) return { level: '极高', class: 'extreme' }
  if (score >= 10) return { level: '高', class: 'high' }
  if (score >= 5) return { level: '中', class: 'medium' }
  return { level: '低', class: 'low' }
}

const getRiskLevelClass = (probability: number, impact: number): string => {
  return getRiskLevel(probability, impact).class
}

const getRiskLevelText = (probability: number, impact: number): string => {
  return getRiskLevel(probability, impact).level
}

const getRiskCount = (probability: number, impact: number): number => {
  return riskList.value.filter(r => r.probability === probability && r.impact === impact).length
}

const showMatrixRisks = (probability: number, impact: number) => {
  const risks = riskList.value.filter(r => r.probability === probability && r.impact === impact)
  if (risks.length === 0) {
    ElMessage.info('该单元格无风险记录')
    return
  }
  matrixModal.probability = probability
  matrixModal.impact = impact
  matrixModal.level = getRiskLevelText(probability, impact)
  matrixModal.risks = risks
  matrixModal.visible = true
}

const searchData = () => {
  loading.value = true
  setTimeout(() => {
    let result = [...riskList.value]
    
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(item => 
        item.riskNo.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword)
      )
    }
    
    if (searchForm.category) {
      result = result.filter(item => item.category === searchForm.category)
    }
    
    if (searchForm.level) {
      result = result.filter(item => item.level === searchForm.level)
    }
    
    if (searchForm.status) {
      result = result.filter(item => item.status === searchForm.status)
    }
    
    pagination.total = result.length
    loading.value = false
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
  riskModal.isEdit = false
  riskModal.title = '新增风险'
  riskModal.editId = null
  
  riskForm.riskNo = `RSK-${new Date().getFullYear()}-${String(riskList.value.length + 1).padStart(3, '0')}`
  riskForm.description = ''
  riskForm.category = '质量风险'
  riskForm.probability = 3
  riskForm.impact = 3
  riskForm.level = '中'
  riskForm.treatment = '减轻'
  riskForm.responsible = ''
  riskForm.status = '待评估'
  riskForm.discoveryDate = new Date().toISOString().split('T')[0]
  riskForm.controlMeasures = ''
  riskForm.remarks = ''
  
  riskModal.visible = true
}

const editRisk = (row: Risk) => {
  riskModal.isEdit = true
  riskModal.title = '编辑风险'
  riskModal.editId = row.id || null
  Object.assign(riskForm, row)
  riskModal.visible = true
}

const saveRisk = async () => {
  if (!riskFormRef.value) return
  
  await riskFormRef.value.validate((valid) => {
    if (valid) {
      // 计算风险等级
      const levelInfo = getRiskLevel(riskForm.probability, riskForm.impact)
      riskForm.level = levelInfo.level as '极高' | '高' | '中' | '低'
      
      if (riskModal.isEdit && riskModal.editId) {
        const index = riskList.value.findIndex(r => r.id === riskModal.editId)
        if (index !== -1) {
          riskList.value[index] = { ...riskForm, id: riskModal.editId }
          ElMessage.success('风险更新成功')
        }
      } else {
        const newRisk: Risk = {
          ...riskForm,
          id: Date.now()
        }
        riskList.value.push(newRisk)
        ElMessage.success('风险创建成功')
      }
      
      localStorage.setItem('mockRisks', JSON.stringify(riskList.value))
      calculateStatistics()
      pagination.total = riskList.value.length
      riskModal.visible = false
    }
  })
}

const deleteRisk = (row: Risk) => {
  ElMessageBox.confirm('确定要删除这条风险记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = riskList.value.findIndex(r => r.id === row.id)
    if (index !== -1) {
      riskList.value.splice(index, 1)
      localStorage.setItem('mockRisks', JSON.stringify(riskList.value))
      calculateStatistics()
      pagination.total = riskList.value.length
      ElMessage.success('删除成功')
    }
  })
}

const viewRiskDetail = (row: Risk) => {
  detailModal.data = row
  detailModal.visible = true
}

const editFromDetail = () => {
  detailModal.visible = false
  if (detailModal.data.id) {
    editRisk(detailModal.data)
  }
}

const exportData = () => {
  ElMessage.success('数据导出成功')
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

.risk-management-page {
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
  
  &.border-danger {
    border-left: 4px solid $accent-danger;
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

// 风险矩阵
.risk-matrix {
  .matrix-container {
    display: flex;
    gap: 1rem;
  }
  
  .matrix-y-label {
    writing-mode: vertical-rl;
    text-orientation: mixed;
    font-weight: 600;
    color: #64748b;
    padding: 0.5rem;
  }
  
  .matrix-x-label {
    text-align: center;
    font-weight: 600;
    color: #64748b;
    margin-top: 0.5rem;
  }
  
  .matrix-content {
    flex: 1;
  }
  
  .matrix-row {
    display: flex;
    
    &.header-row {
      .matrix-cell {
        background: #f8fafc;
        font-weight: 600;
        color: #475569;
      }
    }
  }
  
  .matrix-cell {
    flex: 1;
    min-width: 80px;
    height: 70px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border: 1px solid #e2e8f0;
    margin: -1px -1px 0 0;
    
    &.corner {
      background: #f8fafc;
    }
    
    &.row-header {
      background: #f8fafc;
      font-weight: 600;
      color: #475569;
      font-size: 0.8rem;
    }
    
    &.header {
      font-size: 0.8rem;
    }
    
    &.risk-cell {
      cursor: pointer;
      transition: all 0.2s;
      
      &:hover {
        transform: scale(1.05);
        z-index: 1;
        box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      }
      
      .risk-count {
        font-size: 1.25rem;
        font-weight: 700;
      }
      
      .risk-level {
        font-size: 0.75rem;
      }
      
      &.extreme {
        background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%);
        color: white;
      }
      
      &.high {
        background: linear-gradient(135deg, #f97316 0%, #fb923c 100%);
        color: white;
      }
      
      &.medium {
        background: linear-gradient(135deg, #facc15 0%, #fde047 100%);
        color: #713f12;
      }
      
      &.low {
        background: linear-gradient(135deg, #22c55e 0%, #4ade80 100%);
        color: white;
      }
    }
  }
}

.risk-legend {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  
  .legend-item {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    
    .dot {
      width: 12px;
      height: 12px;
      border-radius: 2px;
      
      &.extreme {
        background: #ef4444;
      }
      
      &.high {
        background: #fb923c;
      }
      
      &.medium {
        background: #fde047;
      }
      
      &.low {
        background: #4ade80;
      }
    }
  }
}

// 分类统计
.category-list {
  .category-item {
    margin-bottom: 1rem;
    
    .category-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
      
      .category-count {
        font-size: 0.875rem;
        color: #64748b;
      }
    }
  }
}

.treatment-stats {
  .treatment-item {
    margin-bottom: 1rem;
    
    .treatment-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
      
      .treatment-name {
        font-weight: 500;
      }
      
      .treatment-count {
        font-size: 0.875rem;
        color: #64748b;
      }
    }
    
    .treatment-bar {
      height: 16px;
      background: #e2e8f0;
      border-radius: 8px;
      overflow: hidden;
      
      .treatment-progress {
        height: 100%;
        border-radius: 8px;
        transition: width 0.3s ease;
      }
    }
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

.ms-2 {
  margin-left: 0.5rem;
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

.small {
  font-size: 0.875rem;
}

.text-small {
  font-size: 0.75rem;
}
</style>
