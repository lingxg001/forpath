<template>
  <div class="facility-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><OfficeBuilding /></el-icon> 设施环境管理</h3>
        <p class="header-subtitle">CNAS-CL02:2023 Clause 6.3 设施和环境条件</p>
      </div>
      <div>
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回向导
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增设施
        </el-button>
        <el-button type="default" class="btn-outline-white" @click="openMonitorModal">
          <el-icon><Odometer /></el-icon> 环境监测
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.totalFacilities }}</div>
                <div class="stat-label">设施总数</div>
              </div>
              <el-icon class="stat-icon text-primary"><OfficeBuilding /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.activeFacilities }}</div>
                <div class="stat-label">在用设施</div>
              </div>
              <el-icon class="stat-icon text-success"><Check /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.todayMonitors }}</div>
                <div class="stat-label">今日监测</div>
              </div>
              <el-icon class="stat-icon text-warning"><TrendCharts /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.abnormalCount }}</div>
                <div class="stat-label">异常记录</div>
              </div>
              <el-icon class="stat-icon text-danger"><Warning /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索设施名称/编号"
              clearable
            />
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.type" placeholder="所有类型" clearable>
              <el-option
                v-for="(label, value) in facilityTypes"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="所有状态" clearable>
              <el-option
                v-for="(label, value) in facilityStatuses"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.departmentId" placeholder="所有部门" clearable>
              <el-option
                v-for="dept in departments"
                :key="dept.id"
                :label="dept.name"
                :value="dept.id"
              />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-button type="primary" @click="loadFacilities">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilters">
              <el-icon><Close /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 设施列表 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span><el-icon><Tickets /></el-icon> 设施列表</span>
            <el-button type="primary" text @click="loadFacilities">
              <el-icon><Refresh /></el-icon> 刷新
            </el-button>
          </div>
        </template>
        <el-table
          :data="facilityList"
          stripe
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="facilityCode" label="设施编号" min-width="120" />
          <el-table-column prop="name" label="设施名称" min-width="150">
            <template #default="{ row }">
              <strong>{{ row.name }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" min-width="100">
            <template #default="{ row }">
              {{ (facilityTypes as any)[row.type] || row.type }}
            </template>
          </el-table-column>
          <el-table-column prop="department" label="所属部门" min-width="120">
            <template #default="{ row }">
              {{ row.department?.name || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="location" label="位置" min-width="120">
            <template #default="{ row }">
              {{ row.location || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="biosafetyLevel" label="生物安全等级" min-width="120">
            <template #default="{ row }">
              {{ row.biosafetyLevel || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">
                {{ (facilityStatuses as any)[row.status as string] || row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="responsiblePerson" label="负责人" min-width="100">
            <template #default="{ row }">
              {{ row.responsiblePerson?.name || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="150">
            <template #default="{ row }">
              <el-button type="primary" size="small" text @click="editFacility(row.id)">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
              <el-button type="danger" size="small" text @click="deleteFacility(row.id)">
                <el-icon><Delete /></el-icon> 删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="totalElements"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑设施弹窗 -->
    <el-dialog
      v-model="facilityDialogVisible"
      :title="facilityDialogTitle"
      width="800px"
      destroy-on-close
    >
      <el-form
        ref="facilityFormRef"
        :model="facilityForm"
        :rules="facilityRules"
        label-width="120px"
        class="facility-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设施编号" prop="facilityCode">
              <el-input v-model="facilityForm.facilityCode" placeholder="请输入设施编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设施名称" prop="name">
              <el-input v-model="facilityForm.name" placeholder="请输入设施名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设施类型" prop="type">
              <el-select v-model="facilityForm.type" placeholder="请选择设施类型" style="width: 100%">
                <el-option
                  v-for="(label, value) in facilityTypes"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属部门">
              <el-select v-model="facilityForm.departmentId" placeholder="请选择所属部门" style="width: 100%" clearable>
                <el-option
                  v-for="dept in departments"
                  :key="dept.id"
                  :label="dept.name"
                  :value="dept.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="位置/楼层">
              <el-input v-model="facilityForm.location" placeholder="如：3楼东区" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="面积(m²)">
              <el-input-number v-model="facilityForm.area" :precision="2" :step="0.01" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生物安全等级">
              <el-select v-model="facilityForm.biosafetyLevel" placeholder="请选择生物安全等级" style="width: 100%" clearable>
                <el-option
                  v-for="(label, value) in biosafetyLevels"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="洁净度等级">
              <el-input v-model="facilityForm.cleanlinessLevel" placeholder="如：万级" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="facilityForm.status" placeholder="请选择状态" style="width: 100%">
                <el-option label="在用" value="ACTIVE" />
                <el-option label="停用" value="INACTIVE" />
                <el-option label="维护" value="MAINTENANCE" />
                <el-option label="报废" value="RETIRED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="启用日期">
              <el-date-picker
                v-model="facilityForm.activationDate"
                type="date"
                placeholder="请选择启用日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-select v-model="facilityForm.responsiblePersonId" placeholder="请选择负责人" style="width: 100%" clearable>
                <el-option
                  v-for="person in personnel"
                  :key="person.id"
                  :label="person.name"
                  :value="person.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="用途描述">
          <el-input
            v-model="facilityForm.purpose"
            type="textarea"
            :rows="2"
            placeholder="请输入用途描述"
          />
        </el-form-item>
        <el-form-item label="环境要求">
          <el-input
            v-model="facilityForm.environmentRequirements"
            type="textarea"
            :rows="2"
            placeholder="温度、湿度、压差等要求"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="facilityForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="facilityDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveFacility">保存</el-button>
      </template>
    </el-dialog>

    <!-- 环境监测弹窗 -->
    <el-dialog
      v-model="monitorDialogVisible"
      title="环境监测记录"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="monitorFormRef"
        :model="monitorForm"
        :rules="monitorRules"
        label-width="140px"
        class="monitor-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="监测设施" prop="facilityId">
              <el-select v-model="monitorForm.facilityId" placeholder="请选择监测设施" style="width: 100%">
                <el-option
                  v-for="facility in facilityOptions"
                  :key="facility.id"
                  :label="facility.name"
                  :value="facility.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="监测类型" prop="monitorType">
              <el-select v-model="monitorForm.monitorType" placeholder="请选择监测类型" style="width: 100%">
                <el-option
                  v-for="(label, value) in monitorTypes"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="监测日期">
              <el-date-picker
                v-model="monitorForm.monitorDate"
                type="date"
                placeholder="请选择监测日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="监测时间">
              <el-time-picker
                v-model="monitorForm.monitorTime"
                placeholder="请选择监测时间"
                style="width: 100%"
                value-format="HH:mm:ss"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="温度(°C)">
              <el-input-number v-model="monitorForm.temperature" :precision="1" :step="0.1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="湿度(%)">
              <el-input-number v-model="monitorForm.humidity" :precision="1" :step="0.1" :min="0" :max="100" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="压差(Pa)">
              <el-input-number v-model="monitorForm.pressureDifference" :precision="1" :step="0.1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="标准范围(最小值)">
              <el-input-number v-model="monitorForm.standardMin" :precision="1" :step="0.1" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="标准范围(最大值)">
              <el-input-number v-model="monitorForm.standardMax" :precision="1" :step="0.1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="超标处理措施">
          <el-input
            v-model="monitorForm.correctiveAction"
            type="textarea"
            :rows="2"
            placeholder="请输入超标处理措施"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="monitorForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="monitorDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveMonitorRecord">保存记录</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { OfficeBuilding, Plus, Odometer, Check, TrendCharts, Warning, Search, Close, Tickets, Refresh, Edit, Delete, ArrowLeft } from '@element-plus/icons-vue'

// ==================== 接口定义 ====================
interface Department {
  id: number
  name: string
}

interface Personnel {
  id: number
  name: string
}

interface Facility {
  id: number
  facilityCode: string
  name: string
  type: string
  department?: Department
  departmentId?: number
  location?: string
  area?: number
  biosafetyLevel?: string
  cleanlinessLevel?: string
  status: string
  activationDate?: string
  responsiblePerson?: Personnel
  responsiblePersonId?: number
  purpose?: string
  environmentRequirements?: string
  remarks?: string
}

interface MonitorRecord {
  id?: number
  facilityId: number
  monitorType: string
  monitorDate: string
  monitorTime: string
  temperature?: number
  humidity?: number
  pressureDifference?: number
  standardMin?: number
  standardMax?: number
  correctiveAction?: string
  remarks?: string
}

// ==================== 常量定义 ====================
const facilityTypes = {
  'EQUIPMENT': '设备',
  'ROOM': '房间',
  'AREA': '区域',
  'VEHICLE': '车辆'
}

const facilityStatuses = {
  'NORMAL': '正常',
  'MAINTENANCE': '维护中',
  'REPAIR': '待维修',
  'SCRAPPED': '已报废'
}

const biosafetyLevels = {
  'BSL1': 'BSL-1',
  'BSL2': 'BSL-2',
  'BSL3': 'BSL-3'
}

const monitorTypes = {
  'TEMPERATURE': '温度',
  'HUMIDITY': '湿度',
  'PRESSURE': '压力',
  'AIR_QUALITY': '空气质量'
}

// ==================== 路由 ====================
const router = useRouter()

// 返回向导
const goBack = () => {
  router.push('/iso15189-wizard')
}

// ==================== 响应式数据 ====================
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const totalElements = ref(0)

const facilityList = ref<Facility[]>([])
const facilityOptions = ref<Facility[]>([])
const departments = ref<Department[]>([
  { id: 1, name: '病理科' },
  { id: 2, name: '诊断组' },
  { id: 3, name: '技术组' }
])
const personnel = ref<Personnel[]>([
  { id: 1, name: '张主任' },
  { id: 2, name: '李副主任' },
  { id: 3, name: '王医生' },
  { id: 4, name: '刘技师' },
  { id: 5, name: '陈技师' }
])

const statistics = reactive({
  totalFacilities: 0,
  activeFacilities: 0,
  todayMonitors: 0,
  abnormalCount: 0
})

const searchForm = reactive({
  keyword: '',
  type: '',
  status: '',
  departmentId: ''
})

// 设施弹窗
const facilityDialogVisible = ref(false)
const facilityDialogTitle = ref('新增设施')
const facilityFormRef = ref<FormInstance>()
const isEdit = ref(false)
const currentFacilityId = ref<number | null>(null)

const facilityForm = reactive({
  facilityCode: '',
  name: '',
  type: '',
  departmentId: undefined as number | undefined,
  location: '',
  area: undefined as number | undefined,
  biosafetyLevel: '',
  cleanlinessLevel: '',
  status: 'ACTIVE',
  activationDate: '',
  responsiblePersonId: undefined as number | undefined,
  purpose: '',
  environmentRequirements: '',
  remarks: ''
})

const facilityRules: FormRules = {
  facilityCode: [{ required: true, message: '请输入设施编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入设施名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择设施类型', trigger: 'change' }]
}

// 环境监测弹窗
const monitorDialogVisible = ref(false)
const monitorFormRef = ref<FormInstance>()

const monitorForm = reactive<MonitorRecord>({
  facilityId: 0,
  monitorType: '',
  monitorDate: '',
  monitorTime: '',
  temperature: undefined,
  humidity: undefined,
  pressureDifference: undefined,
  standardMin: undefined,
  standardMax: undefined,
  correctiveAction: '',
  remarks: ''
})

const monitorRules: FormRules = {
  facilityId: [{ required: true, message: '请选择监测设施', trigger: 'change' }],
  monitorType: [{ required: true, message: '请选择监测类型', trigger: 'change' }]
}

// ==================== 方法 ====================
const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'ACTIVE': 'success',
    'NORMAL': 'success',
    'INACTIVE': 'info',
    'MAINTENANCE': 'warning',
    'RETIRED': 'danger',
    'REPAIR': 'danger',
    'SCRAPPED': 'danger'
  }
  return typeMap[status] || 'info'
}

const resetFacilityForm = () => {
  facilityForm.facilityCode = ''
  facilityForm.name = ''
  facilityForm.type = ''
  facilityForm.departmentId = undefined
  facilityForm.location = ''
  facilityForm.area = undefined
  facilityForm.biosafetyLevel = ''
  facilityForm.cleanlinessLevel = ''
  facilityForm.status = 'ACTIVE'
  facilityForm.activationDate = ''
  facilityForm.responsiblePersonId = undefined
  facilityForm.purpose = ''
  facilityForm.environmentRequirements = ''
  facilityForm.remarks = ''
}

const resetMonitorForm = () => {
  monitorForm.facilityId = 0
  monitorForm.monitorType = ''
  monitorForm.monitorDate = ''
  monitorForm.monitorTime = ''
  monitorForm.temperature = undefined
  monitorForm.humidity = undefined
  monitorForm.pressureDifference = undefined
  monitorForm.standardMin = undefined
  monitorForm.standardMax = undefined
  monitorForm.correctiveAction = ''
  monitorForm.remarks = ''
}

const openAddModal = () => {
  isEdit.value = false
  currentFacilityId.value = null
  facilityDialogTitle.value = '新增设施'
  resetFacilityForm()
  facilityDialogVisible.value = true
}

const openMonitorModal = () => {
  resetMonitorForm()
  // 设置默认日期和时间
  const now = new Date()
  monitorForm.monitorDate = now.toISOString().split('T')[0]
  monitorForm.monitorTime = now.toTimeString().slice(0, 8)
  monitorDialogVisible.value = true
}

const editFacility = (id: number) => {
  const facility = facilityList.value.find(f => f.id === id)
  if (!facility) return

  isEdit.value = true
  currentFacilityId.value = id
  facilityDialogTitle.value = '编辑设施'

  facilityForm.facilityCode = facility.facilityCode
  facilityForm.name = facility.name
  facilityForm.type = facility.type
  facilityForm.departmentId = facility.department?.id
  facilityForm.location = facility.location || ''
  facilityForm.area = facility.area
  facilityForm.biosafetyLevel = facility.biosafetyLevel || ''
  facilityForm.cleanlinessLevel = facility.cleanlinessLevel || ''
  facilityForm.status = facility.status
  facilityForm.activationDate = facility.activationDate || ''
  facilityForm.responsiblePersonId = facility.responsiblePerson?.id
  facilityForm.purpose = facility.purpose || ''
  facilityForm.environmentRequirements = facility.environmentRequirements || ''
  facilityForm.remarks = facility.remarks || ''

  facilityDialogVisible.value = true
}

const saveFacility = async () => {
  if (!facilityFormRef.value) return

  await facilityFormRef.value.validate((valid) => {
    if (valid) {
      const facilityData: Partial<Facility> = {
        facilityCode: facilityForm.facilityCode,
        name: facilityForm.name,
        type: facilityForm.type,
        department: facilityForm.departmentId ? { id: facilityForm.departmentId, name: '' } : undefined,
        location: facilityForm.location,
        area: facilityForm.area,
        biosafetyLevel: facilityForm.biosafetyLevel,
        cleanlinessLevel: facilityForm.cleanlinessLevel,
        status: facilityForm.status,
        activationDate: facilityForm.activationDate,
        responsiblePerson: facilityForm.responsiblePersonId ? { id: facilityForm.responsiblePersonId, name: '' } : undefined,
        purpose: facilityForm.purpose,
        environmentRequirements: facilityForm.environmentRequirements,
        remarks: facilityForm.remarks
      }

      if (isEdit.value && currentFacilityId.value) {
        // 更新
        const index = facilityList.value.findIndex(f => f.id === currentFacilityId.value)
        if (index !== -1) {
          facilityList.value[index] = { ...facilityList.value[index], ...facilityData, id: currentFacilityId.value }
        }
        ElMessage.success('设施更新成功')
      } else {
        // 新增
        const newId = Math.max(...facilityList.value.map(f => f.id), 0) + 1
        facilityList.value.push({ ...facilityData, id: newId } as Facility)
        ElMessage.success('设施新增成功')
      }

      facilityDialogVisible.value = false
      loadFacilities()
      loadStatistics()
    }
  })
}

const deleteFacility = (id: number) => {
  ElMessageBox.confirm('确定要删除该设施吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    facilityList.value = facilityList.value.filter(f => f.id !== id)
    ElMessage.success('删除成功')
    loadFacilities()
    loadStatistics()
  }).catch(() => {})
}

const saveMonitorRecord = async () => {
  if (!monitorFormRef.value) return

  await monitorFormRef.value.validate((valid) => {
    if (valid) {
      ElMessage.success('监测记录保存成功')
      monitorDialogVisible.value = false
      loadStatistics()
    }
  })
}

const loadFacilities = async () => {
  loading.value = true
  try {
    // 模拟数据
    facilityList.value = [
      {
        id: 1,
        facilityCode: 'QCT-001',
        name: '取材台A',
        type: 'EQUIPMENT',
        status: 'NORMAL',
        department: { id: 3, name: '技术组' },
        departmentId: 3,
        responsiblePerson: { id: 4, name: '刘技师' },
        responsiblePersonId: 4,
        location: '技术组取材室',
        biosafetyLevel: 'BSL2'
      },
      {
        id: 2,
        facilityCode: 'TSJ-002',
        name: '脱水机B',
        type: 'EQUIPMENT',
        status: 'NORMAL',
        department: { id: 3, name: '技术组' },
        departmentId: 3,
        responsiblePerson: { id: 5, name: '陈技师' },
        responsiblePersonId: 5,
        location: '技术组脱水室',
        biosafetyLevel: 'BSL1'
      },
      {
        id: 3,
        facilityCode: 'XWJ-003',
        name: '显微镜C',
        type: 'EQUIPMENT',
        status: 'MAINTENANCE',
        department: { id: 2, name: '诊断组' },
        departmentId: 2,
        responsiblePerson: { id: 3, name: '王医生' },
        responsiblePersonId: 3,
        location: '诊断组阅片室',
        biosafetyLevel: 'BSL1'
      }
    ]
    facilityOptions.value = [...facilityList.value]
    totalElements.value = facilityList.value.length
  } finally {
    loading.value = false
  }
}

const loadStatistics = () => {
  statistics.totalFacilities = facilityList.value.length
  statistics.activeFacilities = facilityList.value.filter(f => f.status === 'NORMAL' || f.status === 'ACTIVE').length
  statistics.todayMonitors = 0
  statistics.abnormalCount = 0
}

const resetFilters = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  searchForm.departmentId = ''
  currentPage.value = 1
  loadFacilities()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadFacilities()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadFacilities()
}

// ==================== 生命周期 ====================
onMounted(() => {
  loadFacilities()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$theme-primary: #667eea;
$theme-secondary: #6b46c1;
$theme-bg: #f8fafc;
$theme-text: #1e293b;
$cc-primary: #667eea;
$cc-accent: #764ba2;

.facility-management {
  min-height: 100vh;
  background-color: $theme-bg;
}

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
    font-size: 1.5rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .header-subtitle {
    margin: 0.5rem 0 0 0;
    opacity: 0.9;
    font-size: 0.9rem;
  }

  .btn-outline-light {
    background: white;
  border: 1px solid white;
    color: white;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }
  }
}

.content-area {
  padding: 1.5rem;
}

.stat-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  
  &:hover {
    border-color: $theme-primary;
    box-shadow: 0 8px 20px rgba(14, 165, 233, 0.15);
    transform: translateY(-3px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: $theme-text;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.filter-card {
  margin-bottom: 1.5rem;
  background: white;
  border-radius: 12px;

  :deep(.el-card__body) {
    padding: 1.25rem;
  }
}

.table-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #ebeef5;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: #303133;

    i {
      margin-right: 0.5rem;
    }
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #ebeef5;
}

.facility-form,
.monitor-form {
  padding: 1rem 0;
}

// 覆盖Element Plus按钮主题色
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
    background-color: #667eea;
    border-color: #667eea;
    color: white;
  }
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background-color: #667eea;
}

:deep(.el-tag--success) {
  background-color: #d1fae5;
  border-color: #d1fae5;
  color: #065f46;
}

:deep(.el-tag--warning) {
  background-color: #fef3c7;
  border-color: #fef3c7;
  color: #b45309;
}

:deep(.el-tag--danger) {
  background-color: #fee2e2;
  border-color: #fee2e2;
  color: #991b1b;
}

:deep(.el-tag--info) {
  background-color: #f1f5f9;
  border-color: #f1f5f9;
  color: #64748b;
}
</style>
