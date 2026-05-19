<template>
  <div class="equipment-page">
    <!-- 页面头部 -->
    <PageHeader title="设备设施信息收集" subtitle="收集实验室现有设备设施信息，为差距评估提供数据基础">
      <template #actions>
        <el-button plain @click="importEquipment"><el-icon><Upload /></el-icon>批量导入</el-button>
        <el-button type="primary" @click="addEquipment"><el-icon><Plus /></el-icon>添加设备</el-button>
      </template>
    </PageHeader>

    <!-- CNAS条款提示 -->
    <ClauseAlert content="依据 CNAS-CL02:2023 第 6.4 条要求，实验室应配备正确开展检测活动所需的所有设备，并确保设备性能满足要求" />

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6" v-for="item in statsList" :key="item.key">
          <div class="stat-card" :class="item.type">
            <el-icon size="28"><component :is="item.icon" /></el-icon>
            <h3>{{ stats[item.key] }}</h3>
            <span>{{ item.label }}</span>
          </div>
        </el-col>
      </el-row>

      <!-- 设备表格 -->
      <BaseTable :data="equipmentList" :columns="columns" :show-search="false" :show-toolbar="false"
        @edit="editEquipment" @delete="deleteEquipment">
        <template #category="{ row }">
          <el-tag :type="getCategoryType(row.category)" size="small">{{ categoryMap[row.category] || row.category }}</el-tag>
        </template>
        <template #status="{ row }">
          <span class="status-dot" :class="row.status"></span>{{ statusMap[row.status] }}
        </template>
        <template #calibration="{ row }">
          <el-tag :type="getCalibrationType(row)" size="small">{{ getCalibrationText(row) }}</el-tag>
        </template>
      </BaseTable>

      <!-- 差距预览 -->
      <el-alert type="warning" :closable="false" class="gap-alert">
        <template #title><el-icon><WarningFilled /></el-icon>设备设施差距预览（将自动生成到差距评估中）</template>
        <ul>
          <li>2台设备校准过期（切片机、显微镜），需要立即重新校准</li>
          <li>1台设备（老旧切片机）状态为"待报废"，需要更新设备</li>
          <li>缺少1台冰冻切片机，无法满足术中快速诊断需求</li>
          <li>缺少温湿度监控系统，需要安装实验室环境监控设备</li>
        </ul>
      </el-alert>

      <!-- 导航 -->
      <div class="page-nav">
        <el-button @click="goBack"><el-icon><ArrowLeft /></el-icon>返回</el-button>
        <el-button type="primary" @click="goNext">下一步<el-icon><ArrowRight /></el-icon></el-button>
      </div>
    </div>

    <!-- 设备表单弹窗 -->
    <el-dialog v-model="dialogVisible" :title="currentId ? '编辑设备' : '添加设备'" width="700px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="设备名称" prop="name"><el-input v-model="form.name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="设备型号"><el-input v-model="form.model" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="设备编号" prop="equipmentNo"><el-input v-model="form.equipmentNo" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="分类">
            <el-select v-model="form.category" style="width:100%">
              <el-option v-for="(label, val) in categoryMap" :key="val" :label="label" :value="val" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="制造商"><el-input v-model="form.manufacturer" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="状态">
            <el-select v-model="form.status" style="width:100%">
              <el-option v-for="(label, val) in statusMap" :key="val" :label="label" :value="val" />
            </el-select>
          </el-form-item></el-col>
          <el-col :span="12"><el-form-item label="上次校准"><el-date-picker v-model="form.lastCalibrationDate" style="width:100%" value-format="YYYY-MM-DD" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="下次校准"><el-date-picker v-model="form.nextCalibrationDate" style="width:100%" value-format="YYYY-MM-DD" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="备注"><el-input v-model="form.remarks" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEquipment">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Plus, Upload, ArrowLeft, ArrowRight, WarningFilled, Cpu, CircleCheck, Warning, CircleClose } from '@element-plus/icons-vue'
import PageHeader from '@/components/PageHeader/index.vue'
import ClauseAlert from '@/components/ClauseAlert/index.vue'
import BaseTable from '@/components/BaseTable/index.vue'
import { equipmentApi } from '@/views/equipment-management/api/equipment'

