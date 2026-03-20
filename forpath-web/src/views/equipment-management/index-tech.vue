<template>
  <TechPageLayout
    title="设备管理"
    subtitle="CNAS-CL02:2023 Clause 6.4 - 设备校准、维护与性能验证"
    :icon="Tools"
    show-back
    show-add
    add-text="新增设备"
    @back="$router.back()"
    @add="openAddModal"
    :clause="{
      code: '6.4 设备',
      title: '设备应定期校准、维护，确保检测结果的准确性。需建立设备台账、校准计划和维护记录',
      docs: '设备管理程序、校准管理程序、维护保养程序'
    }"
  >
    <!-- 统计卡片区域 -->
    <el-row :gutter="12" class="mb-4">
      <el-col :span="4">
        <TechStatCard 
          :value="statistics.total" 
          label="设备总数" 
          type="primary"
          clickable
          @click="filterByStatus('')"
        />
      </el-col>
      <el-col :span="4">
        <TechStatCard 
          :value="statistics.normal" 
          label="正常运行" 
          type="success"
          trend="正常"
          :trend-up="true"
          clickable
          @click="filterByStatus('IN_USE')"
        />
      </el-col>
      <el-col :span="4">
        <TechStatCard 
          :value="statistics.maintenance" 
          label="维护中" 
          type="warning"
          clickable
          @click="filterByStatus('MAINTENANCE')"
        />
      </el-col>
      <el-col :span="4">
        <TechStatCard 
          :value="statistics.calibrationDue" 
          label="校准到期" 
          type="danger"
          clickable
          @click="filterByStatus('CALIBRATION_DUE')"
        />
      </el-col>
      <el-col :span="4">
        <TechStatCard 
          :value="statistics.calibration" 
          label="校准中" 
          type="info"
          clickable
          @click="filterByStatus('CALIBRATION')"
        />
      </el-col>
      <el-col :span="4">
        <TechStatCard 
          :value="statistics.retired" 
          label="已报废" 
          type="secondary"
          clickable
          @click="filterByStatus('RETIRED')"
        />
      </el-col>
    </el-row>

    <!-- 主内容面板 -->
    <div class="tech-panel">
      <!-- 标签页头部 -->
      <div class="panel-header">
        <div class="panel-tabs">
          <el-tabs v-model="activeTab" class="tech-tabs" @tab-change="handleTabChange">
            <el-tab-pane name="list">
              <template #label>
                <span><el-icon><List /></el-icon> 设备台账</span>
              </template>
            </el-tab-pane>
            <el-tab-pane name="calibration">
              <template #label>
                <span><el-icon><Timer /></el-icon> 校准计划</span>
              </template>
            </el-tab-pane>
            <el-tab-pane name="maintenance">
              <template #label>
                <span><el-icon><Tools /></el-icon> 维护记录</span>
              </template>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
      
      <!-- 面板内容 -->
      <div class="panel-body">
        <!-- 过滤器区域 -->
        <div class="tech-filter-section">
          <el-row :gutter="12" class="tech-form">
            <el-col :span="6">
              <el-input
                v-model="searchForm.keyword"
                placeholder="搜索设备名称/型号/编号..."
                clearable
                @keyup.enter="searchEquipment"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
              </el-input>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="searchEquipment">
                <el-option label="全部状态" value="" />
                <el-option label="在用" value="IN_USE" />
                <el-option label="维修" value="MAINTENANCE" />
                <el-option label="校准" value="CALIBRATION" />
                <el-option label="报废" value="RETIRED" />
                <el-option label="闲置" value="STORED" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchForm.category" placeholder="全部分类" clearable @change="searchEquipment">
                <el-option label="全部分类" value="" />
                <el-option label="显微镜" value="MICROSCOPE" />
                <el-option label="组织处理设备" value="PROCESSOR" />
                <el-option label="包埋设备" value="EMBEDDING" />
                <el-option label="切片设备" value="MICROTOME" />
                <el-option label="染色设备" value="STAINER" />
                <el-option label="封片设备" value="COVERSLIPPER" />
                <el-option label="免疫组化设备" value="IHC" />
                <el-option label="分子病理设备" value="MOLECULAR" />
                <el-option label="成像系统" value="IMAGING" />
                <el-option label="图像分析系统" value="ANALYZER" />
                <el-option label="存储设备" value="STORAGE" />
                <el-option label="其他设备" value="OTHER" />
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-select v-model="searchForm.location" placeholder="全部位置" clearable @change="searchEquipment">
                <el-option label="全部位置" value="" />
                <el-option label="病理技术室" value="病理技术室" />
                <el-option label="病理诊断中心" value="病理诊断中心" />
                <el-option label="免疫组化中心" value="免疫组化中心" />
                <el-option label="分子病理中心" value="分子病理中心" />
                <el-option label="细胞病理中心" value="细胞病理中心" />
              </el-select>
            </el-col>
            <el-col :span="6" class="text-end">
              <el-dropdown>
                <el-button class="tech-btn">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="exportEquipment">
                      <el-icon><DocumentChecked /></el-icon> 导出设备台账
                    </el-dropdown-item>
                    <el-dropdown-item @click="exportReport">
                      <el-icon><TrendCharts /></el-icon> 导出统计报表
                    </el-dropdown-item>
                    <el-dropdown-item divided @click="downloadTemplate">
                      <el-icon><Download /></el-icon> 下载导入模板
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </el-col>
          </el-row>
        </div>

        <!-- 数据表格 -->
        <div class="tech-table">
          <el-table :data="equipmentList" v-loading="loading" stripe>
            <el-table-column prop="asset_code" label="资产编号" min-width="120" />
            <el-table-column prop="name" label="设备名称" min-width="150">
              <template #default="{ row }">
                <strong style="color: #fff;">{{ row.name }}</strong>
              </template>
            </el-table-column>
            <el-table-column prop="equipment_category" label="分类" min-width="120">
              <template #default="{ row }">
                <span class="category-badge">{{ categoryLabels[row.equipment_category] || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="model" label="型号" min-width="120" />
            <el-table-column prop="location" label="位置" min-width="120" />
            <el-table-column prop="responsible_person" label="责任人" min-width="100" />
            <el-table-column prop="status" label="状态" min-width="100">
              <template #default="{ row }">
                <span :class="['status-badge', `status-${row.status}`]">
                  {{ statusLabels[row.status] }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="nextCalibrationDate" label="下次校准" min-width="120">
              <template #default="{ row }">
                <span v-if="row.nextCalibrationDate" :class="{ 'text-danger': isCalibrationAlert(row.nextCalibrationDate) }">
                  <el-icon v-if="isCalibrationAlert(row.nextCalibrationDate)"><Warning /></el-icon>
                  {{ row.nextCalibrationDate }}
                </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" min-width="200">
              <template #default="{ row }">
                <el-button size="small" class="tech-btn" @click="viewEquipmentDetail(row)">查看</el-button>
                <el-button size="small" class="tech-btn" style="color: #10b981; border-color: rgba(16, 185, 129, 0.3);" @click="openEditModal(row)">编辑</el-button>
                <el-button size="small" class="tech-btn" style="color: #ef4444; border-color: rgba(239, 68, 68, 0.3);" @click="deleteEquipment(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div class="tech-pagination mt-4">
          <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
          />
        </div>
      </div>
    </div>
  </TechPageLayout>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Tools,
  List,
  Timer,
  Search,
  Download,
  DocumentChecked,
  TrendCharts,
  Warning,
  ArrowLeft,
  Plus
} from '@element-plus/icons-vue'
import { TechPageLayout, TechStatCard } from '@/components/TechLayout'

const router = useRouter()

// 统计数据
const statistics = reactive({
  total: 156,
  normal: 128,
  maintenance: 8,
  calibrationDue: 5,
  calibration: 12,
  retired: 3
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  category: '',
  location: ''
})

// 当前标签页
const activeTab = ref('list')

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 156
})

