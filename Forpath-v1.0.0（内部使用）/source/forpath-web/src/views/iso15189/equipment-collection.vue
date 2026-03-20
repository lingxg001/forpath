<template>
  <div class="equipment-collection-page">
    <!-- 渐变头部 -->
    <div class="page-header-gradient">
      <div class="header-content">
        <div class="header-title">
          <el-icon size="20"><Tools /></el-icon>
          <span>设备设施信息收集</span>
        </div>
        <p class="header-subtitle">收集实验室现有设备设施信息，为差距评估提供数据基础</p>
      </div>
      <div class="header-actions">
        <el-button plain @click="importEquipment">
          <el-icon><Upload /></el-icon>批量导入
        </el-button>
        <el-button type="primary" @click="addEquipment">
          <el-icon><Plus /></el-icon>添加设备
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-tips">
      <el-icon size="16"><InfoFilled /></el-icon>
      <span>依据 CNAS-CL02:2023 第 6.4 条要求，实验室应配备正确开展检测活动所需的所有设备，并确保设备性能满足要求</span>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <div class="stats-row">
        <div class="stats-card total">
          <el-icon size="28"><Cpu /></el-icon>
          <h3>{{ stats.total }}</h3>
          <span class="stats-label">设备总数</span>
        </div>
        <div class="stats-card normal">
          <el-icon size="28"><CircleCheck /></el-icon>
          <h3>{{ stats.normal }}</h3>
          <span class="stats-label">状态正常</span>
        </div>
        <div class="stats-card warning">
          <el-icon size="28"><Warning /></el-icon>
          <h3>{{ stats.expired }}</h3>
          <span class="stats-label">校准过期</span>
        </div>
        <div class="stats-card danger">
          <el-icon size="28"><CircleClose /></el-icon>
          <h3>{{ stats.scrap + stats.maintenance }}</h3>
          <span class="stats-label">待报废/维修</span>
        </div>
      </div>

      <!-- 分类筛选 -->
      <div class="category-filter">
        <el-button
          v-for="cat in categoryList"
          :key="cat.value"
          :type="currentCategory === cat.value ? 'primary' : 'default'"
          round
          size="small"
          @click="filterByCategory(cat.value)"
        >
          {{ cat.label }} ({{ cat.count }})
        </el-button>
      </div>

      <!-- 设备卡片网格 -->
      <div class="equipment-grid">
        <el-row :gutter="16">
          <el-col
            v-for="equipment in filteredEquipmentList"
            :key="equipment.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <div class="equipment-card">
              <div class="equipment-card-header">
                <el-tag :type="getCategoryTagType(equipment.category)" size="small">
                  {{ categoryMap[equipment.category] || equipment.category }}
                </el-tag>
                <el-dropdown trigger="click" @command="handleCommand($event, equipment.id)">
                  <el-button link size="small">
                    <el-icon><More /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="edit">
                        <el-icon><Edit /></el-icon>编辑
                      </el-dropdown-item>
                      <el-dropdown-item command="delete" divided class="danger-item">
                        <el-icon><Delete /></el-icon>删除
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
              <div class="equipment-card-body">
                <h6 class="equipment-name">{{ equipment.name }}</h6>
                <p class="equipment-model">{{ equipment.model || '-' }}</p>
                <div class="equipment-no">
                  <span class="text-muted">编号: {{ equipment.equipmentNo }}</span>
                </div>
              </div>
              <div class="equipment-card-footer">
                <span class="equipment-status">
                  <span class="status-dot" :class="getStatusClass(equipment.status)"></span>
                  {{ getStatusText(equipment.status) }}
                </span>
                <el-tag :type="getCalibrationTagType(equipment)" size="small">
                  {{ getCalibrationText(equipment) }}
                </el-tag>
              </div>
            </div>
          </el-col>
          
          <!-- 添加设备卡片 -->
          <el-col :xs="24" :sm="12" :md="8" :lg="6">
            <div class="equipment-card add-card" @click="addEquipment">
              <div class="add-card-content">
                <el-icon size="40"><Plus /></el-icon>
                <p>添加设备</p>
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <!-- 差距预览警告框 -->
      <div class="gap-alert">
        <div class="gap-alert-title">
          <el-icon size="16" color="#ff6f00"><WarningFilled /></el-icon>
          <span>设备设施差距预览（将自动生成到差距评估中）</span>
        </div>
        <el-row :gutter="20" class="gap-alert-content">
          <el-col :span="12">
            <ul>
              <li>2台设备校准过期（切片机、显微镜），需要立即重新校准</li>
              <li>1台设备（老旧切片机）状态为"待报废"，需要更新设备</li>
              <li>缺少1台冰冻切片机，无法满足术中快速诊断需求</li>
            </ul>
          </el-col>
          <el-col :span="12">
            <ul>
              <li>1台全自动染色机维护记录不完整，需要补充</li>
              <li>缺少温湿度监控系统，需要安装实验室环境监控设备</li>
              <li>生物安全柜未进行年度性能验证</li>
            </ul>
          </el-col>
        </el-row>
      </div>

      <!-- 导航按钮 -->
      <div class="page-navigation">
        <el-button @click="goBack">
          <el-icon><ArrowLeft /></el-icon>返回资源收集
        </el-button>
        <el-button type="primary" @click="goNext">
          下一步：场地环境<el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
    </div>

    <!-- 添加/编辑设备对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="currentEquipmentId ? '编辑设备信息' : '添加设备信息'"
      width="800px"
      destroy-on-close
    >
      <el-form
        ref="equipmentFormRef"
        :model="equipmentForm"
        :rules="formRules"
        label-width="120px"
        class="equipment-form"
      >
        <!-- 基本信息 -->
        <div class="form-section">
          <div class="section-title">基本信息</div>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="设备名称" prop="name">
                <el-input v-model="equipmentForm.name" placeholder="如：全自动组织脱水机" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="设备型号">
                <el-input v-model="equipmentForm.model" placeholder="如：Leica ASP300" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="设备编号" prop="equipmentNo">
                <el-input v-model="equipmentForm.equipmentNo" placeholder="如：EQ-2024-001" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="设备分类">
                <el-select v-model="equipmentForm.category" placeholder="请选择" style="width: 100%">
                  <el-option label="取材设备" value="取材" />
                  <el-option label="制片设备" value="制片" />
                  <el-option label="染色设备" value="染色" />
                  <el-option label="显微镜" value="显微镜" />
                  <el-option label="免疫组化设备" value="免疫组化" />
                  <el-option label="分子病理设备" value="分子病理" />
                  <el-option label="其他" value="其他" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="制造商">
                <el-input v-model="equipmentForm.manufacturer" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="购买日期">
                <el-date-picker
                  v-model="equipmentForm.purchaseDate"
                  type="date"
                  placeholder="选择日期"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="使用科室">
                <el-input v-model="equipmentForm.department" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="设备状态">
                <el-select v-model="equipmentForm.status" placeholder="请选择" style="width: 100%">
                  <el-option label="正常" value="normal" />
                  <el-option label="维修中" value="maintenance" />
                  <el-option label="待报废" value="scrap" />
                  <el-option label="停用" value="standby" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item>
                <el-checkbox v-model="equipmentForm.isKeyEquipment">
                  关键设备（影响检测质量）
                </el-checkbox>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 校准信息 -->
        <div class="form-section">
          <div class="section-title">校准信息</div>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="校准机构">
                <el-input v-model="equipmentForm.calibrationOrg" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="校准证书编号">
                <el-input v-model="equipmentForm.calibrationCertNo" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="上次校准日期">
                <el-date-picker
                  v-model="equipmentForm.lastCalibrationDate"
                  type="date"
                  placeholder="选择日期"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="下次校准日期">
                <el-date-picker
                  v-model="equipmentForm.nextCalibrationDate"
                  type="date"
                  placeholder="选择日期"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 维护信息 -->
        <div class="form-section">
          <div class="section-title">维护信息</div>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="维护周期">
                <el-select v-model="equipmentForm.maintenanceCycle" placeholder="请选择" style="width: 100%">
                  <el-option label="每日" value="daily" />
                  <el-option label="每周" value="weekly" />
                  <el-option label="每月" value="monthly" />
                  <el-option label="每季" value="quarterly" />
                  <el-option label="每年" value="yearly" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="上次维护日期">
                <el-date-picker
                  v-model="equipmentForm.lastMaintenanceDate"
                  type="date"
                  placeholder="选择日期"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 性能验证 -->
        <div class="form-section">
          <div class="section-title">性能验证</div>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="性能验证状态">
                <el-select v-model="equipmentForm.performanceVerification" placeholder="请选择" style="width: 100%">
                  <el-option label="已完成" value="yes" />
                  <el-option label="未完成" value="no" />
                  <el-option label="不适用" value="na" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="验证日期">
                <el-date-picker
                  v-model="equipmentForm.verificationDate"
                  type="date"
                  placeholder="选择日期"
                  style="width: 100%"
                  value-format="YYYY-MM-DD"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <!-- 备注 -->
        <el-form-item label="备注">
          <el-input
            v-model="equipmentForm.remarks"
            type="textarea"
            :rows="2"
            placeholder="其他需要说明的信息..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveEquipment">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { ArrowLeft, Plus, Edit, Delete } from '@element-plus/icons-vue'

