<template>
  <div class="resource-collection">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><Document /></el-icon>CNAS-CL02:2023现状评估</h3>
        <p>先收集现有资源信息，再进行差距分析</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.push('/iso15189-wizard')" plain class="btn-outline-light">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-select v-model="currentProjectId" placeholder="-- 请选择评估项目 --" style="width: 250px;" @change="loadProject">
          <el-option label="-- 请选择评估项目 --" value="" />
          <el-option v-for="project in projectList" :key="project.id" :label="project.name" :value="project.id" />
        </el-select>
      </div>
    </div>

    <!-- Content -->
    <div class="p-4">
      <!-- Empty State -->
      <div v-if="!currentProjectId" class="text-center py-5">
        <el-icon :size="72" color="#e0e6ed"><DocumentChecked /></el-icon>
        <h4 class="mt-4 text-muted">请先选择一个评估项目</h4>
        <p class="text-muted"><router-link to="/iso15189/assessment">创建新的评估项目</router-link></p>
      </div>

      <!-- Main Content (shown after project selected) -->
      <div v-else-if="currentView === 'main'">
        <!-- Step Indicator -->
        <div class="step-indicator">
          <div class="step-item completed">
            <el-icon class="me-2"><CircleCheck /></el-icon>1. 创建项目
          </div>
          <div class="step-item active">
            <el-icon class="me-2"><CircleCheckFilled /></el-icon>2. 收集资源信息
          </div>
          <div class="step-item">
            <el-icon class="me-2"><CircleCheck /></el-icon>3. 差距评估
          </div>
          <div class="step-item">
            <el-icon class="me-2"><CircleCheck /></el-icon>4. 改进计划
          </div>
        </div>

        <!-- Progress Summary -->
        <div class="progress-summary mb-4">
          <div class="progress-row">
            <div class="progress-info">
              <h5>资源信息收集进度</h5>
              <p>已完成 {{ completedCount }}/4 项收集，建议完成所有信息收集后再进行差距评估</p>
            </div>
            <div class="progress-percent">
              <div class="h2 mb-0">{{ progressPercent }}%</div>
              <small>总体完成</small>
            </div>
          </div>
        </div>

        <!-- Resource Collection Cards -->
        <el-row :gutter="20" class="mb-4">
          <!-- Personnel Card -->
          <el-col :span="6">
            <div :class="['resource-card', personnelCompleted ? 'completed' : '']" @click="showPersonnelCollection">
              <div class="resource-icon personnel">
                <el-icon :size="32"><User /></el-icon>
              </div>
              <h5>人员信息</h5>
              <div class="resource-count" :class="personnelCompleted ? 'text-success' : 'text-primary'">
                {{ personnelCount }}人
              </div>
              <p class="text-muted small mb-3">已收集{{ personnelCount }}名人员信息</p>
              <span :class="['status-badge', personnelCompleted ? 'status-completed' : 'status-pending']">
                <el-icon class="me-1"><CircleCheck v-if="personnelCompleted" /><Clock v-else /></el-icon>
                {{ personnelCompleted ? '已完成' : '待完成' }}
              </span>
              <div v-if="personnelGaps.length > 0" class="gap-preview">
                <div v-for="(gap, index) in personnelGaps" :key="index" class="gap-item">
                  <el-icon class="gap-icon"><WarningFilled /></el-icon>
                  <div class="small">{{ gap }}</div>
                </div>
              </div>
            </div>
          </el-col>

          <!-- Equipment Card -->
          <el-col :span="6">
            <div :class="['resource-card', equipmentCompleted ? 'completed' : '']" @click="showEquipmentCollection">
              <div class="resource-icon equipment">
                <el-icon :size="32"><Tools /></el-icon>
              </div>
              <h5>设备设施</h5>
              <div class="resource-count" :class="equipmentCompleted ? 'text-success' : 'text-primary'">
                {{ equipmentCount }}台
              </div>
              <p class="text-muted small mb-3">已收集{{ equipmentCount }}台设备信息</p>
              <span :class="['status-badge', equipmentCompleted ? 'status-completed' : 'status-pending']">
                <el-icon class="me-1"><CircleCheck v-if="equipmentCompleted" /><Clock v-else /></el-icon>
                {{ equipmentCompleted ? '已完成' : '待完成' }}
              </span>
              <div v-if="equipmentGaps.length > 0" class="gap-preview">
                <div v-for="(gap, index) in equipmentGaps" :key="index" class="gap-item">
                  <el-icon class="gap-icon"><WarningFilled /></el-icon>
                  <div class="small">{{ gap }}</div>
                </div>
              </div>
            </div>
          </el-col>

          <!-- Facility Card -->
          <el-col :span="6">
            <div :class="['resource-card', facilityCompleted ? 'completed' : '']" @click="showFacilityCollection">
              <div class="resource-icon facility">
                <el-icon :size="32"><OfficeBuilding /></el-icon>
              </div>
              <h5>场地环境</h5>
              <div class="resource-count text-warning">{{ facilityCompleted ? '已完成' : '--' }}</div>
              <p class="text-muted small mb-3">场地信息{{ facilityCompleted ? '已' : '待' }}完成</p>
              <span :class="['status-badge', facilityCompleted ? 'status-completed' : 'status-pending']">
                <el-icon class="me-1"><CircleCheck v-if="facilityCompleted" /><Clock v-else /></el-icon>
                {{ facilityCompleted ? '已完成' : '待完成' }}
              </span>
              <div v-if="!facilityCompleted" class="mt-3">
                <el-button type="primary" size="small" class="w-100">
                  <el-icon><Edit /></el-icon> 开始填写
                </el-button>
              </div>
            </div>
          </el-col>

          <!-- Document Card -->
          <el-col :span="6">
            <div :class="['resource-card', documentCompleted ? 'completed' : '']" @click="showDocumentCollection">
              <div class="resource-icon document">
                <el-icon :size="32"><Document /></el-icon>
              </div>
              <h5>现有文件</h5>
              <div class="resource-count text-secondary">{{ documentCount }}份</div>
              <p class="text-muted small mb-3">已上传{{ documentCount }}份现有文件</p>
              <span :class="['status-badge', documentCompleted ? 'status-completed' : 'status-pending']">
                <el-icon class="me-1"><CircleCheck v-if="documentCompleted" /><Clock v-else /></el-icon>
                {{ documentCompleted ? '已完成' : '待完成' }}
              </span>
              <div class="mt-3">
                <el-button :type="documentCompleted ? 'default' : 'primary'" size="small" class="w-100">
                  <el-icon><Plus /></el-icon> {{ documentCompleted ? '继续添加' : '开始添加' }}
                </el-button>
              </div>
            </div>
          </el-col>
        </el-row>

        <!-- Action Buttons -->
        <div class="d-flex justify-content-between">
          <el-button @click="$router.push('/iso15189/assessment')">
            <el-icon><ArrowLeft /></el-icon> 返回项目列表
          </el-button>
          <el-button type="success" size="large" @click="startGapAssessment">
            <el-icon><DocumentChecked /></el-icon> 完成收集，进入差距评估
          </el-button>
        </div>
      </div>

      <!-- Personnel Collection Panel -->
      <div v-else-if="currentView === 'personnel'" class="personnel-panel">
        <div class="panel-header">
          <h4><el-icon class="me-2"><User /></el-icon>人员信息收集</h4>
          <div>
            <el-button @click="importPersonnel" class="me-2">
              <el-icon><Upload /></el-icon> 批量导入
            </el-button>
            <el-button type="primary" @click="addPersonnel">
              <el-icon><Plus /></el-icon> 添加人员
            </el-button>
          </div>
        </div>

        <!-- Personnel Stats -->
        <el-row :gutter="15" class="mb-4">
          <el-col :span="4">
            <el-card class="text-center stat-card">
              <div class="stat-value text-primary">{{ personnelStats.total }}</div>
              <div class="stat-label text-muted">总人数</div>
            </el-card>
          </el-col>
          <el-col :span="4">
            <el-card class="text-center stat-card">
              <div class="stat-value text-success">{{ personnelStats.qualified }}</div>
              <div class="stat-label text-muted">有资质</div>
            </el-card>
          </el-col>
          <el-col :span="4">
            <el-card class="text-center stat-card">
              <div class="stat-value text-danger">{{ personnelStats.noQualification }}</div>
              <div class="stat-label text-muted">无资质</div>
            </el-card>
          </el-col>
          <el-col :span="4">
            <el-card class="text-center stat-card">
              <div class="stat-value text-warning">{{ personnelStats.incompleteTraining }}</div>
              <div class="stat-label text-muted">培训不全</div>
            </el-card>
          </el-col>
          <el-col :span="4">
            <el-card class="text-center stat-card">
              <div class="stat-value text-info">{{ personnelStats.keyPositions }}</div>
              <div class="stat-label text-muted">关键岗位</div>
            </el-card>
          </el-col>
          <el-col :span="4">
            <el-card class="text-center stat-card">
              <div class="stat-value text-secondary">{{ personnelStats.noDeputy }}</div>
              <div class="stat-label text-muted">无代理人</div>
            </el-card>
          </el-col>
        </el-row>

        <!-- Personnel Table -->
        <el-card class="content-card">
          <el-table :data="personnelList" class="data-table" stripe>
            <el-table-column prop="name" label="姓名" min-width="100">
              <template #default="{ row }">
                <strong>{{ row.name }}</strong>
              </template>
            </el-table-column>
            <el-table-column prop="position" label="岗位" min-width="120" />
            <el-table-column prop="education" label="学历" min-width="80" />
            <el-table-column prop="joinDate" label="入职时间" min-width="120" />
            <el-table-column label="资质证书" min-width="100">
              <template #default="{ row }">
                <el-tag :type="row.qualificationStatus === '齐全' ? 'success' : 'danger'" size="small">
                  {{ row.qualificationStatus }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="培训情况" min-width="100">
              <template #default="{ row }">
                <el-tag :type="row.trainingStatus === '完整' ? 'success' : 'warning'" size="small">
                  {{ row.trainingStatus }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="授权状态" min-width="100">
              <template #default="{ row }">
                <el-tag :type="row.authorizationStatus === '已授权' ? 'success' : 'info'" size="small">
                  {{ row.authorizationStatus }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" fixed="right">
              <template #default="{ row }">
                <el-button size="small" @click="editPersonnel(row.id)">
                  <el-icon><Edit /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <!-- Gap Preview -->
        <el-alert type="warning" :closable="false" class="mt-4">
          <template #title>
            <el-icon><WarningFilled /></el-icon> 人员方面识别的差距（将自动生成到差距评估中）
          </template>
          <ul class="mb-0 mt-2">
            <li>2人（王五、赵六）无病理执业医师资格证</li>
            <li>3人（李四、王五、钱七）培训记录不完整，缺少继续教育证明</li>
            <li>1个关键岗位（质量负责人赵六）未设置代理人</li>
            <li>1人（王五）未完成上岗授权</li>
          </ul>
        </el-alert>

        <div class="mt-4">
          <el-button @click="showMainPanel">
            <el-icon><ArrowLeft /></el-icon> 返回资源收集首页
          </el-button>
        </div>
      </div>
    </div>

    <!-- Add/Edit Personnel Dialog -->
    <el-dialog v-model="personnelDialogVisible" :title="editingPersonnel ? '编辑人员信息' : '添加人员信息'" width="800px">
      <el-form :model="personnelForm" label-position="top" :rules="personnelFormRules" ref="personnelFormRef">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="姓名 *" prop="name">
              <el-input v-model="personnelForm.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="性别">
              <el-select v-model="personnelForm.gender" placeholder="请选择" class="w-100">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="年龄">
              <el-input-number v-model="personnelForm.age" :min="18" :max="70" class="w-100" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="学历">
              <el-select v-model="personnelForm.education" placeholder="请选择" class="w-100">
                <el-option label="博士" value="博士" />
                <el-option label="硕士" value="硕士" />
                <el-option label="本科" value="本科" />
                <el-option label="大专" value="大专" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="专业">
              <el-input v-model="personnelForm.major" placeholder="如：临床医学" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="毕业院校">
              <el-input v-model="personnelForm.school" placeholder="请输入毕业院校" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="部门">
              <el-input v-model="personnelForm.department" placeholder="如：病理科" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="职位">
              <el-input v-model="personnelForm.position" placeholder="如：主任/技师" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="入职日期">
              <el-date-picker v-model="personnelForm.joinDate" type="date" placeholder="选择日期" class="w-100" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item>
              <el-checkbox v-model="personnelForm.isKeyPosition">关键岗位（质量负责人、技术负责人等）</el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item>
              <el-checkbox v-model="personnelForm.hasDeputy">已设置代理人</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider />
        <h6>资质证书</h6>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="医师资格">
              <el-input v-model="personnelForm.medicalLicenseNo" placeholder="证书编号">
                <template #prepend>
                  <el-checkbox v-model="personnelForm.hasMedicalLicense" />
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="有效期至">
              <el-date-picker v-model="personnelForm.medicalLicenseExpiry" type="date" placeholder="选择日期" class="w-100" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="职称证书">
              <el-select v-model="personnelForm.title" placeholder="请选择" class="w-100">
                <el-option label="初级（技师/医师）" value="初级" />
                <el-option label="中级（主管技师/主治医师）" value="中级" />
                <el-option label="副高级（副主任技师/副主任医师）" value="副高" />
                <el-option label="正高级（主任技师/主任医师）" value="正高" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="病理学规范化培训">
              <el-checkbox v-model="personnelForm.hasTraining">已完成培训</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider />
        <h6>培训记录</h6>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="岗前培训">
              <el-select v-model="personnelForm.prejobTraining" placeholder="请选择" class="w-100">
                <el-option label="已完成" value="已完成" />
                <el-option label="未完成" value="未完成" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="在岗培训">
              <el-select v-model="personnelForm.onJobTraining" placeholder="请选择" class="w-100">
                <el-option label="已完成" value="已完成" />
                <el-option label="进行中" value="进行中" />
                <el-option label="未完成" value="未完成" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="继续教育（近3年学时）">
              <el-input-number v-model="personnelForm.continuingEducation" placeholder="学时" :min="0" class="w-100" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider />
        <h6>岗位授权</h6>

        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item>
              <el-checkbox v-model="personnelForm.authDiagnosis">常规病理诊断</el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item>
              <el-checkbox v-model="personnelForm.authCytopathology">细胞学诊断</el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item>
              <el-checkbox v-model="personnelForm.authIHC">免疫组化</el-checkbox>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item>
              <el-checkbox v-model="personnelForm.authSign">报告签发</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <el-button @click="personnelDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePersonnel">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, Plus, Edit } from '@element-plus/icons-vue'

// Router
const router = useRouter();

// State
const currentProjectId = ref<string>('');
const currentView = ref<'main' | 'personnel'>('main');
const projectList = ref<Array<{ id: string; name: string }>>([]);

// Resource Statistics
const personnelCount = ref(8);
const equipmentCount = ref(15);
const documentCount = ref(3);
const personnelCompleted = ref(true);
const equipmentCompleted = ref(true);
const facilityCompleted = ref(false);
const documentCompleted = ref(false);

const personnelGaps = ref(['2人无资质证书', '3人培训不完整']);
const equipmentGaps = ref(['2台校准过期', '缺1台冰冻切片机']);

// Personnel Stats
const personnelStats = reactive({
  total: 8,
  qualified: 6,
  noQualification: 2,
  incompleteTraining: 3,
  keyPositions: 2,
  noDeputy: 1
});

// Personnel List
const personnelList = ref([
  {
    id: 1,
    name: '张三',
    position: '主任/主任医师',
    education: '博士',
    joinDate: '2015-03-01',
    qualificationStatus: '齐全',
    trainingStatus: '完整',
    authorizationStatus: '已授权'
  },
  {
    id: 2,
    name: '李四',
    position: '主管技师',
    education: '硕士',
    joinDate: '2018-06-15',
    qualificationStatus: '齐全',
    trainingStatus: '不完整',
    authorizationStatus: '已授权'
  },
  {
    id: 3,
    name: '王五',
    position: '技师',
    education: '本科',
    joinDate: '2020-09-01',
    qualificationStatus: '缺失',
    trainingStatus: '不完整',
    authorizationStatus: '未授权'
  },
  {
    id: 4,
    name: '赵六',
    position: '质量负责人',
    education: '硕士',
    joinDate: '2016-02-20',
    qualificationStatus: '齐全',
    trainingStatus: '完整',
    authorizationStatus: '关键岗位'
  }
]);

// Personnel Form
const personnelDialogVisible = ref(false);
const editingPersonnel = ref(false);
const personnelFormRef = ref();
const personnelForm = reactive({
  name: '',
  gender: '',
  age: undefined as number | undefined,
  education: '',
  major: '',
  school: '',
  department: '',
  position: '',
  joinDate: '',
  isKeyPosition: false,
  hasDeputy: false,
  hasMedicalLicense: false,
  medicalLicenseNo: '',
  medicalLicenseExpiry: '',
  title: '',
  hasTraining: false,
  prejobTraining: '',
  onJobTraining: '',
  continuingEducation: undefined as number | undefined,
  authDiagnosis: false,
  authCytopathology: false,
  authIHC: false,
  authSign: false
});

const personnelFormRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }]
};