// 加载状态
const loading = ref(false)

// 设备列表
const equipmentList = ref([])

// 状态标签
const statusLabels: Record<string, string> = {
  IN_USE: '在用',
  MAINTENANCE: '维修中',
  CALIBRATION: '校准中',
  RETIRED: '已报废',
  STORED: '闲置'
}

// 分类标签
const categoryLabels: Record<string, string> = {
  MICROSCOPE: '显微镜',
  PROCESSOR: '组织处理设备',
  EMBEDDING: '包埋设备',
  MICROTOME: '切片设备',
  STAINER: '染色设备',
  COVERSLIPPER: '封片设备',
  IHC: '免疫组化设备',
  MOLECULAR: '分子病理设备',
  IMAGING: '成像系统',
  ANALYZER: '图像分析系统',
  STORAGE: '存储设备',
  OTHER: '其他设备'
}

// 搜索设备
const searchEquipment = () => {
  loading.value = true
  // 模拟API调用
  setTimeout(() => {
    loading.value = false
    loadData()
  }, 300)
}

// 按状态筛选
const filterByStatus = (status: string) => {
  searchForm.status = status
  searchEquipment()
}

// 标签页切换
const handleTabChange = (tab: string) => {
  console.log('切换到标签页:', tab)
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  searchEquipment()
}

