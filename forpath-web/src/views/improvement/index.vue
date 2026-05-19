<template>
  <div class="improvement-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="header-icon"><Top /></el-icon>持续改进管理</h3>
        <p>CNAS-CL02:2023 Clause 8.6.2 - 持续改进</p>
      </div>
      <div class="header-actions">
        <el-button plain class="btn-outline-light" @click="goBack">
          <el-icon><Back /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增改进项目
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        :title="'CNAS-CL02:2023 条款 8.6.2 - 实验室应通过实施质量方针和目标、应用审核结果、数据分析、纠正措施、管理评审、人员建议以及风险评估来持续改进管理体系的有效性'"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">改进项目</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statProgress }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statCompleted }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statVerification }}</div>
            <div class="stat-label">效果验证</div>
          </div>
        </el-col>
      </el-row>

      <!-- 改进项目列表 -->
      <el-card class="content-card">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 改进项目列表</span>
          </div>
        </template>

        <el-table
          :data="improvementList"
          stripe
          style="width: 100%"
          v-loading="loading"
          empty-text="暂无数据"
        >
          <el-table-column prop="code" label="项目编号" min-width="120">
            <template #default="{ row }">
              <el-tag type="primary">{{ row.code }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="theme" label="改进主题" min-width="180">
            <template #default="{ row }">
              <strong>{{ row.theme }}</strong>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="提出日期" min-width="110" />
          <el-table-column prop="dept" label="责任部门" min-width="100" />
          <el-table-column prop="effect" label="预期效果" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.effect || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="deadline" label="完成期限" min-width="110" />
          <el-table-column prop="status" label="状态" min-width="90">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="80">
            <template #default="{ row }">
              <el-button link type="primary" @click="viewImprovement(row)">
                <el-icon><View /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/编辑改进项目对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
      class="improvement-dialog"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        class="improvement-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="项目编号" prop="code">
              <el-input v-model="form.code" placeholder="如: IM-2024-004" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提出日期" prop="date">
              <el-date-picker
                v-model="form.date"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="改进主题" prop="theme">
              <el-input v-model="form.theme" placeholder="改进项目主题" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任部门" prop="dept">
              <el-select v-model="form.dept" placeholder="请选择" style="width: 100%">
                <el-option label="技术部" value="技术部" />
                <el-option label="检测部" value="检测部" />
                <el-option label="质量部" value="质量部" />
                <el-option label="管理部" value="管理部" />
                <el-option label="行政部" value="行政部" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="预期效果">
          <el-input
            v-model="form.effect"
            type="textarea"
            :rows="2"
            placeholder="描述预期达到的效果..."
          />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="完成期限" prop="deadline">
              <el-date-picker
                v-model="form.deadline"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option label="待启动" value="待启动" />
                <el-option label="进行中" value="进行中" />
                <el-option label="效果验证" value="效果验证" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input
            v-model="form.remarks"
            type="textarea"
            :rows="2"
            placeholder="其他说明..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="success" @click="saveImprovement">
          <el-icon><Check /></el-icon>保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="改进项目详情"
      width="700px"
      class="view-dialog"
    >
      <div class="detail-content" v-if="currentItem">
        <el-row :gutter="20">
          <el-col :span="24">
            <div class="detail-header">
              <el-tag type="primary" size="large">{{ currentItem.code }}</el-tag>
              <el-tag :type="getStatusType(currentItem.status)" size="large">{{ currentItem.status }}</el-tag>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">改进主题</label>
              <p class="detail-value">{{ currentItem.theme }}</p>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">提出日期</label>
              <p class="detail-value">{{ currentItem.date }}</p>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" class="detail-row">
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">责任部门</label>
              <p class="detail-value">{{ currentItem.dept }}</p>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="detail-item">
              <label class="detail-label">完成期限</label>
              <p class="detail-value">{{ currentItem.deadline }}</p>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" class="detail-row">
          <el-col :span="24">
            <div class="detail-item">
              <label class="detail-label">预期效果</label>
              <div class="detail-box">
                {{ currentItem.effect || '暂无说明' }}
              </div>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" class="detail-row" v-if="currentItem.remarks">
          <el-col :span="24">
            <div class="detail-item">
              <label class="detail-label">备注</label>
              <div class="detail-box">
                {{ currentItem.remarks }}
              </div>
            </div>
          </el-col>
        </el-row>
      </div>
      <template #footer>
        <el-button @click="viewDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="editCurrentImprovement">
          <el-icon><Edit /></el-icon>编辑
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, List, View, Edit } from '@element-plus/icons-vue'
import request from '@/utils/request'
const router = useRouter()
const loading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增改进项目')
const formRef = ref<FormInstance>()

