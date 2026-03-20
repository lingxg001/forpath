<template>
  <div class="management-review-container">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="me-2"><TrendCharts /></el-icon>管理评审管理</h3>
        <p>CNAS-CL02:2023 Clause 8.9 - 管理评审</p>
      </div>
      <div>
        <el-button plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增评审计划
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      type="info"
      :closable="false"
      class="cnas-alert"
    >
      <template #title>
        <div class="alert-content">
          <el-icon><Bookmark /></el-icon>
          <div>
            <strong>8.9 管理评审</strong> 管理层应定期评审体系，确保持续适宜性、充分性和有效性
            <div class="small text-muted mt-1">
              <el-icon><Document /></el-icon> 关联文件: 管理评审程序
            </div>
          </div>
        </div>
      </template>
    </el-alert>

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statAnnual }}</div>
            <div class="stat-label">年度计划</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statPending }}</div>
            <div class="stat-label">待召开</div>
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
            <div class="stat-value">{{ statActions }}</div>
            <div class="stat-label">行动项跟踪</div>
          </div>
        </el-col>
      </el-row>

      <!-- 管理评审列表 -->
      <el-card class="content-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span><el-icon><List /></el-icon> 管理评审列表</span>
          </div>
        </template>

        <el-table
          :data="reviewData"
          stripe
          class="table-modern"
          v-loading="loading"
          empty-text="暂无数据"
        >
          <el-table-column prop="code" label="评审编号" min-width="120">
            <template #default="{ row }">
              <span class="fw-medium">{{ row.code }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="评审日期" min-width="110" />
          <el-table-column prop="host" label="主持人" min-width="100" />
          <el-table-column prop="participants" label="参与人员" min-width="150" show-overflow-tooltip />
          <el-table-column prop="content" label="评审内容" min-width="180" show-overflow-tooltip />
          <el-table-column prop="resolutions" label="输出决议" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.resolutions || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="90">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80" fixed="right">
            <template #default="{ row }">
              <el-button size="small" @click="viewReview(row.code)">
                <el-icon><View /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/编辑管理评审对话框 -->
    <el-dialog
      v-model="reviewModalVisible"
      :title="isEdit ? '编辑管理评审' : '新增管理评审'"
      width="700px"
      :close-on-click-modal="false"
      class="review-dialog"
    >
      <el-form
        ref="reviewFormRef"
        :model="reviewForm"
        :rules="reviewRules"
        label-width="100px"
        class="review-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="评审编号" prop="code">
              <el-input v-model="reviewForm.code" placeholder="如: MR-2024-004" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评审日期" prop="date">
              <el-date-picker
                v-model="reviewForm.date"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="主持人" prop="host">
              <el-input v-model="reviewForm.host" placeholder="如: 总经理" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参与人员" prop="participants">
              <el-input v-model="reviewForm.participants" placeholder="如: 各部门经理" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="评审内容" prop="content">
          <el-input
            v-model="reviewForm.content"
            type="textarea"
            :rows="2"
            placeholder="请详细描述评审内容..."
          />
        </el-form-item>
        <el-form-item label="输出决议">
          <el-input
            v-model="reviewForm.resolutions"
            type="textarea"
            :rows="2"
            placeholder="评审决议及改进措施..."
          />
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="reviewForm.status" placeholder="选择状态" style="width: 100%">
                <el-option label="待召开" value="待召开" />
                <el-option label="进行中" value="进行中" />
                <el-option label="已完成" value="已完成" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="行动项数量">
              <el-input-number v-model="reviewForm.actions" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input
            v-model="reviewForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="其他说明..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveReview" :loading="saving">
          <el-icon><Check /></el-icon>保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog
      v-model="viewModalVisible"
      title="管理评审详情"
      width="700px"
      class="view-dialog"
    >
      <div class="review-detail" v-if="currentReview">
        <div class="detail-header">
          <el-tag type="primary" size="large">{{ currentReview.code }}</el-tag>
          <el-tag :type="getStatusType(currentReview.status)" size="large">{{ currentReview.status }}</el-tag>
        </div>
        <el-descriptions :column="2" border class="detail-descriptions">
          <el-descriptions-item label="评审日期">{{ currentReview.date }}</el-descriptions-item>
          <el-descriptions-item label="主持人">{{ currentReview.host }}</el-descriptions-item>
          <el-descriptions-item label="参与人员" :span="2">{{ currentReview.participants }}</el-descriptions-item>
          <el-descriptions-item label="行动项数量">{{ currentReview.actions || 0 }} 项</el-descriptions-item>
          <el-descriptions-item label="状态">{{ currentReview.status }}</el-descriptions-item>
        </el-descriptions>
        <div class="detail-section">
          <label class="detail-label">评审内容</label>
          <div class="detail-content">{{ currentReview.content }}</div>
        </div>
        <div class="detail-section">
          <label class="detail-label">输出决议</label>
          <div class="detail-content">{{ currentReview.resolutions || '暂无决议' }}</div>
        </div>
        <div class="detail-section" v-if="currentReview.remarks">
          <label class="detail-label">备注</label>
          <div class="detail-content">{{ currentReview.remarks }}</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="viewModalVisible = false">关闭</el-button>
        <el-button type="primary" @click="editCurrentReview">
          <el-icon><Edit /></el-icon>编辑
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, FormInstance } from 'element-plus'
import { ArrowLeft, Plus, List, View, Edit, Check } from '@element-plus/icons-vue'

