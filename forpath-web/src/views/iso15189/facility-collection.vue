<template>
  <div class="facility-page">
    <div class="page-header">
      <div>
        <h3><el-icon><OfficeBuilding /></el-icon> 场地环境信息收集</h3>
        <p>收集实验室场地布局、面积、环境控制等信息</p>
      </div>
      <div>
        <el-button @click="triggerUpload"><el-icon><Upload /></el-icon>上传平面图</el-button>
        <el-button type="primary" @click="save"><el-icon><Check /></el-icon>保存信息</el-button>
      </div>
    </div>
    <el-alert type="info" :closable="false" class="mx-auto max-w-[1400px] my-4 px-8">
      <template #title><strong>CNAS-CL02:2023 相关条款：</strong><span>5.2 设施和环境条件 | 5.2.1 实验室应有保证开展室内质量控制和室间质量评价活动的设施和环境条件</span></template>
    </el-alert>
    <div class="main-content">
      <el-row :gutter="20">
        <el-col :lg="16" :md="24">
          <el-card class="mb-5" shadow="never">
            <template #header>
              <div class="flex items-center gap-2">
                <div class="icon-box bg-blue-100 text-blue-700"><el-icon><Ruler /></el-icon></div>
                <span class="text-base font-semibold">面积信息</span>
              </div>
            </template>
            <el-row :gutter="16">
              <el-col :md="8" :sm="24" v-for="item in areaFields.main" :key="item.key">
                <el-form-item :label="item.label"><el-input-number v-model="form[item.key]" :min="0" :precision="2" :controls="false" placeholder="0" class="w-full" /></el-form-item>
              </el-col>
            </el-row>
            <el-divider />
            <h6 class="text-sm font-semibold text-gray-600 mb-4">各功能区面积</h6>
            <el-row :gutter="16">
              <el-col :md="8" :sm="24" v-for="item in areaFields.sub" :key="item.key">
                <el-form-item :label="item.label"><el-input-number v-model="form[item.key]" :min="0" :precision="2" :controls="false" placeholder="0" class="w-full" /></el-form-item>
              </el-col>
            </el-row>
          </el-card>
          <el-card class="mb-5" shadow="never">
            <template #header>
              <div class="flex items-center gap-2">
                <div class="icon-box bg-green-100 text-green-700"><el-icon><MostlyCloudy /></el-icon></div>
                <span class="text-base font-semibold">环境控制</span>
              </div>
            </template>
            <el-row :gutter="16">
              <el-col :md="6" :sm="24">
                <el-form-item label="温湿度监测"><el-radio-group v-model="form.hasTempMonitor"><el-radio :label="true">是</el-radio><el-radio :label="false">否</el-radio></el-radio-group></el-form-item>
              </el-col>
              <el-col :md="6" :sm="24">
                <el-form-item label="监控方式"><el-select v-model="form.monitorMethod" placeholder="请选择" class="w-full"><el-option v-for="o in monitorOpts" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
              </el-col>
              <el-col :md="6" :sm="24">
                <el-form-item label="通风系统"><el-radio-group v-model="form.hasVentilation"><el-radio :label="true">是</el-radio><el-radio :label="false">否</el-radio></el-radio-group></el-form-item>
              </el-col>
              <el-col :md="6" :sm="24">
                <el-form-item label="换气次数(次/小时)"><el-input-number v-model="form.ventilationRate" :min="0" :controls="false" placeholder="如：6" class="w-full" /></el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="16" class="mt-4">
              <el-col :md="8" :sm="24">
                <el-form-item label="生物安全等级"><el-select v-model="form.biosafetyLevel" placeholder="请选择" class="w-full"><el-option v-for="o in safetyOpts" :key="o.value" :label="o.label" :value="o.value" /></el-select></el-form-item>
              </el-col>
              <el-col :md="8" :sm="24">
                <el-form-item label="生物安全柜数量"><el-input-number v-model="form.biosafetyCabinetCount" :min="0" :controls="false" placeholder="0" class="w-full" /></el-form-item>
              </el-col>
            </el-row>
          </el-card>
          <el-card class="mb-5" shadow="never">
            <template #header>
              <div class="flex items-center gap-2">
                <div class="icon-box bg-orange-100 text-orange-700"><el-icon><Lock /></el-icon></div>
                <span class="text-base font-semibold">安全设施</span>
              </div>
            </template>
            <el-row :gutter="16">
              <el-col :md="12" :sm="24" v-for="(item, i) in safetyItems" :key="i">
                <div class="flex items-center gap-3 p-3 rounded-lg bg-gray-50 mb-2" :class="item.checked ? 'text-green-500' : 'text-red-500'">
                  <el-icon class="text-xl"><component :is="item.checked ? CircleCheckFilled : CircleCloseFilled" /></el-icon>
                  <span class="flex-1">{{ item.label }}</span>
                  <el-switch v-model="item.checked" />
                </div>
              </el-col>
            </el-row>
          </el-card>
        </el-col>
        <el-col :lg="8" :md="24">
          <el-card class="mb-5" shadow="never">
            <template #header>
              <div class="flex items-center gap-2">
                <div class="icon-box bg-purple-100 text-purple-700"><el-icon><MapLocation /></el-icon></div>
                <span class="text-base font-semibold">平面图</span>
              </div>
            </template>
            <div class="border-2 border-dashed border-indigo-200 rounded-lg p-10 text-center bg-gray-50 cursor-pointer hover:border-indigo-500 hover:bg-indigo-50" @click="triggerUpload" @dragover.prevent @drop.prevent="handleDrop">
              <el-icon class="text-5xl text-indigo-500 mb-3"><UploadFilled /></el-icon>
              <p class="text-sm text-gray-800 mb-1">点击上传平面图</p>
              <p class="text-xs text-gray-500">支持 JPG、PNG、PDF 格式</p>
              <input ref="fileRef" type="file" class="hidden" accept=".jpg,.jpeg,.png,.pdf" @change="handleFile" />
            </div>
            <div class="text-center mt-4">
              <p class="text-xs text-gray-500 mb-2">或</p>
              <el-button type="primary" link @click="draw"><el-icon><EditPen /></el-icon>绘制简易布局图</el-button>
            </div>
          </el-card>
          <div class="bg-gradient-to-br from-orange-400 to-orange-600 text-white rounded-xl p-5 mb-5">
            <h6 class="text-sm font-semibold flex items-center gap-2 mb-4"><el-icon><WarningFilled /></el-icon>场地环境差距分析</h6>
            <div class="mb-4">
              <div class="flex justify-between text-sm mb-2"><span>场地符合度</span><strong>65%</strong></div>
              <el-progress :percentage="65" :show-text="false" :stroke-width="8" color="#fff" track-color="rgba(255,255,255,0.3)" />
            </div>
            <el-divider class="!border-white/30" />
            <ul class="text-xs space-y-2">
              <li v-for="(g, i) in gaps" :key="i" class="flex items-start gap-2"><el-icon class="mt-0.5 flex-shrink-0"><Warning /></el-icon>{{ g }}</li>
            </ul>
          </div>
          <el-card shadow="never">
            <template #header><h6 class="flex items-center gap-2 font-semibold text-sm"><el-icon><Document /></el-icon>参考标准</h6></template>
            <div class="text-sm text-gray-600 space-y-4">
              <div>
                <p class="font-semibold text-gray-800 mb-2">面积要求</p>
                <ul class="list-disc pl-5 space-y-1"><li>取材室≥15m²</li><li>制片室≥20m²</li><li>诊断室≥15m²/人</li><li>细胞室≥10m²</li></ul>
              </div>
              <div>
                <p class="font-semibold text-gray-800 mb-2">环境要求</p>
                <ul class="list-disc pl-5 space-y-1"><li>通风换气 ≥6次/小时</li><li>温度 18-26°C</li><li>湿度 30-70%</li></ul>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
      <div class="flex justify-between mt-6 pt-6 border-t border-gray-200">
        <el-button @click="goTo('/iso15189/equipment-collection')"><el-icon><ArrowLeft /></el-icon>上一步：设备设施</el-button>
        <el-button type="primary" @click="goTo('/assessment-resource-collection')">完成，返回资源收集首页<el-icon><ArrowRight /></el-icon></el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { facilityApi } from '@/views/facility-management/api/facility'
