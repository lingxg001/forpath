<template>
  <div class="information-system-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <div class="header-title">
          <el-icon class="header-icon"><Monitor /></el-icon>
          <span>信息系统管理</span>
        </div>
        <div class="cnas-tips">
          <el-tag size="small" effect="light" class="header-tag">
            <el-icon><InfoFilled /></el-icon>
            CNAS-CL02:2023 Clause 6.7 实验室信息系统
          </el-tag>
        </div>
      </div>
      <el-button class="header-btn" @click="openAddModal">
        <el-icon><Plus /></el-icon>新增系统
      </el-button>
    </div>

    <!-- 内容区域 -->
    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="8">
          <div class="stat-card stat-card-primary">
            <div class="stat-info">
              <div class="stat-value">{{ statistics.total }}</div>
              <div class="stat-label">系统总数</div>
            </div>
            <div class="stat-icon">
              <el-icon><Monitor /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card stat-card-success">
            <div class="stat-info">
              <div class="stat-value">{{ statistics.running }}</div>
              <div class="stat-label">运行中</div>
            </div>
            <div class="stat-icon">
              <el-icon><CircleCheck /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card stat-card-warning">
            <div class="stat-info">
              <div class="stat-value">{{ statistics.expiringSoon }}</div>
              <div class="stat-label">验证即将到期</div>
            </div>
            <div class="stat-icon">
              <el-icon><Warning /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card" shadow="never">
        <el-form :inline="true" :model="filterForm" class="filter-form">
          <el-form-item>
            <el-input
              v-model="filterForm.keyword"
              placeholder="搜索系统名称/编号/开发商"
              clearable
              style="width: 280px"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item>
            <el-select v-model="filterForm.type" placeholder="所有类型" clearable style="width: 160px">
              <el-option
                v-for="(label, value) in systemTypes"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-select v-model="filterForm.status" placeholder="所有状态" clearable style="width: 160px">
              <el-option
                v-for="(label, value) in systemStatuses"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button class="btn-primary" @click="handleSearch">
              <el-icon><Search /></el-icon>查询
            </el-button>
            <el-button class="btn-outline" @click="resetFilters">
              <el-icon><CircleClose /></el-icon>重置
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 系统列表 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="table-header">
            <span class="table-title">
              <el-icon><List /></el-icon>
              系统列表
            </span>
            <el-button class="btn-outline" link @click="loadSystems">
              <el-icon><Refresh /></el-icon>刷新
            </el-button>
          </div>
        </template>

        <el-table
          :data="systemList"
          stripe
          v-loading="loading"
          style="width: 100%"
        >
          <el-table-column prop="systemCode" label="系统编号" min-width="120" />
          <el-table-column prop="name" label="系统名称" min-width="180">
            <template #default="{ row }">
              <strong>{{ row.name }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="systemType" label="类型" min-width="120">
            <template #default="{ row }">
              {{ systemTypes[row.systemType] || row.systemType }}
            </template>
          </el-table-column>
          <el-table-column prop="version" label="版本" min-width="100" />
          <el-table-column prop="vendor" label="开发商" min-width="140" />
          <el-table-column prop="goLiveDate" label="上线日期" min-width="120" />
          <el-table-column prop="systemStatus" label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag
                :type="getStatusType(row.systemStatus)"
                size="small"
                effect="light"
                class="status-tag"
              >
                {{ systemStatuses[row.systemStatus] || row.systemStatus }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="nextValidationDate" label="下次验证日期" min-width="130">
            <template #default="{ row }">
              <span :class="getValidationClass(row.nextValidationDate)">
                {{ row.nextValidationDate }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" width="140">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="editSystem(row.id)">
                <el-icon><Edit /></el-icon>编辑
              </el-button>
              <el-button type="danger" link size="small" @click="deleteSystem(row.id)">
                <el-icon><Delete /></el-icon>删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next"
            :total="totalElements"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="modalVisible"
      :title="isEdit ? '编辑系统' : '新增系统'"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="system-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="系统编号" prop="systemCode">
              <el-input v-model="formData.systemCode" placeholder="如：LIS-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="系统名称" prop="name">
              <el-input v-model="formData.name" placeholder="如：实验室信息系统(LIS)" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="系统类型" prop="type">
              <el-select v-model="formData.type" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="(label, value) in systemTypes"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="系统状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="(label, value) in systemStatuses"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="版本号" prop="version">
              <el-input v-model="formData.version" placeholder="如：V2.5.1" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开发商" prop="vendor">
              <el-input v-model="formData.vendor" placeholder="如：XX科技有限公司" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="上线日期" prop="goLiveDate">
              <el-date-picker
                v-model="formData.goLiveDate"
                type="date"
                placeholder="请选择"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-select v-model="formData.responsiblePersonId" placeholder="请选择" clearable style="width: 100%">
                <el-option
                  v-for="person in personnelList"
                  :key="person.id"
                  :label="person.name"
                  :value="person.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="下次验证日期" prop="nextValidationDate">
              <el-date-picker
                v-model="formData.nextValidationDate"
                type="date"
                placeholder="请选择"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证周期（月）">
              <el-input-number
                v-model="formData.validationCycle"
                :min="1"
                :max="60"
                style="width: 100%"
                controls-position="right"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="服务器位置">
              <el-input v-model="formData.serverLocation" placeholder="如：机房A-机柜3" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数据库类型">
              <el-select v-model="formData.databaseType" placeholder="请选择" clearable style="width: 100%">
                <el-option label="MySQL" value="MYSQL" />
                <el-option label="Oracle" value="ORACLE" />
                <el-option label="SQL Server" value="SQLSERVER" />
                <el-option label="PostgreSQL" value="POSTGRESQL" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="功能描述">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="2"
            placeholder="描述系统主要功能和用途"
          />
        </el-form-item>

        <el-form-item label="验证要求">
          <el-input
            v-model="formData.validationRequirements"
            type="textarea"
            :rows="2"
            placeholder="描述系统验证的具体要求"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="modalVisible = false">取消</el-button>
        <el-button class="btn-primary" @click="saveSystem" :loading="saving">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Search, Refresh, List, Monitor, Warning, Delete } from '@element-plus/icons-vue'

// 接口定义
interface SystemItem {
  id?: number
  systemCode: string
  name: string
  systemType?: string
  type?: string
  systemStatus?: string
  status?: string
  version: string
  vendor: string
  goLiveDate: string
  responsiblePersonId?: number | null
  responsiblePersonName?: string
  nextValidationDate: string
  validationCycle?: number
  serverLocation?: string
  databaseType?: string
  description?: string
  validationRequirements?: string
  remarks?: string
}

interface PersonnelItem {
  id: number
  name: string
}

// 枚举类型
const systemTypes = reactive<Record<string, string>>({
  'LIS': '实验室信息系统(LIS)',
  'PACS': '影像存储系统(PACS)',
  'HIS': '医院信息系统(HIS)',
  'EMR': '电子病历系统(EMR)',
  'OTHER': '其他系统'
})

const systemStatuses = reactive<Record<string, string>>({
  'RUNNING': '运行中',
  'MAINTENANCE': '维护中',
  'UPGRADE': '升级中',
  'STOPPED': '已停用'
})

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const totalElements = ref(0)
const systemList = ref<SystemItem[]>([])
const personnelList = ref<PersonnelItem[]>([])
const modalVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const filterForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const statistics = reactive({
  total: 0,
  running: 0,
  expiringSoon: 0
})

const formData = reactive<SystemItem>({
  systemCode: '',
  name: '',
  type: '',
  status: '',
  version: '',
  vendor: '',
  goLiveDate: '',
  responsiblePersonId: null,
  nextValidationDate: '',
  validationCycle: 12,
  serverLocation: '',
  databaseType: '',
  description: '',
  validationRequirements: '',
  remarks: ''
})

// 表单校验规则
const formRules = reactive<FormRules>({
  systemCode: [{ required: true, message: '请输入系统编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择系统类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择系统状态', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
  vendor: [{ required: true, message: '请输入开发商', trigger: 'blur' }],
  goLiveDate: [{ required: true, message: '请选择上线日期', trigger: 'change' }],
  nextValidationDate: [{ required: true, message: '请选择下次验证日期', trigger: 'change' }]
})

// 获取状态标签类型
const getStatusType = (status?: string): string => {
  const typeMap: Record<string, string> = {
    'RUNNING': 'success',
    'MAINTENANCE': 'warning',
    'UPGRADE': 'info',
    'STOPPED': 'danger'
  }
  return typeMap[status || ''] || 'info'
}

// 获取验证日期样式
const getValidationClass = (dateStr?: string): string => {
  if (!dateStr) return ''
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const validationDate = new Date(dateStr)
  const diffDays = Math.ceil((validationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) return 'validation-warning'
  if (diffDays <= 30) return 'validation-soon'
  return ''
}

// 加载系统列表
const loadSystems = async () => {
  loading.value = true
  try {
    // TODO: 调用API
    // const params = {
    //   page: currentPage.value - 1,
    //   size: pageSize.value,
    //   keyword: filterForm.keyword,
    //   type: filterForm.type,
    //   status: filterForm.status
    // }
    // const res = await fetch('/api/information-systems?' + new URLSearchParams(params))
    
    // 模拟数据
    await new Promise(resolve => setTimeout(resolve, 500))
    const mockData: SystemItem[] = [
      { id: 1, systemCode: 'LIS-001', name: '实验室信息系统(LIS)', systemType: 'LIS', systemStatus: 'RUNNING', version: 'V3.2.1', vendor: 'XX科技有限公司', goLiveDate: '2020-03-15', responsiblePersonId: 1, responsiblePersonName: '张主任', nextValidationDate: '2025-06-15', validationCycle: 12, serverLocation: '机房A-机柜1', databaseType: 'MYSQL', description: '病理科核心信息系统，负责标本管理、报告生成', validationRequirements: '每年验证一次，包括功能测试、性能测试、安全测试' },
      { id: 2, systemCode: 'PACS-001', name: '影像存储系统(PACS)', systemType: 'PACS', systemStatus: 'RUNNING', version: 'V2.5.0', vendor: 'YY医疗科技', goLiveDate: '2019-08-20', responsiblePersonId: 2, responsiblePersonName: '李副主任', nextValidationDate: '2025-09-20', validationCycle: 12, serverLocation: '机房A-机柜2', databaseType: 'ORACLE', description: '数字切片存储系统，支持远程会诊', validationRequirements: '每年验证一次，检查存储完整性和访问性能' },
      { id: 3, systemCode: 'HIS-001', name: 'HIS接口系统', systemType: 'HIS', systemStatus: 'RUNNING', version: 'V5.1.2', vendor: 'ZZ信息系统公司', goLiveDate: '2021-01-10', responsiblePersonId: 3, responsiblePersonName: '王工程师', nextValidationDate: '2025-07-10', validationCycle: 6, serverLocation: '机房B-机柜1', databaseType: 'SQLSERVER', description: '与医院HIS系统对接，实现患者信息同步', validationRequirements: '每半年验证一次，确保数据传输准确性' },
      { id: 4, systemCode: 'EMR-001', name: '电子病历接口', systemType: 'EMR', systemStatus: 'MAINTENANCE', version: 'V1.8.3', vendor: 'WW医疗软件', goLiveDate: '2022-05-20', responsiblePersonId: 1, responsiblePersonName: '张主任', nextValidationDate: '2025-05-20', validationCycle: 12, serverLocation: '机房B-机柜2', databaseType: 'POSTGRESQL', description: '病理报告回传电子病历系统', validationRequirements: '每年验证一次，验证数据格式符合HL7标准' },
      { id: 5, systemCode: 'QC-001', name: '质控管理系统', systemType: 'OTHER', systemStatus: 'RUNNING', version: 'V2.0.0', vendor: '病理质控科技', goLiveDate: '2023-02-15', responsiblePersonId: 4, responsiblePersonName: '刘技师', nextValidationDate: '2025-08-15', validationCycle: 12, serverLocation: '机房A-机柜3', databaseType: 'MYSQL', description: '室内质控和室间质控数据管理系统', validationRequirements: '每年验证一次，包括质控规则验证' }
    ]
    
    let filtered = [...mockData]
    if (filterForm.keyword) {
      filtered = filtered.filter(s => 
        s.name?.includes(filterForm.keyword) || 
        s.systemCode?.includes(filterForm.keyword) ||
        s.vendor?.includes(filterForm.keyword)
      )
    }
    if (filterForm.type) {
      filtered = filtered.filter(s => s.systemType === filterForm.type)
    }
    if (filterForm.status) {
      filtered = filtered.filter(s => s.systemStatus === filterForm.status)
    }
    
    systemList.value = filtered
    totalElements.value = filtered.length
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStatistics = async () => {
  // TODO: 调用API
  // const res = await fetch('/api/information-systems/statistics')
  statistics.total = 5
  statistics.running = 4
  statistics.expiringSoon = 1
}

// 加载人员列表
const loadPersonnel = async () => {
  // TODO: 调用API
  // const res = await fetch('/api/personnel?size=1000')
  personnelList.value = [
    { id: 1, name: '张主任' },
    { id: 2, name: '李副主任' },
    { id: 3, name: '王医生' },
    { id: 4, name: '刘技师' }
  ]
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  loadSystems()
}

// 重置筛选
const resetFilters = () => {
  filterForm.keyword = ''
  filterForm.type = ''
  filterForm.status = ''
  currentPage.value = 1
  loadSystems()
}

// 分页
const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadSystems()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadSystems()
}

// 打开新增弹窗
const openAddModal = () => {
  isEdit.value = false
  resetForm()
  modalVisible.value = true
}

// 编辑系统
const editSystem = async (id: number) => {
  isEdit.value = true
  resetForm()
  
  const item = systemList.value.find(s => s.id === id)
  if (item) {
    Object.assign(formData, {
      ...item,
      type: item.systemType,
      status: item.systemStatus
    })
    modalVisible.value = true
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    systemCode: '',
    name: '',
    type: '',
    status: '',
    version: '',
    vendor: '',
    goLiveDate: '',
    responsiblePersonId: null,
    nextValidationDate: '',
    validationCycle: 12,
    serverLocation: '',
    databaseType: '',
    description: '',
    validationRequirements: '',
    remarks: ''
  })
}

// 保存系统
const saveSystem = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    saving.value = true
    try {
      // TODO: 调用API
      // const url = isEdit.value ? `/api/information-systems/${formData.id}` : '/api/information-systems'
      // const method = isEdit.value ? 'PUT' : 'POST'
      
      await new Promise(resolve => setTimeout(resolve, 500))
      
      ElMessage.success(isEdit.value ? '更新成功' : '保存成功')
      modalVisible.value = false
      loadSystems()
      loadStatistics()
    } finally {
      saving.value = false
    }
  })
}

// 删除系统
const deleteSystem = async (_id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除该系统吗？', '提示', {
      type: 'warning'
    })
    
    // TODO: 调用API
    // await fetch(`/api/information-systems/${id}`, { method: 'DELETE' })
    
    ElMessage.success('删除成功')
    loadSystems()
    loadStatistics()
  } catch {
    // 用户取消
  }
}

