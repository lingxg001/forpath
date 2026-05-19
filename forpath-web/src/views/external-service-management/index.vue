<template>
  <div class="external-service-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><i class="el-icon-truck"></i> 外部服务管理</h3>
        <p class="header-subtitle">CNAS-CL02:2023 Clause 6.6 外部产品和服务</p>
      </div>
      <el-button type="primary" @click="openAddModal">
        <i class="el-icon-plus"></i> 新增服务商
      </el-button>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        title="CNAS-CL02:2023 条款 6.6"
        description="实验室应确保影响检验结果的外部产品和服务符合要求，并建立供应商评价和监控程序。"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="8">
          <div class="stat-card border-primary">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.total }}</div>
                <div class="stat-label">服务商总数</div>
              </div>
              <i class="el-icon-truck stat-icon primary"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card border-success">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.cooperating }}</div>
                <div class="stat-label">合作中</div>
              </div>
              <i class="el-icon-check stat-icon success"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card border-warning">
            <div class="stat-content">
              <div>
                <div class="stat-value">{{ statistics.avgRating }}</div>
                <div class="stat-label">平均评分</div>
              </div>
              <i class="el-icon-star-on stat-icon warning"></i>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card">
        <el-row :gutter="16">
          <el-col :span="8">
            <el-input
              v-model="filters.keyword"
              placeholder="搜索服务商名称/编号"
              clearable
            />
          </el-col>
          <el-col :span="6">
            <el-select v-model="filters.type" placeholder="所有类型" clearable class="filter-select">
              <el-option
                v-for="(label, value) in serviceTypes"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-select v-model="filters.status" placeholder="所有合作状态" clearable class="filter-select">
              <el-option
                v-for="(label, value) in cooperationStatuses"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="loadServices">
              <i class="el-icon-search"></i> 查询
            </el-button>
          </el-col>
        </el-row>
        <el-row class="filter-actions">
          <el-col :span="24" class="text-right">
            <el-button @click="resetFilters">
              <i class="el-icon-circle-close"></i> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 服务列表 -->
      <el-card class="list-card">
        <div slot="header" class="card-header">
          <span><i class="el-icon-tickets"></i> 服务商列表</span>
          <el-button size="small" @click="loadServices">
            <i class="el-icon-refresh"></i> 刷新
          </el-button>
        </div>
        <el-table
          :data="serviceList"
          v-loading="loading"
          stripe
          style="width: 100%"
        >
          <el-table-column prop="serviceCode" label="服务商编号" width="120" />
          <el-table-column prop="name" label="服务商名称" min-width="150">
            <template #default="{ row }">
              <strong>{{ row.name }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="serviceType" label="服务类型" width="120">
            <template #default="{ row }">
              {{ serviceTypes[row.serviceType] || row.serviceType }}
            </template>
          </el-table-column>
          <el-table-column prop="contactPerson" label="联系人" width="100">
            <template #default="{ row }">
              {{ row.contactPerson || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="contactPhone" label="联系电话" width="130">
            <template #default="{ row }">
              {{ row.contactPhone || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="qualifications" label="资质认证" min-width="180">
            <template #default="{ row }">
              <span v-if="!row.qualifications || row.qualifications.length === 0">-</span>
              <el-tag
                v-else
                v-for="(q, index) in row.qualifications"
                :key="index"
                size="small"
                class="qualification-tag"
              >
                {{ q }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="cooperationStatus" label="合作状态" width="100">
            <template #default="{ row }">
              <el-tag
                :type="getStatusType(row.cooperationStatus)"
                size="small"
                class="status-tag"
              >
                {{ cooperationStatuses[row.cooperationStatus] || row.cooperationStatus }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="rating" label="评分" width="120">
            <template #default="{ row }">
              <div v-if="row.rating" class="rating-cell">
                <el-rate
                  :model-value="row.rating"
                  disabled
                  show-score
                  text-color="#ff9900"
                />
              </div>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="editService(row)">
                <i class="el-icon-edit"></i>
              </el-button>
              <el-button type="danger" size="small" @click="deleteService(row.id)">
                <i class="el-icon-delete"></i>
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
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑服务商弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="serviceFormRef"
        :model="serviceForm"
        :rules="formRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="服务商编号" prop="serviceCode">
              <el-input v-model="serviceForm.serviceCode" placeholder="请输入服务商编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务商名称" prop="name">
              <el-input v-model="serviceForm.name" placeholder="请输入服务商名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="服务类型" prop="serviceType">
              <el-select v-model="serviceForm.serviceType" placeholder="请选择服务类型" style="width: 100%">
                <el-option
                  v-for="(label, value) in serviceTypes"
                  :key="value"
                  :label="label"
                  :value="value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合作状态" prop="cooperationStatus">
              <el-select v-model="serviceForm.cooperationStatus" placeholder="请选择合作状态" style="width: 100%">
                <el-option
                  v-for="(label, value) in cooperationStatuses"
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
            <el-form-item label="联系人" prop="contactPerson">
              <el-input v-model="serviceForm.contactPerson" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="contactPhone">
              <el-input v-model="serviceForm.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="电子邮箱">
              <el-input v-model="serviceForm.contactEmail" placeholder="请输入电子邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评分">
              <el-input-number
                v-model="serviceForm.rating"
                :min="1"
                :max="5"
                :step="0.1"
                :precision="1"
                placeholder="1.0 - 5.0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="服务范围描述">
          <el-input
            v-model="serviceForm.serviceScope"
            type="textarea"
            :rows="2"
            placeholder="描述提供的产品或服务内容"
          />
        </el-form-item>
        <el-form-item label="资质认证">
          <div class="qualification-list">
            <div
              v-for="(_qual, index) in serviceForm.qualifications"
              :key="index"
              class="qualification-item"
            >
              <el-input
                v-model="serviceForm.qualifications[index]"
                :placeholder="getQualificationPlaceholder(index)"
              />
              <el-button
                v-if="index > 1"
                type="danger"
                size="small"
                @click="removeQualification(index)"
              >
                <i class="el-icon-delete"></i>
              </el-button>
            </div>
          </div>
          <el-button type="primary" size="small" @click="addQualification">
            <i class="el-icon-plus"></i> 添加资质
          </el-button>
        </el-form-item>
        <el-form-item label="地址">
          <el-input
            v-model="serviceForm.address"
            type="textarea"
            :rows="2"
            placeholder="请输入地址"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="serviceForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveService">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 服务类型枚举
const serviceTypes: Record<string, string> = {
  'EQUIPMENT_MAINTENANCE': '设备维护',
  'CALIBRATION': '校准服务',
  'REAGENT_SUPPLY': '试剂供应',
  'WASTE_DISPOSAL': '废弃物处理',
  'IT_SERVICE': 'IT服务',
  'LOGISTICS': '物流服务',
  'CONSULTING': '咨询服务',
  'TRAINING': '培训服务',
  'GENE_TESTING': '基因检测外包',
  'SPECIAL_STAINING': '特殊染色外包',
  'PATHOLOGY_CONSULT': '病理会诊',
  'OTHER': '其他'
}

// 合作状态枚举
const cooperationStatuses: Record<string, string> = {
  'COOPERATING': '合作中',
  'EVALUATING': '评估中',
  'SUSPENDED': '暂停合作',
  'TERMINATED': '终止合作'
}

// 获取状态标签类型
const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'COOPERATING': 'success',
    'EVALUATING': 'warning',
    'SUSPENDED': 'danger',
    'TERMINATED': 'info'
  }
  return typeMap[status] || ''
}

// 统计数据
const statistics = reactive({
  total: 0,
  cooperating: 0,
  avgRating: '0.0'
})

// 筛选条件
const filters = reactive({
  keyword: '',
  type: '',
  status: ''
})

// 列表数据
const loading = ref(false)
const serviceList = ref<any[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 弹窗相关
const dialogVisible = ref(false)
const dialogTitle = ref('新增服务商')
const serviceFormRef = ref()
const isEdit = ref(false)
const editId = ref<number | null>(null)

// 表单数据
const serviceForm = reactive({
  serviceCode: '',
  name: '',
  serviceType: '',
  cooperationStatus: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  rating: undefined as number | undefined,
  serviceScope: '',
  qualifications: ['', ''] as string[],
  address: '',
  remarks: ''
})

// 表单验证规则
const formRules = {
  serviceCode: [{ required: true, message: '请输入服务商编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入服务商名称', trigger: 'blur' }],
  serviceType: [{ required: true, message: '请选择服务类型', trigger: 'change' }],
  cooperationStatus: [{ required: true, message: '请选择合作状态', trigger: 'change' }],
  contactPerson: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  contactPhone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
}

// 获取资质占位符
const getQualificationPlaceholder = (index: number): string => {
  const placeholders = ['资质名称，如 ISO 15189', '资质名称，如 ISO 9001']
  return placeholders[index] || '资质名称'
}

// 添加资质字段
const addQualification = () => {
  serviceForm.qualifications.push('')
}

// 删除资质字段
const removeQualification = (index: number) => {
  serviceForm.qualifications.splice(index, 1)
}

// MOCK数据存储
const MOCK_STORAGE_KEY = 'mockExternalServices'

// 初始化MOCK数据
const initMockData = (): any[] => {
  const stored = localStorage.getItem(MOCK_STORAGE_KEY)
  if (stored) {
    return JSON.parse(stored)
  }

  const defaultData = [
    {
      id: 1,
      serviceCode: 'ES-001',
      name: '华大基因检测中心',
      serviceType: 'GENE_TESTING',
      cooperationStatus: 'COOPERATING',
      contactPerson: '王主任',
      contactPhone: '13800138001',
      contactEmail: 'wang@bgi-genomics.com',
      rating: 4.8,
      serviceScope: '提供NGS基因检测、肿瘤靶向用药检测、遗传病基因筛查等服务',
      qualifications: ['ISO 15189', 'CAP认证', 'CLIA认证'],
      address: '深圳市盐田区北山工业区',
      remarks: '主要合作单位，检测周期3-5个工作日'
    },
    {
      id: 2,
      serviceCode: 'ES-002',
      name: '金域医学检验中心',
      serviceType: 'SPECIAL_STAINING',
      cooperationStatus: 'COOPERATING',
      contactPerson: '李经理',
      contactPhone: '13900139002',
      contactEmail: 'li@kingmed.com.cn',
      rating: 4.5,
      serviceScope: '提供免疫组化特殊染色、原位杂交、FISH检测等服务',
      qualifications: ['ISO 15189', 'CMA资质'],
      address: '广州市海珠区国际生物岛',
      remarks: '特殊染色项目合作，质量稳定'
    },
    {
      id: 3,
      serviceCode: 'ES-003',
      name: '迪安诊断病理会诊中心',
      serviceType: 'PATHOLOGY_CONSULT',
      cooperationStatus: 'COOPERATING',
      contactPerson: '张教授',
      contactPhone: '13700137003',
      contactEmail: 'zhang@diagnos.com',
      rating: 4.7,
      serviceScope: '提供疑难病理会诊、远程病理诊断、细胞学复核等服务',
      qualifications: ['ISO 15189', '病理专科资质'],
      address: '杭州市西湖区',
      remarks: '疑难病例会诊合作，响应及时'
    },
    {
      id: 4,
      serviceCode: 'ES-004',
      name: '徕卡显微镜维护服务中心',
      serviceType: 'EQUIPMENT_MAINTENANCE',
      cooperationStatus: 'COOPERATING',
      contactPerson: '陈工',
      contactPhone: '13600136004',
      contactEmail: 'chen@leica-microsystems.com',
      rating: 4.6,
      serviceScope: '提供徕卡显微镜、切片机、染色机等设备的维护保养服务',
      qualifications: ['徕卡认证工程师', 'ISO 9001'],
      address: '上海市浦东新区',
      remarks: '年度维保合同，定期巡检'
    },
    {
      id: 5,
      serviceCode: 'ES-005',
      name: '迈新免疫组化试剂供应商',
      serviceType: 'REAGENT_SUPPLY',
      cooperationStatus: 'EVALUATING',
      contactPerson: '刘经理',
      contactPhone: '13500135005',
      contactEmail: 'liu@maximbiotech.com',
      rating: 4.2,
      serviceScope: '提供免疫组化抗体、检测试剂盒、显色液等试剂供应',
      qualifications: ['ISO 13485', '医疗器械经营许可证'],
      address: '福州市仓山区',
      remarks: '新供应商，正在评估中'
    }
  ]

  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(defaultData))
  return defaultData
}

// 加载统计数据
const loadStatistics = () => {
  const data = initMockData()
  statistics.total = data.length
  statistics.cooperating = data.filter((s: any) => s.cooperationStatus === 'COOPERATING').length
  const avgRating = data.length > 0
    ? data.reduce((sum: number, s: any) => sum + (s.rating || 0), 0) / data.length
    : 0
  statistics.avgRating = avgRating.toFixed(1)
}

// 加载服务列表
let loadTimer: ReturnType<typeof setTimeout> | null = null

const loadServices = () => {
  loading.value = true
  loadTimer = setTimeout(() => {
    let data = initMockData()

    // 筛选
    if (filters.keyword) {
      const kw = filters.keyword.toLowerCase()
      data = data.filter((s: any) =>
        s.name.toLowerCase().includes(kw) ||
        s.serviceCode.toLowerCase().includes(kw)
      )
    }
    if (filters.type) {
      data = data.filter((s: any) => s.serviceType === filters.type)
    }
    if (filters.status) {
      data = data.filter((s: any) => s.cooperationStatus === filters.status)
    }

    total.value = data.length
    serviceList.value = data.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value)
    loading.value = false
  }, 300)
}

// 分页变化
const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadServices()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadServices()
}

// 重置筛选
const resetFilters = () => {
  filters.keyword = ''
  filters.type = ''
  filters.status = ''
  currentPage.value = 1
  loadServices()
}

// 打开新增弹窗
const openAddModal = () => {
  isEdit.value = false
  editId.value = null
  dialogTitle.value = '新增服务商'

  // 重置表单
  serviceForm.serviceCode = ''
  serviceForm.name = ''
  serviceForm.serviceType = ''
  serviceForm.cooperationStatus = ''
  serviceForm.contactPerson = ''
  serviceForm.contactPhone = ''
  serviceForm.contactEmail = ''
  serviceForm.rating = undefined
  serviceForm.serviceScope = ''
  serviceForm.qualifications = ['', '']
  serviceForm.address = ''
  serviceForm.remarks = ''

  dialogVisible.value = true
}

// 编辑服务
const editService = (row: any) => {
  isEdit.value = true
  editId.value = row.id
  dialogTitle.value = '编辑服务商'

  serviceForm.serviceCode = row.serviceCode || ''
  serviceForm.name = row.name || ''
  serviceForm.serviceType = row.serviceType || ''
  serviceForm.cooperationStatus = row.cooperationStatus || ''
  serviceForm.contactPerson = row.contactPerson || ''
  serviceForm.contactPhone = row.contactPhone || ''
  serviceForm.contactEmail = row.contactEmail || ''
  serviceForm.rating = row.rating
  serviceForm.serviceScope = row.serviceScope || ''
  serviceForm.qualifications = row.qualifications && row.qualifications.length > 0
    ? [...row.qualifications]
    : ['', '']
  serviceForm.address = row.address || ''
  serviceForm.remarks = row.remarks || ''

  dialogVisible.value = true
}

// 保存服务
const saveService = async () => {
  const valid = await serviceFormRef.value?.validate().catch(() => false)
  if (!valid) return

  const data = initMockData()

  // 过滤空资质
  const qualifications = serviceForm.qualifications.filter(q => q.trim() !== '')

  const serviceData = {
    serviceCode: serviceForm.serviceCode,
    name: serviceForm.name,
    serviceType: serviceForm.serviceType,
    cooperationStatus: serviceForm.cooperationStatus,
    contactPerson: serviceForm.contactPerson,
    contactPhone: serviceForm.contactPhone,
    contactEmail: serviceForm.contactEmail,
    rating: serviceForm.rating,
    serviceScope: serviceForm.serviceScope,
    qualifications: qualifications,
    address: serviceForm.address,
    remarks: serviceForm.remarks
  }

  if (isEdit.value && editId.value) {
    // 更新
    const index = data.findIndex((s: any) => s.id === editId.value)
    if (index !== -1) {
      data[index] = { ...data[index], ...serviceData }
    }
    ElMessage.success('更新成功')
  } else {
    // 新增
    const newId = Math.max(...data.map((s: any) => s.id), 0) + 1
    data.push({ ...serviceData, id: newId })
    ElMessage.success('新增成功')
  }

  localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(data))
  dialogVisible.value = false
  loadServices()
  loadStatistics()
}

// 删除服务
const deleteService = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除该服务商吗？', '提示', {
      type: 'warning'
    })

    const data = initMockData()
    const newData = data.filter((s: any) => s.id !== id)
    localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(newData))

    ElMessage.success('删除成功')
    loadServices()
    loadStatistics()
  } catch {
    // 取消删除
  }
}

