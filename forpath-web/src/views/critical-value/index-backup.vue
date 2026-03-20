<template>
  <div class="critical-value-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3 class="header-title">
          <el-icon class="header-icon"><WarningFilled /></el-icon>
          危急值报告管理
        </h3>
        <p class="header-subtitle">CNAS-CL02:2023 7.4 检验后过程 - 危急值管理</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="openReportModal">
          <el-icon><Plus /></el-icon>
          新增危急值报告
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        :title="'依据CNAS-CL02:2023《医学实验室质量和能力认可准则》第7.4条款要求，实验室应制定危急值报告程序，确保危急值及时报告给临床医生，并记录报告时间、接收人等信息。'"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <!-- 统计卡片 -->
    <div class="statistics-section">
      <el-row :gutter="16">
        <el-col :span="6">
          <div class="stat-card stat-card-danger">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.totalCV }}</div>
                <div class="stat-label">危急值总数</div>
              </div>
              <el-icon class="stat-icon"><WarningFilled /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-warning">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.pendingReport }}</div>
                <div class="stat-label">待报告</div>
              </div>
              <el-icon class="stat-icon"><Clock /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-info">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.reportedCount }}</div>
                <div class="stat-label">已报告</div>
              </div>
              <el-icon class="stat-icon"><Phone /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-success">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.confirmedCount }}</div>
                <div class="stat-label">已确认</div>
              </div>
              <el-icon class="stat-icon"><CircleCheck /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 危急值列表 -->
    <div class="table-section">
      <el-card shadow="never">
        <template #header>
          <div class="card-header">
            <div class="header-title-section">
              <el-icon><List /></el-icon>
              <span>危急值报告列表</span>
            </div>
            <div class="header-search">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索病理号/患者姓名"
                clearable
                @keyup.enter="loadCVReports"
              >
                <template #append>
                  <el-button @click="loadCVReports">
                    <el-icon><Search /></el-icon>
                    查询
                  </el-button>
                </template>
              </el-input>
            </div>
          </div>
        </template>

        <el-table
          v-loading="loading"
          :data="cvList"
          stripe
          style="width: 100%"
          empty-text="暂无数据"
        >
          <el-table-column prop="pathologyNo" label="病理号" min-width="120" />
          <el-table-column prop="patientName" label="患者姓名" min-width="100" />
          <el-table-column label="危急值类型" min-width="150">
            <template #default="{ row }">
              <el-tag :type="getCVTypeType(row.cvType)" size="small">
                {{ getCVTypeLabel(row.cvType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="discoveryTime" label="发现时间" min-width="150" />
          <el-table-column label="报告时间" min-width="150">
            <template #default="{ row }">
              {{ row.reportTime || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="接收人" min-width="100">
            <template #default="{ row }">
              {{ row.recipientName || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="dark" size="small">
                <el-icon v-if="row.status === 'PENDING'"><Clock /></el-icon>
                <el-icon v-else-if="row.status === 'REPORTED'"><Phone /></el-icon>
                <el-icon v-else><CircleCheck /></el-icon>
                {{ getStatusLabel(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="200">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="viewCVDetails(row)">
                <el-icon><View /></el-icon>
                查看
              </el-button>
              <el-button
                v-if="row.status === 'PENDING'"
                type="danger"
                link
                size="small"
                @click="reportCV(row)"
              >
                <el-icon><PhoneFilled /></el-icon>
                报告
              </el-button>
              <el-button
                v-if="row.status === 'REPORTED'"
                type="success"
                link
                size="small"
                @click="confirmCV(row)"
              >
                <el-icon><Check /></el-icon>
                确认
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 报告Modal - 新增危急值报告 -->
    <el-dialog
      v-model="reportModalVisible"
      title="危急值报告"
      width="700px"
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form
        ref="reportFormRef"
        :model="reportForm"
        :rules="reportRules"
        label-width="120px"
        class="cv-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="病理号" prop="pathologyNo">
              <el-input v-model="reportForm.pathologyNo" placeholder="请输入病理号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="患者姓名" prop="patientName">
              <el-input v-model="reportForm.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="危急值类型" prop="cvType">
              <el-select v-model="reportForm.cvType" placeholder="请选择危急值类型" style="width: 100%">
                <el-option label="术中冰冻-恶性肿瘤" value="FROZEN_MALIGNANT" />
                <el-option label="术中冰冻-意外发现" value="FROZEN_UNEXPECTED" />
                <el-option label="细胞学-恶性肿瘤" value="CYTOLOGY_MALIGNANT" />
                <el-option label="细胞学-急性白血病" value="CYTOLOGY_ACUTE_LEUKEMIA" />
                <el-option label="活检-恶性肿瘤" value="BIOPSY_MALIGNANT" />
                <el-option label="活检-急性白血病" value="BIOPSY_ACUTE_LEUKEMIA" />
                <el-option label="特殊染色-阳性" value="SPECIAL_STAIN_POSITIVE" />
                <el-option label="其他危急值" value="OTHER_CRITICAL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发现时间" prop="discoveryTime">
              <el-date-picker
                v-model="reportForm.discoveryTime"
                type="datetime"
                placeholder="请选择发现时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="危急值描述" prop="cvDescription">
          <el-input
            v-model="reportForm.cvDescription"
            type="textarea"
            :rows="3"
            placeholder="详细描述危急值发现情况..."
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="报告方式" prop="reportMethod">
              <el-select v-model="reportForm.reportMethod" placeholder="请选择报告方式" style="width: 100%">
                <el-option label="电话" value="PHONE" />
                <el-option label="LIS系统" value="LIS_SYSTEM" />
                <el-option label="当面告知" value="IN_PERSON" />
                <el-option label="传真" value="FAX" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="接收人" prop="recipientName">
              <el-input v-model="reportForm.recipientName" placeholder="临床医生姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="reportForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="reportModalVisible = false">取消</el-button>
          <el-button type="danger" @click="saveCVReport">
            <el-icon><PhoneFilled /></el-icon>
            报告危急值
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情Modal -->
    <el-dialog
      v-model="detailModalVisible"
      title="危急值详情"
      width="700px"
      destroy-on-close
    >
      <div class="detail-content">
        <el-row :gutter="20" class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">病理号</label>
              <div class="detail-value highlight">{{ currentCV?.pathologyNo || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">患者姓名</label>
              <div class="detail-value highlight">{{ currentCV?.patientName || '-' }}</div>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">危急值类型</label>
              <div class="detail-value">
                <el-tag :type="getCVTypeType(currentCV?.cvType)" size="small">
                  {{ getCVTypeLabel(currentCV?.cvType) }}
                </el-tag>
              </div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">当前状态</label>
              <div class="detail-value">
                <el-tag :type="getStatusType(currentCV?.status)" effect="dark" size="small">
                  {{ getStatusLabel(currentCV?.status) }}
                </el-tag>
              </div>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">发现时间</label>
              <div class="detail-value">{{ currentCV?.discoveryTime || '-' }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">报告时间</label>
              <div class="detail-value">{{ currentCV?.reportTime || '-' }}</div>
            </div>
          </el-col>
        </el-row>
        <div class="detail-item">
          <label class="detail-label">危急值描述</label>
          <div class="detail-box">{{ currentCV?.cvDescription || '-' }}</div>
        </div>
        <el-row :gutter="20" class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">报告方式</label>
              <div class="detail-value">{{ getReportMethodLabel(currentCV?.reportMethod) }}</div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">接收人</label>
              <div class="detail-value">{{ currentCV?.recipientName || '-' }}</div>
            </div>
          </el-col>
        </el-row>
        <div class="detail-item">
          <label class="detail-label">备注</label>
          <div class="detail-box light">{{ currentCV?.remarks || '无' }}</div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailModalVisible = false">关闭</el-button>
          <el-button
            v-if="currentCV?.status === 'PENDING'"
            type="primary"
            @click="handleDetailAction('report')"
          >
            <el-icon><PhoneFilled /></el-icon>
            报告危急值
          </el-button>
          <el-button
            v-if="currentCV?.status === 'REPORTED'"
            type="success"
            @click="handleDetailAction('confirm')"
          >
            <el-icon><Check /></el-icon>
            确认接收
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 报告确认对话框 -->
    <el-dialog
      v-model="reportConfirmVisible"
      title="报告危急值"
      width="400px"
      destroy-on-close
    >
      <el-form :model="reportConfirmForm" label-width="80px">
        <el-form-item label="接收人">
          <el-input v-model="reportConfirmForm.recipientName" placeholder="请输入接收人姓名" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="reportConfirmVisible = false">取消</el-button>
          <el-button type="primary" @click="doReportCV">确认报告</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, List, Search, View, PhoneFilled, Check } from '@element-plus/icons-vue'
// 类型定义
interface CriticalValue {
  id?: number
  pathologyNo: string
  patientName: string
  cvType: string
  discoveryTime: string
  reportTime?: string | null
  recipientName?: string | null
  status: 'PENDING' | 'REPORTED' | 'CONFIRMED'
  cvDescription: string
  reportMethod?: string | null
  remarks?: string

}
interface Statistics {
  totalCV: number
  pendingReport: number
  reportedCount: number
  confirmedCount: number
}

// MOCK 配置
const USE_MOCK = true

// 响应式数据
const loading = ref(false)
const searchKeyword = ref('')
const cvList = ref<CriticalValue[]>([])
const currentCV = ref<CriticalValue | null>(null)

// 统计数据
const statistics = reactive<Statistics>({
  totalCV: 0,
  pendingReport: 0,
  reportedCount: 0,
  confirmedCount: 0
})

// Modal 控制
const reportModalVisible = ref(false)
const detailModalVisible = ref(false)
const reportConfirmVisible = ref(false)

// 当前操作的危急值ID
const currentCVId = ref<number | null>(null)

// 表单引用
const reportFormRef = ref<FormInstance>()

// 报告表单
const reportForm = reactive<Partial<CriticalValue>>({
  pathologyNo: '',
  patientName: '',
  cvType: '',
  discoveryTime: '',
  cvDescription: '',
  reportMethod: 'PHONE',
  recipientName: '',
  remarks: ''
})

// 报告确认表单
const reportConfirmForm = reactive({
  recipientName: ''
})

// 表单验证规则
const reportRules: FormRules = {
  pathologyNo: [{ required: true, message: '请输入病理号', trigger: 'blur' }],
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  cvType: [{ required: true, message: '请选择危急值类型', trigger: 'change' }],
  discoveryTime: [{ required: true, message: '请选择发现时间', trigger: 'change' }],
  cvDescription: [{ required: true, message: '请输入危急值描述', trigger: 'blur' }]
}

// 初始化 MOCK 数据
let mockCriticalValues: CriticalValue[] = []

const initMockData = () => {
  const stored = localStorage.getItem('mockCriticalValues')
  if (stored) {
    mockCriticalValues = JSON.parse(stored)
  }
  if (mockCriticalValues.length === 0) {
    mockCriticalValues = [
      {
        id: 1,
        pathologyNo: 'P20250306001',
        patientName: '张三',
        cvType: 'FROZEN_MALIGNANT',
        discoveryTime: '2025-03-06 10:30',
        reportTime: null,
        recipientName: null,
        status: 'PENDING',
        cvDescription: '术中快速病理提示恶性肿瘤',
        reportMethod: null,
        remarks: ''
      },
      {
        id: 2,
        pathologyNo: 'P20250306002',
        patientName: '李四',
        cvType: 'CYTOLOGY_MALIGNANT',
        discoveryTime: '2025-03-06 14:15',
        reportTime: '2025-03-06 14:20',
        recipientName: '王医生',
        status: 'REPORTED',
        cvDescription: '胸水细胞学发现癌细胞',
        reportMethod: 'PHONE',
        remarks: '已电话通知'
      },
      {
        id: 3,
        pathologyNo: 'P20250305001',
        patientName: '赵五',
        cvType: 'BIOPSY_ACUTE_LEUKEMIA',
        discoveryTime: '2025-03-05 09:00',
        reportTime: '2025-03-05 09:10',
        recipientName: '李主任',
        status: 'CONFIRMED',
        cvDescription: '骨髓活检提示急性白血病',
        reportMethod: 'PHONE',
        remarks: ''
      }
    ]
    localStorage.setItem('mockCriticalValues', JSON.stringify(mockCriticalValues))
  }
}

// 获取危急值类型标签
const getCVTypeLabel = (type?: string): string => {
  const labels: Record<string, string> = {
    'FROZEN': '术中冰冻',
    'FROZEN_MALIGNANT': '术中冰冻-恶性肿瘤',
    'FROZEN_UNEXPECTED': '术中冰冻-意外发现',
    'CYTOLOGY': '细胞学',
    'CYTOLOGY_MALIGNANT': '细胞学-恶性肿瘤',
    'CYTOLOGY_ACUTE_LEUKEMIA': '细胞学-急性白血病',
    'BIOPSY': '活检',
    'BIOPSY_MALIGNANT': '活检-恶性肿瘤',
    'BIOPSY_ACUTE_LEUKEMIA': '活检-急性白血病',
    'SPECIAL_STAIN_POSITIVE': '特殊染色-阳性',
    'OTHER_CRITICAL': '其他危急值'
  }
  return labels[type || ''] || type || '-'
}

// 获取危急值类型样式
const getCVTypeType = (type?: string): string => {
  const types: Record<string, string> = {
    'FROZEN': 'danger',
    'FROZEN_MALIGNANT': 'danger',
    'FROZEN_UNEXPECTED': 'danger',
    'CYTOLOGY': 'warning',
    'CYTOLOGY_MALIGNANT': 'warning',
    'CYTOLOGY_ACUTE_LEUKEMIA': 'warning',
    'BIOPSY': 'primary',
    'BIOPSY_MALIGNANT': 'primary',
    'BIOPSY_ACUTE_LEUKEMIA': 'primary',
    'SPECIAL_STAIN_POSITIVE': 'primary',
    'OTHER_CRITICAL': 'info'
  }
  return types[type || ''] || 'info'
}

// 获取状态标签
const getStatusLabel = (status?: string): string => {
  const labels: Record<string, string> = {
    'PENDING': '待报告',
    'REPORTED': '已报告',
    'CONFIRMED': '已确认'
  }
  return labels[status || ''] || status || '-'
}

// 获取状态样式
const getStatusType = (status?: string): string => {
  const types: Record<string, string> = {
    'PENDING': 'danger',    // 待确认-红色
    'REPORTED': 'warning',  // 已确认-黄色
    'CONFIRMED': 'success'  // 已处理-绿色
  }
  return types[status || ''] || 'info'
}

// 获取报告方式标签
const getReportMethodLabel = (method?: string | null): string => {
  const labels: Record<string, string> = {
    'PHONE': '电话',
    'LIS_SYSTEM': 'LIS系统',
    'IN_PERSON': '当面告知',
    'FAX': '传真'
  }
  return labels[method || ''] || '-'
}

// 加载统计数据
const loadStatistics = () => {
  if (USE_MOCK) {
    initMockData()
    statistics.totalCV = mockCriticalValues.length
    statistics.pendingReport = mockCriticalValues.filter(cv => cv.status === 'PENDING').length
    statistics.reportedCount = mockCriticalValues.filter(cv => cv.status === 'REPORTED').length
    statistics.confirmedCount = mockCriticalValues.filter(cv => cv.status === 'CONFIRMED').length
  }
}

// 加载危急值列表
const loadCVReports = () => {
  loading.value = true
  try {
    if (USE_MOCK) {
      initMockData()
      let filtered = [...mockCriticalValues]
      if (searchKeyword.value) {
        const keyword = searchKeyword.value.toLowerCase()
        filtered = filtered.filter(
          cv =>
            cv.pathologyNo.toLowerCase().includes(keyword) ||
            cv.patientName.toLowerCase().includes(keyword)
        )
      }
      cvList.value = filtered
    }
  } catch (error) {
    ElMessage.error('加载失败')
  } finally {
    loading.value = false
  }
}

// 打开报告Modal
const openReportModal = () => {
  reportForm.pathologyNo = ''
  reportForm.patientName = ''
  reportForm.cvType = ''
  reportForm.cvDescription = ''
  reportForm.reportMethod = 'PHONE'
  reportForm.recipientName = ''
  reportForm.remarks = ''
  // 设置默认发现时间为当前时间
  const now = new Date()
  reportForm.discoveryTime = formatDateTime(now)
  reportModalVisible.value = true
}

// 格式化日期时间
const formatDateTime = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 保存危急值报告
const saveCVReport = async () => {
  if (!reportFormRef.value) return
  
  await reportFormRef.value.validate((valid) => {
    if (valid) {
      if (USE_MOCK) {
        const newId = Math.max(...mockCriticalValues.map(cv => cv.id || 0), 0) + 1
        const newCV: CriticalValue = {
          id: newId,
          pathologyNo: reportForm.pathologyNo!,
          patientName: reportForm.patientName!,
          cvType: reportForm.cvType!,
          discoveryTime: reportForm.discoveryTime!,
          cvDescription: reportForm.cvDescription!,
          reportMethod: reportForm.reportMethod,
          recipientName: reportForm.recipientName,
          remarks: reportForm.remarks,
          status: 'PENDING',
          reportTime: null
        }
        mockCriticalValues.push(newCV)
        localStorage.setItem('mockCriticalValues', JSON.stringify(mockCriticalValues))
        
        reportModalVisible.value = false
        loadCVReports()
        loadStatistics()
        ElMessage.success('危急值报告已创建')
      }
    }
  })
}

// 查看详情
const viewCVDetails = (cv: CriticalValue) => {
  currentCV.value = cv
  detailModalVisible.value = true
}

// 详情页面操作
const handleDetailAction = (action: 'report' | 'confirm') => {
  detailModalVisible.value = false
  if (action === 'report') {
    reportCV(currentCV.value!)
  } else {
    confirmCV(currentCV.value!)
  }
}

// 报告危急值
const reportCV = (cv: CriticalValue) => {
  currentCVId.value = cv.id!
  reportConfirmForm.recipientName = ''
  reportConfirmVisible.value = true
}

// 执行报告
const doReportCV = () => {
  if (!reportConfirmForm.recipientName) {
    ElMessage.warning('请输入接收人姓名')
    return
  }
  
  if (USE_MOCK) {
    const index = mockCriticalValues.findIndex(cv => cv.id === currentCVId.value)
    if (index !== -1) {
      mockCriticalValues[index].status = 'REPORTED'
      mockCriticalValues[index].recipientName = reportConfirmForm.recipientName
      mockCriticalValues[index].reportTime = formatDateTime(new Date())
      localStorage.setItem('mockCriticalValues', JSON.stringify(mockCriticalValues))
      loadCVReports()
      loadStatistics()
      ElMessage.success('危急值已报告')
    }
  }
  reportConfirmVisible.value = false
}

// 确认危急值
const confirmCV = async (cv: CriticalValue) => {
  try {
    await ElMessageBox.confirm('确认已接收此危急值报告？', '确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    if (USE_MOCK) {
      const index = mockCriticalValues.findIndex(item => item.id === cv.id)
      if (index !== -1) {
        mockCriticalValues[index].status = 'CONFIRMED'
        localStorage.setItem('mockCriticalValues', JSON.stringify(mockCriticalValues))
        loadCVReports()
        loadStatistics()
        ElMessage.success('已确认')
      }
    }
  } catch {
    // 用户取消
  }
}

// 页面加载时
onMounted(() => {
  loadCVReports()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.critical-value-page {
  min-height: 100vh;
  background-color: #f8fafc;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    .header-title {
      margin: 0 0 0.25rem 0;
      font-size: 1.5rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        font-size: 1.5rem;
      }
    }

    .header-subtitle {
      margin: 0;
      opacity: 0.85;
      font-size: 0.875rem;
    }
  }

  .header-right {
    .el-button {
      background-color: white;
      border-color: white;
      color: #667eea;
      font-weight: 500;

      &:hover {
        background-color: #f0f9ff;
        border-color: #f0f9ff;
      }
    }
  }
}

// CNAS条款提示条
.cnas-notice {
  padding: 1rem 2rem 0;

  :deep(.el-alert) {
    background-color: #eff6ff;
    border: 1px solid #dbeafe;

    .el-alert__icon {
      color: #3b82f6;
    }

    .el-alert__title {
      color: #1e40af;
      font-size: 0.875rem;
      line-height: 1.5;
    }
  }
}

// 统计区域
.statistics-section {
  padding: 1rem 2rem;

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

    &.stat-card-danger {

      .stat-icon {
        color: #dc2626;
      }
    }

    &.stat-card-warning {

      .stat-icon {
        color: #f59e0b;
      }
    }

    &.stat-card-info {

      .stat-icon {
        color: #3b82f6;
      }
    }

    &.stat-card-success {

      .stat-icon {
        color: #22c55e;
      }
    }

    .stat-content {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .stat-info {
        .stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #667eea;
}

        .stat-label {
          color: #6b7280;
          font-size: 0.875rem;
          margin-top: 0.25rem;
        }
      }

      .stat-icon {
        font-size: 2.5rem;
      }
    }
  }
}

// 表格区域
.table-section {
  padding: 0 2rem 2rem;

  :deep(.el-card) {
    border-radius: 12px;
    border: none;

    .el-card__header {
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e5e7eb;

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .header-title-section {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          font-size: 1rem;
          color: #1f2937;
        }

        .header-search {
          width: 320px;
        }
      }
    }

    .el-card__body {
      padding: 0;
    }
  }

  :deep(.el-table) {
    .el-table__header {
      th {
        background-color: #f9fafb;
        color: #374151;
        font-weight: 600;
        font-size: 0.875rem;
      }
    }

    .el-tag {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;

      .el-icon {
        font-size: 0.75rem;
      }
    }

    .el-button {
      padding: 0;
      height: auto;

      .el-icon {
        margin-right: 0.25rem;
      }
    }
  }
}

// 表单样式
.cv-form {
  :deep(.el-form-item__label) {
    font-weight: 500;
    color: #374151;
  }

  :deep(.el-input__wrapper),
  :deep(.el-textarea__inner) {
    box-shadow: 0 0 0 1px #d1d5db inset;

    &:hover,
    &:focus {
      box-shadow: 0 0 0 1px #3b82f6 inset;
    }
  }
}

// 详情样式
.detail-content {
  padding: 1rem 0;

  .detail-row {
    margin-bottom: 1rem;
  }

  .detail-item {
    margin-bottom: 1rem;

    .detail-label {
      display: block;
      font-size: 0.75rem;
      color: #6b7280;
      margin-bottom: 0.25rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .detail-value {
      font-size: 0.875rem;
      color: #1f2937;
      line-height: 1.5;

      &.highlight {
        font-size: 1.125rem;
        font-weight: 700;
      }
    }

    .detail-box {
      padding: 1rem;
      background-color: #f3f4f6;
      border-radius: 8px;
      font-size: 0.875rem;
      color: #1f2937;
      line-height: 1.6;
      white-space: pre-wrap;

      &.light {
        background-color: #f9fafb;
      }
    }
  }
}

// 对话框底部
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

// 响应式
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .statistics-section {
    .el-col {
      margin-bottom: 1rem;
    }
  }

  .table-section {
    :deep(.el-card__header) {
      .card-header {
        flex-direction: column;
        gap: 1rem;

        .header-search {
          width: 100%;
        }
      }
    }
  }
}
</style>