// Computed
const completedCount = computed(() => {
  let count = 0;
  if (personnelCompleted.value) count++;
  if (equipmentCompleted.value) count++;
  if (facilityCompleted.value) count++;
  if (documentCompleted.value) count++;
  return count;
});

const progressPercent = computed(() => {
  return Math.round((completedCount.value / 4) * 100);
});

// Methods
const loadProject = () => {
  if (!currentProjectId.value) {
    currentView.value = 'main';
    return;
  }
  // Load project data
};

const showMainPanel = () => {
  currentView.value = 'main';
};

const showPersonnelCollection = () => {
  currentView.value = 'personnel';
};

const showEquipmentCollection = () => {
  if (!currentProjectId.value) {
    ElMessage.warning('请先选择一个评估项目');
    return;
  }
  router.push({
    path: '/iso15189/equipment-collection',
    query: { projectId: currentProjectId.value }
  });
};

const showFacilityCollection = () => {
  if (!currentProjectId.value) {
    ElMessage.warning('请先选择一个评估项目');
    return;
  }
  router.push({
    path: '/iso15189/facility-collection',
    query: { projectId: currentProjectId.value }
  });
};

const showDocumentCollection = () => {
  ElMessage.info('现有文件清单收集功能开发中...');
};

const addPersonnel = () => {
  editingPersonnel.value = false;
  resetPersonnelForm();
  personnelDialogVisible.value = true;
};