// 当前查看/编辑的项目
const currentItem = ref<ImprovementItem | null>(null)

// 改进项目数据
const improvementList = ref<ImprovementItem[]>([])

// 统计数据
const statTotal = computed(() => improvementList.value.length)
const statProgress = computed(() => improvementList.value.filter(item => item.status === '进行中').length)
const statCompleted = computed(() => improvementList.value.filter(item => item.status === '已完成').length)
const statVerification = computed(() => improvementList.value.filter(item => item.status === '效果验证').length)

// 表单数据
const form = ref<ImprovementForm>({
  id: undefined,
  code: '',
  theme: '',
  date: '',
  dept: '',
  effect: '',
  deadline: '',
  status: '进行中',
  remarks: ''
})

// 表单验证规则
const formRules: FormRules = {
  code: [{ required: true, message: '请输入项目编号', trigger: 'blur' }],
  theme: [{ required: true, message: '请输入改进主题', trigger: 'blur' }],
  date: [{ required: true, message: '请选择提出日期', trigger: 'change' }],
  dept: [{ required: true, message: '请选择责任部门', trigger: 'change' }],
  deadline: [{ required: true, message: '请选择完成期限', trigger: 'change' }]
}

// 接口定义
interface ImprovementItem {
  id: number
  code: string
  theme: string
  date: string
  dept: string
  effect: string
  deadline: string
  status: string
  remarks: string
}

interface ImprovementForm {
  id?: number
  code: string
  theme: string
  date: string
  dept: string
  effect: string
  deadline: string
  status: string
  remarks: string
}

// 默认数据
const defaultData: ImprovementItem[] = [
  { id: 1, code: 'IM-2024-001', theme: '检验流程优化', date: '2024-03-15', dept: '检测部', effect: '减少5个工作环节', deadline: '2024-06-30', status: '进行中', remarks: '' },
  { id: 2, code: 'IM-2024-002', theme: '设备维护计划改进', date: '2024-02-10', dept: '技术部', effect: '降低故障率50%', deadline: '2024-05-31', status: '已完成', remarks: '验证效果良好' },
  { id: 3, code: 'IM-2024-003', theme: '报告审核流程简化', date: '2024-01-20', dept: '质量部', effect: '缩短审核周期', deadline: '2024-04-30', status: '已完成', remarks: '' }
]

// 从后端加载数据
const loadData = async () => {
  try {
    const res: any = await request.get('/internal/page-data/improvement')
    if (res.code === 200 && res.data && Array.isArray(res.data)) {
      improvementList.value = res.data
    } else {
      improvementList.value = [...defaultData]
    }
  } catch (e) {
    improvementList.value = [...defaultData]
  }
}

// 保存数据到后端
const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/improvement', improvementList.value)
  } catch (e) {
    console.error('保存改进数据失败', e)
  }
}

// 获取状态标签类型
const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    '已完成': 'success',
    '进行中': 'warning',
    '效果验证': 'info',
    '待启动': 'info'
  }
  return typeMap[status] || 'info'
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 打开新增模态框
const openAddModal = () => {
  dialogTitle.value = '新增改进项目'
  form.value = {
    id: undefined,
    code: '',
    theme: '',
    date: '',
    dept: '',
    effect: '',
    deadline: '',
    status: '进行中',
    remarks: ''
  }
  dialogVisible.value = true
}

// 查看改进项目详情
const viewImprovement = (row: ImprovementItem) => {
  currentItem.value = { ...row }
  viewDialogVisible.value = true
}