// 初始化
onMounted(() => {
  loadPersonnel()
  loadSystems()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// 新配色方案 - 天蓝色主题
$primary-color: #667eea;
$primary-dark: #6b46c1;
$bg-color: #f8fafc;
$card-bg: #ffffff;

.information-system-page {
  min-height: 100vh;
  background-color: $bg-color;
}

// 页面头部 - 天蓝色渐变
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .header-title {
    font-size: 1.5rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: white;

    .header-icon {
      font-size: 1.75rem;
      color: white;
    }
  }

  .cnas-tips {
    .header-tag {
      background-color: rgba(255, 255, 255, 0.9);
      border-color: transparent;
      color: #6b46c1;
      
      .el-icon {
        margin-right: 4px;
      }
    }
  }
}

// 头部按钮 - 白色背景
.header-btn {
  background-color: white;
  border-color: white;
  color: #667eea;
  font-weight: 500;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.9);
    border-color: white;
    color: #6b46c1;
  }
  
  .el-icon {
    margin-right: 4px;
  }
}

// 主按钮样式
.btn-primary {
  background-color: #667eea;
  border-color: #667eea;
  color: white;
  
  &:hover {
    background-color: #6b46c1;
    border-color: #6b46c1;
    color: white;
  }
}

// 次要按钮样式
.btn-outline {
  border-color: #667eea;
  color: #667eea;
  
  &:hover {
    background-color: rgba(14, 165, 233, 0.1);
    border-color: #6b46c1;
    color: #6b46c1;
  }
}