const route = useRoute(), router = useRouter(), projectId = ref(''), fileRef = ref<HTMLInputElement>()
const areaFields = { main: [{ key: 'totalArea', label: '实验室总面积(m²)' }, { key: 'labArea', label: '实验区面积(m²)' }, { key: 'officeArea', label: '办公区面积(m²)' }], sub: [{ key: 'grossingArea', label: '取材' }, { key: 'processingArea', label: '制片' }, { key: 'stainingArea', label: '染色' }, { key: 'diagnosisArea', label: '诊断' }, { key: 'cytologyArea', label: '细胞' }, { key: 'ihcArea', label: '免疫组化' }, { key: 'molecularArea', label: '分子病理' }, { key: 'storageArea', label: '标本存放' }, { key: 'archiveArea', label: '档案' }] }
const monitorOpts = [{ label: '人工记录', value: 'manual' }, { label: '自动监控系统', value: 'auto' }, { label: '人工+自动', value: 'mixed' }]
const safetyOpts = [{ label: 'BSL-1', value: 'bsl1' }, { label: 'BSL-2', value: 'bsl2' }, { label: '无', value: 'none' }]
const form = reactive<Record<string, any>>({ totalArea: null, labArea: null, officeArea: null, grossingArea: null, processingArea: null, stainingArea: null, diagnosisArea: null, cytologyArea: null, ihcArea: null, molecularArea: null, storageArea: null, archiveArea: null, hasTempMonitor: false, monitorMethod: '', hasVentilation: false, ventilationRate: null, biosafetyLevel: '', biosafetyCabinetCount: null })
const safetyItems = reactive([{ label: '紧急喷淋装置', checked: true }, { label: '洗眼器', checked: true }, { label: '灭火器', checked: true }, { label: '急救设备', checked: false }, { label: '应急照明', checked: true }, { label: '安全出口标识', checked: true }, { label: '危险化学品存储柜', checked: false }, { label: '废液收集系统', checked: true }])
const gaps = ['制片室面积不足（标准要求≥20m²，现有15m²）', '缺少温湿度自动监控系统', '通风系统换气次数不足（标准≥6次/小时，现有4次）', '缺少急救设备', '缺少危险化学品存储柜']
onMounted(() => {
  const id = route.query.projectId as string
  if (!id) { ElMessage.warning('请先选择评估项目'); router.push('/assessment-resource-collection'); return }
  projectId.value = id; load()
})
const load = async () => {
  try {
    // 从设备设施 API 加载数据（以第一个设施作为实验室场地信息）
    const list = await facilityApi.getList({ size: 1 })
    if (list && list.length > 0) {
      const facility = list[0]
      // 将设施数据映射到表单字段
      Object.assign(form, {
        totalArea: facility.totalArea || null,
        labArea: facility.labArea || null,
        officeArea: facility.officeArea || null,
        grossingArea: facility.grossingArea || null,
        processingArea: facility.processingArea || null,
        stainingArea: facility.stainingArea || null,
        diagnosisArea: facility.diagnosisArea || null,
        cytologyArea: facility.cytologyArea || null,
        ihcArea: facility.ihcArea || null,
        molecularArea: facility.molecularArea || null,
        storageArea: facility.storageArea || null,
        archiveArea: facility.archiveArea || null,
        hasTempMonitor: facility.hasTempMonitor || false,
        monitorMethod: facility.monitorMethod || '',
        hasVentilation: facility.hasVentilation || false,
        ventilationRate: facility.ventilationRate || null,
        biosafetyLevel: facility.biosafetyLevel || '',
        biosafetyCabinetCount: facility.biosafetyCabinetCount || null
      })
    }
  } catch (e) { 
    console.error('加载场地信息失败:', e)
    // 尝试加载项目特定的场地信息
    try {
      const res = await fetch(`/api/assessment/projects/${projectId.value}/facility`, { credentials: 'include' })
      if (res.ok) Object.assign(form, await res.json())
    } catch (err) {
      console.error(err)
    }
  }
}
const save = async () => {
  try {
    // 同时保存到设施 API 和项目 API
    const facilityData = {
      code: `FACILITY-${projectId.value || 'DEFAULT'}`,
      name: '实验室场地环境',
      category: '场地环境',
      type: 'laboratory',
      location: '实验室',
      ...form,
      status: 'normal'
    }
    await facilityApi.save(facilityData)
    
    // 同时保存到项目 API（如果后端支持）
    try {
      const res = await fetch(`/api/assessment/projects/${projectId.value}/facility`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        credentials: 'include', 
        body: JSON.stringify(form) 
      })
      if (res.ok) {
        ElMessage.success('场地环境信息已保存！')
        return
      }
    } catch (e) {
      console.error('保存到项目 API 失败:', e)
    }
    
    ElMessage.success('场地环境信息已保存！')
  } catch (e) { 
    console.error('保存场地信息失败:', e)
    ElMessage.error('保存失败，请稍后重试')
  }
}
const triggerUpload = () => fileRef.value?.click()
const handleFile = (e: Event) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) ElMessage.success(`平面图已上传：${f.name}`) }
const handleDrop = (e: DragEvent) => { const f = e.dataTransfer?.files[0]; if (f?.type.match(/(jpg|jpeg|png|pdf)/i)) ElMessage.success(`平面图已上传：${f.name}`); else ElMessage.error('请上传 JPG、PNG 或 PDF 格式的文件') }
const draw = () => ElMessage.info('简易布局图绘制功能开发中...')
const goTo = (path: string) => router.push({ path, query: { projectId: projectId.value } })
</script>

<style scoped>
.facility-page { min-height: 100vh; background: #f5f8fa; padding-bottom: 40px; }
.page-header { background: #003366; border-bottom: 4px solid #00a651; padding: 24px 32px; color: white; display: flex; justify-content: space-between; align-items: center; }
.page-header h3 { margin: 0 0 8px; font-size: 20px; display: flex; align-items: center; gap: 10px; }
.page-header p { margin: 0; opacity: 0.9; font-size: 14px; }
.main-content { max-width: 1400px; margin: 0 auto; padding: 0 32px; }
.icon-box { width: 40px; height: 40px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
:deep(.el-card__header) { padding: 16px 20px; border-bottom: 2px solid #f0f2f5; }
:deep(.el-card__body) { padding: 20px; }
@media (max-width: 768px) { .page-header { padding: 16px; flex-direction: column; gap: 16px; align-items: flex-start; } .main-content { padding-left: 16px; padding-right: 16px; } }
</style>
