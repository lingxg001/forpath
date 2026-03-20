<template>
  <div class="nonconformity-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div>
        <h3>
          <el-icon class="header-icon"><Warning /></el-icon>
          不符合工作管理
        </h3>
        <p>CNAS-CL02:2023 Clause 8.7 - 不符合工作的识别与控制</p>
      </div>
      <div class="header-actions">
        <el-button type="info" plain @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 登记不符合项
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      type="info"
      :closable="false"
      class="clause-alert"
    >
      <template #title>
        <div class="alert-content">
          <el-icon><Collection /></el-icon>
          <div>
            <strong>8.8 不符合工作管理</strong> 发现不符合工作时应立即处理，评估影响，采取纠正措施程序
            <div class="alert-subtitle">
              <el-icon><Document /></el-icon>
              关联文件: 不符合工作控制程序、纠正措施程序
            </div>
          </div>
        </div>
      </template>
    </el-alert>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statPending }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statProcessing }}</div>
            <div class="stat-label">处理中</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statClosed }}</div>
            <div class="stat-label">已关闭</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">本月总数</div>
          </div>
        </el-col>
      </el-row>

      <!-- 不符合项列表 -->
      <el-card class="content-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon><List /></el-icon>
            <span>不符合事项列表</span>
          </div>
        </template>
        
        <el-table
          :data="tableData"
          stripe
          class="nc-table"
          v-loading="loading"
          empty-text="暂无数据"
        >
          <el-table-column prop="code" label="NC编号" min-width="130">
            <template #default="{ row }">
              <el-tag type="danger" effect="dark" size="small">{{ row.code }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="发现日期" width="110" />
          <el-table-column prop="source" label="来源" width="100">
            <template #default="{ row }">
              <el-tag type="info" size="small">{{ row.source }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="desc" label="描述" min-width="180" show-overflow-tooltip />
          <el-table-column prop="dept" label="责任部门" width="100" />
          <el-table-column prop="severity" label="严重程度" width="90">
            <template #default="{ row }">
              <el-tag :type="getSeverityType(row.severity)" size="small">
                {{ row.severity || '一般' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="clause" label="不符合条款" width="120">
            <template #default="{ row }">
              <el-tag type="info" size="small" v-if="row.clause">{{ row.clause }}</el-tag>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="responsible" label="责任人" width="90">
            <template #default="{ row }">
              <span v-if="row.responsible">{{ row.responsible }}</span>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="planDate" label="计划完成日期" width="120">
            <template #default="{ row }">
              <span v-if="row.planDate">{{ row.planDate }}</span>
              <span v-else class="text-muted">-</span>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="90" fixed="right">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" effect="light" size="small">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                size="small"
                @click="viewNC(row)"
              >
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button
                type="primary"
                link
                size="small"
                @click="editNC(row)"
              >
                <el-icon><Edit /></el-icon> 处理
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/处理不符合项弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="900px"
      destroy-on-close
      class="nc-dialog"
    >
      <template #header>
        <div class="dialog-header" :class="{ 'bg-danger': isAdd, 'bg-primary': !isAdd }">
          <el-icon><Warning v-if="isAdd" /><Edit v-else /></el-icon>
          <span>{{ dialogTitle }}</span>
        </div>
      </template>
      
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-position="top"
        class="nc-form"
      >
        <el-row :gutter="20">
          <!-- 第一行 -->
          <el-col :span="8">
            <el-form-item label="不符合项编号" prop="code">
              <el-input
                v-model="formData.code"
                placeholder="如: NC-2024-004"
                :disabled="!isAdd"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="发现日期" prop="date">
              <el-date-picker
                v-model="formData.date"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="来源" prop="source">
              <el-select v-model="formData.source" placeholder="请选择" style="width: 100%">
                <el-option label="内部审核" value="内部审核" />
                <el-option label="客户投诉" value="客户投诉" />
                <el-option label="管理评审" value="管理评审" />
                <el-option label="日常监督" value="日常监督" />
                <el-option label="内部检查" value="内部检查" />
                <el-option label="外部评审" value="外部评审" />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 第二行 -->
          <el-col :span="8">
            <el-form-item label="责任部门" prop="dept">
              <el-select v-model="formData.dept" placeholder="请选择" style="width: 100%">
                <el-option label="技术部" value="技术部" />
                <el-option label="检测部" value="检测部" />
                <el-option label="质量部" value="质量部" />
                <el-option label="管理部" value="管理部" />
                <el-option label="行政部" value="行政部" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="严重程度" prop="severity">
              <el-select v-model="formData.severity" placeholder="请选择" style="width: 100%">
                <el-option label="轻微" value="轻微" />
                <el-option label="一般" value="一般" />
                <el-option label="严重" value="严重" />
                <el-option label="重大" value="重大" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择状态" style="width: 100%">
                <el-option label="待处理" value="待处理" />
                <el-option label="处理中" value="处理中" />
                <el-option label="已关闭" value="已关闭" />
              </el-select>
            </el-form-item>
          </el-col>

          <!-- 第三行 -->
          <el-col :span="24">
            <el-form-item label="不符合描述" prop="desc">
              <el-input
                v-model="formData.desc"
                type="textarea"
                :rows="3"
                placeholder="请详细描述不符合事项..."
              />
            </el-form-item>
          </el-col>

          <!-- 第四行 -->
          <el-col :span="12">
            <el-form-item label="原因分析" prop="cause">
              <el-input
                v-model="formData.cause"
                type="textarea"
                :rows="3"
                placeholder="请分析不符合的根本原因..."
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任人" prop="responsible">
              <el-input
                v-model="formData.responsible"
                placeholder="请输入责任人姓名"
              />
            </el-form-item>
            <el-form-item label="计划完成日期" prop="planDate">
              <el-date-picker
                v-model="formData.planDate"
                type="date"
                placeholder="选择计划完成日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <!-- 第五行 -->
          <el-col :span="12">
            <el-form-item label="纠正措施" prop="action">
              <el-input
                v-model="formData.action"
                type="textarea"
                :rows="3"
                placeholder="请填写纠正措施..."
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预防措施" prop="preventAction">
              <el-input
                v-model="formData.preventAction"
                type="textarea"
                :rows="3"
                placeholder="请填写预防措施..."
              />
            </el-form-item>
          </el-col>

          <!-- 第六行 -->
          <el-col :span="12">
            <el-form-item label="实际完成日期" prop="actualDate">
              <el-date-picker
                v-model="formData.actualDate"
                type="date"
                placeholder="选择实际完成日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证结果" prop="verifyResult">
              <el-select v-model="formData.verifyResult" placeholder="请选择验证结果" style="width: 100%">
                <el-option label="待验证" value="待验证" />
                <el-option label="验证通过" value="验证通过" />
                <el-option label="验证不通过" value="验证不通过" />
                <el-option label="部分通过" value="部分通过" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button
            :type="isAdd ? 'danger' : 'primary'"
            @click="saveNC"
            :loading="saving"
          >
            <el-icon><Download /></el-icon>
            {{ isAdd ? '保存' : '更新' }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="不符合项详情"
      width="800px"
      destroy-on-close
      class="view-dialog"
    >
      <template #header>
        <div class="dialog-header bg-info">
          <el-icon><View /></el-icon>
          <span>不符合项详情</span>
        </div>
      </template>
      
      <div v-if="currentNC" class="nc-detail">
        <div class="detail-header">
          <el-tag type="danger" effect="dark" size="large">{{ currentNC.code }}</el-tag>
          <el-tag :type="getStatusType(currentNC.status)" effect="light" size="large">
            {{ currentNC.status }}
          </el-tag>
        </div>

        <el-descriptions :column="2" border class="detail-descriptions">
          <el-descriptions-item label="发现日期">{{ currentNC.date }}</el-descriptions-item>
          <el-descriptions-item label="来源">{{ currentNC.source }}</el-descriptions-item>
          <el-descriptions-item label="责任部门">{{ currentNC.dept }}</el-descriptions-item>
          <el-descriptions-item label="严重程度">
            <el-tag :type="getSeverityType(currentNC.severity)" size="small">
              {{ currentNC.severity || '一般' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="责任人">
            {{ currentNC.responsible || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="不符合条款">
            {{ currentNC.clause || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="计划完成日期">
            {{ currentNC.planDate || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="实际完成日期">
            {{ currentNC.actualDate || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="验证结果" :span="2">
            <el-tag v-if="currentNC.verifyResult" :type="getVerifyType(currentNC.verifyResult)" size="small">
              {{ currentNC.verifyResult }}
            </el-tag>
            <span v-else class="text-muted">-</span>
          </el-descriptions-item>
        </el-descriptions>

        <div class="detail-section">
          <div class="section-title">不符合描述</div>
          <div class="section-content">{{ currentNC.desc || '暂无描述' }}</div>
        </div>

        <div class="detail-section">
          <div class="section-title">原因分析</div>
          <div class="section-content">{{ currentNC.cause || '暂无原因分析' }}</div>
        </div>

        <div class="detail-section">
          <div class="section-title">纠正措施</div>
          <div class="section-content">{{ currentNC.action || '暂无纠正措施' }}</div>
        </div>

        <div class="detail-section">
          <div class="section-title">预防措施</div>
          <div class="section-content">{{ currentNC.preventAction || '暂无预防措施' }}</div>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="viewDialogVisible = false">关闭</el-button>
          <el-button type="primary" @click="editFromView">
            <el-icon><Edit /></el-icon> 编辑
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { ArrowLeft, Plus, List, View, Edit } from '@element-plus/icons-vue'
const router = useRouter()

// 状态
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isAdd = ref(true)
const formRef = ref<FormInstance>()

// 当前查看/编辑的不符合项
const currentNC = ref<NonconformityItem | null>(null)

// 统计数据
const statPending = ref(0)
const statProcessing = ref(0)
const statClosed = ref(0)
const statTotal = ref(0)

// 弹窗标题
const dialogTitle = computed(() => {
  return isAdd.value ? '登记不符合项' : '处理不符合项'
})

// 表格数据
interface NonconformityItem {
  id?: number
  code: string
  date: string
  source: string
  dept: string
  desc: string
  severity?: string
  clause?: string
  cause?: string
  action?: string
  preventAction?: string
  responsible?: string
  planDate?: string
  actualDate?: string
  verifyResult?: string
  status: string
}

const tableData = ref<NonconformityItem[]>([])

// 表单数据
const formData = reactive<NonconformityItem>({
  code: '',
  date: '',
  source: '',
  dept: '',
  desc: '',
  severity: '一般',
  clause: '',
  cause: '',
  action: '',
  preventAction: '',
  responsible: '',
  planDate: '',
  actualDate: '',
  verifyResult: '待验证',
  status: '待处理'
})

// 表单验证规则
const formRules: FormRules = {
  code: [{ required: true, message: '请输入不符合项编号', trigger: 'blur' }],
  date: [{ required: true, message: '请选择发现日期', trigger: 'change' }],
  source: [{ required: true, message: '请选择来源', trigger: 'change' }],
  dept: [{ required: true, message: '请选择责任部门', trigger: 'change' }],
  desc: [{ required: true, message: '请输入不符合描述', trigger: 'blur' }]
}

// Mock数据存储
const USE_MOCK = true
const STORAGE_KEY = 'mockNCData_v3'

// 初始化Mock数据
function initMockData() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    const mockData: NonconformityItem[] = [
      {
        id: 1,
        code: 'NC-2024-001',
        date: '2024-03-15',
        source: '内部审核',
        dept: '技术部',
        desc: '设备校准过期',
        severity: '一般',
        clause: '6.4',
        cause: '设备管理员未建立有效的校准提醒机制',
        action: '已安排校准',
        preventAction: '建立设备校准台账，设置到期提醒',
        responsible: '张三',
        planDate: '2024-03-20',
        actualDate: '2024-03-18',
        verifyResult: '验证通过',
        status: '已关闭'
      },
      {
        id: 2,
        code: 'NC-2024-002',
        date: '2024-03-20',
        source: '客户投诉',
        dept: '检测部',
        desc: '报告数据错误',
        severity: '严重',
        clause: '7.8',
        cause: '检测人员操作失误，复核流程不完善',
        action: '重新检测样品，出具更正报告',
        preventAction: '加强人员培训，完善复核机制',
        responsible: '李四',
        planDate: '2024-03-25',
        actualDate: '',
        verifyResult: '待验证',
        status: '待处理'
      },
      {
        id: 3,
        code: 'NC-2024-003',
        date: '2024-02-10',
        source: '管理评审',
        dept: '质量部',
        desc: '培训记录缺失',
        severity: '轻微',
        clause: '6.2',
        cause: '培训档案管理不规范',
        action: '已补齐记录',
        preventAction: '建立培训管理系统，定期核查',
        responsible: '王五',
        planDate: '2024-02-20',
        actualDate: '2024-02-18',
        verifyResult: '验证通过',
        status: '已关闭'
      }
    ]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mockData))
    return mockData
  }
  return JSON.parse(stored)
}

// 加载数据
function loadData() {
  loading.value = true
  setTimeout(() => {
    if (USE_MOCK) {
      const data = initMockData()
      tableData.value = data
      updateStats(data)
    }
    loading.value = false
  }, 300)
}

// 更新统计数据
function updateStats(data: NonconformityItem[]) {
  statPending.value = data.filter(item => item.status === '待处理').length
  statProcessing.value = data.filter(item => item.status === '处理中').length
  statClosed.value = data.filter(item => item.status === '已关闭').length
  statTotal.value = data.length
}

// 获取状态标签类型
function getStatusType(status: string): string {
  const typeMap: Record<string, string> = {
    '待处理': 'warning',
    '处理中': 'primary',
    '已关闭': 'success'
  }
  return typeMap[status] || 'info'
}

// 获取验证结果标签类型
function getVerifyType(result: string): string {
  const typeMap: Record<string, string> = {
    '待验证': 'info',
    '验证通过': 'success',
    '验证不通过': 'danger',
    '部分通过': 'warning'
  }
  return typeMap[result] || 'info'
}

// 获取严重程度标签类型
function getSeverityType(severity?: string): string {
  const typeMap: Record<string, string> = {
    '轻微': 'info',
    '一般': 'warning',
    '严重': 'danger',
    '重大': 'danger'
  }
  return typeMap[severity || '一般'] || 'warning'
}

// 返回上一页
function goBack() {
  router.back()
}

// 重置表单
function resetForm() {
  formData.code = ''
  formData.date = new Date().toISOString().split('T')[0]
  formData.source = ''
  formData.dept = ''
  formData.desc = ''
  formData.severity = '一般'
  formData.clause = ''
  formData.cause = ''
  formData.action = ''
  formData.preventAction = ''
  formData.responsible = ''
  formData.planDate = ''
  formData.actualDate = ''
  formData.verifyResult = '待验证'
  formData.status = '待处理'
}

// 打开新增弹窗
function openAddModal() {
  isAdd.value = true
  resetForm()
  dialogVisible.value = true
}

// 查看不符合项
function viewNC(row: NonconformityItem) {
  currentNC.value = { ...row }
  viewDialogVisible.value = true
}

// 编辑不符合项
function editNC(row: NonconformityItem) {
  isAdd.value = false
  currentNC.value = { ...row }
  
  // 填充表单
  Object.assign(formData, row)
  
  dialogVisible.value = true
}

// 从详情页编辑
function editFromView() {
  viewDialogVisible.value = false
  if (currentNC.value) {
    editNC(currentNC.value)
  }
}

// 保存不符合项
async function saveNC() {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (!valid) {
      ElMessage.warning('请填写必填字段')
      return
    }
    
    saving.value = true
    
    setTimeout(() => {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      
      if (isAdd.value) {
        // 新增
        const newId = data.length > 0 ? Math.max(...data.map((n: NonconformityItem) => n.id || 0)) + 1 : 1
        const newItem = { ...formData, id: newId }
        data.push(newItem)
        ElMessage.success('登记成功')
      } else {
        // 更新
        const index = data.findIndex((n: NonconformityItem) => n.id === currentNC.value?.id)
        if (index !== -1) {
          data[index] = { ...data[index], ...formData }
          ElMessage.success('更新成功')
        }
      }
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
      tableData.value = data
      updateStats(data)
      
      dialogVisible.value = false
      saving.value = false
    }, 500)
  })
}

onMounted(() => {
  loadData()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$cc-primary: #667eea;
$cc-secondary: #6b46c1;
$cc-accent: #667eea;
$cc-light: #ede9fe;
$cc-bg: #f8fafc;

.nonconformity-page {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    font-size: 1.5rem;
    
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    
  }

  .header-icon {
    font-size: 1.25rem;
  }

  .header-actions {
    display: flex;
    gap: 0.5rem;
  }
}

// CNAS条款提示条
.clause-alert {
  margin: 1rem 2rem 0;
  
  :deep(.el-alert__title) {
    font-size: 14px;
  }

  .alert-content {
    display: flex;
    align-items: flex-start;
    gap: 0.5rem;

    .alert-subtitle {
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }
}

// 页面内容
.page-content {
  padding: 1.5rem 2rem;
}

// 统计卡片
.stats-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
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

// 内容卡片
.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
  }

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    border-radius: 10px 10px 0 0;
  }

  .card-header {
    font-weight: 500;
    color: #374151;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
}

// 表格样式
.nc-table {
  :deep(.el-table__header) {
    th {
      background: #f8fafc;
      color: #475569;
      font-weight: 600;
      border-bottom: 2px solid #e2e8f0;
    }
  }

  :deep(.el-table__row) {
    td {
      border-bottom: 1px solid #f1f5f9;
    }

    &:hover {
      background: #f8fafc;
    }
  }
}

.text-muted {
  color: #909399;
}

// 弹窗样式
:deep(.nc-dialog) {
  .el-dialog__header {
    padding: 0;
    margin: 0;
  }

  .dialog-header {
    padding: 1rem 1.5rem;
    color: white;
    font-size: 1.1rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    border-radius: 8px 8px 0 0;

    &.bg-danger {
      background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
    }

    &.bg-primary {
      background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
    }
  }

  .el-dialog__body {
    padding: 1.5rem;
  }
}

:deep(.view-dialog) {
  .el-dialog__header {
    padding: 0;
    margin: 0;
  }

  .dialog-header {
    padding: 1rem 1.5rem;
    color: white;
    font-size: 1.1rem;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    border-radius: 8px 8px 0 0;
    background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  }

  .el-dialog__body {
    padding: 1.5rem;
  }
}

// 详情样式
.nc-detail {
  .detail-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid #e2e8f0;
  }

  .detail-descriptions {
    margin-bottom: 1.5rem;
  }

  .detail-section {
    margin-bottom: 1rem;

    .section-title {
      font-size: 0.875rem;
      color: #64748b;
      margin-bottom: 0.5rem;
      font-weight: 500;
    }

    .section-content {
      padding: 1rem;
      background: #f8fafc;
      border-radius: 8px;
      color: #374151;
      line-height: 1.6;
      min-height: 3rem;
    }
  }
}

// 对话框底部
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

// 表单样式
.nc-form {
  :deep(.el-form-item__label) {
    font-weight: 500;
    color: #374151;
    padding-bottom: 0.25rem;
  }
}
</style>