// 路由
const route = useRoute()
const router = useRouter()
const projectId = ref<string>('')

// MOCK 模式配置
const USE_MOCK = true

// 设备列表数据
const equipmentList = ref<EquipmentItem[]>([])
const currentCategory = ref<string>('all')
const currentEquipmentId = ref<number | null>(null)

// 对话框控制
const dialogVisible = ref(false)
const equipmentFormRef = ref<FormInstance>()

// 设备表单数据
const equipmentForm = reactive<EquipmentForm>({
  name: '',
  model: '',
  equipmentNo: '',
  category: '',
  manufacturer: '',
  purchaseDate: '',
  department: '病理科',
  status: 'normal',
  isKeyEquipment: false,
  calibrationOrg: '',
  calibrationCertNo: '',
  lastCalibrationDate: '',
  nextCalibrationDate: '',
  maintenanceCycle: '',
  lastMaintenanceDate: '',
  performanceVerification: '',
  verificationDate: '',
  remarks: ''
})

// 表单验证规则
const formRules: FormRules = {
  name: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  equipmentNo: [{ required: true, message: '请输入设备编号', trigger: 'blur' }]
}

// 分类映射
const categoryMap: Record<string, string> = {
  '取材': '取材设备',
  '制片': '制片设备',
  '染色': '染色设备',
  '显微镜': '显微镜',
  '免疫组化': '免疫组化',
  '分子病理': '分子病理',
  '其他': '其他'
}