// 初始化
onMounted(() => {
  loadStatistics()
  loadServices()
})

onUnmounted(() => {
  if (loadTimer) clearTimeout(loadTimer)
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$bg-color: #f8fafc;

.external-service-management {
  min-height: 100vh;
  background-color: $bg-color;
}

.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  h3 {
    margin: 0;
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: white;
  }

  .header-subtitle {
    margin: 0.5rem 0 0 0;
    opacity: 0.85;
    font-size: 0.9rem;
    color: white;
  }
}

.cnas-notice {
  padding: 1rem 2rem 0;
  background-color: $bg-color;
}

.content-area {
  padding: 1.5rem 2rem;
}

.stat-cards {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.1);
    transform: translateY(-2px);
  }
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
}

.stat-label {
  color: #64748b;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.stat-icon {
  font-size: 2.5rem;

  &.primary {
    color: #667eea;
  }

  &.success {
    color: #22c55e;
  }

  &.warning {
    color: #f59e0b;
  }
}

.filter-card {
  margin-bottom: 1.5rem;
  border-radius: 12px;
  background: white;

  .filter-select {
    width: 100%;
  }

  .filter-actions {
    margin-top: 1rem;

    .text-right {
      text-align: right;
    }
  }
}

.list-card {
  border-radius: 12px;
  background: white;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
  }
}

.qualification-tag {
  margin-right: 4px;
  margin-bottom: 4px;
}

.status-tag {
  font-weight: 500;
}

.rating-cell {
  display: flex;
  align-items: center;
}

.pagination-wrapper {
  margin-top: 1.5rem;
  display: flex;
  justify-content: center;
}

.qualification-list {
  margin-bottom: 0.5rem;
}

.qualification-item {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;

  .el-input {
    flex: 1;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

// 修改 Element Plus 按钮主色为天蓝色
:deep(.el-button--primary) {
  background-color: #667eea;
  border-color: #667eea;

  &:hover,
  &:focus {
    background-color: #6b46c1;
    border-color: #6b46c1;
  }
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background-color: #667eea;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #667eea inset;
}

:deep(.el-select .el-input.is-focus .el-input__wrapper) {
  box-shadow: 0 0 0 1px #667eea inset;
}
</style>
