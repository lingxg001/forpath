<template>
  <div class="risk-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><Warning /></el-icon>
          风险管理
        </h3>
        <p>CNAS-CL02:2023 Clause 8.5 - 风险和机遇的管理</p>
      </div>
      <div class="header-actions">
        <el-button plain @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增风险
        </el-button>
      </div>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">已识别风险</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statHigh }}</div>
            <div class="stat-label">高风险项</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statMedium }}</div>
            <div class="stat-label">中风险项</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statLow }}</div>
            <div class="stat-label">低风险项</div>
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
          <el-icon><InfoFilled /></el-icon>
          <span>CNAS-CL02:2023 条款要求：实验室应考虑风险和机遇，以改进管理体系、实现目标并确保持续改进。</span>
        </template>
      </el-alert>

      <!-- 风险登记列表 -->
      <el-card class="risk-list-card">
        <template #header>
          <div class="card-header">
            <span>
              <el-icon><List /></el-icon>
              风险登记列表
            </span>
          </div>
        </template>

        <el-table
          v-loading="loading"
          :data="riskList"
          style="width: 100%"
          class="risk-table"
          empty-text="暂无数据"
        >
          <el-table-column prop="riskNo" label="风险编号" min-width="120" />
          <el-table-column prop="riskDesc" label="风险描述" min-width="200" show-overflow-tooltip />
          <el-table-column prop="probability" label="可能性" width="100">
            <template #default="scope">
              <el-tag :type="getProbabilityType(scope.row.probability)">
                {{ scope.row.probability }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="severity" label="严重性" width="100">
            <template #default="scope">
              <el-tag :type="getSeverityType(scope.row.severity)">
                {{ scope.row.severity }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="riskLevel" label="风险等级" width="100">
            <template #default="scope">
              <el-tag :type="getRiskLevelType(scope.row.riskLevel)">
                {{ scope.row.riskLevel }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="response" label="应对措施" min-width="200" show-overflow-tooltip />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ scope.row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="scope">
              <el-button
                size="small"
                class="action-btn action-btn-view"
                @click="handleView(scope.row)"
              >
                <el-icon><View /></el-icon> 查看
              </el-button>
              <el-button
                size="small"
                class="action-btn action-btn-edit"
                @click="handleEdit(scope.row)"
              >
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
              <el-button
                size="small"
                class="action-btn action-btn-delete"
                @click="handleDelete(scope.row)"
              >
                <el-icon><Delete /></el-icon> 删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/编辑风险弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="风险编号" prop="riskNo">
          <el-input v-model="form.riskNo" placeholder="请输入风险编号" />
        </el-form-item>
        <el-form-item label="风险描述" prop="riskDesc">
          <el-input
            v-model="form.riskDesc"
            type="textarea"
            :rows="3"
            placeholder="请输入风险描述"
          />
        </el-form-item>
        <el-form-item label="可能性" prop="probability">
          <el-select v-model="form.probability" placeholder="请选择可能性">
            <el-option label="高" value="高" />
            <el-option label="中" value="中" />
            <el-option label="低" value="低" />
          </el-select>
        </el-form-item>
        <el-form-item label="严重性" prop="severity">
          <el-select v-model="form.severity" placeholder="请选择严重性">
            <el-option label="高" value="高" />
            <el-option label="中" value="中" />
            <el-option label="低" value="低" />
          </el-select>
        </el-form-item>
        <el-form-item label="风险等级" prop="riskLevel">
          <el-select v-model="form.riskLevel" placeholder="请选择风险等级">
            <el-option label="高风险" value="高风险" />
            <el-option label="中风险" value="中风险" />
            <el-option label="低风险" value="低风险" />
          </el-select>
        </el-form-item>
        <el-form-item label="应对措施" prop="response">
          <el-input
            v-model="form.response"
            type="textarea"
            :rows="3"
            placeholder="请输入应对措施"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" placeholder="请选择状态">
            <el-option label="已识别" value="已识别" />
            <el-option label="处理中" value="处理中" />
            <el-option label="已关闭" value="已关闭" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="风险详情"
      width="600px"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="风险编号">{{ currentRow.riskNo }}</el-descriptions-item>
        <el-descriptions-item label="风险描述">{{ currentRow.riskDesc }}</el-descriptions-item>
        <el-descriptions-item label="可能性">
          <el-tag :type="getProbabilityType(currentRow.probability)">
            {{ currentRow.probability }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="严重性">
          <el-tag :type="getSeverityType(currentRow.severity)">
            {{ currentRow.severity }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="风险等级">
          <el-tag :type="getRiskLevelType(currentRow.riskLevel)">
            {{ currentRow.riskLevel }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="应对措施">{{ currentRow.response }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentRow.status)">
            {{ currentRow.status }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Warning, ArrowLeft, Plus, List, View, Edit, Delete } from '@element-plus/icons-vue'

const router = useRouter()

// 统计数据
const statTotal = ref(0)
const statHigh = ref(0)
const statMedium = ref(0)
const statLow = ref(0)

// 加载状态
const loading = ref(false)

// 风险列表数据
const riskList = ref<RiskItem[]>([])

// 弹窗控制
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增风险')
const isEdit = ref(false)

// 当前行数据
const currentRow = ref<RiskItem>({} as RiskItem)

// 表单引用
const formRef = ref()

// 表单数据
const form = reactive<RiskForm>({
  id: '',
  riskNo: '',
  riskDesc: '',
  probability: '',
  severity: '',
  riskLevel: '',
  response: '',
  status: '已识别'
})

// 表单校验规则
const formRules = {
  riskNo: [{ required: true, message: '请输入风险编号', trigger: 'blur' }],
  riskDesc: [{ required: true, message: '请输入风险描述', trigger: 'blur' }],
  probability: [{ required: true, message: '请选择可能性', trigger: 'change' }],
  severity: [{ required: true, message: '请选择严重性', trigger: 'change' }],
  riskLevel: [{ required: true, message: '请选择风险等级', trigger: 'change' }],
  response: [{ required: true, message: '请输入应对措施', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 接口定义
interface RiskItem {
  id: string
  riskNo: string
  riskDesc: string
  probability: string
  severity: string
  riskLevel: string
  response: string
  status: string
}

interface RiskForm {
  id: string
  riskNo: string
  riskDesc: string
  probability: string
  severity: string
  riskLevel: string
  response: string
  status: string
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 获取可能性标签类型
const getProbabilityType = (probability: string): string => {
  const map: Record<string, string> = {
    '高': 'danger',
    '中': 'warning',
    '低': 'success'
  }
  return map[probability] || 'info'
}

// 获取严重性标签类型
const getSeverityType = (severity: string): string => {
  const map: Record<string, string> = {
    '高': 'danger',
    '中': 'warning',
    '低': 'success'
  }
  return map[severity] || 'info'
}

// 获取风险等级标签类型
const getRiskLevelType = (riskLevel: string): string => {
  const map: Record<string, string> = {
    '高风险': 'danger',
    '中风险': 'warning',
    '低风险': 'success'
  }
  return map[riskLevel] || 'info'
}

// 获取状态标签类型
const getStatusType = (status: string): string => {
  const map: Record<string, string> = {
    '已识别': 'info',
    '处理中': 'warning',
    '已关闭': 'success'
  }
  return map[status] || 'info'
}

// 打开新增弹窗
const openAddModal = () => {
  isEdit.value = false
  dialogTitle.value = '新增风险'
  resetForm()
  dialogVisible.value = true
}

// 查看
const handleView = (row: RiskItem) => {
  currentRow.value = { ...row }
  viewDialogVisible.value = true
}

// 编辑
const handleEdit = (row: RiskItem) => {
  isEdit.value = true
  dialogTitle.value = '编辑风险'
  Object.assign(form, row)
  dialogVisible.value = true
}

// 删除
const handleDelete = (row: RiskItem) => {
  ElMessageBox.confirm(
    `确定要删除风险 "${row.riskNo}" 吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    // 这里调用删除API
    riskList.value = riskList.value.filter(item => item.id !== row.id)
    updateStats()
    ElMessage.success('删除成功')
  }).catch(() => {
    // 取消删除
  })
}

// 提交表单
const handleSubmit = () => {
  formRef.value?.validate((valid: boolean) => {
    if (valid) {
      if (isEdit.value) {
        // 编辑逻辑
        const index = riskList.value.findIndex(item => item.id === form.id)
        if (index > -1) {
          riskList.value[index] = { ...form }
        }
        ElMessage.success('修改成功')
      } else {
        // 新增逻辑
        const newItem: RiskItem = {
          ...form,
          id: Date.now().toString()
        }
        riskList.value.push(newItem)
        ElMessage.success('新增成功')
      }
      updateStats()
      dialogVisible.value = false
    }
  })
}

// 重置表单
const resetForm = () => {
  form.id = ''
  form.riskNo = ''
  form.riskDesc = ''
  form.probability = ''
  form.severity = ''
  form.riskLevel = ''
  form.response = ''
  form.status = '已识别'
}

// 更新统计数据
const updateStats = () => {
  statTotal.value = riskList.value.length
  statHigh.value = riskList.value.filter(item => item.riskLevel === '高风险').length
  statMedium.value = riskList.value.filter(item => item.riskLevel === '中风险').length
  statLow.value = riskList.value.filter(item => item.riskLevel === '低风险').length
}

// 获取风险列表
const getRiskList = async () => {
  loading.value = true
  try {
    // 这里调用API获取数据
    // const res = await request.get('/api/risk/list')
    // riskList.value = res.data
    
    // 模拟数据
    loadTimer = setTimeout(() => {
      riskList.value = [
        {
          id: '1',
          riskNo: 'R-2024-001',
          riskDesc: '实验室温湿度控制不稳定，可能影响检测结果准确性',
          probability: '中',
          severity: '高',
          riskLevel: '高风险',
          response: '增加温湿度监控频次，安装报警系统，定期校准设备',
          status: '处理中'
        },
        {
          id: '2',
          riskNo: 'R-2024-002',
          riskDesc: '关键检测设备老化，存在故障风险',
          probability: '中',
          severity: '中',
          riskLevel: '中风险',
          response: '制定设备维护计划，定期保养，准备备用设备',
          status: '已识别'
        },
        {
          id: '3',
          riskNo: 'R-2024-003',
          riskDesc: '样品标识错误风险',
          probability: '低',
          severity: '中',
          riskLevel: '低风险',
          response: '完善样品标识规范，增加核对环节',
          status: '已关闭'
        }
      ]
      updateStats()
      loading.value = false
    }, 500)
  } catch (error) {
    loading.value = false
  }
}

let loadTimer: ReturnType<typeof setTimeout> | null = null

onUnmounted(() => {
  if (loadTimer) clearTimeout(loadTimer)
})

onMounted(() => {
  getRiskList()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$cc-bg: #f8fafc;

.risk-management {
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

  .header-left {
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
    font-size: 1.5rem;
  }

  .header-actions {
    display: flex;
    gap: 12px;

    .el-button {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .el-button--primary {
      background-color: #667eea;
      border-color: #667eea;
    }
  }
}

// 页面内容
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
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.1);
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

// CNAS条款提示条
.cnas-alert {
  margin-bottom: 1.5rem;

  :deep(.el-alert__title) {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

// 风险列表卡片
.risk-management-list-card {
  background: white;
  border-radius: 12px;
  
  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #ebeef5;
    background-color: #fafafa;
    border-radius: 12px 12px 0 0;
  }

  .card-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    color: #333;

    .el-icon {
      color: #5a67d8;
    }
  }
}

// 风险表格
.risk-management-table {
  :deep(th) {
    background-color: $cc-bg;
    color: #606266;
    font-weight: 600;
  }

  :deep(td) {
    padding: 12px 0;
  }
}

// 操作按钮
.action-btn {
  padding: 5px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  border: none;
  transition: all 0.2s;
  margin: 0 2px;

  &:hover {
    opacity: 0.8;
    transform: translateY(-1px);
  }

  :deep(.el-icon) {
    margin-right: 2px;
    font-size: 12px;
  }
}

.action-btn-view {
  background-color: #e3f2fd;
  color: #6b46c1;

  &:hover {
    background-color: #bbdefb;
  }
}

.action-btn-edit {
  background-color: #e8f5e9;
  color: #2e7d32;

  &:hover {
    background-color: #c8e6c9;
  }
}

.action-btn-delete {
  background-color: #fce4ec;
  color: #c2185b;

  &:hover {
    background-color: #f8bbd0;
  }
}

// 响应式调整
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;

    .header-actions {
      width: 100%;
    }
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
