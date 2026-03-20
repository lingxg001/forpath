<template>
  <div class="complaint-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><ChatDotSquare /></el-icon> 投诉处理管理</h3>
        <p>CNAS-CL02:2023 Clause 8.6 - 投诉处理</p>
      </div>
      <div class="header-right">
        <el-button @click="goBack" class="header-btn-outline">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button @click="openAddModal" type="primary" class="btn-action header-btn-primary">
          <el-icon><Plus /></el-icon> 登记投诉
        </el-button>
      </div>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statMonthly }}</div>
            <div class="stat-label">本月投诉</div>
          </div>
        </el-col>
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
      </el-row>

      <!-- 投诉列表 -->
      <el-card class="content-card" shadow="never">
        <template #header>
          <div class="card-header">
            <el-icon><List /></el-icon>
            <span>投诉处理列表</span>
          </div>
        </template>
        
        <el-table
          :data="complaintList"
          v-loading="loading"
          class="complaint-table"
          stripe
          style="width: 100%"
          empty-text="暂无数据"
        >
          <el-table-column prop="code" label="投诉编号" min-width="120">
            <template #default="{ row }">
              <span class="fw-medium">{{ row.code }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="投诉日期" min-width="110" />
          <el-table-column prop="source" label="投诉来源" min-width="100">
            <template #default="{ row }">
              <el-tag type="info">{{ row.source }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="summary" label="投诉内容摘要" min-width="180" show-overflow-tooltip />
          <el-table-column prop="dept" label="责任部门" min-width="100" />
          <el-table-column prop="deadline" label="处理期限" min-width="110" />
          <el-table-column prop="status" label="状态" min-width="90">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="120" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="viewComplaint(row)">
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button type="primary" link size="small" @click="openEditModal(row)">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 投诉登记/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑投诉' : '登记投诉'"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="complaint-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="投诉编号" prop="code">
              <el-input v-model="formData.code" placeholder="如: CP-2024-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="投诉日期" prop="date">
              <el-date-picker
                v-model="formData.date"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="投诉来源" prop="source">
              <el-select v-model="formData.source" placeholder="请选择" style="width: 100%">
                <el-option label="客户电话" value="客户电话" />
                <el-option label="电子邮件" value="电子邮件" />
                <el-option label="书面信函" value="书面信函" />
                <el-option label="现场来访" value="现场来访" />
                <el-option label="上级转办" value="上级转办" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任部门" prop="dept">
              <el-select v-model="formData.dept" placeholder="请选择" style="width: 100%">
                <el-option label="客服部" value="客服部" />
                <el-option label="检测部" value="检测部" />
                <el-option label="技术部" value="技术部" />
                <el-option label="质量部" value="质量部" />
                <el-option label="管理部" value="管理部" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="投诉摘要" prop="summary">
          <el-input v-model="formData.summary" placeholder="简要描述投诉内容" />
        </el-form-item>
        <el-form-item label="详细描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="详细描述投诉情况..."
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="处理期限" prop="deadline">
              <el-date-picker
                v-model="formData.deadline"
                type="date"
                placeholder="选择期限"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="formData.status" placeholder="请选择" style="width: 100%">
                <el-option label="待处理" value="待处理" />
                <el-option label="处理中" value="处理中" />
                <el-option label="已关闭" value="已关闭" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="处理人" prop="handler">
              <el-input v-model="formData.handler" placeholder="处理人员姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="解决方案" prop="solution">
          <el-input
            v-model="formData.solution"
            type="textarea"
            :rows="2"
            placeholder="处理方案和结果..."
          />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
            placeholder="其他说明..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveComplaint" :loading="saving">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="投诉详情"
      width="600px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="编号">{{ currentComplaint?.code }}</el-descriptions-item>
        <el-descriptions-item label="日期">{{ currentComplaint?.date }}</el-descriptions-item>
        <el-descriptions-item label="来源">{{ currentComplaint?.source }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ currentComplaint?.dept }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentComplaint?.status)">{{ currentComplaint?.status }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="处理期限">{{ currentComplaint?.deadline }}</el-descriptions-item>
        <el-descriptions-item label="处理人">{{ currentComplaint?.handler || '未分配' }}</el-descriptions-item>
        <el-descriptions-item label="投诉摘要">{{ currentComplaint?.summary }}</el-descriptions-item>
        <el-descriptions-item label="详细描述" :span="2">{{ currentComplaint?.description || '无' }}</el-descriptions-item>
        <el-descriptions-item label="解决方案" :span="2">{{ currentComplaint?.solution || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentComplaint?.remarks || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, FormInstance } from 'element-plus'
import { ChatDotSquare, ArrowLeft, Plus, List, View, Edit, Check } from '@element-plus/icons-vue'
const router = useRouter()
const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

// 投诉列表数据
interface Complaint {
  id: number
  code: string
  date: string
  source: string
  summary: string
  description: string
  dept: string
  deadline: string
  status: string
  handler: string
  solution: string
  remarks: string

}
const complaintList = ref<Complaint[]>([])
const currentComplaint = ref<Complaint | null>(null)

// 统计数据
const statMonthly = computed(() => complaintList.value.length)
const statPending = computed(() => complaintList.value.filter(c => c.status === '待处理').length)
const statProcessing = computed(() => complaintList.value.filter(c => c.status === '处理中').length)
const statClosed = computed(() => complaintList.value.filter(c => c.status === '已关闭').length)

// 表单数据
const formData = reactive<Complaint>({
  id: 0,
  code: '',
  date: '',
  source: '客户电话',
  summary: '',
  description: '',
  dept: '客服部',
  deadline: '',
  status: '待处理',
  handler: '',
  solution: '',
  remarks: ''
})

// 表单验证规则
const formRules = {
  code: [{ required: true, message: '请输入投诉编号', trigger: 'blur' }],
  date: [{ required: true, message: '请选择投诉日期', trigger: 'change' }],
  summary: [{ required: true, message: '请输入投诉摘要', trigger: 'blur' }]
}

// 状态标签类型
const getStatusType = (status?: string) => {
  const typeMap: Record<string, string> = {
    '待处理': 'warning',
    '处理中': 'primary',
    '已关闭': 'success'
  }
  return typeMap[status || ''] || 'info'
}

// 加载数据
const loadComplaintData = () => {
  loading.value = true
  // 从localStorage读取mock数据
  const stored = localStorage.getItem('mockComplaints')
  if (stored) {
    complaintList.value = JSON.parse(stored)
  } else {
    // 默认mock数据
    complaintList.value = [
      { 
        id: 1, 
        code: 'CP-2024-001', 
        date: '2024-03-01', 
        source: '客户电话', 
        summary: '报告出具延迟', 
        description: '客户反映检验报告超过承诺时间未出具', 
        dept: '客服部', 
        deadline: '2024-03-05', 
        status: '已关闭', 
        handler: '张三', 
        solution: '已向客户道歉并优先出具报告', 
        remarks: '客户满意' 
      },
      { 
        id: 2, 
        code: 'CP-2024-002', 
        date: '2024-03-10', 
        source: '电子邮件', 
        summary: '检测数据疑问', 
        description: '客户对某些检测项目的数值有疑问', 
        dept: '检测部', 
        deadline: '2024-03-15', 
        status: '处理中', 
        handler: '李四', 
        solution: '正在复核原始记录', 
        remarks: '' 
      },
      { 
        id: 3, 
        code: 'CP-2024-003', 
        date: '2024-03-12', 
        source: '书面信函', 
        summary: '服务态度问题', 
        description: '前台接待人员态度不佳', 
        dept: '客服部', 
        deadline: '2024-03-18', 
        status: '待处理', 
        handler: '', 
        solution: '', 
        remarks: '' 
      }
    ]
    localStorage.setItem('mockComplaints', JSON.stringify(complaintList.value))
  }
  loading.value = false
}

// 返回
const goBack = () => {
  router.back()
}

// 打开新增模态框
const openAddModal = () => {
  isEdit.value = false
  resetForm()
  formData.date = new Date().toISOString().split('T')[0]
  dialogVisible.value = true
}

// 打开编辑模态框
const openEditModal = (row: Complaint) => {
  isEdit.value = true
  Object.assign(formData, { ...row })
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  formData.id = 0
  formData.code = ''
  formData.date = ''
  formData.source = '客户电话'
  formData.summary = ''
  formData.description = ''
  formData.dept = '客服部'
  formData.deadline = ''
  formData.status = '待处理'
  formData.handler = ''
  formData.solution = ''
  formData.remarks = ''
  formRef.value?.resetFields()
}

// 保存投诉
const saveComplaint = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate((valid) => {
    if (!valid) return
    
    saving.value = true
    
    if (isEdit.value) {
      // 编辑
      const index = complaintList.value.findIndex(c => c.id === formData.id)
      if (index !== -1) {
        complaintList.value[index] = { ...formData }
      }
      ElMessage.success('修改成功！')
    } else {
      // 新增
      const newId = complaintList.value.length > 0 
        ? Math.max(...complaintList.value.map(c => c.id)) + 1 
        : 1
      complaintList.value.push({ ...formData, id: newId })
      ElMessage.success('登记成功！')
    }
    
    // 保存到localStorage
    localStorage.setItem('mockComplaints', JSON.stringify(complaintList.value))
    dialogVisible.value = false
    saving.value = false
  })
}

// 查看投诉详情
const viewComplaint = (row: Complaint) => {
  currentComplaint.value = row
  viewDialogVisible.value = true
}

onMounted(() => {
  loadComplaintData()
})
</script>

<style lang="scss" scoped>
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$bg-color: #f8fafc;

.complaint-management {
  min-height: 100vh;
  background: $bg-color;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      color: white;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
      color: white;
    }
  }

  .header-right {
    display: flex;
    gap: 0.5rem;
  }
}

.page-content {
  padding: 1.5rem;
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
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}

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

// 内容卡片
.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
  }

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    border-radius: 10px 10px 0 0;
    font-weight: 500;
    color: #374151;

    .card-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
  }

  :deep(.el-card__body) {
    padding: 0;
  }
}

// 表格样式
.complaint-management-table {
  font-size: 0.875rem;

  .fw-medium {
    font-weight: 500;
  }
}

// 表单样式
.complaint-management-form {
  :deep(.el-form-item__label) {
    font-weight: 500;
  }
}

// 按钮间距
.btn-action {
  margin-left: 0.5rem;
}

// 头部按钮样式
.header-btn-primary {
  background: #667eea;
  border-color: #667eea;
  
  &:hover {
    background: #6b46c1;
    border-color: #6b46c1;
  }
}

.header-btn-outline {
  background: transparent;
  border: 1px solid white;
  color: white;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    color: white;
  }
}
</style>
