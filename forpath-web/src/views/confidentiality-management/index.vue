<template>
  <div class="confidentiality-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Lock /></el-icon> 保密协议管理</h3>
        <p class="header-subtitle">CNAS-CL02:2023 人员保密要求管理</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="openAddModal" style="background-color: #667eea; border-color: #667eea;">
          <el-icon><Plus /></el-icon> 新增协议
        </el-button>
      </div>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="6">
          <div class="stat-card border-secondary">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.totalAgreements }}</div>
                <div class="stat-label">协议总数</div>
              </div>
              <el-icon class="stat-icon"><Lock /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.activeCount }}</div>
                <div class="stat-label">有效协议</div>
              </div>
              <el-icon class="stat-icon success"><Check /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.pendingCount }}</div>
                <div class="stat-label">待签署</div>
              </div>
              <el-icon class="stat-icon warning"><Clock /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.expiringCount }}</div>
                <div class="stat-label">即将到期</div>
              </div>
              <el-icon class="stat-icon danger"><Calendar /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- CNAS条款提示条 -->
      <el-alert
        type="info"
        :closable="false"
        class="cnas-alert"
      >
        <template #title>
          <div class="cnas-title">
            <el-icon><InfoFilled /></el-icon>
            <span>CNAS-CL02:2023 保密要求条款</span>
          </div>
        </template>
        <div class="cnas-content">
          根据CNAS-CL02:2023《医学实验室质量和能力认可准则》要求，实验室应确保所有人员（包括聘用人员、实习生、进修人员等）
          签署保密协议，承诺对患者的个人信息、检验结果及其他敏感信息严格保密。保密协议应明确保密范围、保密期限及违约责任。
        </div>
      </el-alert>

      <!-- 保密协议记录列表 -->
      <el-card class="agreement-list-card">
        <template #header>
          <div class="card-header">
            <div class="header-title">
              <el-icon><List /></el-icon>
              <span>保密协议记录</span>
            </div>
            <div class="header-search">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索人员姓名"
                clearable
                @keyup.enter="loadAgreements"
              >
                <template #append>
                  <el-button @click="loadAgreements" style="background-color: #667eea; border-color: #667eea; color: white;">
                    <el-icon><Search /></el-icon> 查询
                  </el-button>
                </template>
              </el-input>
            </div>
          </div>
        </template>

        <el-table
          :data="agreementList"
          stripe
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="agreementNo" label="协议编号" min-width="140" />
          <el-table-column prop="personnelName" label="人员" min-width="120" />
          <el-table-column prop="agreementType" label="协议类型" min-width="160">
            <template #default="{ row }">
              <span :class="getAgreementTypeClass(row.agreementType)">
                {{ getAgreementTypeLabel(row.agreementType) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="signDate" label="签署日期" min-width="120" />
          <el-table-column prop="expiryDate" label="有效期至" min-width="120" />
          <el-table-column prop="status" label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row)">{{ getStatusLabel(row) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="100">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                size="small"
                @click="viewAgreement(row)"
                style="color: #667eea;"
              >
                <el-icon><View /></el-icon> 查看
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 空数据提示 -->
        <el-empty v-if="!loading && agreementList.length === 0" description="暂无数据" />
      </el-card>
    </div>

    <!-- 新增/编辑协议弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="协议编号" prop="agreementNo" required>
          <el-input
            v-model="formData.agreementNo"
            placeholder="如：NDA-2024-001"
          />
        </el-form-item>

        <el-form-item label="人员" prop="personnelId" required>
          <el-select
            v-model="formData.personnelId"
            placeholder="请选择"
            style="width: 100%"
          >
            <el-option
              v-for="person in personnelList"
              :key="person.id"
              :label="person.name + ' (' + person.position + ')'"
              :value="person.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="协议类型" prop="agreementType" required>
          <el-select
            v-model="formData.agreementType"
            placeholder="请选择"
            style="width: 100%"
          >
            <el-option
              v-for="type in agreementTypeOptions"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="有效期类型" prop="validityType" required>
          <el-select
            v-model="formData.validityType"
            placeholder="请选择"
            style="width: 100%"
          >
            <el-option
              v-for="type in validityTypeOptions"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="签署日期" prop="signDate" required>
          <el-date-picker
            v-model="formData.signDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="有效期至">
          <el-date-picker
            v-model="formData.expiryDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveAgreement" :loading="saving">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看协议详情弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="保密协议详情"
      width="600px"
    >
      <el-descriptions :column="1" border v-if="currentAgreement">
        <el-descriptions-item label="协议编号">
          {{ currentAgreement.agreementNo }}
        </el-descriptions-item>
        <el-descriptions-item label="人员">
          {{ currentAgreement.personnelName }}
        </el-descriptions-item>
        <el-descriptions-item label="协议类型">
          {{ getAgreementTypeLabel(currentAgreement.agreementType) }}
        </el-descriptions-item>
        <el-descriptions-item label="有效期类型">
          {{ getValidityTypeLabel(currentAgreement.validityType) }}
        </el-descriptions-item>
        <el-descriptions-item label="签署日期">
          {{ currentAgreement.signDate }}
        </el-descriptions-item>
        <el-descriptions-item label="有效期至">
          {{ currentAgreement.expiryDate || '永久有效' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentAgreement)">
            {{ getStatusLabel(currentAgreement) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">
          {{ currentAgreement.remarks || '无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { Lock, Plus, InfoFilled, List, Search, View } from '@element-plus/icons-vue'

// ==================== 类型定义 ====================
interface Personnel {
  id: number
  name: string
  position: string
}

interface Agreement {
  id: number
  agreementNo: string
  personnelId: number
  personnelName: string
  agreementType: string
  validityType: string
  signDate: string
  expiryDate?: string
  remarks?: string
  status?: string
}

interface Statistics {
  totalAgreements: number
  activeCount: number
  pendingCount: number
  expiringCount: number
}

// ==================== 常量定义 ====================
const USE_MOCK = true

// 人员列表
const MOCK_PERSONNEL: Personnel[] = [
  { id: 1, name: '张主任', position: '主任医师' },
  { id: 2, name: '李副主任', position: '副主任医师' },
  { id: 3, name: '王医生', position: '主治医师' },
  { id: 4, name: '刘技师', position: '主管技师' },
  { id: 5, name: '陈技师', position: '技师' },
  { id: 6, name: '赵医生', position: '住院医师' },
  { id: 7, name: '孙技师', position: '技师' },
  { id: 8, name: '周质控', position: '质控员' }
]

// 协议类型选项
const agreementTypeOptions = [
  { label: '综合保密协议', value: 'COMPREHENSIVE' },
  { label: '患者隐私保密协议', value: 'PATIENT_PRIVACY' },
  { label: '数据安全保密协议', value: 'DATA_SECURITY' },
  { label: '知识产权保护协议', value: 'IP_PROTECTION' },
  { label: '员工保密协议', value: 'EMPLOYEE_CONFIDENTIALITY' }
]

// 有效期类型选项
const validityTypeOptions = [
  { label: '聘用期内有效', value: 'EMPLOYMENT_PERIOD' },
  { label: '固定期限', value: 'FIXED_TERM' },
  { label: '永久有效', value: 'PERMANENT' }
]

// ==================== 响应式数据 ====================
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增保密协议')
const searchKeyword = ref('')
const formRef = ref<FormInstance>()

const personnelList = ref<Personnel[]>([])
const agreementList = ref<Agreement[]>([])
const currentAgreement = ref<Agreement | null>(null)

// 统计数据
const statistics = reactive<Statistics>({
  totalAgreements: 0,
  activeCount: 0,
  pendingCount: 0,
  expiringCount: 0
})

// 表单数据
const formData = reactive<Partial<Agreement>>({
  agreementNo: '',
  personnelId: undefined,
  agreementType: '',
  validityType: '',
  signDate: '',
  expiryDate: '',
  remarks: ''
})

// 表单校验规则
const formRules = {
  agreementNo: [{ required: true, message: '请输入协议编号', trigger: 'blur' }],
  personnelId: [{ required: true, message: '请选择人员', trigger: 'change' }],
  agreementType: [{ required: true, message: '请选择协议类型', trigger: 'change' }],
  validityType: [{ required: true, message: '请选择有效期类型', trigger: 'change' }],
  signDate: [{ required: true, message: '请选择签署日期', trigger: 'change' }]
}

// ==================== 方法定义 ====================
// 获取协议类型样式类
const getAgreementTypeClass = (type: string) => {
  const classMap: Record<string, string> = {
    'COMPREHENSIVE': 'agreement-type-comprehensive',
    'PATIENT_PRIVACY': 'agreement-type-patient',
    'DATA_SECURITY': 'agreement-type-data',
    'IP_PROTECTION': 'agreement-type-ip',
    'EMPLOYEE_CONFIDENTIALITY': 'agreement-type-employee'
  }
  return classMap[type] || ''
}

// 获取协议类型标签
const getAgreementTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    'COMPREHENSIVE': '综合保密协议',
    'PATIENT_PRIVACY': '患者隐私保密协议',
    'DATA_SECURITY': '数据安全保密协议',
    'IP_PROTECTION': '知识产权保护协议',
    'EMPLOYEE_CONFIDENTIALITY': '员工保密协议'
  }
  return typeMap[type] || type
}

// 获取有效期类型标签
const getValidityTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    'EMPLOYMENT_PERIOD': '聘用期内有效',
    'FIXED_TERM': '固定期限',
    'PERMANENT': '永久有效'
  }
  return typeMap[type] || type
}

// 获取状态类型（用于标签颜色）
const getStatusType = (row: Agreement) => {
  if (!row.expiryDate) return 'success'
  const expiryDate = new Date(row.expiryDate)
  const now = new Date()
  const diffDays = (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  
  if (expiryDate < now) return 'danger'
  if (diffDays <= 30) return 'warning'
  return 'success'
}

// 获取状态标签
const getStatusLabel = (row: Agreement) => {
  if (!row.expiryDate) return '有效'
  const expiryDate = new Date(row.expiryDate)
  const now = new Date()
  const diffDays = (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  
  if (expiryDate < now) return '已过期'
  if (diffDays <= 30) return '即将到期'
  return '有效'
}

// 加载人员列表
const loadPersonnel = async () => {
  if (USE_MOCK) {
    personnelList.value = MOCK_PERSONNEL
    return
  }

  try {
    const response = await fetch('http://localhost:8082/api/personnel?size=1000', {
      credentials: 'include'
    })
    const result = await response.json()
    if (result.success) {
      personnelList.value = result.data.content
    }
  } catch (error) {
    console.error('加载人员失败:', error)
    ElMessage.error('加载人员列表失败')
  }
}

// 加载统计数据
const loadStatistics = () => {
  if (USE_MOCK) {
    const stored = localStorage.getItem('mockConfidentialityAgreements')
    const agreements = stored ? JSON.parse(stored) : []
    
    statistics.totalAgreements = agreements.length
    statistics.activeCount = agreements.filter((a: Agreement) => {
      if (!a.expiryDate) return true
      return new Date(a.expiryDate) > new Date()
    }).length
    statistics.pendingCount = 0
    statistics.expiringCount = agreements.filter((a: Agreement) => {
      if (!a.expiryDate) return false
      const expiry = new Date(a.expiryDate)
      const now = new Date()
      const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      return diffDays > 0 && diffDays <= 30
    }).length
    return
  }

  // 非MOCK模式下从API获取统计数据
  statistics.totalAgreements = 0
  statistics.activeCount = 0
  statistics.pendingCount = 0
  statistics.expiringCount = 0
}

// 加载协议列表
const loadAgreements = async () => {
  loading.value = true
  
  if (USE_MOCK) {
    let stored = localStorage.getItem('mockConfidentialityAgreements')
    
    // 初始化默认数据
    if (!stored) {
      const defaultAgreements = [
        {
          id: 1,
          agreementNo: 'CONF-2026-001',
          personnelId: 1,
          personnelName: '张三',
          position: '技师',
          department: '技术组',
          agreementType: 'EMPLOYEE',
          signDate: '2025-01-15',
          expiryDate: '2027-01-15',
          status: 'ACTIVE',
          remarks: '正式员工保密协议'
        },
        {
          id: 2,
          agreementNo: 'CONF-2026-002',
          personnelId: 2,
          personnelName: '李四',
          position: '医师',
          department: '诊断组',
          agreementType: 'EMPLOYEE',
          signDate: '2025-02-20',
          expiryDate: '2027-02-20',
          status: 'ACTIVE',
          remarks: '正式员工保密协议'
        },
        {
          id: 3,
          agreementNo: 'CONF-2026-003',
          personnelId: 4,
          personnelName: '实习生赵六',
          position: '实习生',
          department: '技术组',
          agreementType: 'TRAINEE',
          signDate: '2025-03-01',
          expiryDate: '2025-12-31',
          status: 'ACTIVE',
          remarks: '实习生保密协议'
        }
      ]
      localStorage.setItem('mockConfidentialityAgreements', JSON.stringify(defaultAgreements))
      stored = JSON.stringify(defaultAgreements)
    }
    
    let agreements = JSON.parse(stored)
    
    if (searchKeyword.value) {
      agreements = agreements.filter((a: Agreement) => 
        a.personnelName?.includes(searchKeyword.value)
      )
    }
    
    agreementList.value = agreements
    loading.value = false
    return
  }

  try {
    const response = await fetch('http://localhost:8082/api/personnel-qualification/confidentiality', {
      credentials: 'include'
    })
    const result = await response.json()
    if (result.success) {
      agreementList.value = result.data.content || []
    }
  } catch (error) {
    console.error('加载协议失败:', error)
    ElMessage.error('加载协议列表失败')
  } finally {
    loading.value = false
  }
}

// 打开新增弹窗
const openAddModal = () => {
  dialogTitle.value = '新增保密协议'
  dialogVisible.value = true
  
  // 重置表单
  formData.agreementNo = ''
  formData.personnelId = undefined
  formData.agreementType = ''
  formData.validityType = ''
  formData.signDate = new Date().toISOString().split('T')[0]
  formData.expiryDate = ''
  formData.remarks = ''
}

// 保存协议
const saveAgreement = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    saving.value = true
    
    if (USE_MOCK) {
      const stored = localStorage.getItem('mockConfidentialityAgreements')
      const agreements = stored ? JSON.parse(stored) : []
      
      const personnel = personnelList.value.find(p => p.id === formData.personnelId)
      
      agreements.push({
        id: agreements.length + 1,
        agreementNo: formData.agreementNo,
        personnelId: formData.personnelId,
        personnelName: personnel?.name || '未知',
        agreementType: formData.agreementType,
        validityType: formData.validityType,
        signDate: formData.signDate,
        expiryDate: formData.expiryDate,
        remarks: formData.remarks
      })
      
      localStorage.setItem('mockConfidentialityAgreements', JSON.stringify(agreements))
      dialogVisible.value = false
      loadAgreements()
      loadStatistics()
      ElMessage.success('保存成功')
      saving.value = false
      return
    }
    
    try {
      const data = {
        agreementNo: formData.agreementNo,
        personnel: { id: formData.personnelId },
        agreementType: formData.agreementType,
        validityType: formData.validityType,
        signDate: formData.signDate,
        expiryDate: formData.expiryDate,
        remarks: formData.remarks
      }
      
      const response = await fetch('http://localhost:8082/api/personnel-qualification/confidentiality', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data)
      })
      
      if (response.ok) {
        dialogVisible.value = false
        loadAgreements()
        loadStatistics()
        ElMessage.success('保存成功')
      } else {
        ElMessage.error('保存失败')
      }
    } catch (error) {
      console.error('保存失败:', error)
      ElMessage.error('保存失败: ' + (error as Error).message)
    } finally {
      saving.value = false
    }
  })
}