// 页码变化
const handlePageChange = (page: number) => {
  pagination.page = page
  searchEquipment()
}

// 加载数据
const loadData = () => {
  // 模拟数据
  equipmentList.value = Array.from({ length: 10 }, (_, i) => ({
    id: i + 1,
    asset_code: `EQ${String(i + 1).padStart(4, '0')}`,
    name: ['显微镜', '组织处理仪', '包埋机', '切片机', '染色机'][i % 5],
    equipment_category: ['MICROSCOPE', 'PROCESSOR', 'EMBEDDING', 'MICROTOME', 'STAINER'][i % 5],
    model: `Model-${String.fromCharCode(65 + i)}100`,
    location: ['病理技术室', '病理诊断中心', '免疫组化中心'][i % 3],
    responsible_person: ['张医生', '李医生', '王医生'][i % 3],
    status: ['IN_USE', 'MAINTENANCE', 'CALIBRATION', 'RETIRED'][i % 4],
    nextCalibrationDate: i % 3 === 0 ? '2024-03-15' : '2024-06-30'
  }))
}

// 打开新增模态框
const openAddModal = () => {
  ElMessage.info('打开新增设备模态框')
}

// 查看设备详情
const viewEquipmentDetail = (row: any) => {
  router.push(`/equipment/${row.id}`)
}

// 打开编辑模态框
const openEditModal = (row: any) => {
  ElMessage.info(`编辑设备: ${row.name}`)
}

// 删除设备
const deleteEquipment = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除设备 "${row.name}" 吗？`,
    '确认删除',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success('删除成功')
  })
}

// 导出设备台账
const exportEquipment = () => {
  ElMessage.success('设备台账导出成功')
}

// 导出统计报表
const exportReport = () => {
  ElMessage.success('统计报表导出成功')
}

// 下载导入模板
const downloadTemplate = () => {
  ElMessage.success('导入模板下载成功')
}

// 检查校准提醒
const isCalibrationAlert = (date: string) => {
  const target = new Date(date)
  const now = new Date()
  const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  return diffDays <= 30
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
@use "@/styles/tech-theme.scss" as *;

// 面板头部标签
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 1.25rem;
  border-bottom: 1px solid $tech-border;
}

// 文本对齐
.text-end {
  text-align: right;
}

.mt-4 {
  margin-top: 1rem;
}

// 状态徽章
.status-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  
  &.status-IN_USE {
    background: rgba(16, 185, 129, 0.15);
    color: #34d399;
    border: 1px solid rgba(16, 185, 129, 0.3);
  }
  
  &.status-MAINTENANCE {
    background: rgba(245, 158, 11, 0.15);
    color: #fbbf24;
    border: 1px solid rgba(245, 158, 11, 0.3);
  }
  
  &.status-CALIBRATION {
    background: rgba(6, 182, 212, 0.15);
    color: #22d3ee;
    border: 1px solid rgba(6, 182, 212, 0.3);
  }
  
  &.status-RETIRED {
    background: rgba(107, 114, 128, 0.15);
    color: #9ca3af;
    border: 1px solid rgba(107, 114, 128, 0.3);
  }
  
  &.status-STORED {
    background: rgba(139, 92, 246, 0.15);
    color: #a78bfa;
    border: 1px solid rgba(139, 92, 246, 0.3);
  }
}

// 分类徽章
.category-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  background: rgba(102, 126, 234, 0.15);
  color: #a5b4fc;
  border: 1px solid rgba(102, 126, 234, 0.3);
}

// 危险文本
.text-danger {
  color: #ff6b6b;
  
  :deep(.el-icon) {
    color: #ef4444;
    margin-right: 4px;
  }
}
</style>