const editPersonnel = (id: number) => {
  editingPersonnel.value = true;
  // Load personnel data
  const personnel = personnelList.value.find(p => p.id === id);
  if (personnel) {
    // Populate form
    Object.assign(personnelForm, personnel);
    personnelDialogVisible.value = true;
  }
};

const resetPersonnelForm = () => {
  Object.assign(personnelForm, {
    name: '',
    gender: '',
    age: undefined,
    education: '',
    major: '',
    school: '',
    department: '',
    position: '',
    joinDate: '',
    isKeyPosition: false,
    hasDeputy: false,
    hasMedicalLicense: false,
    medicalLicenseNo: '',
    medicalLicenseExpiry: '',
    title: '',
    hasTraining: false,
    prejobTraining: '',
    onJobTraining: '',
    continuingEducation: undefined,
    authDiagnosis: false,
    authCytopathology: false,
    authIHC: false,
    authSign: false
  });
};

const savePersonnel = async () => {
  const valid = await personnelFormRef.value?.validate().catch(() => false);
  if (!valid) return;

  // TODO: Save to backend
  console.log('保存人员数据:', personnelForm);
  personnelDialogVisible.value = false;
  ElMessage.success('人员信息已保存！');
};

const importPersonnel = () => {
  ElMessageBox.alert(
    '批量导入功能：支持从Excel导入人员清单\n\n模板字段：\n- 姓名\n- 性别\n- 学历\n- 专业\n- 职位\n- 入职日期\n- 资质证书情况',
    '批量导入',
    { confirmButtonText: '确定' }
  );
};