// 查看协议详情
const viewAgreement = (row: Agreement) => {
  currentAgreement.value = row
  viewDialogVisible.value = true
}

// ==================== 生命周期钩子 ====================
onMounted(() => {
  loadPersonnel()
  loadAgreements()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary: #667eea;
$primary-dark: #6b46c1;
$bg-color: #f8fafc;

.confidentiality-management {
  min-height: 100vh;
  background-color: $bg-color;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-left {
    h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .header-subtitle {
      margin: 0;
      opacity: 0.75;
      font-size: 0.875rem;
    }
  }
}

// 页面内容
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
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $primary;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
  
  &.border-success .stat-value { color: #22c55e; }
  &.border-warning .stat-value { color: #f59e0b; }
  &.border-danger .stat-value { color: #ef4444; }

  .stat-content {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .stat-info {
      .stat-value {
        font-size: 2rem;
        font-weight: 700;
        color: $primary;
      }

      .stat-label {
        color: #6c757d;
        font-size: 0.875rem;
        margin-top: 0.25rem;
      }
    }

    .stat-icon {
      font-size: 2.5rem;
      color: #64748b;

      &.success {
        color: #22c55e;
      }

      &.warning {
        color: #f59e0b;
      }

      &.danger {
        color: #ef4444;
      }
    }
  }
}

// CNAS条款提示条
.cnas-alert {
  margin-bottom: 1.5rem;

  .cnas-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 500;
  }

  .cnas-content {
    line-height: 1.6;
    color: #606266;
    margin-top: 0.5rem;
  }
}

// 协议列表卡片
.agreement-list-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      font-size: 1rem;
    }

    .header-search {
      width: 300px;
    }
  }
}

// 协议类型样式
.agreement-type-comprehensive {
  color: #8b5cf6;
}

.agreement-type-patient {
  color: #06b6d4;
}

.agreement-type-data {
  color: #f59e0b;
}

.agreement-type-ip {
  color: #ec4899;
}

.agreement-type-employee {
  color: #22c55e;
}

// 状态样式
.status-active {
  color: #22c55e;
  font-weight: 600;
}

.status-expired {
  color: #ef4444;
  font-weight: 600;
}

// 响应式适配
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .stat-cards .el-col {
    margin-bottom: 1rem;
  }

  .agreement-list-card .card-header {
    flex-direction: column;
    gap: 1rem;

    .header-search {
      width: 100%;
    }
  }
}
</style>