// 内容区域
.page-content {
  padding: 1.5rem;
}

// 统计卡片
.stat-cards {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-left: 4px solid #667eea;
  transition: all 0.25s ease;
  
  &:hover {
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }

  &.stat-card-primary .stat-icon { color: #667eea; }
  &.stat-card-success { border-left-color: #22c55e; .stat-icon { color: #22c55e; } }
  &.stat-card-warning { border-left-color: #f59e0b; .stat-icon { color: #f59e0b; } }

  .stat-value {
    font-size: 2rem;
    font-weight: 700;
    color: #1e293b;
  }

  .stat-label {
    color: #6c757d;
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }

  .stat-icon {
    font-size: 2.5rem;
    opacity: 0.8;
  }
}

// 筛选栏
.filter-card {
  background: white;
  border-radius: 12px;
  margin-bottom: 1rem;

  :deep(.el-card__body) {
    padding: 1rem;
  }
}

// 表格
.table-card {
  background: white;
  border-radius: 12px;
  
  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e2e8f0;
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .table-title {
      font-weight: 600;
      color: #1e293b;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
  }
}

// 状态标签
.status-tag {
  min-width: 70px;
  text-align: center;
}

// 验证日期样式
.validation-warning {
  color: #dc2626;
  font-weight: 600;
}

.validation-soon {
  color: #f59e0b;
  font-weight: 600;
}

// 分页
.pagination-wrapper {
  margin-top: 1rem;
  display: flex;
  justify-content: flex-end;
}

// 表单
.system-form {
  :deep(.el-form-item) {
    margin-bottom: 16px;
  }
}
</style>