// 数据接口
interface ReviewItem {
  id: number
  code: string
  date: string
  host: string
  participants: string
  content: string
  resolutions: string
  status: '待召开' | '进行中' | '已完成'
  actions: number
  remarks: string

}
// 响应式数据
const loading = ref(false)
const saving = ref(false)
const reviewModalVisible = ref(false)
const viewModalVisible = ref(false)
const isEdit = ref(false)
const reviewFormRef = ref<FormInstance>()
const currentReviewCode = ref<string>('')

// 表单数据
const reviewForm = reactive<ReviewItem>({
  id: 0,
  code: '',
  date: '',
  host: '',
  participants: '',
  content: '',
  resolutions: '',
  status: '待召开',
  actions: 0,
  remarks: ''
})

// 表单验证规则
const reviewRules = {
  code: [{ required: true, message: '请输入评审编号', trigger: 'blur' }],
  date: [{ required: true, message: '请选择评审日期', trigger: 'change' }],
  host: [{ required: true, message: '请输入主持人', trigger: 'blur' }],
  participants: [{ required: true, message: '请输入参与人员', trigger: 'blur' }],
  content: [{ required: true, message: '请输入评审内容', trigger: 'blur' }]
}

// MOCK数据
const USE_MOCK = true
const reviewData = ref<ReviewItem[]>([])
const currentReview = computed(() => {
  return reviewData.value.find(r => r.code === currentReviewCode.value)
})

// 统计数据
const statAnnual = computed(() => reviewData.value.length)
const statPending = computed(() => reviewData.value.filter(item => item.status === '待召开').length)
const statCompleted = computed(() => reviewData.value.filter(item => item.status === '已完成').length)
const statActions = computed(() => reviewData.value.reduce((sum, item) => sum + (parseInt(String(item.actions)) || 0), 0))

// 初始化数据
const initMockData = () => {
  const saved = localStorage.getItem('mockReviewData')
  if (saved) {
    reviewData.value = JSON.parse(saved)
  } else {
    reviewData.value = [
      { id: 1, code: 'MR-2024-001', date: '2024-03-31', host: '总经理', participants: '各部门经理', content: '体系运行总体评价', resolutions: '改进措施3项', status: '已完成', actions: 3, remarks: '' },
      { id: 2, code: 'MR-2024-002', date: '2024-06-30', host: '质量负责人', participants: '技术负责人、质量主管', content: '上半年质量目标达成情况', resolutions: '资源配置优化', status: '已完成', actions: 2, remarks: '' },
      { id: 3, code: 'MR-2024-003', date: '2024-09-30', host: '总经理', participants: '全体管理层', content: '外审准备及资源需求', resolutions: '待确定', status: '待召开', actions: 0, remarks: '预计10月召开' }
    ]
    saveToLocalStorage()
  }
}

const saveToLocalStorage = () => {
  localStorage.setItem('mockReviewData', JSON.stringify(reviewData.value))
}

// 获取状态颜色
const getStatusType = (status: string) => {
  const types: Record<string, string> = { '已完成': 'success', '待召开': 'warning', '进行中': 'info' }
  return types[status] || 'info'
}

// 打开新增模态框
const openAddModal = () => {
  isEdit.value = false
  resetForm()
  reviewForm.date = new Date().toISOString().split('T')[0]
  reviewModalVisible.value = true
}

// 重置表单
const resetForm = () => {
  reviewForm.id = 0
  reviewForm.code = ''
  reviewForm.date = ''
  reviewForm.host = ''
  reviewForm.participants = ''
  reviewForm.content = ''
  reviewForm.resolutions = ''
  reviewForm.status = '待召开'
  reviewForm.actions = 0
  reviewForm.remarks = ''
}

// 查看详情
const viewReview = (code: string) => {
  currentReviewCode.value = code
  viewModalVisible.value = true
}

// 编辑当前评审
const editCurrentReview = () => {
  viewModalVisible.value = false
  const item = reviewData.value.find(r => r.code === currentReviewCode.value)
  if (!item) return

  isEdit.value = true
  reviewForm.id = item.id
  reviewForm.code = item.code
  reviewForm.date = item.date
  reviewForm.host = item.host
  reviewForm.participants = item.participants
  reviewForm.content = item.content
  reviewForm.resolutions = item.resolutions || ''
  reviewForm.status = item.status
  reviewForm.actions = item.actions || 0
  reviewForm.remarks = item.remarks || ''

  reviewModalVisible.value = true
}

