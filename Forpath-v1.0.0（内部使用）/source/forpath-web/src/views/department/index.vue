<template>
  <div class="department-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Connection /></el-icon> 部门管理</h3>
        <p>CNAS-CL02:2023 Clause 5 - 组织与管理</p>
      </div>
      <div class="header-right">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增部门
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        title="CNAS-CL02:2023 条款要求"
        description="实验室应有清晰的组织结构，明确各科室职责与权限，确保质量管理体系有效运行。科室管理应符合ISO 15189标准要求。"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <!-- 统计卡片 -->
    <div class="statistics-cards">
      <el-row :gutter="16">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);">
              <el-icon><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalDepts }}</div>
              <div class="stat-label">科室总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);">
              <el-icon><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalPersonnel }}</div>
              <div class="stat-label">人员总数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
              <el-icon><FirstAidKit /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.clinicalDepts }}</div>
              <div class="stat-label">临床科室</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
              <el-icon><SetUp /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.functionalDepts }}</div>
              <div class="stat-label">职能科室</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 主内容区 -->
    <div class="main-content">
      <el-row :gutter="20">
        <!-- 左侧：科室树形列表 -->
        <el-col :span="8">
          <el-card class="tree-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span><el-icon><Folder /></el-icon> 部门结构</span>
                <el-button type="primary" link @click="loadDepartmentTree">
                  <el-icon><Refresh /></el-icon>
                </el-button>
              </div>
            </template>
            <div class="tree-container">
              <el-tree
                v-if="departmentTree.length > 0"
                :data="departmentTree"
                :props="treeProps"
                node-key="id"
                highlight-current
                default-expand-all
                @node-click="handleNodeClick"
              >
                <template #default="{ data }">
                  <div class="tree-node" :class="{ 'is-active': currentDeptId === data.id }">
                    <el-icon class="node-icon">
                      <component :is="getDeptIcon(data.departmentName || data.name, data.level)" />
                    </el-icon>
                    <span class="node-label">{{ data.departmentName || data.name }}</span>
                    <el-tag v-if="data.personnelCount" size="small" type="info" class="node-count">
                      {{ data.personnelCount }}
                    </el-tag>
                  </div>
                </template>
              </el-tree>
              <el-empty v-else description="暂无部门" />
            </div>
          </el-card>
        </el-col>

        <!-- 右侧：科室详情 -->
        <el-col :span="16">
          <!-- 空状态 -->
          <el-card v-if="!currentDept" class="detail-card empty-card" shadow="never">
            <div class="empty-state">
              <el-icon :size="64" color="#dcdfe6"><OfficeBuilding /></el-icon>
              <p>请从左侧选择一个部门查看详情</p>
            </div>
          </el-card>

          <!-- 详情卡片 -->
          <el-card v-else class="detail-card" shadow="never">
            <template #header>
              <div class="card-header">
                <span>
                  <el-icon><OfficeBuilding /></el-icon>
                  {{ currentDept.departmentName || currentDept.name }}
                </span>
                <div class="header-actions">
                  <el-button type="primary" plain size="small" @click="openEditModal">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button type="danger" plain size="small" @click="deleteDepartment">
                    <el-icon><Delete /></el-icon> 删除
                  </el-button>
                </div>
              </div>
            </template>

            <div class="detail-content">
              <!-- 基本信息网格 -->
              <el-row :gutter="16" class="info-grid">
                <el-col :span="12">
                  <div class="info-cell">
                    <label>科室代码</label>
                    <div class="value">{{ currentDept.departmentCode || currentDept.code || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>科室名称</label>
                    <div class="value">{{ currentDept.departmentName || currentDept.name || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>科室类型</label>
                    <div class="value">
                      <el-tag :type="getDeptTypeTag(currentDept.departmentType)">
                        {{ getDeptTypeText(currentDept.departmentType) }}
                      </el-tag>
                    </div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>科室主任</label>
                    <div class="value">{{ currentDept.managerName || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>联系电话</label>
                    <div class="value">{{ currentDept.phone || currentDept.contactPhone || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>科室位置</label>
                    <div class="value">{{ currentDept.location || currentDept.departmentLocation || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="info-cell full-width">
                    <label>职能描述</label>
                    <div class="value description">{{ currentDept.description || currentDept.functionDesc || '-' }}</div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>人员数量</label>
                    <div class="value">
                      <el-tag type="success">{{ currentDept.personnelCount || 0 }} 人</el-tag>
                    </div>
                  </div>
                </el-col>
                <el-col :span="12">
                  <div class="info-cell">
                    <label>科室状态</label>
                    <div class="value">
                      <el-tag :type="currentDept.status === 'ACTIVE' ? 'success' : 'info'">
                        {{ currentDept.status === 'ACTIVE' ? '启用' : '禁用' }}
                      </el-tag>
                    </div>
                  </div>
                </el-col>
              </el-row>

              <el-divider />

              <!-- 人员列表 -->
              <div class="personnel-section">
                <div class="section-header">
                  <h6><el-icon><UserFilled /></el-icon> 科室人员</h6>
                  <el-button type="success" size="small" @click="openAddPersonnelModal">
                    <el-icon><User /></el-icon> 添加人员
                  </el-button>
                </div>

                <div v-if="personnelList.length > 0" class="personnel-grid">
                  <el-row :gutter="16">
                    <el-col :span="12" v-for="person in personnelList" :key="person.id">
                      <div class="personnel-card">
                        <div class="personnel-info">
                          <div class="personnel-main">
                            <el-avatar :size="40" :icon="UserFilled" />
                            <div class="personnel-detail">
                              <div class="personnel-name">
                                {{ person.userRealName || person.name || '未知' }}
                                <el-tag v-if="person.isPrimary || person.isManager" size="small" type="primary">主</el-tag>
                              </div>
                              <div class="personnel-position">{{ person.position || '无岗位' }}</div>
                            </div>
                          </div>
                          <el-button type="danger" link size="small" @click="removePersonnel(person.id)">
                            <el-icon><Remove /></el-icon>
                          </el-button>
                        </div>
                      </div>
                    </el-col>
                  </el-row>
                </div>
                <el-empty v-else description="暂无人员" />
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 新增/编辑部门弹窗 -->
    <el-dialog
      v-model="deptModalVisible"
      :title="isEditMode ? '编辑部门' : '新增部门'"
      width="500px"
      destroy-on-close
    >
      <el-form ref="deptFormRef" :model="deptForm" :rules="deptRules" label-width="100px">
        <el-form-item label="科室名称" prop="name">
          <el-input v-model="deptForm.name" placeholder="请输入科室名称" />
        </el-form-item>
        <el-form-item label="科室代码">
          <el-input v-model="deptForm.code" placeholder="如：DEPT001" />
        </el-form-item>
        <el-form-item label="科室类型">
          <el-select v-model="deptForm.departmentType" placeholder="请选择科室类型" style="width: 100%">
            <el-option label="临床科室" value="CLINICAL" />
            <el-option label="职能科室" value="FUNCTIONAL" />
            <el-option label="医技科室" value="MEDICAL_TECH" />
            <el-option label="行政科室" value="ADMINISTRATIVE" />
            <el-option label="其他" value="OTHER" />
          </el-select>
        </el-form-item>
        <el-form-item label="上级部门">
          <el-tree-select
            v-model="deptForm.parentId"
            :data="departmentTree"
            :props="treeProps"
            node-key="id"
            clearable
            placeholder="无（一级部门）"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="科室主任">
          <el-select v-model="deptForm.managerId" placeholder="请选择" clearable style="width: 100%">
            <el-option
              v-for="user in userList"
              :key="user.id"
              :label="`${user.name || user.username} (${user.username})`"
              :value="user.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="deptForm.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="科室位置">
          <el-input v-model="deptForm.location" placeholder="请输入科室位置" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="deptForm.status" style="width: 100%">
            <el-option label="启用" value="ACTIVE" />
            <el-option label="禁用" value="INACTIVE" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序号">
          <el-input-number v-model="deptForm.sortOrder" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="职能描述">
          <el-input
            v-model="deptForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入职能描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="deptModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveDepartment">保存</el-button>
      </template>
    </el-dialog>

    <!-- 添加人员弹窗 -->
    <el-dialog
      v-model="personnelModalVisible"
      title="添加人员到科室"
      width="400px"
      destroy-on-close
    >
      <el-form ref="personnelFormRef" :model="personnelForm" :rules="personnelRules" label-width="100px">
        <el-form-item label="选择人员" prop="userId">
          <el-select v-model="personnelForm.userId" placeholder="请选择" style="width: 100%">
            <el-option
              v-for="user in userList"
              :key="user.id"
              :label="`${user.name || user.username} (${user.username})`"
              :value="user.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="科室岗位">
          <el-input v-model="personnelForm.position" placeholder="如：技师、主管" />
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="personnelForm.isPrimary">设为主部门</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="personnelModalVisible = false">取消</el-button>
        <el-button type="primary" @click="savePersonnel">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Connection, ArrowLeft, Plus, OfficeBuilding, User, UserFilled, FirstAidKit, SetUp, Folder, FolderOpened, Refresh, Search, Edit, Delete, Management, Tools, CircleCheck, Collection, Female, TrendCharts, Brush, Warning, Money, Medal, CopyDocument, Scissor, DocumentChecked, TakeawayBox, Remove } from '@element-plus/icons-vue'
// 类型定义
interface Department {
  id: number
  departmentName?: string
  name?: string
  departmentCode?: string
  code?: string
  departmentType?: string
  parentId?: number | null
  managerId?: number | null
  managerName?: string
  phone?: string
  contactPhone?: string
  location?: string
  departmentLocation?: string
  description?: string
  functionDesc?: string
  personnelCount?: number
  status: string
  level?: number
  sortOrder?: number
  children?: Department[]

}
interface Personnel {
  id: number
  userId: number
  userRealName?: string
  name?: string
  position?: string
  isPrimary?: boolean
  isManager?: boolean
}

interface User {
  id: number
  username: string
  name?: string
}

// 常量
const USE_MOCK = true

// 默认部门数据（病理科组织架构）
const defaultDepartments: Department[] = [
  {
    id: 1,
    departmentName: '病理科',
    departmentCode: 'BLK',
    departmentType: 'CLINICAL',
    level: 0,
    parentId: null,
    sortOrder: 1,
    status: 'ACTIVE',
    managerName: '张主任',
    phone: '010-12345678',
    location: '门诊楼3层',
    description: '负责病理诊断及相关技术研究',
    personnelCount: 25,
    children: [
      {
        id: 2,
        departmentName: '诊断组',
        departmentCode: 'ZDZ',
        departmentType: 'CLINICAL',
        level: 1,
        parentId: 1,
        sortOrder: 1,
        status: 'ACTIVE',
        managerName: '李副主任',
        phone: '010-12345679',
        location: '门诊楼3层A区',
        description: '负责病理诊断工作',
        personnelCount: 8,
        children: []
      },
      {
        id: 3,
        departmentName: '技术组',
        departmentCode: 'JSZ',
        departmentType: 'MEDICAL_TECH',
        level: 1,
        parentId: 1,
        sortOrder: 2,
        status: 'ACTIVE',
        managerName: '刘技师',
        phone: '010-12345680',
        location: '门诊楼3层B区',
        description: '负责病理技术操作',
        personnelCount: 10,
        children: [
          {
            id: 31,
            departmentName: '取材组',
            departmentCode: 'QCZ',
            departmentType: 'MEDICAL_TECH',
            level: 2,
            parentId: 3,
            sortOrder: 1,
            status: 'ACTIVE',
            managerName: '陈技师',
            phone: '010-12345681',
            location: '门诊楼3层B1区',
            description: '负责标本取材工作',
            personnelCount: 3,
            children: []
          },
          {
            id: 32,
            departmentName: '包埋切片组',
            departmentCode: 'BMQPZ',
            departmentType: 'MEDICAL_TECH',
            level: 2,
            parentId: 3,
            sortOrder: 2,
            status: 'ACTIVE',
            managerName: '陈技师',
            phone: '010-12345682',
            location: '门诊楼3层B2区',
            description: '负责包埋切片制作',
            personnelCount: 4,
            children: []
          },
          {
            id: 33,
            departmentName: '染色组',
            departmentCode: 'RSZ',
            departmentType: 'MEDICAL_TECH',
            level: 2,
            parentId: 3,
            sortOrder: 3,
            status: 'ACTIVE',
            managerName: '孙技师',
            phone: '010-12345683',
            location: '门诊楼3层B3区',
            description: '负责染色及封片工作',
            personnelCount: 3,
            children: []
          }
        ]
      },
      {
        id: 4,
        departmentName: '细胞学组',
        departmentCode: 'XBX',
        departmentType: 'CLINICAL',
        level: 1,
        parentId: 1,
        sortOrder: 3,
        status: 'ACTIVE',
        managerName: '王医生',
        phone: '010-12345684',
        location: '门诊楼3层C区',
        description: '负责细胞学诊断',
        personnelCount: 3,
        children: []
      },
      {
        id: 5,
        departmentName: '分子病理组',
        departmentCode: 'FZBL',
        departmentType: 'MEDICAL_TECH',
        level: 1,
        parentId: 1,
        sortOrder: 4,
        status: 'ACTIVE',
        managerName: '赵医生',
        phone: '010-12345685',
        location: '门诊楼3层D区',
        description: '负责分子病理检测',
        personnelCount: 2,
        children: []
      },
      {
        id: 6,
        departmentName: '免疫组化组',
        departmentCode: 'MYZ',
        departmentType: 'MEDICAL_TECH',
        level: 1,
        parentId: 1,
        sortOrder: 5,
        status: 'ACTIVE',
        managerName: '刘技师',
        phone: '010-12345686',
        location: '门诊楼3层E区',
        description: '负责免疫组化检测',
        personnelCount: 4,
        children: []
      },
      {
        id: 7,
        departmentName: '质量管理组',
        departmentCode: 'ZLGL',
        departmentType: 'FUNCTIONAL',
        level: 1,
        parentId: 1,
        sortOrder: 6,
        status: 'ACTIVE',
        managerName: '周质控',
        phone: '010-12345687',
        location: '门诊楼3层F区',
        description: '负责质量管理体系运行',
        personnelCount: 2,
        children: []
      },
      {
        id: 8,
        departmentName: '档案管理组',
        departmentCode: 'DAGL',
        departmentType: 'ADMINISTRATIVE',
        level: 1,
        parentId: 1,
        sortOrder: 7,
        status: 'ACTIVE',
        managerName: '孙技师',
        phone: '010-12345688',
        location: '门诊楼3层G区',
        description: '负责病理档案管理',
        personnelCount: 2,
        children: []
      }
    ]
  }
]

// 模拟用户数据
const mockUsers: User[] = [
  { id: 1, username: 'zhangsan', name: '张三' },
  { id: 2, username: 'lisi', name: '李四' },
  { id: 3, username: 'wangwu', name: '王五' },
  { id: 4, username: 'zhaoliu', name: '赵六' },
  { id: 5, username: 'sunqi', name: '孙七' },
  { id: 6, username: 'zhouba', name: '周八' },
  { id: 7, username: 'wujiu', name: '吴九' },
  { id: 8, username: 'zhengshi', name: '郑十' },
  { id: 9, username: 'kongyi', name: '孔一' },
  { id: 10, username: 'suner', name: '孙二' }
]

// 模拟部门人员数据
const mockDepartmentPersonnel: Record<number, Personnel[]> = {
  1: [{ id: 101, userId: 1, name: '张主任', position: '主任医师', isManager: true }],
  2: [{ id: 102, userId: 2, name: '李副主任', position: '副主任医师', isManager: true }],
  3: [
    { id: 103, userId: 3, name: '刘技师', position: '主管技师', isManager: true },
    { id: 104, userId: 4, name: '陈技师', position: '技师', isManager: false }
  ],
  31: [{ id: 105, userId: 4, name: '陈技师', position: '技师', isManager: true }],
  32: [{ id: 106, userId: 5, name: '孙技师', position: '技师', isManager: true }],
  33: [{ id: 107, userId: 6, name: '赵技师', position: '技师', isManager: true }],
  4: [{ id: 108, userId: 7, name: '王医生', position: '主治医师', isManager: true }],
  5: [{ id: 109, userId: 8, name: '赵医生', position: '副主任医师', isManager: true }],
  6: [{ id: 110, userId: 3, name: '刘技师', position: '主管技师', isManager: true }],
  7: [{ id: 111, userId: 9, name: '周质控', position: '质控员', isManager: true }],
  8: [{ id: 112, userId: 10, name: '孙技师', position: '技师', isManager: true }]
}

// 响应式数据
const departmentTree = ref<Department[]>([])
const currentDeptId = ref<number | null>(null)
const currentDept = ref<Department | null>(null)
const personnelList = ref<Personnel[]>([])
const userList = ref<User[]>([])
const deptModalVisible = ref(false)
const personnelModalVisible = ref(false)
const isEditMode = ref(false)
const deptFormRef = ref<FormInstance>()
const personnelFormRef = ref<FormInstance>()

// 统计信息
const statistics = computed(() => {
  let totalDepts = 0
  let totalPersonnel = 0
  let clinicalDepts = 0
  let functionalDepts = 0

  const countDepts = (depts: Department[]) => {
    depts.forEach(dept => {
      totalDepts++
      totalPersonnel += dept.personnelCount || 0
      if (dept.departmentType === 'CLINICAL') clinicalDepts++
      if (dept.departmentType === 'FUNCTIONAL') functionalDepts++
      if (dept.children) countDepts(dept.children)
    })
  }

  countDepts(departmentTree.value)

  return {
    totalDepts,
    totalPersonnel,
    clinicalDepts,
    functionalDepts
  }
})

// 树形配置
const treeProps = {
  label: 'departmentName',
  children: 'children'
}

// 表单数据
const deptForm = reactive({
  id: null as number | null,
  name: '',
  code: '',
  departmentType: 'CLINICAL',
  parentId: null as number | null,
  managerId: null as number | null,
  phone: '',
  location: '',
  description: '',
  status: 'ACTIVE',
  sortOrder: 0
})

const personnelForm = reactive({
  userId: null as number | null,
  position: '',
  isPrimary: true
})

// 表单验证规则
const deptRules: FormRules = {
  name: [{ required: true, message: '请输入科室名称', trigger: 'blur' }]
}

const personnelRules: FormRules = {
  userId: [{ required: true, message: '请选择人员', trigger: 'change' }]
}

// 图标映射
const iconMap: Record<string, any> = {
  hospital: FirstAidKit,
  diagnosis: FirstAidKit,
  tech: Tools,
  qc: CircleCheck,
  auxiliary: SetUp,
  management: Management,
  research: Collection,
  folder: FolderOpened,
  breast: Female,
  gi: TrendCharts,
  urinary: Delete,
  he: Brush,
  ihc: Warning,
  molecular: Money,
  cytology: Search,
  assurance: Medal,
  section: CopyDocument,
  sampling: Scissor,
  receive: DocumentChecked,
  archive: TakeawayBox,
  building: OfficeBuilding
}

// 根据名称和层级获取图标
const getDeptIcon = (name: string, level: number): any => {
  const nameLower = name.toLowerCase()

  // Level 0 - Root department
  if (level === 0) {
    return iconMap.hospital
  }

  // Level 1 - Main groups
  if (level === 1) {
    if (nameLower.includes('诊断')) return iconMap.diagnosis
    if (nameLower.includes('技术')) return iconMap.tech
    if (nameLower.includes('质控') || nameLower.includes('质量')) return iconMap.qc
    if (nameLower.includes('辅助')) return iconMap.auxiliary
    if (nameLower.includes('管理')) return iconMap.management
    if (nameLower.includes('科研')) return iconMap.research
    return iconMap.folder
  }

  // Level 2+ - Specific groups
  if (nameLower.includes('乳腺')) return iconMap.breast
  if (nameLower.includes('胃肠') || nameLower.includes('消化')) return iconMap.gi
  if (nameLower.includes('泌尿')) return iconMap.urinary
  if (nameLower.includes('he') || nameLower.includes('染色')) return iconMap.he
  if (nameLower.includes('免疫')) return iconMap.ihc
  if (nameLower.includes('分子')) return iconMap.molecular
  if (nameLower.includes('细胞')) return iconMap.cytology
  if (nameLower.includes('检验')) return iconMap.search
  if (nameLower.includes('保证')) return iconMap.assurance
  if (nameLower.includes('切片')) return iconMap.section
  if (nameLower.includes('取材')) return iconMap.sampling
  if (nameLower.includes('接收') || nameLower.includes('登记')) return iconMap.receive
  if (nameLower.includes('档案') || nameLower.includes('资料')) return iconMap.archive
  return iconMap.building
}

// 获取科室类型标签
const getDeptTypeTag = (type?: string): string => {
  const tagMap: Record<string, string> = {
    'CLINICAL': 'success',
    'FUNCTIONAL': 'warning',
    'MEDICAL_TECH': 'primary',
    'ADMINISTRATIVE': 'info',
    'OTHER': ''
  }
  return tagMap[type || ''] || ''
}

// 获取科室类型文本
const getDeptTypeText = (type?: string): string => {
  const textMap: Record<string, string> = {
    'CLINICAL': '临床科室',
    'FUNCTIONAL': '职能科室',
    'MEDICAL_TECH': '医技科室',
    'ADMINISTRATIVE': '行政科室',
    'OTHER': '其他'
  }
  return textMap[type || ''] || '-'
}

// 递归查找部门
const findDeptById = (departments: Department[], id: number): Department | null => {
  for (const dept of departments) {
    if (dept.id == id) return dept
    if (dept.children) {
      const found = findDeptById(dept.children, id)
      if (found) return found
    }
  }
  return null
}

// 加载部门树
const loadDepartmentTree = async () => {
  if (USE_MOCK) {
    departmentTree.value = JSON.parse(JSON.stringify(defaultDepartments))
    return
  }

  try {
    // 实际API调用
    const response = await fetch('http://localhost:8082/api/departments/tree')
    const result = await response.json()
    if (result.success) {
      departmentTree.value = result.data || []
    } else {
      ElMessage.error(result.message || '加载部门树失败')
    }
  } catch (error) {
    ElMessage.error('加载部门树失败')
  }
}

// 加载用户列表
const loadUsersForSelect = async () => {
  if (USE_MOCK) {
    userList.value = mockUsers
    return
  }

  try {
    const response = await fetch('http://localhost:8082/api/users?page=0&size=1000')
    const result = await response.json()
    if (result.success && result.data && result.data.users) {
      userList.value = result.data.users.map((user: any) => ({
        id: user.id,
        username: user.username,
        name: user.name && !user.name.match(/^\?+$/) && user.name.trim() !== '' ? user.name : null
      }))
    }
  } catch (error) {
    console.error('加载用户列表失败:', error)
  }
}

// 加载部门人员
const loadDepartmentPersonnel = async (deptId: number) => {
  if (USE_MOCK) {
    personnelList.value = mockDepartmentPersonnel[deptId] || []
    return
  }

  try {
    const response = await fetch(`/api/departments/${deptId}/personnel`)
    const result = await response.json()
    if (result.success) {
      personnelList.value = result.data || []
    } else {
      personnelList.value = []
    }
  } catch (error) {
    personnelList.value = []
  }
}

// 树节点点击事件
const handleNodeClick = (data: Department) => {
  currentDeptId.value = data.id
  currentDept.value = data
  loadDepartmentPersonnel(data.id)
}

// 打开新增弹窗
const openAddModal = async () => {
  isEditMode.value = false
  Object.assign(deptForm, {
    id: null,
    name: '',
    code: '',
    departmentType: 'CLINICAL',
    parentId: null,
    managerId: null,
    phone: '',
    location: '',
    description: '',
    status: 'ACTIVE',
    sortOrder: 0
  })
  await loadUsersForSelect()
  deptModalVisible.value = true
}

// 打开编辑弹窗
const openEditModal = async () => {
  if (!currentDeptId.value || !currentDept.value) {
    ElMessage.error('请先选择一个部门')
    return
  }

  isEditMode.value = true
  const dept = currentDept.value
  Object.assign(deptForm, {
    id: dept.id,
    name: dept.departmentName || dept.name || '',
    code: dept.departmentCode || dept.code || '',
    departmentType: dept.departmentType || 'CLINICAL',
    parentId: dept.parentId || null,
    managerId: dept.managerId || null,
    phone: dept.phone || dept.contactPhone || '',
    location: dept.location || dept.departmentLocation || '',
    description: dept.description || dept.functionDesc || '',
    status: dept.status || 'ACTIVE',
    sortOrder: dept.sortOrder || 0
  })
  await loadUsersForSelect()
  deptModalVisible.value = true
}

// 保存部门
const saveDepartment = async () => {
  if (!deptFormRef.value) return

  await deptFormRef.value.validate(async (valid) => {
    if (!valid) return

    const data = {
      name: deptForm.name.trim(),
      code: deptForm.code.trim(),
      departmentType: deptForm.departmentType,
      parentId: deptForm.parentId,
      managerId: deptForm.managerId,
      phone: deptForm.phone.trim(),
      location: deptForm.location.trim(),
      description: deptForm.description.trim(),
      status: deptForm.status,
      sortOrder: deptForm.sortOrder
    }

    if (USE_MOCK) {
      if (deptForm.id) {
        // 更新现有部门
        const dept = findDeptById(departmentTree.value, deptForm.id)
        if (dept) {
          dept.departmentName = data.name
          dept.departmentCode = data.code
          dept.departmentType = data.departmentType
          dept.parentId = data.parentId
          dept.managerId = data.managerId
          dept.phone = data.phone
          dept.location = data.location
          dept.description = data.description
          dept.status = data.status
          dept.sortOrder = data.sortOrder
        }
      } else {
        // 创建新部门
        const newDept: Department = {
          id: Date.now(),
          departmentName: data.name,
          departmentCode: data.code,
          departmentType: data.departmentType,
          parentId: data.parentId,
          managerId: data.managerId,
          phone: data.phone,
          location: data.location,
          description: data.description,
          status: data.status,
          sortOrder: data.sortOrder,
          level: data.parentId ? 2 : 1,
          personnelCount: 0,
          children: []
        }

        if (data.parentId) {
          const parent = findDeptById(departmentTree.value, data.parentId)
          if (parent) {
            parent.children = parent.children || []
            parent.children.push(newDept)
          }
        } else {
          departmentTree.value.push(newDept)
        }
      }

      ElMessage.success(deptForm.id ? '更新成功' : '创建成功')
      deptModalVisible.value = false
      loadDepartmentTree()
      return
    }

    try {
      const url = deptForm.id
        ? `http://localhost:8082/api/departments/${deptForm.id}`
        : 'http://localhost:8082/api/departments'
      const method = deptForm.id ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const result = await response.json()

      if (result.success) {
        ElMessage.success(deptForm.id ? '更新成功' : '创建成功')
        deptModalVisible.value = false
        loadDepartmentTree()
        if (deptForm.id && currentDeptId.value === deptForm.id) {
          currentDept.value = result.data
        }
      } else {
        ElMessage.error(result.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
    }
  })
}

// 删除部门
const deleteDepartment = async () => {
  if (!currentDeptId.value) {
    ElMessage.error('请先选择一个部门')
    return
  }

  try {
    await ElMessageBox.confirm(
      '确定要删除该部门吗？部门下的子部门和人员需要先行处理完毕',
      '确认删除',
      { type: 'warning' }
    )

    if (USE_MOCK) {
      ElMessage.success('删除成功')
      currentDeptId.value = null
      currentDept.value = null
      loadDepartmentTree()
      return
    }

    const response = await fetch(`http://localhost:8082/api/departments/${currentDeptId.value}`, {
      method: 'DELETE'
    })
    const result = await response.json()

    if (result.success) {
      ElMessage.success('删除成功')
      currentDeptId.value = null
      currentDept.value = null
      loadDepartmentTree()
    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

// 打开添加人员弹窗
const openAddPersonnelModal = () => {
  if (!currentDeptId.value) {
    ElMessage.error('请先选择一个部门')
    return
  }
  Object.assign(personnelForm, {
    userId: null,
    position: '',
    isPrimary: true
  })
  personnelModalVisible.value = true
}

// 保存人员
const savePersonnel = async () => {
  if (!personnelFormRef.value) return

  await personnelFormRef.value.validate(async (valid) => {
    if (!valid) return

    const data = {
      userId: personnelForm.userId,
      position: personnelForm.position.trim(),
      isPrimary: personnelForm.isPrimary
    }

    if (USE_MOCK) {
      const user = mockUsers.find(u => u.id === data.userId)
      if (!user) {
        ElMessage.error('用户不存在')
        return
      }

      if (!mockDepartmentPersonnel[currentDeptId.value!]) {
        mockDepartmentPersonnel[currentDeptId.value!] = []
      }

      const newPersonnel: Personnel = {
        id: Date.now(),
        userId: data.userId!,
        name: user.name,
        position: data.position || '职员',
        isManager: data.isPrimary
      }

      mockDepartmentPersonnel[currentDeptId.value!].push(newPersonnel)
      ElMessage.success('添加成功')
      personnelModalVisible.value = false
      loadDepartmentPersonnel(currentDeptId.value!)
      return
    }

    try {
      const response = await fetch(`/api/departments/${currentDeptId.value}/personnel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const result = await response.json()

      if (result.success) {
        ElMessage.success('添加成功')
        personnelModalVisible.value = false
        loadDepartmentPersonnel(currentDeptId.value!)
        loadDepartmentTree()
      } else {
        ElMessage.error(result.message || '添加失败')
      }
    } catch (error) {
      ElMessage.error('添加失败')
    }
  })
}

// 移除人员
const removePersonnel = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要将该人员从部门中移除吗？', '确认移除', { type: 'warning' })

    if (USE_MOCK) {
      if (mockDepartmentPersonnel[currentDeptId.value!]) {
        mockDepartmentPersonnel[currentDeptId.value!] = mockDepartmentPersonnel[currentDeptId.value!].filter(
          p => p.id !== id
        )
        ElMessage.success('移除成功')
        loadDepartmentPersonnel(currentDeptId.value!)
      }
      return
    }

    const response = await fetch(`/api/departments/personnel/${id}`, { method: 'DELETE' })
    const result = await response.json()

    if (result.success) {
      ElMessage.success('移除成功')
      loadDepartmentPersonnel(currentDeptId.value!)
      loadDepartmentTree()
    } else {
      ElMessage.error(result.message || '移除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('移除失败')
    }
  }
}

// 初始化
onMounted(() => {
  loadDepartmentTree()
  loadUsersForSelect()
})
</script>

<style lang="scss" scoped>
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$cc-bg: #f8fafc;

.department-management {
  min-height: 100vh;
  background-color: $cc-bg;

  // 渐变头部 - 天蓝色渐变
  .page-header {
    background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
    color: white;
    padding: 1.5rem 2rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border: none;
    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    
    .header-left {
      h3, p {
        color: white;
      }
    }
    
    // 头部按钮样式覆盖
    .header-right {
      :deep(.el-button--primary) {
        background-color: white;
        border-color: white;
        color: #667eea;
        
        &:hover {
          background-color: #f0f9ff;
          border-color: white;
          color: #6b46c1;
        }
      }
      
      :deep(.el-button--info.is-plain) {
        background-color: transparent;
        border-color: rgba(255,255,255,0.5);
        color: white;
        
        &:hover {
          background-color: rgba(255,255,255,0.1);
          border-color: white;
          color: white;
        }
      }
    }

    .header-left {
      h3 {
        margin: 0;
        font-weight: 600;
        font-size: 1.5rem;
        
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
      gap: 12px;
    }
  }

  // CNAS条款提示条
  .cnas-notice {
    padding: 16px 24px 0;
    background-color: #fff;
    border-bottom: 1px solid #e4e7ed;
  }

  // 统计卡片
  .statistics-cards {
    padding: 20px 24px;
    background-color: #fff;
    border-bottom: 1px solid #e4e7ed;

    .stat-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      border: 1px solid #e8ecf1;
      display: flex;
      align-items: center;
      gap: 16px;
      transition: all 0.25s ease;

      &:hover {
        border-color: $primary-color;
        box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
        transform: translateY(-2px);
      }

      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 28px;
      }

      .stat-info {
        .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $primary-color;
}

        .stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
      }
    }
  }

  // 主内容区
  .main-content {
    padding: 24px;

    :deep(.el-card) {
      border-radius: 12px;
      border: none;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
      background-color: white;

      .el-card__header {
        padding: 16px 20px;
        border-bottom: 1px solid #ebeef5;
        background-color: #fafbfc;
        border-radius: 12px 12px 0 0;
      }
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 600;
      color: #303133;

      span {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .header-actions {
        display: flex;
        gap: 8px;
      }
    }

    // 树形卡片
    .tree-card {
      .tree-container {
        max-height: 600px;
        overflow-y: auto;
        padding: 8px 0;

        .tree-node {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: 6px;
          transition: all 0.2s;

          &:hover {
            background-color: #f0f9ff;
          }

          &.is-active {
            color: #667eea;
            font-weight: 500;
            background-color: #f0f9ff;
          }

          .node-icon {
            color: #909399;
          }

          .node-label {
            flex: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .node-count {
            font-size: 12px;
            padding: 0 6px;
            height: 18px;
            line-height: 16px;
          }
        }
      }
    }

    // 按钮颜色覆盖 - 使用天蓝色 #667eea
    :deep(.el-button--primary) {
      background-color: #667eea;
      border-color: #667eea;
      
      &:hover {
        background-color: #6b46c1;
        border-color: #6b46c1;
      }
    }
    
    :deep(.el-button--primary.is-plain) {
      background-color: transparent;
      border-color: #667eea;
      color: #667eea;
      
      &:hover {
        background-color: #f0f9ff;
        border-color: #6b46c1;
        color: #6b46c1;
      }
    }
    
    // 详情卡片
    .detail-card {
      min-height: 600px;

      &.empty-card {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .empty-state {
        text-align: center;
        padding: 80px 20px;

        p {
          margin-top: 16px;
          color: #909399;
          font-size: 14px;
        }
      }

      .detail-content {
        padding: 8px;

        .info-grid {
          .el-col {
            margin-bottom: 16px;
          }
        }

        .info-cell {
          background: #f0f9ff;
          border-radius: 8px;
          padding: 16px;
          height: 100%;

          &.full-width {
            .description {
              min-height: 40px;
              line-height: 1.6;
            }
          }

          label {
            display: block;
            font-size: 12px;
            font-weight: 600;
            color: #909399;
            text-transform: uppercase;
            margin-bottom: 8px;
          }

          .value {
            font-size: 15px;
            font-weight: 600;
            color: #303133;
          }
        }

        // 人员部分
        .personnel-section {
          .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 16px;

            h6 {
              margin: 0;
              font-size: 16px;
              font-weight: 600;
              color: #303133;
              display: flex;
              align-items: center;
              gap: 8px;
            }
          }

          .personnel-grid {
            .el-col {
              margin-bottom: 16px;
            }
          }

          .personnel-card {
            background: white;
            border: 1px solid #e4e7ed;
            border-radius: 12px;
            padding: 16px;
            transition: all 0.2s;

            &:hover {
              box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
              border-color: #667eea;
            }

            .personnel-info {
              display: flex;
              justify-content: space-between;
              align-items: center;

              .personnel-main {
                display: flex;
                align-items: center;
                gap: 12px;

                .personnel-detail {
                  .personnel-name {
                    font-weight: 600;
                    color: #303133;
                    margin-bottom: 4px;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                  }

                  .personnel-position {
                    font-size: 13px;
                    color: #909399;
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}

// 响应式调整
@media (max-width: 1200px) {
  .department-management {
    .main-content {
      .el-col {
        width: 100%;
        margin-bottom: 20px;
      }
    }
  }
}

@media (max-width: 768px) {
  .department-management {
    .page-header {
      flex-direction: column;
      gap: 16px;
      text-align: center;

      .header-right {
        flex-wrap: wrap;
        justify-content: center;
      }
    }

    .statistics-cards {
      .el-col {
        width: 50%;
        margin-bottom: 16px;
      }
    }
  }
}
</style>