const startGapAssessment = () => {
  if (!currentProjectId.value) {
    ElMessage.warning('请先选择评估项目');
    return;
  }

  ElMessageBox.confirm(
    '即将进入差距评估阶段！\n\n系统将基于您收集的资源信息，自动生成与CNAS-CL02:2023要求的差距分析。',
    '确认',
    { confirmButtonText: '继续', cancelButtonText: '取消', type: 'warning' }
  ).then(() => {
    router.push({
      path: '/iso15189/assessment',
      query: { projectId: currentProjectId.value }
    });
  });
};

// Load project list on mount
onMounted(async () => {
  // TODO: Load project list from API
  projectList.value = [
    { id: '1', name: 'CNAS-CL02:2023 病理科初次评估' },
    { id: '2', name: 'ISO 15189:2022 复评审准备' },
    { id: '3', name: '临床基因扩增项目评估' },
    { id: '4', name: '流式细胞检测室质量评估' },
    { id: '5', name: 'FISH检测技术评估' }
  ];
});
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.resource-collection {
  min-height: 100vh;
  background-color: $cc-bg;
}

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

.btn-outline-light {
  color: white;
  border-color: rgba(255, 255, 255, 0.5);
  background: transparent;

  &:hover {
      background: rgba(255, 255, 255, 0.9);
      color: $cc-primary;
  }
}

