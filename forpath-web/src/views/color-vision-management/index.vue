<template>
  <div class="color-vision-container">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div>
        <h3><i class="el-icon-view"></i> 色觉筛查管理</h3>
        <p class="header-subtitle">CNAS-CL02:2023 人员能力要求 - 色觉检查</p>
      </div>
      <el-button type="primary" class="btn-add" @click="openAddModal">
        <i class="el-icon-plus"></i> 新增筛查记录
      </el-button>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      title="CNAS-CL02:2023 医学实验室质量和能力认可准则"
      description="6.2.3 从事特定工作的人员（如细胞学筛查人员、色觉检查人员等）应具备相应的色觉能力要求，并定期进行色觉筛查。"
      type="info"
      show-icon
      :closable="false"
      class="cnas-alert"
    />

    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6">
          <div class="stat-card stat-card-info">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.totalTests }}</div>
                <div class="stat-label">筛查总数</div>
              </div>
              <i class="el-icon-view stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-success">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.normalCount }}</div>
                <div class="stat-label">色觉正常</div>
              </div>
              <i class="el-icon-check stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-warning">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.abnormalCount }}</div>
                <div class="stat-label">色觉异常</div>
              </div>
              <i class="el-icon-warning stat-icon"></i>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card stat-card-danger">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.expiringCount }}</div>
                <div class="stat-label">即将到期</div>
              </div>
              <i class="el-icon-date stat-icon"></i>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛查记录列表 -->
      <el-card class="table-card">
        <template #header>
          <div class="card-header">
            <div class="header-title">
              <i class="el-icon-document"></i>
              <span>色觉筛查记录</span>
            </div>
            <div class="header-search">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索人员姓名"
                class="search-input"
                clearable
                @keyup.enter="loadTests"
              >
                <template #append>
                  <el-button @click="loadTests">
                    <i class="el-icon-search"></i> 查询
                  </el-button>
                </template>
              </el-input>
            </div>
          </div>
        </template>

        <el-table
          :data="testList"
          stripe
          v-loading="loading"
          empty-text="暂无数据"
          class="data-table"
        >
          <el-table-column prop="personnelName" label="人员" min-width="120" />
          <el-table-column prop="personnelPosition" label="职位" min-width="120" />
          <el-table-column prop="testDate" label="检查日期" min-width="120" />
          <el-table-column prop="testMethod" label="检查方式" min-width="180">
            <template #default="{ row }">
              {{ getTestMethodText(row.testMethod) }}
            </template>
          </el-table-column>
          <el-table-column prop="colorVisionType" label="色觉类型" min-width="140">
            <template #default="{ row }">
              <span :class="getVisionTypeClass(row.colorVisionType)">
                {{ getVisionTypeText(row.colorVisionType) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="expiryDate" label="有效期至" min-width="120" />
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.expiryDate)" size="small">
                {{ getStatusText(row.expiryDate) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                plain
                @click="viewTest(row)"
              >
                <i class="el-icon-view"></i>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="新增色觉筛查"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="test-form"
      >
        <el-form-item label="人员" prop="personnelId">
          <el-select
            v-model="formData.personnelId"
            placeholder="请选择"
            class="form-select"
            filterable
          >
            <el-option
              v-for="item in personnelList"
              :key="item.id"
              :label="`${item.name} (${item.position})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="检查日期" prop="testDate">
          <el-date-picker
            v-model="formData.testDate"
            type="date"
            placeholder="选择日期"
            class="form-date"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="检查方式" prop="testMethod">
          <el-select
            v-model="formData.testMethod"
            placeholder="请选择"
            class="form-select"
          >
            <el-option
              v-for="item in testMethodOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="色觉类型" prop="colorVisionType">
          <el-select
            v-model="formData.colorVisionType"
            placeholder="请选择"
            class="form-select"
          >
            <el-option
              v-for="item in visionTypeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="有效期至" prop="expiryDate">
          <el-date-picker
            v-model="formData.expiryDate"
            type="date"
            placeholder="选择日期"
            class="form-date"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveTest" :loading="saveLoading">
            保存
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="色觉筛查详情"
      width="500px"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="人员">
          {{ currentViewTest?.personnelName || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="职位">
          {{ currentViewTest?.personnelPosition || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="检查日期">
          {{ currentViewTest?.testDate || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="检查方式">
          {{ getTestMethodText(currentViewTest?.testMethod) }}
        </el-descriptions-item>
        <el-descriptions-item label="色觉类型">
          <span :class="getVisionTypeClass(currentViewTest?.colorVisionType)">
            {{ getVisionTypeText(currentViewTest?.colorVisionType) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="有效期至">
          {{ currentViewTest?.expiryDate || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentViewTest?.expiryDate)" size="small">
            {{ getStatusText(currentViewTest?.expiryDate) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">
          {{ currentViewTest?.remarks || '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="viewDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

// 类型定义
interface Personnel {
  id: number
  name: string
  position: string
}

interface ColorVisionTest {
  id: number
  personnelId?: number
  personnelName?: string
  personnelPosition?: string
  testDate: string
  testMethod: string
  colorVisionType: string
  expiryDate: string
  remarks?: string
}

// MOCK模式
const USE_MOCK = true

// MOCK人员数据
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

// 检查方式选项
const testMethodOptions = [
  { value: 'ISHIHARA', label: '石原氏色觉检查表' },
  { value: 'FARNSWORTH_MUNSELL', label: 'Farnsworth-Munsell 100色相测试' },
  { value: 'ANOMALOSCOPE', label: '异常镜检查' },
  { value: 'COLOR_ARRANGEMENT', label: '色排测试' }
]

// 色觉类型选项
const visionTypeOptions = [
  { value: 'NORMAL', label: '正常色觉' },
  { value: 'ANOMALOUS_TRICHROMATISM', label: '异常三色觉' },
  { value: 'DICHROMATISM', label: '二色觉' },
  { value: 'MONOCHROMATISM', label: '单色觉' }
]

// 响应式数据
const loading = ref(false)
const saveLoading = ref(false)
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const searchKeyword = ref('')
const formRef = ref()

const personnelList = ref<Personnel[]>([])
const testList = ref<ColorVisionTest[]>([])
const currentViewTest = ref<ColorVisionTest | null>(null)

// 统计数据
const statistics = reactive({
  totalTests: 0,
  normalCount: 0,
  abnormalCount: 0,
  expiringCount: 0
})

// 表单数据
const formData = reactive({
  personnelId: undefined as number | undefined,
  testDate: '',
  testMethod: '',
  colorVisionType: '',
  expiryDate: '',
  remarks: ''
})

// 表单验证规则
const formRules = {
  personnelId: [{ required: true, message: '请选择人员', trigger: 'change' }],
  testDate: [{ required: true, message: '请选择检查日期', trigger: 'change' }],
  testMethod: [{ required: true, message: '请选择检查方式', trigger: 'change' }],
  colorVisionType: [{ required: true, message: '请选择色觉类型', trigger: 'change' }],
  expiryDate: [{ required: true, message: '请选择有效期', trigger: 'change' }]
}

// 获取检查方式文本
const getTestMethodText = (method?: string): string => {
  if (!method) return '-'
  const option = testMethodOptions.find(item => item.value === method)
  return option?.label || method
}

// 获取色觉类型文本
const getVisionTypeText = (type?: string): string => {
  if (!type) return '-'
  const option = visionTypeOptions.find(item => item.value === type)
  return option?.label || type
}

// 获取色觉类型样式类
const getVisionTypeClass = (type?: string): string => {
  if (!type) return ''
  return type === 'NORMAL' ? 'vision-normal' : 'vision-abnormal'
}

// 获取状态类型
const getStatusType = (expiryDate?: string): 'success' | 'danger' | 'info' => {
  if (!expiryDate) return 'info'
  const expiry = new Date(expiryDate)
  const now = new Date()
  return expiry > now ? 'success' : 'danger'
}

// 获取状态文本
const getStatusText = (expiryDate?: string): string => {
  if (!expiryDate) return '-'
  const expiry = new Date(expiryDate)
  const now = new Date()
  return expiry > now ? '有效' : '已过期'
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
    const mockTests = getMockTests()
    const total = mockTests.length
    const normal = mockTests.filter(t => t.colorVisionType === 'NORMAL').length
    const abnormal = mockTests.filter(t => t.colorVisionType !== 'NORMAL').length
    const expiring = mockTests.filter(t => {
      if (!t.expiryDate) return false
      const expiry = new Date(t.expiryDate)
      const now = new Date()
      const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      return diffDays > 0 && diffDays <= 30
    }).length

    statistics.totalTests = total
    statistics.normalCount = normal
    statistics.abnormalCount = abnormal
    statistics.expiringCount = expiring
  }
}

// 获取MOCK数据
const getMockTests = (): ColorVisionTest[] => {
  const data = localStorage.getItem('mockColorVisionTests')
  if (data) {
    return JSON.parse(data)
  }
  
  // 初始化默认数据
  const defaultTests: ColorVisionTest[] = [
    {
      id: 1,
      personnelId: 1,
      personnelName: '张三',
      position: '技师',
      department: '技术组',
      testDate: '2025-03-15',
      testMethod: 'ISHIHARA',
      colorVisionType: 'NORMAL',
      expiryDate: '2026-03-15',
      status: 'VALID',
      remarks: '色觉正常'
    },
    {
      id: 2,
      personnelId: 2,
      personnelName: '李四',
      position: '医师',
      department: '诊断组',
      testDate: '2025-02-20',
      testMethod: 'FARNWORTH',
      colorVisionType: 'NORMAL',
      expiryDate: '2026-02-20',
      status: 'VALID',
      remarks: '色觉正常'
    },
    {
      id: 3,
      personnelId: 3,
      personnelName: '王五',
      position: '技师',
      department: '技术组',
      testDate: '2025-01-10',
      testMethod: 'ISHIHARA',
      colorVisionType: 'RED_GREEN_DEFICIENCY',
      expiryDate: '2026-01-10',
      status: 'VALID',
      remarks: '红绿色弱，建议定期复查'
    }
  ]
  
  localStorage.setItem('mockColorVisionTests', JSON.stringify(defaultTests))
  return defaultTests
}

// 保存MOCK数据
const saveMockTests = (tests: ColorVisionTest[]) => {
  localStorage.setItem('mockColorVisionTests', JSON.stringify(tests))
}

// 加载筛查记录列表
const loadTests = async () => {
  loading.value = true

  try {
    if (USE_MOCK) {
      let mockTests = getMockTests()

      // 搜索过滤
      if (searchKeyword.value) {
        const keyword = searchKeyword.value.toLowerCase()
        mockTests = mockTests.filter(t =>
          t.personnelName?.toLowerCase().includes(keyword)
        )
      }

      testList.value = mockTests
    } else {
      // 实际API调用
      testList.value = []
    }
  } finally {
    loading.value = false
  }
}

// 打开新增弹窗
const openAddModal = () => {
  resetForm()
  dialogVisible.value = true
}

// 重置表单
const resetForm = () => {
  formData.personnelId = undefined
  formData.testDate = formatDate(new Date())
  formData.testMethod = ''
  formData.colorVisionType = ''
  formData.remarks = ''

  // 默认有效期为1年后
  const nextYear = new Date()
  nextYear.setFullYear(nextYear.getFullYear() + 1)
  formData.expiryDate = formatDate(nextYear)

  if (formRef.value) {
    formRef.value.resetFields()
  }
}

// 格式化日期
const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 查看详情
const viewTest = (row: ColorVisionTest) => {
  currentViewTest.value = row
  viewDialogVisible.value = true
}

// 保存筛查记录
const saveTest = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    saveLoading.value = true

    try {
      if (USE_MOCK) {
        const personnel = personnelList.value.find(p => p.id === formData.personnelId)
        const mockTests = getMockTests()

        const newTest: ColorVisionTest = {
          id: mockTests.length + 1,
          personnelId: formData.personnelId,
          personnelName: personnel?.name || '未知',
          personnelPosition: personnel?.position || '',
          testDate: formData.testDate,
          testMethod: formData.testMethod,
          colorVisionType: formData.colorVisionType,
          expiryDate: formData.expiryDate,
          remarks: formData.remarks
        }

        mockTests.push(newTest)
        saveMockTests(mockTests)

        dialogVisible.value = false
        await loadTests()
        loadStatistics()
        ElMessage.success('保存成功')
      } else {
        // 实际API调用
        const data = {
          personnel: { id: formData.personnelId },
          testDate: formData.testDate,
          testMethod: formData.testMethod,
          colorVisionType: formData.colorVisionType,
          expiryDate: formData.expiryDate,
          remarks: formData.remarks
        }

        const response = await fetch('http://localhost:8082/api/personnel-qualification/color-vision', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data)
        })

        if (response.ok) {
          dialogVisible.value = false
          await loadTests()
          ElMessage.success('保存成功')
        } else {
          ElMessage.error('保存失败')
        }
      }
    } catch (error) {
      console.error('保存失败:', error)
      ElMessage.error('保存失败')
    } finally {
      saveLoading.value = false
    }
  })
}

// 页面加载时初始化
onMounted(() => {
  loadPersonnel()
  loadTests()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$cc-bg: #f8fafc;

.color-vision-container {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 渐变头部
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
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: white;

    i {
      font-size: 1.25rem;
    }
  }

  .header-subtitle {
    margin: 0.25rem 0 0 0;
    opacity: 0.9;
    font-size: 0.875rem;
    color: white;
  }

  .btn-add {
    background-color: white;
    border-color: white;
    color: #667eea;
    font-weight: 500;

    &:hover {
      background-color: #f0f9ff;
      border-color: #f0f9ff;
      color: #6b46c1;
    }

    i {
      margin-right: 0.25rem;
    }
  }
}

// CNAS提示条
.cnas-alert {
  margin: 1rem 2rem 0 2rem;
  border-radius: 8px;

  :deep(.el-alert__title) {
    font-weight: 600;
  }

  :deep(.el-alert__description) {
    margin-top: 0.25rem;
    line-height: 1.5;
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem 2rem;
}

// 统计卡片
.stat-row {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }

  .stat-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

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

  .stat-icon {
    font-size: 2.5rem;
    opacity: 0.6;
  }

  &-info {
    border-left-color: #3b82f6;

    .stat-icon {
      color: #3b82f6;
    }
  }

  &-success {
    border-left-color: #22c55e;

    .stat-icon {
      color: #22c55e;
    }
  }

  &-warning {
    border-left-color: #f59e0b;

    .stat-icon {
      color: #f59e0b;
    }
  }

  &-danger {
    border-left-color: #ef4444;

    .stat-icon {
      color: #ef4444;
    }
  }
}

// 表格卡片
.table-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
  }

  :deep(.el-card__header) {
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #e8ecf1;
    background: #f8fafc;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1rem;
      font-weight: 600;
      color: #1f2937;

      i {
        color: #667eea;
      }
    }

    .header-search {
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .search-input {
        width: 280px;
      }
    }
  }
}

// 数据表格
.data-table {
  :deep(th.el-table__cell) {
    background-color: #f9fafb;
    font-weight: 600;
    color: #374151;
  }

  :deep(.el-table__row) {
    transition: background-color 0.2s;
  }
}

// 色觉类型样式
.vision-normal {
  color: #22c55e;
  font-weight: 600;
}

.vision-abnormal {
  color: #ef4444;
  font-weight: 600;
}

// 弹窗表单
.test-form {
  .form-select,
  .form-date {
    width: 100%;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

// 响应式适配
@media (max-width: 1200px) {
  .stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
    transform: translateY(-2px);
  }
}
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
    padding: 1rem;

    h3 {
      font-size: 1.25rem;
    }
  }

  .cnas-alert {
    margin: 0.75rem 1rem 0 1rem;
  }

  .content-wrapper {
    padding: 1rem;
  }

  .card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;

    .header-search {
      width: 100%;

      .search-input {
        width: 100%;
      }
    }
  }
}
</style>