const route = useRoute(), router = useRouter()
const projectId = ref('')

// 数据
const equipmentList = ref<any[]>([])
const dialogVisible = ref(false)
const currentId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const form = reactive({ name: '', model: '', equipmentNo: '', category: '', manufacturer: '', status: 'normal', lastCalibrationDate: '', nextCalibrationDate: '', remarks: '' })
const rules: FormRules = { name: [{ required: true, message: '请输入设备名称', trigger: 'blur' }], equipmentNo: [{ required: true, message: '请输入设备编号', trigger: 'blur' }] }

// 映射
const categoryMap: Record<string, string> = { '取材': '取材设备', '制片': '制片设备', '染色': '染色设备', '显微镜': '显微镜', '免疫组化': '免疫组化', '分子病理': '分子病理', '其他': '其他' }
const statusMap: Record<string, string> = { normal: '正常', maintenance: '维修中', scrap: '待报废', standby: '停用' }

// 统计
const statsList = [
  { key: 'total', label: '设备总数', type: 'primary', icon: Cpu },
  { key: 'normal', label: '状态正常', type: 'success', icon: CircleCheck },
  { key: 'expired', label: '校准过期', type: 'warning', icon: Warning },
  { key: 'abnormal', label: '待报废/维修', type: 'danger', icon: CircleClose }
]
const stats = computed(() => {
  const total = equipmentList.value.length
  const normal = equipmentList.value.filter(e => e.status === 'normal').length
  const expired = equipmentList.value.filter(e => e.nextCalibrationDate && new Date(e.nextCalibrationDate) < new Date()).length
  const abnormal = equipmentList.value.filter(e => e.status === 'maintenance' || e.status === 'scrap').length
  return { total, normal, expired, abnormal }
})

// 表格列
const columns = [
  { prop: 'equipmentNo', label: '设备编号', width: 120 },
  { prop: 'name', label: '设备名称', minWidth: 150 },
  { prop: 'model', label: '型号', width: 120 },
  { prop: 'category', label: '分类', width: 100, slot: 'category' },
  { prop: 'manufacturer', label: '制造商', width: 120 },
  { prop: 'status', label: '状态', width: 100, slot: 'status' },
  { prop: 'nextCalibrationDate', label: '下次校准', width: 120, slot: 'calibration' }
]

// 方法
const getCategoryType = (cat: string) => ({ '取材': 'success', '制片': 'info', '染色': 'success', '显微镜': 'info', '免疫组化': 'warning', '分子病理': 'danger' }[cat] || 'info')
const getCalibrationType = (e: any) => {
  if (!e.nextCalibrationDate) return 'info'
  const days = (new Date(e.nextCalibrationDate).getTime() - Date.now()) / 86400000
  return days < 0 ? 'danger' : days < 30 ? 'warning' : 'success'
}
const getCalibrationText = (e: any) => {
  if (!e.nextCalibrationDate) return '未校准'
  const days = (new Date(e.nextCalibrationDate).getTime() - Date.now()) / 86400000
  return days < 0 ? '已过期' : days < 30 ? `剩${Math.floor(days)}天` : '校准有效'
}

const loadData = async () => {
  try {
    const list = await equipmentApi.getList()
    // 转换后端数据格式到前端格式
    equipmentList.value = list.map((item: any) => ({
      id: item.id,
      name: item.name,
      model: item.model || '',
      equipmentNo: item.asset_code || item.code || '',
      category: mapCategory(item.equipment_category || item.category || '其他'),
      manufacturer: item.manufacturer || '',
      status: mapStatus(item.status),
      lastCalibrationDate: '',
      nextCalibrationDate: item.nextCalibrationDate || ''
    }))
  } catch (e) {
    console.error('加载设备列表失败:', e)
    ElMessage.error('加载设备列表失败')
  }
}

// 后端分类 -> 前端分类映射
const mapCategory = (category: string): string => {
  const map: Record<string, string> = {
    '取材': '取材',
    '制片': '制片',
    '染色': '染色',
    '显微镜': '显微镜',
    '免疫组化': '免疫组化',
    '分子病理': '分子病理',
    'EQUIPMENT': '其他'
  }
  return map[category] || '其他'
}