// 分类列表（含统计）
const categoryList = computed(() => [
  { value: 'all', label: '全部', count: equipmentList.value.length },
  { value: '取材', label: '取材设备', count: equipmentList.value.filter(e => e.category === '取材').length },
  { value: '制片', label: '制片设备', count: equipmentList.value.filter(e => e.category === '制片').length },
  { value: '染色', label: '染色设备', count: equipmentList.value.filter(e => e.category === '染色').length },
  { value: '显微镜', label: '显微镜', count: equipmentList.value.filter(e => e.category === '显微镜').length },
  { value: '其他', label: '其他设备', count: equipmentList.value.filter(e => e.category === '其他').length }
])

// 统计数据
const stats = computed(() => {
  const total = equipmentList.value.length
  const normal = equipmentList.value.filter(e => e.status === 'normal').length
  const maintenance = equipmentList.value.filter(e => e.status === 'maintenance').length
  const scrap = equipmentList.value.filter(e => e.status === 'scrap').length
  const expired = equipmentList.value.filter(e => {
    if (!e.nextCalibrationDate) return false
    return new Date(e.nextCalibrationDate) < new Date()
  }).length
  return { total, normal, maintenance, scrap, expired }
})

// 筛选后的设备列表
const filteredEquipmentList = computed(() => {
  if (currentCategory.value === 'all') {
    return equipmentList.value
  }
  return equipmentList.value.filter(e => e.category === currentCategory.value)
})

// 初始化数据
onMounted(() => {
  const pid = route.query.projectId as string
  if (!pid) {
    ElMessage.warning('请先选择评估项目')
    router.push('/iso15189/resource-collection')
    return
  }
  projectId.value = pid
  loadEquipmentList()
})