.step-indicator {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.step-item {
  display: flex;
  align-items: center;
  padding: 10px 20px;
  background: $cc-bg;
  border-radius: 25px;
  margin: 0 5px;
  font-size: 14px;
  color: #78909c;

  &.active {
    background: #1e88e5;
    color: white;
  }

  &.completed {
    background: #43a047;
    color: white;
  }
}

.progress-summary {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  border-radius: 12px;
  padding: 25px;
}

.progress-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.progress-info {
  flex: 1;

  h5 {
    margin-bottom: 8px;
  }

  p {
    margin: 0;
    opacity: 0.75;
  }
}

.progress-percent {
  text-align: right;

  .h2 {
    font-size: 2rem;
    font-weight: 700;
  }
}

.resource-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  padding: 25px;
  text-align: center;
  transition: all 0.25s ease;
  cursor: pointer;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  &.completed {
    border-color: #43a047;
    background: #f8fff9;
  }
}

.resource-icon {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;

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

.resource-count {
  font-size: 28px;
  font-weight: 700;
  margin: 10px 0;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;

  &.status-pending {
    background: #fff3e0;
    color: #ef6c00;
  }

  &.status-completed {
    background: #e8f5e9;
    color: #2e7d32;
  }
}

.gap-preview {
  background: #fff8e1;
  padding: 15px;
  border-radius: 0 8px 8px 0;
  margin-top: 15px;
  text-align: left;
}

.gap-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 10px;

  &:last-child {
    margin-bottom: 0;
  }
}