// 后端状态 -> 前端状态映射
const mapStatus = (status: string): string => {
  const map: Record<string, string> = {
    'IN_USE': 'normal',
    'normal': 'normal',
    'MAINTENANCE': 'maintenance',
    'maintenance': 'maintenance',
    'RETIRED': 'scrap',
    'scrap': 'scrap',
    'CALIBRATION': 'standby',
    'standby': 'standby'
  }
  return map[status] || 'normal'
}

// 前端状态 -> 后端状态映射
const toBackendStatus = (status: string): string => {
  const map: Record<string, string> = {
    'normal': 'IN_USE',
    'maintenance': 'MAINTENANCE',
    'scrap': 'RETIRED',
    'standby': 'CALIBRATION'
  }
  return map[status] || 'IN_USE'
}

const addEquipment = () => { currentId.value = null; Object.assign(form, { name: '', model: '', equipmentNo: '', category: '', manufacturer: '', status: 'normal', lastCalibrationDate: '', nextCalibrationDate: '', remarks: '' }); dialogVisible.value = true }
const editEquipment = (row: any) => { currentId.value = row.id; Object.assign(form, row); dialogVisible.value = true }
const deleteEquipment = async (row: any) => {
  try { 
    await ElMessageBox.confirm('确定删除该设备？', '提示', { type: 'warning' }); 
    await equipmentApi.delete(row.id);
    await loadData();
    ElMessage.success('删除成功') 
  } catch { }
}
const saveEquipment = async () => {
  if (!await formRef.value?.validate(() => true)) return
  try {
    const data = {
      id: currentId.value || undefined,
      asset_code: form.equipmentNo,
      name: form.name,
      model: form.model,
      manufacturer: form.manufacturer,
      equipment_category: 'EQUIPMENT',
      status: toBackendStatus(form.status),
      nextCalibrationDate: form.nextCalibrationDate,
      location: '',
      responsible_person: '',
      calibration_cycle: 12,
      maintenance_cycle: 6,
      technical_params: form.remarks || ''
    }
    await equipmentApi.save(data)
    await loadData()
    dialogVisible.value = false
    ElMessage.success('保存成功')
  } catch (e) {
    console.error('保存设备失败:', e)
    ElMessage.error('保存失败')
  }
}
const importEquipment = () => ElMessage.info('批量导入功能开发中，支持Excel模板导入')
const goBack = () => router.push(`/iso15189/resource-collection?projectId=${projectId.value}`)
const goNext = () => router.push(`/iso15189/facility-collection?projectId=${projectId.value}`)

onMounted(() => { const pid = route.query.projectId as string; if (!pid) { ElMessage.warning('请先选择评估项目'); router.push('/iso15189/resource-collection'); return } projectId.value = pid; loadData() })
</script>

<style scoped lang="scss">
.equipment-page { min-height: 100vh; background: #f5f8fa; }
.page-content { padding: 24px; }
.stats-row { margin-bottom: 20px; }
.stat-card { background: white; border-radius: 12px; padding: 20px; text-align: center; border: 1px solid #e8ecf1;
  h3 { margin: 10px 0; font-size: 28px; font-weight: 700; }
  span { font-size: 13px; color: #78909c; }
  &.primary { border-top: 4px solid #1e88e5; h3, .el-icon { color: #1e88e5; } }
  &.success { border-top: 4px solid #43a047; h3, .el-icon { color: #43a047; } }
  &.warning { border-top: 4px solid #fb8c00; h3, .el-icon { color: #fb8c00; } }
  &.danger { border-top: 4px solid #e53935; h3, .el-icon { color: #e53935; } }
}
.status-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px;
  &.normal { background: #43a047; }
  &.maintenance { background: #fb8c00; }
  &.scrap { background: #e53935; }
  &.standby { background: #1e88e5; }
}
.gap-alert { margin: 20px 0; 
  ul { margin: 8px 0 0; padding-left: 20px; }
  li { font-size: 13px; margin: 4px 0; }
}
.page-nav { display: flex; justify-content: space-between; margin-top: 20px; }
</style>