// 保存评审
const saveReview = async () => {
  if (!reviewFormRef.value) return

  await reviewFormRef.value.validate((valid) => {
    if (!valid) {
      ElMessage.warning('请填写必填字段！')
      return
    }

    saving.value = true

    const reviewDataItem = {
      code: reviewForm.code,
      date: reviewForm.date,
      host: reviewForm.host,
      participants: reviewForm.participants,
      content: reviewForm.content,
      resolutions: reviewForm.resolutions,
      status: reviewForm.status,
      actions: reviewForm.actions || 0,
      remarks: reviewForm.remarks
    }

    if (USE_MOCK) {
      if (isEdit.value) {
        // 更新
        const index = reviewData.value.findIndex(r => r.id === reviewForm.id)
        if (index !== -1) {
          reviewData.value[index] = { ...reviewData.value[index], ...reviewDataItem }
        }
      } else {
        // 新增
        const newId = reviewData.value.length > 0 ? Math.max(...reviewData.value.map(r => r.id)) + 1 : 1
        reviewData.value.push({ ...reviewDataItem, id: newId })
      }
      saveToLocalStorage()
      reviewModalVisible.value = false
      ElMessage.success(isEdit.value ? '修改成功！' : '新增成功！')
    } else {
      // 实际API调用
      const url = isEdit.value ? `/api/management-reviews/${reviewForm.id}` : '/api/management-reviews'
      const method = isEdit.value ? 'PUT' : 'POST'

      fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(reviewDataItem)
      })
        .then(response => response.json())
        .then(result => {
          if (result.success) {
            reviewModalVisible.value = false
            loadReviewData()
            ElMessage.success(isEdit.value ? '修改成功！' : '新增成功！')
          } else {
            ElMessage.error(result.message || '保存失败')
          }
        })
        .catch(error => {
          ElMessage.error('保存失败: ' + error.message)
        })
        .finally(() => {
          saving.value = false
        })
    }

    saving.value = false
  })
}

// 加载数据
const loadReviewData = async () => {
  loading.value = true

  if (!USE_MOCK) {
    try {
      const response = await fetch('/api/management-reviews', { credentials: 'include' })
      const result = await response.json()
      if (result.success) {
        reviewData.value = result.data
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      ElMessage.error('加载数据失败')
    }
  }

  loading.value = false
}

onMounted(() => {
  if (USE_MOCK) {
    initMockData()
  } else {
    loadReviewData()
  }
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$bg-color: #f8fafc;

.management-review-container {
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

  h3 {
    margin: 0;
    font-weight: 600;
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 8px;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }
}

.btn-action {
  margin-left: 0.5rem;
}

.me-2 {
  margin-right: 0.5rem;
}

// CNAS条款提示条
.cnas-alert {
  margin: 1rem 2rem 0;

  :deep(.el-alert__title) {
    width: 100%;
  }

  .alert-content {
    display: flex;
    align-items: flex-start;
    gap: 8px;

    .small {
      font-size: 0.875rem;
    }

    .text-muted {
      color: #6c757d;
    }

    .mt-1 {
      margin-top: 0.25rem;
    }
  }
}

// 内容区域
.content-wrapper {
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
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  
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
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: white;
  box-shadow: 0 1px 3px rgba(0,0,0,0.08);

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    border-radius: 12px 12px 0 0;
    font-weight: 500;
    color: #374151;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }

  :deep(.el-card__body) {
    padding: 0;
  }
}

// 表格样式
.table-modern {
  font-size: 0.875rem;

  :deep(th) {
    background: #f8fafc !important;
    color: #475569;
    font-weight: 600;
    border-bottom: 2px solid #e2e8f0;
    padding: 0.75rem 1rem;
  }

  :deep(td) {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #f1f5f9;
  }

  .fw-medium {
    font-weight: 500;
  }
}

// 对话框样式
.review-dialog {
  :deep(.el-dialog__header) {
    background: $primary-color;
    margin: 0;
    padding: 15px 20px;

    .el-dialog__title {
      color: white;
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }

  :deep(.el-dialog__headerbtn .el-dialog__close) {
    color: white;
  }
}

.view-dialog {
  :deep(.el-dialog__header) {
    background: $primary-dark;
    margin: 0;
    padding: 15px 20px;

    .el-dialog__title {
      color: white;
      display: flex;
      align-items: center;
      gap: 8px;
    }
  }

  :deep(.el-dialog__headerbtn .el-dialog__close) {
    color: white;
  }
}

// 详情样式
.review-detail {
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

    .detail-label {
      display: block;
      color: #6c757d;
      font-size: 0.875rem;
      margin-bottom: 0.5rem;
    }

    .detail-content {
      padding: 0.75rem 1rem;
      background: #f8fafc;
      border-radius: 6px;
      color: #374151;
      min-height: 40px;
    }
  }
}

// 响应式
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;

    > div:last-child {
      width: 100%;
      display: flex;
      justify-content: flex-end;
    }
  }

  .content-wrapper {
    padding: 1rem;
  }

  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    border: 1px solid #e8ecf1;
    transition: all 0.25s ease;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    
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
}
</style>