// 加载设备列表
const loadEquipmentList = async () => {
  if (USE_MOCK) {
    // 从localStorage读取模拟数据
    const mockData = localStorage.getItem('mockEquipmentList')
    if (mockData) {
      equipmentList.value = JSON.parse(mockData)
    } else {
      // 初始化模拟数据
      equipmentList.value = [
        {
          id: 1,
          name: '全自动组织脱水机',
          model: 'Leica ASP300',
          equipmentNo: 'EQ-2020-001',
          category: '制片',
          status: 'normal',
          nextCalibrationDate: '2025-12-31'
        },
        {
          id: 2,
          name: '石蜡包埋机',
          model: 'Leica EG1160',
          equipmentNo: 'EQ-2020-002',
          category: '制片',
          status: 'normal',
          nextCalibrationDate: '2024-12-15'
        },
        {
          id: 3,
          name: '轮转式切片机',
          model: 'Leica RM2235',
          equipmentNo: 'EQ-2020-003',
          category: '制片',
          status: 'normal',
          nextCalibrationDate: '2024-01-01'
        },
        {
          id: 4,
          name: '全自动染色机',
          model: 'Sakura Tissue-Tek',
          equipmentNo: 'EQ-2020-004',
          category: '染色',
          status: 'normal',
          nextCalibrationDate: '2025-06-30'
        },
        {
          id: 5,
          name: '五人共览显微镜',
          model: 'Olympus BX53',
          equipmentNo: 'EQ-2020-005',
          category: '显微镜',
          status: 'normal',
          nextCalibrationDate: '2025-09-30'
        }
      ]
      localStorage.setItem('mockEquipmentList', JSON.stringify(equipmentList.value))
    }
    return
  }

  try {
    const response = await fetch(`/api/assessment/projects/${projectId.value}/equipment`, {
      credentials: 'include'
    })
    if (response.ok) {
      equipmentList.value = await response.json()
    }
  } catch (error) {
    console.error('加载设备列表失败:', error)
    ElMessage.error('加载设备列表失败')
  }
}

// 分类筛选
const filterByCategory = (category: string) => {
  currentCategory.value = category
}

// 获取分类标签类型
const getCategoryTagType = (category: string): string => {
  const typeMap: Record<string, string> = {
    '取材': 'success',
    '制片': 'info',
    '染色': 'success',
    '显微镜': 'info',
    '免疫组化': 'warning',
    '分子病理': 'danger',
    '其他': 'info'
  }
  return typeMap[category] || 'info'
}

// 获取状态样式类
const getStatusClass = (status: string): string => {
  const classMap: Record<string, string> = {
    'normal': 'status-normal',
    'maintenance': 'status-warning',
    'scrap': 'status-danger',
    'standby': 'status-info'
  }
  return classMap[status] || 'status-info'
}

// 获取状态文本
const getStatusText = (status: string): string => {
  const textMap: Record<string, string> = {
    'normal': '正常',
    'maintenance': '维修中',
    'scrap': '待报废',
    'standby': '停用'
  }
  return textMap[status] || '未知'
}

