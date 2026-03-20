<template>
  <div class="assessment-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><DocumentChecked /></el-icon>CNAS-CL02:2023差距评估</h3>
        <p>基于已收集的资源信息进行差距分析</p>
      </div>
      <div class="header-actions">
        <el-button type="info" plain @click="goToWizard">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-select v-model="currentProjectId" placeholder="-- 请选择评估项目 --" style="width: 250px;" @change="loadProject">
          <el-option v-for="item in projectList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
        <el-button type="primary" @click="openCreateProjectModal">
          <el-icon><Plus /></el-icon> 新建项目
        </el-button>
      </div>
    </div>

    <!-- 主内容区域 -->
    <div class="main-container">
      <!-- 空状态 -->
      <div v-if="!currentProjectId" class="empty-state">
        <el-icon :size="72" color="#e0e6ed"><DocumentChecked /></el-icon>
        <h4>请先选择评估项目</h4>
        <p><a href="#" @click.prevent="goToResourceCollection">返回资源信息收集</a></p>
      </div>

      <!-- 主内容 -->
      <div v-else class="main-content">
        <!-- 步骤指示器 -->
        <div class="step-indicator">
          <div class="step-item completed">
            <el-icon><CircleCheck /></el-icon>
            <span>1. 创建项目</span>
          </div>
          <div class="step-item completed">
            <el-icon><CircleCheck /></el-icon>
            <span>2. 收集资源</span>
          </div>
          <div class="step-item active">
            <el-icon><FirstAidKit /></el-icon>
            <span>3. 差距评估</span>
          </div>
          <div class="step-item disabled">
            <el-icon><List /></el-icon>
            <span>4. 改进计划</span>
          </div>
        </div>

        <!-- 资源数据摘要 -->
        <div class="resource-summary">
          <div class="resource-summary-header">
            <h5><el-icon><DataAnalysis /></el-icon>已收集的资源数据</h5>
            <el-button type="primary" link @click="goToResourceCollection">
              <el-icon><Edit /></el-icon>编辑资源信息
            </el-button>
          </div>
          <el-row :gutter="16">
            <el-col :md="6">
              <div class="resource-item">
                <div class="resource-icon personnel">
                  <el-icon><User /></el-icon>
                </div>
                <div class="resource-info">
                  <div class="resource-count">8条</div>
                  <div class="resource-label">人员信息</div>
                </div>
                <el-tag type="success">已完成</el-tag>
              </div>
            </el-col>
            <el-col :md="6">
              <div class="resource-item">
                <div class="resource-icon equipment">
                  <el-icon><Tools /></el-icon>
                </div>
                <div class="resource-info">
                  <div class="resource-count">15条</div>
                  <div class="resource-label">设备设施</div>
                </div>
                <el-tag type="success">已完成</el-tag>
              </div>
            </el-col>
            <el-col :md="6">
              <div class="resource-item">
                <div class="resource-icon facility">
                  <el-icon><OfficeBuilding /></el-icon>
                </div>
                <div class="resource-info">
                  <div class="resource-count">已完成</div>
                  <div class="resource-label">场地环境</div>
                </div>
                <el-tag type="success">已完成</el-tag>
              </div>
            </el-col>
            <el-col :md="6">
              <div class="resource-item">
                <div class="resource-icon document">
                  <el-icon><Document /></el-icon>
                </div>
                <div class="resource-info">
                  <div class="resource-count">3条</div>
                  <div class="resource-label">现有文件</div>
                </div>
                <el-tag type="warning">待完成</el-tag>
              </div>
            </el-col>
          </el-row>
        </div>

        <!-- 评估标签页 -->
        <el-tabs v-model="activeTab" type="border-card" class="assessment-tabs">
          <!-- 评估概览 -->
          <el-tab-pane name="overview">
            <template #label>
              <span class="tab-label"><el-icon><Grid /></el-icon>评估概览</span>
            </template>
            <el-row :gutter="20">
              <el-col :lg="16">
                <!-- 总体符合度 -->
                <el-card class="content-card mb-4">
                  <template #header>
                    <span>总体符合度</span>
                  </template>
                  <el-row :gutter="16" class="text-center">
                    <el-col :md="6">
                      <div class="stat-box">
                        <div class="stat-label">总体符合度</div>
                        <div class="stat-value text-primary">{{ overallRate }}%</div>
                      </div>
                    </el-col>
                    <el-col :md="6">
                      <div class="stat-box stat-box-danger">
                        <div class="stat-label text-danger">关键差距 (A)</div>
                        <div class="stat-value text-danger">{{ criticalCount }}</div>
                      </div>
                    </el-col>
                    <el-col :md="6">
                      <div class="stat-box stat-box-warning">
                        <div class="stat-label text-warning">重要差距 (B)</div>
                        <div class="stat-value text-warning">{{ majorCount }}</div>
                      </div>
                    </el-col>
                    <el-col :md="6">
                      <div class="stat-box stat-box-minor">
                        <div class="stat-label text-minor">一般差距 (C)</div>
                        <div class="stat-value text-minor">{{ minorCount }}</div>
                      </div>
                    </el-col>
                  </el-row>
                </el-card>

                <!-- 差距汇总 -->
                <el-card class="content-card">
                  <template #header>
                    <span>差距汇总</span>
                  </template>
                  <div class="gap-list">
                    <!-- 关键差距 A -->
                    <div v-for="(gap, index) in gapList" :key="index" class="gap-card" :class="gap.levelClass">
                      <div class="gap-header">
                        <div class="gap-title-row">
                          <span class="gap-badge" :class="gap.badgeClass">{{ gap.badgeText }}</span>
                          <span class="gap-clause">{{ gap.clause }}</span>
                        </div>
                        <span class="gap-auto">自动生成</span>
                      </div>
                      <h6 class="gap-name">{{ gap.name }}</h6>
                      <div class="gap-desc">
                        <p><strong>现状：</strong>{{ gap.currentStatus }}</p>
                        <p><strong>要求：</strong>{{ gap.requirement }}</p>
                      </div>
                      <div class="gap-suggestion">
                        <strong>改进建议：</strong>{{ gap.suggestion }}
                      </div>
                    </div>
                  </div>
                </el-card>
              </el-col>

              <el-col :lg="8">
                <!-- 各维度符合度 -->
                <el-card class="stats-overview mb-4">
                  <template #header>
                    <span>各维度符合度</span>
                  </template>
                  <div class="dimension-list">
                    <div v-for="(item, index) in dimensionScores" :key="index" class="dimension-item">
                      <div class="dimension-header">
                        <span>{{ item.name }}</span>
                        <strong>{{ item.score }}%</strong>
                      </div>
                      <el-progress :percentage="item.score" :color="item.color" :stroke-width="8" :show-text="false" />
                    </div>
                  </div>
                </el-card>

                <!-- 快速操作 -->
                <el-card class="content-card">
                  <template #header>
                    <span>快速操作</span>
                  </template>
                  <div class="quick-actions">
                    <el-button type="primary" plain @click="exportReport">
                      <el-icon><Download /></el-icon>导出差距分析报告
                    </el-button>
                    <el-button type="success" plain @click="generatePlan">
                      <el-icon><Calendar /></el-icon>生成改进计划
                    </el-button>
                    <el-button type="info" plain @click="printReport">
                      <el-icon><Printer /></el-icon>打印评估报告
                    </el-button>
                  </div>
                </el-card>
              </el-col>
            </el-row>
          </el-tab-pane>

          <!-- 人员差距 -->
          <el-tab-pane name="personnel">
            <template #label>
              <span class="tab-label"><el-icon><User /></el-icon>人员差距</span>
            </template>
            <el-card class="content-card">
              <template #header>
                <div class="card-header-with-tag">
                  <span>人员差距详细分析</span>
                  <el-tag type="warning">符合度 62%</el-tag>
                </div>
              </template>
              <el-table :data="personnelGapData" stripe class="comparison-table">
                <el-table-column prop="item" label="评估项" />
                <el-table-column prop="requirement" label="ISO要求" />
                <el-table-column prop="current" label="现状数据" />
                <el-table-column prop="gap" label="差距">
                  <template #default="scope">
                    <span :class="getStatusClass(scope.row.gapStatus)">{{ scope.row.gap }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="level" label="等级" width="100">
                  <template #default="scope">
                    <span class="gap-badge" :class="getBadgeClass(scope.row.level)">{{ scope.row.level }}</span>
                  </template>
                </el-table-column>
              </el-table>

              <el-alert type="info" :closable="false" class="mt-4">
                <template #title>
                  <el-icon><InfoFilled /></el-icon> 改进建议
                </template>
                <ol>
                  <li>安排无资质人员参加2025年执业医师资格考试</li>
                  <li>补录培训记录，建立培训档案管理系统</li>
                  <li>指定质量负责人代理人，完善岗位设置</li>
                </ol>
              </el-alert>
            </el-card>
          </el-tab-pane>

          <!-- 设备差距 -->
          <el-tab-pane name="equipment">
            <template #label>
              <span class="tab-label"><el-icon><Tools /></el-icon>设备差距</span>
            </template>
            <el-card class="content-card">
              <template #header>
                <div class="card-header-with-tag">
                  <span>设备差距详细分析</span>
                  <el-tag type="info">符合度 73%</el-tag>
                </div>
              </template>
              <el-table :data="equipmentGapData" stripe class="comparison-table">
                <el-table-column prop="item" label="评估项" />
                <el-table-column prop="requirement" label="ISO要求" />
                <el-table-column prop="current" label="现状数据" />
                <el-table-column prop="gap" label="差距">
                  <template #default="scope">
                    <span :class="getStatusClass(scope.row.gapStatus)">{{ scope.row.gap }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="level" label="等级" width="100">
                  <template #default="scope">
                    <span class="gap-badge" :class="getBadgeClass(scope.row.level)">{{ scope.row.level }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-tab-pane>

          <!-- 设施差距 -->
          <el-tab-pane name="facility">
            <template #label>
              <span class="tab-label"><el-icon><OfficeBuilding /></el-icon>设施差距</span>
            </template>
            <el-card class="content-card">
              <template #header>
                <div class="card-header-with-tag">
                  <span>设施差距详细分析</span>
                  <el-tag type="warning">符合度 65%</el-tag>
                </div>
              </template>
              <el-table :data="facilityGapData" stripe class="comparison-table">
                <el-table-column prop="item" label="评估项" />
                <el-table-column prop="requirement" label="标准要求" />
                <el-table-column prop="current" label="现状数据" />
                <el-table-column prop="gap" label="差距">
                  <template #default="scope">
                    <span :class="getStatusClass(scope.row.gapStatus)">{{ scope.row.gap }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="level" label="等级" width="100">
                  <template #default="scope">
                    <span class="gap-badge" :class="getBadgeClass(scope.row.level)">{{ scope.row.level }}</span>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-tab-pane>

          <!-- 文件差距 -->
          <el-tab-pane name="document">
            <template #label>
              <span class="tab-label"><el-icon><Document /></el-icon>文件差距</span>
            </template>
            <el-card class="content-card">
              <template #header>
                <div class="card-header-with-tag">
                  <span>文件差距详细分析</span>
                  <el-tag type="danger">符合度 30%</el-tag>
                </div>
              </template>
              <el-table :data="documentGapData" stripe class="comparison-table">
                <el-table-column prop="item" label="评估项" />
                <el-table-column prop="requirement" label="ISO要求" />
                <el-table-column prop="current" label="现状数据" />
                <el-table-column prop="gap" label="差距">
                  <template #default="scope">
                    <span :class="getStatusClass(scope.row.gapStatus)">{{ scope.row.gap }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="level" label="等级" width="100">
                  <template #default="scope">
                    <span class="gap-badge" :class="getBadgeClass(scope.row.level)">{{ scope.row.level }}</span>
                  </template>
                </el-table-column>
              </el-table>

              <el-alert type="warning" :closable="false" class="mt-4">
                <template #title>
                  <el-icon><WarningFilled /></el-icon> 注意
                </template>
                <div>文件体系是CNAS-CL02:2023认可的核心，需要重点投入资源建立。建议在差距评估完成后，制定详细的文件编制计划。</div>
              </el-alert>
            </el-card>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>

    <!-- 创建项目对话框 -->
    <el-dialog v-model="createProjectVisible" title="创建新的评估项目" width="700px">
      <el-form ref="projectFormRef" :model="projectForm" :rules="projectRules" label-width="120px">
        <el-row :gutter="16">
          <el-col :md="12">
            <el-form-item label="项目名称" prop="name">
              <el-input v-model="projectForm.name" placeholder="如：XX医院病理科CNAS-CL02:2023评估" />
            </el-form-item>
          </el-col>
          <el-col :md="12">
            <el-form-item label="实验室名称" prop="labName">
              <el-input v-model="projectForm.labName" placeholder="如：XX医院病理科" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="实验室地址">
          <el-input v-model="projectForm.labAddress" placeholder="详细地址" />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :md="8">
            <el-form-item label="实验室规模" prop="labScale">
              <el-select v-model="projectForm.labScale" style="width: 100%;">
                <el-option label="小型(<100张切片/天)" value="SMALL" />
                <el-option label="中型(100-500张切片/天)" value="MEDIUM" />
                <el-option label="大型(>500张切片/天)" value="LARGE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :md="8">
            <el-form-item label="当前状态" prop="currentStatus">
              <el-select v-model="projectForm.currentStatus" style="width: 100%;">
                <el-option label="无认证" value="NONE" />
                <el-option label="准备中" value="PREPARING" />
                <el-option label="其他体系认证" value="OTHER_CERT" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :md="8">
            <el-form-item label="目标认可日期">
              <el-date-picker v-model="projectForm.targetCertificationDate" type="date" placeholder="选择日期" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :md="12">
            <el-form-item label="评估人">
              <el-input v-model="projectForm.assessor" placeholder="评估人姓名" />
            </el-form-item>
          </el-col>
          <el-col :md="12">
            <el-form-item label="项目负责人">
              <el-input v-model="projectForm.projectLeader" placeholder="项目负责人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="项目描述">
          <el-input v-model="projectForm.description" type="textarea" :rows="3" placeholder="项目背景、目标等" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createProjectVisible = false">取消</el-button>
        <el-button type="primary" @click="createProject">
          <el-icon><Check /></el-icon> 创建项目
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

// 图标导入
import { ArrowLeft, Plus, List, Edit, DocumentChecked, Download, Check } from '@element-plus/icons-vue'

// ============ 路由实例 ============
const router = useRouter()

// ============ 响应式数据 ============
const USE_MOCK = true
const currentProjectId = ref<string>('')
const activeTab = ref('overview')
const projectList = ref<Array<{ id: string; name: string; status: string; createdAt: string }>>([])

// 总体统计数据
const overallRate = ref(68)
const criticalCount = ref(3)
const majorCount = ref(5)
const minorCount = ref(8)

// 差距汇总列表
const gapList = ref([
  {
    levelClass: 'critical',
    badgeClass: 'badge-a',
    badgeText: 'A级 - 关键',
    clause: '6.2 人员要求',
    name: '人员资质不足',
    currentStatus: '8名人员中有2人（25%）无病理执业医师资格',
    requirement: '从事病理诊断的医师必须持有有效的执业医师资格证书',
    suggestion: '安排王五、赵六参加2025年执业医师资格考试，预计2026年6月取得证书'
  },
  {
    levelClass: 'critical',
    badgeClass: 'badge-a',
    badgeText: 'A级 - 关键',
    clause: '6.4 设备要求',
    name: '关键设备校准过期',
    currentStatus: '2台关键设备（切片机、显微镜）校准证书已过期',
    requirement: '关键设备必须在校准有效期内使用',
    suggestion: '立即联系计量院进行重新校准，预计费用3000元，2周内完成'
  },
  {
    levelClass: 'major',
    badgeClass: 'badge-b',
    badgeText: 'B级 - 重要',
    clause: '6.3 设施要求',
    name: '制片室面积不足',
    currentStatus: '制片室面积15m²',
    requirement: '病理科制片室面积应≥20m²',
    suggestion: '重新规划实验室布局，将相邻的储物间并入制片室，预计需改造费用2万元'
  }
])

// 各维度符合度
const dimensionScores = ref([
  { name: '人员要求 (6.2)', score: 62, color: '#e6a23c' },
  { name: '设备要求 (6.4)', score: 73, color: '#409eff' },
  { name: '设施要求 (6.3)', score: 65, color: '#e6a23c' },
  { name: '质量管理体系 (4)', score: 45, color: '#f56c6c' },
  { name: '过程控制 (7)', score: 58, color: '#e6a23c' }
])

// 人员差距数据
const personnelGapData = ref([
  {
    item: '诊断医师资质',
    requirement: '所有诊断医师必须持有执业医师资格证',
    current: '6/8人有证（75%）',
    gap: '2人无资质',
    gapStatus: 'no',
    level: 'A级'
  },
  {
    item: '培训记录完整',
    requirement: '所有人员应有完整的培训记录',
    current: '5/8人完整（62%）',
    gap: '3人培训不全',
    gapStatus: 'partial',
    level: 'B级'
  },
  {
    item: '关键岗位代理',
    requirement: '关键岗位应设置代理人',
    current: '质量负责人无代理',
    gap: '未设置',
    gapStatus: 'no',
    level: 'B级'
  },
  {
    item: '人员数量',
    requirement: '人员配备应满足工作需要',
    current: '8人',
    gap: '基本满足',
    gapStatus: 'yes',
    level: '无差距'
  }
])

// 设备差距数据
const equipmentGapData = ref([
  {
    item: '设备校准状态',
    requirement: '设备应在校准有效期内',
    current: '13/15台有效（87%）',
    gap: '2台过期',
    gapStatus: 'no',
    level: 'A级'
  },
  {
    item: '设备配备',
    requirement: '应配备开展检测所需的设备',
    current: '缺冰冻切片机',
    gap: '1台缺失',
    gapStatus: 'no',
    level: 'B级'
  },
  {
    item: '设备维护',
    requirement: '应建立维护计划并执行',
    current: '12/15台正常',
    gap: '3台需关注',
    gapStatus: 'partial',
    level: 'C级'
  },
  {
    item: '设备标识',
    requirement: '设备应有唯一性标识',
    current: '15/15台有标识',
    gap: '符合',
    gapStatus: 'yes',
    level: '无差距'
  }
])

// 设施差距数据
const facilityGapData = ref([
  {
    item: '制片室面积',
    requirement: '≥20m²',
    current: '15m²',
    gap: '不足25%',
    gapStatus: 'no',
    level: 'B级'
  },
  {
    item: '温湿度监控',
    requirement: '应有自动监控系统',
    current: '人工记录',
    gap: '无自动监控',
    gapStatus: 'no',
    level: 'B级'
  },
  {
    item: '通风系统',
    requirement: '换气次数 ≥6次/小时',
    current: '4次/小时',
    gap: '不足33%',
    gapStatus: 'partial',
    level: 'C级'
  },
  {
    item: '安全设施',
    requirement: '应配备必要的安全设施',
    current: '6/8项具备',
    gap: '一般',
    gapStatus: 'partial',
    level: 'C级'
  }
])

// 文件差距数据
const documentGapData = ref([
  {
    item: '质量手册',
    requirement: '应建立质量手册',
    current: '无',
    gap: '未建立',
    gapStatus: 'no',
    level: 'A级'
  },
  {
    item: '程序文件',
    requirement: '应建立程序文件',
    current: '2份简易程序',
    gap: '不完整',
    gapStatus: 'partial',
    level: 'A级'
  },
  {
    item: '作业指导书',
    requirement: '应有作业指导书',
    current: '部分',
    gap: '不全',
    gapStatus: 'partial',
    level: 'B级'
  },
  {
    item: '记录表单',
    requirement: '应有必要的记录表单',
    current: '有基础记录',
    gap: '基本满足',
    gapStatus: 'yes',
    level: 'C级'
  }
])

// 创建项目表单
const createProjectVisible = ref(false)
const projectFormRef = ref<FormInstance>()
const projectForm = reactive({
  name: '',
  labName: '',
  labAddress: '',
  labScale: 'MEDIUM',
  currentStatus: 'NONE',
  targetCertificationDate: '',
  assessor: '',
  projectLeader: '',
  description: ''
})

const projectRules: FormRules = {
  name: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  labName: [{ required: true, message: '请输入实验室名称', trigger: 'blur' }],
  labScale: [{ required: true, message: '请选择实验室规模', trigger: 'change' }],
  currentStatus: [{ required: true, message: '请选择当前状态', trigger: 'change' }]
}

// ============ 方法 ============
const loadProjects = async () => {
  try {
    if (USE_MOCK) {
      projectList.value = [
        { id: '1', name: '2024年度ISO 15189复评审准备', status: 'in_progress', createdAt: '2024-01-15' },
        { id: '2', name: '新实验室质量管理体系建设', status: 'completed', createdAt: '2023-06-20' },
        { id: '3', name: 'CNAS-CL02:2023标准转换评估', status: 'draft', createdAt: '2024-03-01' }
      ]
      return
    }

    // 真实API调用
    const response = await fetch('/api/assessment/projects', {
      credentials: 'include'
    })
    if (response.status === 401) {
      router.push('/login')
      return
    }
    if (response.ok) {
      projectList.value = await response.json()
    }
  } catch (error) {
    console.error('加载项目列表失败:', error)
  }
}

const loadProject = () => {
  if (!currentProjectId.value) {
    return
  }
  // TODO: 加载项目评估数据
}

const openCreateProjectModal = () => {
  createProjectVisible.value = true
  // 重置表单
  Object.assign(projectForm, {
    name: '',
    labName: '',
    labAddress: '',
    labScale: 'MEDIUM',
    currentStatus: 'NONE',
    targetCertificationDate: '',
    assessor: '',
    projectLeader: '',
    description: ''
  })
}

const createProject = async () => {
  if (!projectFormRef.value) return
  
  await projectFormRef.value.validate(async (valid) => {
    if (!valid) return

    try {
      if (USE_MOCK) {
        // MOCK模式
        await new Promise(resolve => setTimeout(resolve, 500))
        const newProject = {
          id: Date.now().toString(),
          name: projectForm.name,
          status: 'draft',
          createdAt: new Date().toISOString().split('T')[0]
        }
        projectList.value.push(newProject)
        ElMessage.success('项目创建成功')
        createProjectVisible.value = false
        currentProjectId.value = newProject.id
        loadProject()
        return
      }

      // 真实API调用
      const response = await fetch('/api/assessment/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(projectForm)
      })

      if (response.ok) {
        const project = await response.json()
        ElMessage.success('项目创建成功')
        createProjectVisible.value = false
        await loadProjects()
        currentProjectId.value = project.id
        loadProject()
      } else {
        const error = await response.json()
        ElMessage.error('创建失败: ' + (error.message || '未知错误'))
      }
    } catch (error) {
      console.error('创建项目失败:', error)
      ElMessage.error('创建失败，请检查网络连接')
    }
  })
}

const goToWizard = () => {
  router.push('/iso15189-wizard')
}

const goToResourceCollection = () => {
  router.push('/assessment-resource-collection')
}

const exportReport = () => {
  ElMessage.info('差距分析报告导出功能开发中...\n\n报告将包含：\n- 总体符合度分析\n- 各维度差距详情\n- 改进建议\n- 时间计划')
}

const generatePlan = () => {
  if (confirm('确定要生成改进计划吗？系统将基于差距分析结果，自动生成分阶段的改进计划')) {
    ElMessage.success('改进计划已生成！计划包括：第一阶段(1-3月)：关键差距整改；第二阶段(4-6月)：重要差距整改；第三阶段(7-9月)：一般差距整改；第四阶段(10-12月)：体系完善和预评审')
  }
}

const printReport = () => {
  window.print()
}

const getStatusClass = (status: string) => {
  const map: Record<string, string> = {
    yes: 'status-yes',
    no: 'status-no',
    partial: 'status-partial'
  }
  return map[status] || ''
}

const getBadgeClass = (level: string) => {
  if (level.includes('A')) return 'badge-a'
  if (level.includes('B')) return 'badge-b'
  if (level.includes('C')) return 'badge-c'
  return 'badge-d'
}

onMounted(() => {
  loadProjects()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.assessment-page {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 页面头部
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid rgba(0, 51, 102, 0.1);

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

.header-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

// 主内容区域
.main-container {
  padding: 1.5rem;
}

// 空状态
.empty-state {
  text-align: center;
  padding: 60px 0;
  background: white;
  border-radius: 8px;

  h4 {
    margin-top: 16px;
    color: #606266;
  }

  p {
    color: #909399;
    margin-top: 8px;

    a {
      color: #5a67d8;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}

// 步骤指示器
.step-indicator {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
  gap: 16px;
}

.step-item {
  display: flex;
  align-items: center;
  padding: 12px 24px;
  background: $cc-bg;
  border-radius: 25px;
  font-size: 14px;
  color: #78909c;
  transition: all 0.3s;
  gap: 8px;

  &.active {
    background: #1e88e5;
    color: white;
  }

  &.completed {
    background: #43a047;
    color: white;
  }

  &.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

// 资源数据摘要
.resource-summary {
  background: linear-gradient(135deg, #f5f7fa 0%, #e3f2fd 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.resource-summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;

  h5 {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.resource-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 12px 15px;
  background: white;
  border-radius: 8px;
  margin-bottom: 10px;
}

.resource-icon {
  width: 45px;
  height: 45px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;

  &.personnel {
    background: #e3f2fd;
    color: #1565c0;
  }

  &.equipment {
    background: #e8f5e9;
    color: #2e7d32;
  }

  &.facility {
    background: #fff3e0;
    color: #ef6c00;
  }

  &.document {
    background: #f3e5f5;
    color: #7b1fa2;
  }
}

.resource-info {
  flex: 1;

  .resource-count {
    font-weight: 600;
    font-size: 16px;
    color: #303133;
  }

  .resource-label {
    font-size: 12px;
    color: #909399;
  }
}

// 标签页样式
.assessment-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 6px;
}

// 卡片样式
.content-card {
  :deep(.el-card__header) {
    font-weight: 600;
  }
}

.card-header-with-tag {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

// 统计框
.stat-box {
  text-align: center;
  padding: 15px;
  border-radius: 12px;
  background: white;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  &.stat-box-danger {
    border-color: #f56c6c;
  }

  &.stat-box-warning {
    border-color: #e6a23c;
  }

  &.stat-box-minor {
    border-color: #f9a825;
  }

  .stat-label {
    font-size: 12px;
    color: #909399;
    margin-bottom: 8px;
  }

  .stat-value {
    font-size: 28px;
    font-weight: 700;

    &.text-primary {
      color: #5a67d8;
    }

    &.text-danger {
      color: #f56c6c;
    }

    &.text-warning {
      color: #e6a23c;
    }

    &.text-minor {
      color: #f9a825;
    }
  }
}

// 差距卡片列表
.gap-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.gap-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  padding: 20px;
  transition: all 0.25s ease;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  &.critical {
    border-color: #f56c6c;
  }

  &.major {
    border-color: #e6a23c;
  }

  &.minor {
    border-color: #f9a825;
  }

  &.none {
    border-color: #67c23a;
  }
}

.gap-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.gap-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gap-auto {
  font-size: 12px;
  color: #909399;
}

.gap-clause {
  color: #909399;
  font-size: 14px;
}

.gap-name {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.gap-desc {
  margin-bottom: 12px;
  font-size: 13px;
  color: #606266;

  p {
    margin: 4px 0;
  }
}

.gap-suggestion {
  background: $cc-bg;
  padding: 12px;
  border-radius: 6px;
  font-size: 13px;
  color: #606266;
}

// 差距徽章
.gap-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;

  &.badge-a {
    background: #ffebee;
    color: #c62828;
  }

  &.badge-b {
    background: #fff3e0;
    color: #ef6c00;
  }

  &.badge-c {
    background: #fffde7;
    color: #f9a825;
  }

  &.badge-d {
    background: #e8f5e9;
    color: #2e7d32;
  }
}

// 维度符合度
.stats-overview {
  :deep(.el-card__body) {
    padding: 20px;
  }
}

.dimension-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.dimension-item {
  .dimension-header {
    display: flex;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 14px;
  }
}

// 快速操作
.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .el-button {
    justify-content: flex-start;
    padding-left: 16px;
  }
}

// 表格样式
.comparison-table {
  font-size: 14px;

  .status-yes {
    color: #67c23a;
  }

  .status-no {
    color: #f56c6c;
  }

  .status-partial {
    color: #e6a23c;
  }
}

// 文本样式
.text-primary {
  color: #5a67d8;
}

.text-danger {
  color: #f56c6c;
}

.text-warning {
  color: #e6a23c;
}

.text-minor {
  color: #f9a825;
}

.text-center {
  text-align: center;
}

.mt-4 {
  margin-top: 16px;
}

.mb-4 {
  margin-bottom: 16px;
}

// 打印样式
@media print {
  .page-header {
    background: $cc-primary !important;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .step-indicator,
  .quick-actions,
  .header-actions {
    display: none;
  }
}
</style>