.gap-icon {
  color: #ff6f00;
  font-size: 18px;
  flex-shrink: 0;
}

.personnel-panel {
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;

    h4 {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }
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

.content-card {
  margin-bottom: 20px;
}

.data-table {
  :deep(th) {
    background: #f8f9fa;
    font-weight: 600;
    font-size: 12px;
    text-transform: uppercase;
  }
}

.text-primary {
  color: #409eff;
}

.text-success {
  color: #67c23a;
}

.text-warning {
  color: #e6a23c;
}

.text-danger {
  color: #f56c6c;
}

.text-info {
  color: #909399;
}

.text-secondary {
  color: #909399;
}

.text-muted {
  color: #909399;
}

.me-1 {
  margin-right: 4px;
}

.me-2 {
  margin-right: 8px;
}

.mb-3 {
  margin-bottom: 12px;
}

.mb-4 {
  margin-bottom: 16px;
}

.mt-3 {
  margin-top: 12px;
}

.mt-4 {
  margin-top: 16px;
}

.mt-2 {
  margin-top: 8px;
}

.py-5 {
  padding-top: 48px;
  padding-bottom: 48px;
}

.p-4 {
  padding: 24px;
}

.w-100 {
  width: 100%;
}

.d-flex {
  display: flex;
}

.justify-content-between {
  justify-content: space-between;
}

.align-items-center {
  align-items: center;
}

.gap-2 {
  gap: 8px;
}

.text-center {
  text-align: center;
}

.small {
  font-size: 12px;
}

:deep(.el-alert__title) {
  display: flex;
  align-items: center;
  gap: 8px;
}

h6 {
  font-size: 14px;
  font-weight: 600;
  margin: 16px 0 12px 0;
}
</style>