// 获取校准标签类型
const getCalibrationTagType = (equipment: EquipmentItem): string => {
  if (!equipment.nextCalibrationDate) {
    return 'info'
  }
  const nextDate = new Date(equipment.nextCalibrationDate)
  const today = new Date()
  if (nextDate < today) {
    return 'danger'
  }
  const diffDays = (nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  if (diffDays < 30) {
    return 'warning'
  }
  return 'success'
}

// 获取校准文本
const getCalibrationText = (equipment: EquipmentItem): string => {
  if (!equipment.nextCalibrationDate) {
    return '未校准'
  }
  const nextDate = new Date(equipment.nextCalibrationDate)
  const today = new Date()
  if (nextDate < today) {
    return '校准过期'
  }
  const diffDays = (nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  if (diffDays < 30) {
    return '即将过期'
  }
  return '校准有效'
}

// 处理下拉菜单命令
const handleCommand = (command: string, id: number) => {
  if (command === 'edit') {
    editEquipment(id)
  } else if (command === 'delete') {
    deleteEquipment(id)
  }
}

// 添加设备
const addEquipment = () => {
  currentEquipmentId.value = null
  resetForm()
  dialogVisible.value = true
}

// 编辑设备
const editEquipment = (id: number) => {
  currentEquipmentId.value = id
  const equipment = equipmentList.value.find(e => e.id === id)
  if (!equipment) return

  Object.assign(equipmentForm, equipment)
  dialogVisible.value = true
}

// 删除设备
const deleteEquipment = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这台设备吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    if (USE_MOCK) {
      equipmentList.value = equipmentList.value.filter(e => e.id !== id)
      localStorage.setItem('mockEquipmentList', JSON.stringify(equipmentList.value))
      ElMessage.success('删除成功')
      return
    }

    const response = await fetch(`/api/assessment/equipment/${id}`, {
      method: 'DELETE',
      credentials: 'include'
    })
    if (response.ok) {
      ElMessage.success('删除成功')
      await loadEquipmentList()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除设备失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 保存设备
const saveEquipment = async () => {
  if (!equipmentFormRef.value) return
  
  await equipmentFormRef.value.validate(async (valid) => {
    if (!valid) return

    const data = { ...equipmentForm }

    if (USE_MOCK) {
      if (currentEquipmentId.value) {
        // 更新
        const index = equipmentList.value.findIndex(e => e.id === currentEquipmentId.value)
        if (index !== -1) {
          equipmentList.value[index] = { ...equipmentList.value[index], ...data, id: currentEquipmentId.value }
        }
      } else {
        // 新增
        const newId = Math.max(...equipmentList.value.map(e => e.id), 0) + 1
        equipmentList.value.push({ ...data, id: newId })
      }
      localStorage.setItem('mockEquipmentList', JSON.stringify(equipmentList.value))
      dialogVisible.value = false
      ElMessage.success('保存成功')
      return
    }

    try {
      let response
      if (currentEquipmentId.value) {
        response = await fetch(`/api/assessment/equipment/${currentEquipmentId.value}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data)
        })
      } else {
        response = await fetch(`/api/assessment/projects/${projectId.value}/equipment`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data)
        })
      }

      if (response.ok) {
        dialogVisible.value = false
        ElMessage.success('保存成功')
        await loadEquipmentList()
      }
    } catch (error) {
      console.error('保存设备失败:', error)
      ElMessage.error('保存失败')
    }
  })
}

// 批量导入
const importEquipment = () => {
  ElMessage.info('批量导入功能：支持从Excel导入设备清单\n\n模板字段：\n- 设备名称\n- 型号\n- 编号\n- 分类\n- 购买日期\n- 校准日期\n- 维护周期')
}

// 重置表单
const resetForm = () => {
  Object.assign(equipmentForm, {
    name: '',
    model: '',
    equipmentNo: '',
    category: '',
    manufacturer: '',
    purchaseDate: '',
    department: '病理科',
    status: 'normal',
    isKeyEquipment: false,
    calibrationOrg: '',
    calibrationCertNo: '',
    lastCalibrationDate: '',
    nextCalibrationDate: '',
    maintenanceCycle: '',
    lastMaintenanceDate: '',
    performanceVerification: '',
    verificationDate: '',
    remarks: ''
  })
}

// 返回资源收集
const goBack = () => {
  router.push(`/iso15189/resource-collection?projectId=${projectId.value}`)
}

// 下一步：场地环境
const goNext = () => {
  router.push(`/iso15189/facility-collection?projectId=${projectId.value}`)
}

// 类型定义
interface EquipmentItem {
  id: number
  name: string
  model?: string
  equipmentNo: string
  category: string
  manufacturer?: string
  purchaseDate?: string
  department?: string
  status: string
  isKeyEquipment?: boolean
  calibrationOrg?: string
  calibrationCertNo?: string
  lastCalibrationDate?: string
  nextCalibrationDate?: string
  maintenanceCycle?: string
  lastMaintenanceDate?: string
  performanceVerification?: string
  verificationDate?: string
  remarks?: string
}

interface EquipmentForm {
  name: string
  model: string
  equipmentNo: string
  category: string
  manufacturer: string
  purchaseDate: string
  department: string
  status: string
  isKeyEquipment: boolean
  calibrationOrg: string
  calibrationCertNo: string
  lastCalibrationDate: string
  nextCalibrationDate: string
  maintenanceCycle: string
  lastMaintenanceDate: string
  performanceVerification: string
  verificationDate: string
  remarks: string
}
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.equipment-collection-page {
  min-height: 100vh;
  background-color: $cc-bg;
}

// 渐变头部
.page-header-gradient {
  background: $cc-primary;
  border-bottom: 4px solid $cc-accent;
  padding: 24px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;

  .header-content {
    .header-title {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 20px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .header-subtitle {
      font-size: 14px;
      opacity: 0.9;
      margin: 0;
    }
  }

  .header-actions {
    display: flex;
    gap: 12px;

    :deep(.el-button) {
      &.is-plain {
        background: transparent;
        border-color: rgba(255, 255, 255, 0.5);
        color: white;

        &:hover {
      background: rgba(255, 255, 255, 0.9);
      color: $cc-primary;
        }
      }
    }
  }
}

// CNAS条款提示条
.cnas-tips {
  background: white;
  border-radius: 12px;
  border: 1px solid #1890ff;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #096dd9;
  transition: all 0.25s ease;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  .el-icon {
    flex-shrink: 0;
  }
}

// 页面内容
.page-content {
  padding: 24px;
}

// 统计卡片
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 992px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
  }
}

.stats-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  border: 1px solid #e8ecf1;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  &.total {
    border-color: #1e88e5;
    h3 { color: #1e88e5; }
    .el-icon { color: #1e88e5; }
  }

  &.normal {
    border-color: #43a047;
    h3 { color: #43a047; }
    .el-icon { color: #43a047; }
  }

  &.warning {
    border-color: #fb8c00;
    h3 { color: #fb8c00; }
    .el-icon { color: #fb8c00; }
  }

  &.danger {
    border-color: #e53935;
    h3 { color: #e53935; }
    .el-icon { color: #e53935; }
  }

  h3 {
    margin: 10px 0;
    font-weight: 700;
    font-size: 28px;
  }

  .stats-label {
    font-size: 13px;
    color: #78909c;
  }
}

// 分类筛选
.category-filter {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

// 设备网格
.equipment-grid {
  margin-bottom: 24px;

  :deep(.el-row) {
    margin-bottom: 16px;
  }
}

// 设备卡片
.equipment-card {
  background: white;
  border-radius: 10px;
  border: 1px solid #e0e6ed;
  padding: 15px;
  transition: all 0.3s;
  height: 100%;
  display: flex;
  flex-direction: column;

  &:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &.add-card {
    justify-content: center;
    align-items: center;
    cursor: pointer;
    border-style: dashed;
    background: #fafafa;
    min-height: 160px;

    &:hover {
      border-color: #1e88e5;
      background: #f0f7ff;
    }

    .add-card-content {
      text-align: center;
      color: #1e88e5;

      p {
        margin-top: 12px;
        margin-bottom: 0;
        font-size: 14px;
      }
    }
  }
}

.equipment-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.equipment-card-body {
  flex: 1;

  .equipment-name {
    margin: 0 0 6px 0;
    font-size: 15px;
    font-weight: 600;
    color: #303133;
  }

  .equipment-model {
    margin: 0 0 8px 0;
    font-size: 13px;
    color: #909399;
  }

  .equipment-no {
    margin-bottom: 12px;

    .text-muted {
      font-size: 12px;
      color: #909399;
    }
  }
}

.equipment-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.equipment-status {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #606266;
}

.status-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;

  &.status-normal { background: #43a047; }
  &.status-warning { background: #fb8c00; }
  &.status-danger { background: #e53935; }
  &.status-info { background: #1e88e5; }
}

// 差距警告框
.gap-alert {
  background: white;
  border: 1px solid #ff9800;
  padding: 16px 20px;
  border-radius: 12px;
  margin-bottom: 24px;
  transition: all 0.25s ease;

  &:hover {
    border-color: $cc-primary;
    box-shadow: 0 8px 24px rgba(0, 51, 102, 0.1);
    transform: translateY(-2px);
  }

  .gap-alert-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;
    color: #e65100;
    margin-bottom: 12px;
  }

  .gap-alert-content {
    ul {
      margin: 0;
      padding-left: 20px;

      li {
        font-size: 13px;
        color: #666;
        margin-bottom: 6px;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
}

// 页面导航
.page-navigation {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

// 表单样式
.form-section {
  margin-bottom: 20px;

  .section-title {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid #ebeef5;
  }
}

.equipment-form {
  :deep(.el-form-item) {
    margin-bottom: 18px;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

// 下拉菜单危险项
.danger-item {
  color: #f56c6c;
}
</style>
