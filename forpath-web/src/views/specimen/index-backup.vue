<template>
  <div class="specimen-management">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h3><el-icon><Box /></el-icon>7.2 检验前过程</h3>
        <p>CNAS-CL02:2023 Clause 7.2 - 样本采集和处理</p>
      </div>
      <div class="header-actions">
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="info" plain @click="loadSpecimens">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
        <el-button type="primary" @click="showCreateModal">
          <el-icon><Plus /></el-icon> 新增样本
        </el-button>
      </div>
    </div>

    <!-- Content -->
    <div class="content-wrapper">
      <!-- Clause Reference Tip -->
      <el-alert type="info" :closable="false" class="clause-alert">
        <template #title>
          <div class="clause-content">
            <el-icon><CollectionTag /></el-icon>
            <div>
              <strong>7.2 检验前过程</strong> 建立和实施样本采集系统过程以确保标识以样本可追溯性管理程序包括：样本完整性确保识别措施
              <div class="clause-reference">
                <el-icon><Document /></el-icon> 参考条款: 实验室应确保样本采集、处理、标识和质量管理的可追溯性要求
              </div>
            </div>
          </div>
        </template>
      </el-alert>

      <!-- Dashboard Cards -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="4">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">样本总数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">待接收</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-info">
            <div class="stat-value">{{ stats.processing }}</div>
            <div class="stat-label">处理中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-secondary">
            <div class="stat-value">{{ stats.diagnosing }}</div>
            <div class="stat-label">诊断中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-success">
            <div class="stat-value">{{ stats.reported }}</div>
            <div class="stat-label">已报告</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ stats.rejected }}</div>
            <div class="stat-label">已拒收</div>
          </div>
        </el-col>
      </el-row>

      <!-- Filters -->
      <el-card class="filter-card">
        <el-row :gutter="16">
          <el-col :span="6">
            <el-input
              v-model="filter.search"
              placeholder="搜索患者姓名或病理号..."
              clearable
              @keyup.enter="applyFilters"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="4">
            <el-select v-model="filter.status" placeholder="全部状态" clearable>
              <el-option value="" label="全部状态" />
              <el-option value="PENDING_RECEPTION" label="待接收" />
              <el-option value="RECEIVED" label="已接收" />
              <el-option value="IN_PROCESSING" label="处理中" />
              <el-option value="PROCESSING_DONE" label="处理完成" />
              <el-option value="DIAGNOSING" label="诊断中" />
              <el-option value="DIAGNOSED" label="已诊断" />
              <el-option value="REPORTED" label="已报告" />
              <el-option value="REJECTED" label="已拒收" />
            </el-select>
          </el-col>
          <el-col :span="5">
            <el-date-picker
              v-model="filter.date"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              style="width: 100%"
            />
          </el-col>
          <el-col :span="4">
            <el-button type="primary" @click="applyFilters" style="width: 100%">
              <el-icon><Search /></el-icon> 筛选
            </el-button>
          </el-col>
          <el-col :span="5">
            <el-button @click="resetFilters" style="width: 100%">
              <el-icon><Refresh /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- Specimen List -->
      <el-card class="table-card">
        <template #header>
          <div class="card-header-custom">
            <el-icon><List /></el-icon>样本列表
          </div>
        </template>
        <el-table
          :data="specimens"
          v-loading="loading"
          stripe
          style="width: 100%"
        >
          <el-table-column prop="pathologyNo" label="病理号" min-width="120">
            <template #default="{ row }">
              <strong>{{ row.pathologyNo || row.pathologyNumber }}</strong>
            </template>
          </el-table-column>
          <el-table-column label="患者姓名" min-width="120">
            <template #default="{ row }">
              <div>{{ row.patientName }}</div>
              <small class="text-muted">ID: {{ row.patientId || '-' }}</small>
            </template>
          </el-table-column>
          <el-table-column label="样本类型" min-width="150">
            <template #default="{ row }">
              <el-tag size="small" effect="plain">{{ getSpecimenTypeLabel(row.specimenType) }}</el-tag>
              <div class="small text-muted mt-1">{{ row.specimenName || row.specimenSite || '-' }}</div>
            </template>
          </el-table-column>
          <el-table-column label="临床诊断" min-width="150">
            <template #default="{ row }">
              <el-tooltip :content="row.clinicalDiagnosis || ''" placement="top">
                <div class="text-truncate">{{ row.clinicalDiagnosis || '-' }}</div>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column label="采集时间" min-width="150">
            <template #default="{ row }">
              <div>{{ row.collectionTime || row.collectionDate || '-' }}</div>
              <small class="text-muted">{{ row.collector || row.collectorName || '-' }}</small>
            </template>
          </el-table-column>
          <el-table-column label="TAT" width="80">
            <template #default="{ row }">
              <span :class="getTATClass(row.tat)">{{ row.tat || '--' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="row.status === 'PENDING_RECEPTION'"
                size="small"
                type="success"
                plain
                @click="showReceiveModal(row.id)"
              >
                <el-icon><Check /></el-icon> 接收
              </el-button>
              <router-link
                v-if="row.status === 'RECEIVED'"
                :to="`/specimen/processing?specimenId=${row.id}`"
              >
                <el-button size="small" type="primary" plain>
                  <el-icon><Setting /></el-icon> 处理
                </el-button>
              </router-link>
              <router-link
                v-if="row.status === 'PROCESSING_DONE'"
                :to="`/pathology/report?specimenId=${row.id}`"
              >
                <el-button size="small" type="info" plain>
                  <el-icon><DocumentChecked /></el-icon> 诊断
                </el-button>
              </router-link>
              <el-button
                size="small"
                @click="viewDetails(row.id)"
              >
                <el-icon><View /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- Create Specimen Modal -->
    <el-dialog
      v-model="createModalVisible"
      title="新增样本"
      width="700px"
      destroy-on-close
    >
      <el-form :model="createForm" label-width="100px" :rules="createRules" ref="createFormRef">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="病理号*" prop="pathologyNo">
              <el-input v-model="createForm.pathologyNo" placeholder="请输入病理号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="患者姓名*" prop="patientName">
              <el-input v-model="createForm.patientName" placeholder="请输入患者姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="样本类型*" prop="specimenType">
              <el-select v-model="createForm.specimenType" placeholder="请选择样本类型" style="width: 100%">
                <el-option value="BIOPSY" label="活检" />
                <el-option value="RESECTION" label="切除标本" />
                <el-option value="CYTOLOGY" label="细胞学" />
                <el-option value="FROZEN" label="冰冻" />
                <el-option value="BONE_MARROW" label="骨髓" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="采集部位">
              <el-input v-model="createForm.specimenSite" placeholder="请输入采集部位" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="临床信息">
          <el-input
            v-model="createForm.clinicalDiagnosis"
            type="textarea"
            :rows="2"
            placeholder="请输入临床信息"
          />
        </el-form-item>
        <el-form-item label="病史摘要">
          <el-input
            v-model="createForm.clinicalHistory"
            type="textarea"
            :rows="2"
            placeholder="请输入病史摘要"
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="采集时间">
              <el-date-picker
                v-model="createForm.collectionTime"
                type="datetime"
                placeholder="选择采集时间"
                style="width: 100%"
                value-format="YYYY-MM-DDTHH:mm:ss"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="样本数量">
              <el-input-number v-model="createForm.specimenQuantity" :min="1" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="createModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSpecimen">保存</el-button>
      </template>
    </el-dialog>

    <!-- Receive Specimen Modal -->
    <el-dialog
      v-model="receiveModalVisible"
      title="样本接收"
      width="500px"
      destroy-on-close
    >
      <el-form label-width="100px">
        <el-form-item label="接收人">
          <el-select v-model="receiveForm.receiverId" placeholder="请选择接收人" style="width: 100%">
            <el-option
              v-for="person in personnelList"
              :key="person.id"
              :label="`${person.name} (${person.position || '-'})`"
              :value="person.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="样本质量">
          <el-radio-group v-model="receiveForm.quality">
            <el-radio label="QUALIFIED">合格</el-radio>
            <el-radio label="UNQUALIFIED">不合格（请说明原因）</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="拒收原因" v-if="receiveForm.quality === 'UNQUALIFIED'">
          <el-input
            v-model="receiveForm.rejectionReason"
            type="textarea"
            :rows="3"
            placeholder="请输入拒收原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="receiveModalVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmReceive">确认接收</el-button>
      </template>
    </el-dialog>

    <!-- View Details Modal -->
    <el-dialog
      v-model="detailsModalVisible"
      title="样本详情"
      width="600px"
    >
      <el-descriptions :column="2" border v-if="currentSpecimen">
        <el-descriptions-item label="病理号">{{ currentSpecimen.pathologyNo || currentSpecimen.pathologyNumber || '-' }}</el-descriptions-item>
        <el-descriptions-item label="患者姓名">{{ currentSpecimen.patientName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="样本类型">{{ getSpecimenTypeLabel(currentSpecimen.specimenType) }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ currentSpecimen.status }}</el-descriptions-item>
        <el-descriptions-item label="采集部位" :span="2">{{ currentSpecimen.specimenSite || currentSpecimen.specimenName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="临床诊断" :span="2">{{ currentSpecimen.clinicalDiagnosis || '-' }}</el-descriptions-item>
        <el-descriptions-item label="采集时间">{{ formatDateTime(currentSpecimen.collectionTime) }}</el-descriptions-item>
        <el-descriptions-item label="接收时间">{{ currentSpecimen.receptionTime ? formatDateTime(currentSpecimen.receptionTime) : '未接收' }}</el-descriptions-item>
        <el-descriptions-item label="接收人">{{ currentSpecimen.receiverName || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import type { FormInstance } from 'element-plus'
import { Box, ArrowLeft, Refresh, Plus, CollectionTag, Document, Search, List, Check, Setting, DocumentChecked, View } from '@element-plus/icons-vue'

const router = useRouter()
const loading = ref(false)

// 类型定义
interface Specimen {
  id: number
  pathologyNo: string
  patientName: string
  specimenType: string
  status: string
  [key: string]: any
}

interface Personnel {
  id: number
  name: string
  [key: string]: any
}

const specimens = ref<Specimen[]>([])
const personnelList = ref<Personnel[]>([])
const currentSpecimen = ref<Specimen | null>(null)
const createFormRef = ref<FormInstance>()

// Stats
const stats = reactive({
  total: 0,
  pending: 0,
  processing: 0,
  diagnosing: 0,
  reported: 0,
  rejected: 0
})

// Filter
const filter = reactive({
  search: '',
  status: '',
  date: ''
})

// Modal visibility
const createModalVisible = ref(false)
const receiveModalVisible = ref(false)
const detailsModalVisible = ref(false)

// Forms
const createForm = reactive({
  pathologyNo: '',
  patientName: '',
  specimenType: 'BIOPSY',
  specimenSite: '',
  clinicalDiagnosis: '',
  clinicalHistory: '',
  collectionTime: '',
  specimenQuantity: 1
})

const createRules = {
  pathologyNo: [{ required: true, message: '请输入病理号', trigger: 'blur' }],
  patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
  specimenType: [{ required: true, message: '请选择样本类型', trigger: 'change' }]
}

const receiveForm = reactive({
  specimenId: null as number | null,
  receiverId: '',
  quality: 'QUALIFIED',
  rejectionReason: ''
})

// Specimen type labels
const specimenTypeLabels = {
  'BIOPSY': '活检',
  'RESECTION': '切除标本',
  'CYTOLOGY': '细胞学',
  'FROZEN': '冰冻',
  'BONE_MARROW': '骨髓'
}

// Methods
const getSpecimenTypeLabel = (type: string): string => {
  return (specimenTypeLabels as Record<string, string>)[type] || type
}

const getTATClass = (tat: number | string): string => {
  if (!tat) return ''
  const num = Number(tat)
  if (num <= 24) return 'tat-normal'
  if (num <= 48) return 'tat-warning'
  return 'tat-danger'
}

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

const loadSpecimens = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams()
    if (filter.status) params.append('status', filter.status)
    if (filter.search) params.append('search', filter.search)
    if (filter.date) params.append('date', filter.date)

    const queryString = params.toString()
    const url = `/api/specimens${queryString ? '?' + queryString : ''}`

    const response = await fetch(url, { credentials: 'include' })
    const data = await response.json()
    specimens.value = data.content || []
    updateStats()
  } catch (error: any) {
    console.error('Failed to load specimens:', error)
    ElMessage.error('加载样本数据失败')
  } finally {
    loading.value = false
  }
}

const updateStats = async () => {
  try {
    const response = await fetch('/api/specimens/statistics', { credentials: 'include' })
    if (response.ok) {
      const data = await response.json()
      stats.total = data.total || 0
      stats.pending = data.pending || 0
      stats.processing = data.processing || 0
      stats.diagnosing = (data.diagnosing || 0) + (data.diagnosed || 0)
      stats.reported = data.reported || 0
      stats.rejected = data.rejected || 0
    } else {
      // Fallback to client-side calculation
      calculateStats()
    }
  } catch (error: any) {
    console.error('Failed to load statistics:', error)
    calculateStats()
  }
}

const calculateStats = () => {
  stats.total = specimens.value.length
  stats.pending = specimens.value.filter(s => s.status === 'PENDING_RECEPTION').length
  stats.processing = specimens.value.filter(s => s.status === 'IN_PROCESSING').length
  stats.diagnosing = specimens.value.filter(s => s.status === 'DIAGNOSING' || s.status === 'DIAGNOSED').length
  stats.reported = specimens.value.filter(s => s.status === 'REPORTED').length
  stats.rejected = specimens.value.filter(s => s.status === 'REJECTED').length
}

const loadPersonnel = async () => {
  try {
    const response = await fetch('/api/personnel/active', { credentials: 'include' })
    if (response.status === 401) {
      ElMessage.error('登录已过期，请重新登录')
      router.push('/login')
      return
    }
    const result = await response.json()
    personnelList.value = result.data || []
  } catch (error: any) {
    console.error('Failed to load personnel:', error)
  }
}

const showCreateModal = () => {
  // Reset form
  Object.assign(createForm, {
    pathologyNo: '',
    patientName: '',
    specimenType: 'BIOPSY',
    specimenSite: '',
    clinicalDiagnosis: '',
    clinicalHistory: '',
    collectionTime: '',
    specimenQuantity: 1
  })
  // Auto-generate pathology number
  const date = new Date()
  const prefix = 'P' + date.getFullYear() + String(date.getMonth() + 1).padStart(2, '0')
  createForm.pathologyNo = prefix + String(Math.floor(Math.random() * 9000) + 1000)
  createModalVisible.value = true
}

const saveSpecimen = async () => {
  const valid = await createFormRef.value?.validate().catch(() => false)
  if (!valid) return

  const specimen: Record<string, any> = {
    pathologyNo: createForm.pathologyNo.trim(),
    patientName: createForm.patientName.trim(),
    specimenType: createForm.specimenType,
    specimenQuantity: createForm.specimenQuantity
  }

  if (createForm.specimenSite) specimen.specimenSite = createForm.specimenSite.trim()
  if (createForm.clinicalDiagnosis) specimen.clinicalDiagnosis = createForm.clinicalDiagnosis.trim()
  if (createForm.clinicalHistory) specimen.clinicalHistory = createForm.clinicalHistory.trim()
  if (createForm.collectionTime) specimen.collectionTime = createForm.collectionTime

  try {
    const response = await fetch('/api/specimens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(specimen)
    })

    if (response.ok) {
      createModalVisible.value = false
      ElMessage.success('样本创建成功')
      loadSpecimens()
    } else {
      const errorText = await response.text()
      let errorMessage = '保存失败'
      try {
        const errorJson = JSON.parse(errorText)
        errorMessage = errorJson.error || errorJson.message || JSON.stringify(errorJson)
      } catch (e) {
        errorMessage = errorText || '未知错误'
      }
      ElMessage.error('保存失败: ' + errorMessage)
    }
  } catch (error: any) {
    ElMessage.error('保存失败: ' + (error?.message || '未知错误'))
  }
}

const showReceiveModal = async (specimenId: number) => {
  receiveForm.specimenId = specimenId
  receiveForm.receiverId = ''
  receiveForm.quality = 'QUALIFIED'
  receiveForm.rejectionReason = ''
  await loadPersonnel()
  receiveModalVisible.value = true
}

const confirmReceive = async () => {
  if (!receiveForm.receiverId) {
    ElMessage.error('请选择接收人')
    return
  }

  try {
    const response = await fetch(
      `/api/specimens/${receiveForm.specimenId}/receive?receiverId=${receiveForm.receiverId}&isQualified=${receiveForm.quality === 'QUALIFIED'}&rejectionReason=${receiveForm.rejectionReason || ''}`,
      {
        method: 'POST',
        credentials: 'include'
      }
    )

    if (response.ok) {
      receiveModalVisible.value = false
      ElMessage.success(receiveForm.quality === 'QUALIFIED' ? '样本接收成功' : '样本已拒收')
      loadSpecimens()
    } else {
      const error = await response.json()
      ElMessage.error('接收失败: ' + (error.error || error.message))
    }
  } catch (error: any) {
    ElMessage.error('接收失败: ' + (error?.message || '未知错误'))
  }
}

const viewDetails = async (id: number) => {
  try {
    const response = await fetch(`/api/specimens/${id}`, { credentials: 'include' })
    if (response.ok) {
      currentSpecimen.value = await response.json()
      detailsModalVisible.value = true
    } else {
      ElMessage.error('获取标本详情失败')
    }
  } catch (error: any) {
    console.error('Failed to load specimen details:', error)
    ElMessage.error('获取标本详情失败')
  }
}

const applyFilters = () => {
  loadSpecimens()
}

const resetFilters = () => {
  filter.search = ''
  filter.status = ''
  filter.date = ''
  loadSpecimens()
}

onMounted(() => {
  loadSpecimens()
  loadPersonnel()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-blue: #667eea;
$primary-blue-dark: #6b46c1;
$bg-color: #f8fafc;
$card-bg: #ffffff;

// 状态颜色
$status-pending: #f59e0b;    // 待处理-黄色
$status-processing: #667eea; // 处理中-蓝色
$status-completed: #10b981;  // 已完成-绿色

.specimen-management {
  min-height: 100vh;
  background: $bg-color;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

.page-header h3 {
  margin: 0;
  font-weight: 600;
  text-shadow: 0 1px 3px rgba(0,0,0,0.2);
}

.page-header p {
  margin: 0.25rem 0 0 0;
  opacity: 0.95;
  font-size: 0.9rem;
  text-shadow: 0 1px 2px rgba(0,0,0,0.15);
}

.header-actions {
  display: flex;
  gap: 0.5rem;
}

// 自定义按钮颜色
:deep(.el-button--primary) {
  --el-button-bg-color: #667eea;
  --el-button-border-color: #667eea;
  --el-button-hover-bg-color: #6b46c1;
  --el-button-hover-border-color: #6b46c1;
}

.content-wrapper {
  padding: 1.5rem;
}

.clause-alert {
  margin-bottom: 1rem;
}

.clause-content {
  display: flex;
  align-items: flex-start;
}

.clause-reference {
  font-size: 0.85rem;
  color: #909399;
  margin-top: 0.25rem;
}

.stat-cards {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: $card-bg;
  border-radius: 12px;
  padding: 1.5rem;
  border-left: 4px solid;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  transition: all 0.3s;
  text-align: center;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
}

// 统计卡片边框颜色
.stat-card.border-primary {
  border-left-color: #667eea;
}
.stat-card.border-warning {
  border-left-color: $status-pending;
}
.stat-card.border-info {
  border-left-color: $status-processing;
}
.stat-card.border-secondary {
  border-left-color: #6c757d;
}
.stat-card.border-success {
  border-left-color: $status-completed;
}
.stat-card.border-danger {
  border-left-color: #dc3545;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #333;
}

.stat-label {
  color: #666;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.filter-card {
  background: $card-bg;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.table-card {
  background: $card-bg;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  overflow: hidden;
}

.card-header-custom {
  font-weight: 600;
  color: #495057;
}

.pipeline-wrapper {
  display: flex;
  gap: 4px;
}

.pipeline-step {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 0.75rem;
  background: #e9ecef;
  color: #6c757d;
}

// 标本状态颜色
.pipeline-step.pending {
  background: $status-pending;
  color: white;
}

.pipeline-step.processing {
  background: $status-processing;
  color: white;
}

.pipeline-step.completed {
  background: $status-completed;
  color: white;
}

.pipeline-step.active {
  background: $status-processing;
  color: white;
}

.tat-normal {
  color: $status-completed;
}

.tat-warning {
  color: $status-pending;
}

.tat-danger {
  color: #dc3545;
}

.text-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 150px;
}

.small {
  font-size: 0.875em;
}

.text-muted {
  color: #6c757d;
}
</style>