// 编辑当前项目
const editCurrentImprovement = () => {
  if (!currentItem.value) return
  
  viewDialogVisible.value = false
  dialogTitle.value = '编辑改进项目'
  form.value = {
    id: currentItem.value.id,
    code: currentItem.value.code,
    theme: currentItem.value.theme,
    date: currentItem.value.date,
    dept: currentItem.value.dept,
    effect: currentItem.value.effect || '',
    deadline: currentItem.value.deadline,
    status: currentItem.value.status,
    remarks: currentItem.value.remarks || ''
  }
  dialogVisible.value = true
}

// 保存改进项目
const saveImprovement = async () => {
  if (!formRef.value) return
  
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  
  const formData = { ...form.value }
  
  if (formData.id) {
    // 更新
    const index = improvementList.value.findIndex(i => i.id === formData.id)
    if (index !== -1) {
      improvementList.value[index] = { ...formData as ImprovementItem }
    }
    ElMessage.success('修改成功！')
  } else {
    // 新增
    const newId = improvementList.value.length > 0 
      ? Math.max(...improvementList.value.map(i => i.id)) + 1 
      : 1
    improvementList.value.push({ ...formData, id: newId } as ImprovementItem)
    ElMessage.success('新增成功！')
  }
  
  await saveToBackend()
  dialogVisible.value = false
}

let loadingTimer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  loading.value = true
  loadData()
  loadingTimer = setTimeout(() => {
    loading.value = false
  }, 300)
})

onUnmounted(() => {
  if (loadingTimer) clearTimeout(loadingTimer)
})
</script>

<style lang="scss" scoped>
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.improvement-management {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 渐变头部
.page-header {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 1.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    
  }
}

.header-icon {
  font-size: 1.3rem;
}

.header-actions {
  display: flex;
  gap: 12px;

  .btn-outline-light {
    background: transparent;
    border-color: rgba(255, 255, 255, 0.5);
    color: white;

    &:hover {
      background: rgba(255, 255, 255, 0.9);
      color: $cc-primary;
    }
  }

  .btn-action {
    background: #10b981;
    border-color: #10b981;

    &:hover {
      background: #059669;
      border-color: #059669;
    }
  }
}

// CNAS条款提示条
.cnas-notice {
  padding: 16px 24px 0;
  background-color: $cc-bg;
}

// 内容区域
.content-wrapper {
  padding: 16px 24px 24px;
}

// 统计卡片
.stats-row {
  margin-bottom: 20px;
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

// 内容卡片
.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  overflow: hidden;
  
  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
  }

  :deep(.el-card__header) {
    padding: 16px 20px;
    border-bottom: 1px solid #e5e7eb;
    background-color: #fafafa;
  }

  .card-header {
    display: flex;
    align-items: center;
    font-weight: 600;
    color: #374151;

    .el-icon {
      margin-right: 8px;
      color: #5a67d8;
    }
  }
}

// 对话框样式
.improvement-management-dialog {
  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    margin: 0;
    padding: 16px 20px;

    .el-dialog__title {
      color: white;
      font-weight: 600;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }

  &.is-edit {
    :deep(.el-dialog__header) {
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    }
  }
}

.view-dialog {
  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    margin: 0;
    padding: 16px 20px;

    .el-dialog__title {
      color: white;
      font-weight: 600;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }
}

// 详情样式
.detail-content {
  padding: 8px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;
}

.detail-row {
  margin-bottom: 16px;
}

.detail-item {
  .detail-label {
    display: block;
    color: #6b7280;
    font-size: 0.875rem;
    margin-bottom: 6px;
  }

  .detail-value {
    font-weight: 600;
    color: #1f2937;
    font-size: 1rem;
    margin: 0;
  }

  .detail-box {
    background-color: #f3f4f6;
    border-radius: 6px;
    padding: 12px 16px;
    color: #374151;
    line-height: 1.6;
    min-height: 50px;
  }
}

// 表格样式优化
:deep(.el-table) {
  .el-tag {
    font-weight: 500;
  }
}

// 响应式调整
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;

    .header-actions {
      width: 100%;
      justify-content: center;
    }
  }

  .stats-row {
    .el-col {
      margin-bottom: 12px;
    }
  }
}
</style>
