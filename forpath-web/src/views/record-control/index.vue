<template>
  <div class="record-control-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><DocumentChecked /></el-icon> 记录控制</h3>
        <p>CNAS-CL02:2023 Clause 7.5 记录管理</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()"><el-icon><ArrowLeft /></el-icon> 返回</el-button>
        <el-button type="primary" @click="openAddModal"><el-icon><Plus /></el-icon> 新增记录</el-button>
      </div>
    </div>

    <!-- 页面内容 -->
    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col v-for="(stat, index) in statsList" :key="index" :xs="12" :md="6">
          <div class="stats-card">
            <div class="stats-icon" :class="stat.class">
              <el-icon><component :is="stat.icon" /></el-icon>
            </div>
            <div class="stats-value">{{ stat.value }}</div>
            <div class="stats-label">{{ stat.label }}</div>
          </div>
        </el-col>
      </el-row>

      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" type="border-card">
        <!-- 记录列表 -->
        <el-tab-pane name="list">
          <template #label><span><el-icon><List /></el-icon> 记录列表</span></template>
          <BaseTable
            ref="listTableRef"
            :data="filteredRecordList"
            :columns="listColumns"
            :loading="loading"
            :search-fields="listSearchFields"
            :action-span="6"
            :show-export="true"
            :total="pagination.total"
            :page-size="pagination.pageSize"
            :current-page="pagination.page"
            @search="handleListSearch"
            @reset="handleListReset"
            @page-change="handlePageChange"
            @size-change="handleSizeChange"
            @export="handleExport"
          >
            <template #code="{ row }"><code class="record-code">{{ row.code }}</code></template>
            <template #type="{ row }"><el-tag :type="getTypeTagType(row.type)" size="small">{{ formatType(row.type) }}</el-tag></template>
            <template #createDate="{ row }">{{ formatDate(row.createDate) }}</template>
            <template #retentionPeriod="{ row }"><span :class="getRetentionClass(row.retentionPeriod)">{{ formatRetention(row.retentionPeriod) }}</span></template>
            <template #expiryDate="{ row }"><span :class="{ 'text-danger': isExpiringSoon(row.expiryDate) }">{{ formatDate(row.expiryDate) }}</span></template>
            <template #status="{ row }"><span :class="getStatusClass(row.status)">{{ formatStatus(row.status) }}</span></template>
            <template #actions="{ row }">
              <el-button size="small" type="info" plain @click="viewRecord(row)"><el-icon><View /></el-icon></el-button>
              <el-button size="small" type="primary" plain @click="editRecord(row)"><el-icon><Edit /></el-icon></el-button>
              <el-button size="small" type="success" plain @click="archiveRecord(row)" :disabled="row.status === 'ARCHIVED' || row.status === 'DESTROYED'"><el-icon><Box /></el-icon></el-button>
              <el-button size="small" type="danger" plain @click="requestDestruction(row)" :disabled="row.status === 'DESTROYED' || row.status === 'PENDING_DESTRUCTION'"><el-icon><Delete /></el-icon></el-button>
            </template>
          </BaseTable>
        </el-tab-pane>

        <!-- 归档管理 -->
        <el-tab-pane name="archive">
          <template #label><span><el-icon><Box /></el-icon> 归档管理</span></template>
          <BaseTable
            ref="archiveTableRef"
            :data="pendingArchiveList"
            :columns="archiveColumns"
            :show-search="false"
            :show-selection="true"
            :show-pagination="false"
            @selection-change="handleArchiveSelectionChange"
          >
            <template #code="{ row }"><code>{{ row.code }}</code></template>
            <template #type="{ row }"><el-tag :type="getTypeTagType(row.type)" size="small">{{ formatType(row.type) }}</el-tag></template>
            <template #createDate="{ row }">{{ formatDate(row.createDate) }}</template>
            <template #retentionPeriod="{ row }">{{ formatRetention(row.retentionPeriod) }}</template>
            <template #actions="{ row }"><el-button size="small" type="success" @click="archiveRecord(row)"><el-icon><Box /></el-icon> 归档</el-button></template>
          </BaseTable>
        </el-tab-pane>

        <!-- 销毁审批 -->
        <el-tab-pane name="destruction">
          <template #label><span><el-icon><Delete /></el-icon> 销毁审批</span></template>
          <BaseTable
            ref="destructionTableRef"
            :data="destructionRequests"
            :columns="destructionColumns"
            :show-search="false"
            :show-selection="true"
            :show-pagination="false"
            @selection-change="handleSelectionChange"
          >
            <template #recordCode="{ row }"><code>{{ row.recordCode }}</code></template>
            <template #expiryDate="{ row }"><span class="text-danger">{{ formatDate(row.expiryDate) }}</span></template>
            <template #applyDate="{ row }">{{ formatDate(row.applyDate) }}</template>
            <template #actions="{ row }">
              <el-button size="small" type="info" plain @click="viewDestructionDetail(row)"><el-icon><View /></el-icon></el-button>
              <el-button size="small" type="primary" @click="openDestructionModal(row)"><el-icon><Check /></el-icon> 审批</el-button>
            </template>
          </BaseTable>
        </el-tab-pane>

        <!-- 存储位置 -->
        <el-tab-pane name="location">
          <template #label><span><el-icon><Location /></el-icon> 存储位置</span></template>
          <el-row :gutter="16">
            <el-col :xs="24" :md="8">
              <el-card>
                <template #header><div class="card-header"><span>存储位置</span><el-button type="primary" size="small" @click="addLocation"><el-icon><Plus /></el-icon> 新增</el-button></div></template>
                <div class="location-list">
                  <div v-for="loc in locations" :key="loc.code" :class="['location-item', { active: selectedLocation === loc.code }]" @click="selectLocation(loc.code)">
                    <div class="location-info">
                      <el-icon :size="20"><component :is="loc.icon" /></el-icon>
                      <div><strong>{{ loc.name }}</strong><div class="location-desc">{{ loc.device }} / {{ loc.position }}</div></div>
                    </div>
                    <el-tag :type="loc.status === 'online' ? 'success' : 'info'" size="small">{{ loc.status === 'online' ? '在线' : '正常' }}</el-tag>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :xs="24" :md="16">
              <el-card><template #header><span>位置详情</span></template>
                <el-descriptions :column="2" border>
                  <el-descriptions-item label="位置名称">{{ locationDetail.name }}</el-descriptions-item>
                  <el-descriptions-item label="设备编号">{{ locationDetail.device }}</el-descriptions-item>
                  <el-descriptions-item label="物理位置">{{ locationDetail.physical }}</el-descriptions-item>
                  <el-descriptions-item label="负责人">{{ locationDetail.manager }}</el-descriptions-item>
                  <el-descriptions-item label="存储容量">{{ locationDetail.capacity }}</el-descriptions-item>
                  <el-descriptions-item label="已用容量"><el-progress :percentage="locationDetail.usedPercent" :color="locationDetail.usedPercent > 80 ? '#f56c6c' : '#409eff'" style="width: 120px" /></el-descriptions-item>
                </el-descriptions>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12"><el-form-item label="记录编号" prop="code"><el-input v-model="form.code" placeholder="如：REC-2026-001" /></el-form-item></el-col>
          <el-col :xs="24" :sm="12"><el-form-item label="记录名称" prop="name"><el-input v-model="form.name" placeholder="输入记录名称" /></el-form-item></el-col>
          <el-col :xs="24" :sm="12"><el-form-item label="记录类型" prop="type"><el-select v-model="form.type" placeholder="请选择" style="width: 100%"><el-option label="质量记录" value="QUALITY" /><el-option label="技术记录" value="TECHNICAL" /><el-option label="管理记录" value="ADMIN" /></el-select></el-form-item></el-col>
          <el-col :xs="24" :sm="12"><el-form-item label="保存期限" prop="retentionPeriod"><el-select v-model="form.retentionPeriod" placeholder="请选择" style="width: 100%"><el-option v-for="opt in retentionOptions" :key="opt.value" :label="opt.label" :value="opt.value" /></el-select></el-form-item></el-col>
          <el-col :xs="24" :sm="12"><el-form-item label="创建日期" prop="createDate"><el-date-picker v-model="form.createDate" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" /></el-form-item></el-col>
          <el-col :xs="24" :sm="12"><el-form-item label="责任人" prop="responsible"><el-input v-model="form.responsible" placeholder="输入责任人" /></el-form-item></el-col>
          <el-col :xs="24" :sm="12"><el-form-item label="保存位置" prop="location"><el-select v-model="form.location" placeholder="请选择" style="width: 100%"><el-option label="主服务器存储" value="MAIN" /><el-option label="备份服务器" value="BACKUP" /><el-option label="实体档案室" value="PHYSICAL" /><el-option label="云存储" value="CLOUD" /></el-select></el-form-item></el-col>
          <el-col :xs="24" :sm="12"><el-form-item label="状态" prop="status"><el-select v-model="form.status" placeholder="请选择" style="width: 100%"><el-option label="保存中" value="ACTIVE" /><el-option label="已归档" value="ARCHIVED" /><el-option label="即将过期" value="EXPIRING" /><el-option label="待销毁" value="PENDING_DESTRUCTION" /></el-select></el-form-item></el-col>
          <el-col :xs="24"><el-form-item label="描述说明"><el-input v-model="form.description" type="textarea" :rows="3" placeholder="输入记录描述说明" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecord">保存</el-button>
      </template>
    </el-dialog>

    <!-- 销毁审批弹窗 -->
    <el-dialog v-model="destructionDialogVisible" title="销毁审批" width="500px">
      <el-alert type="warning" :closable="false" style="margin-bottom: 16px" show-icon>请确认该记录已超过保存期限且无需继续保留</el-alert>
      <el-form label-width="100px">
        <el-form-item label="记录编号"><el-input v-model="destructionForm.recordCode" readonly /></el-form-item>
        <el-form-item label="记录名称"><el-input v-model="destructionForm.recordName" readonly /></el-form-item>
        <el-form-item label="审批意见" required><el-select v-model="destructionForm.decision" placeholder="请选择" style="width: 100%"><el-option label="同意销毁" value="APPROVE" /><el-option label="拒绝销毁" value="REJECT" /><el-option label="延长保存期" value="EXTEND" /></el-select></el-form-item>
        <el-form-item label="审批备注"><el-input v-model="destructionForm.remark" type="textarea" :rows="3" placeholder="输入审批备注" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="destructionDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="submitDestructionApproval">提交审批</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="viewDialogVisible" title="记录详情" width="600px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="记录编号" :span="2"><code>{{ currentRecord.code }}</code></el-descriptions-item>
        <el-descriptions-item label="记录名称" :span="2">{{ currentRecord.name }}</el-descriptions-item>
        <el-descriptions-item label="记录类型">{{ formatType(currentRecord.type) }}</el-descriptions-item>
        <el-descriptions-item label="保存期限">{{ formatRetention(currentRecord.retentionPeriod) }}</el-descriptions-item>
        <el-descriptions-item label="创建日期">{{ formatDate(currentRecord.createDate) }}</el-descriptions-item>
        <el-descriptions-item label="到期日期"><span :class="{ 'text-danger': isExpiringSoon(currentRecord.expiryDate) }">{{ formatDate(currentRecord.expiryDate) }}</span></el-descriptions-item>
        <el-descriptions-item label="责任人">{{ currentRecord.responsible }}</el-descriptions-item>
        <el-descriptions-item label="保存位置">{{ formatLocation(currentRecord.location) }}</el-descriptions-item>
        <el-descriptions-item label="状态"><el-tag :type="getStatusTagType(currentRecord.status)">{{ formatStatus(currentRecord.status) }}</el-tag></el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ currentRecord.description || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import BaseTable from '@/components/BaseTable/index.vue'
import request from '@/utils/request'
import { DocumentChecked, ArrowLeft, Plus, Collection, Document, Box, Delete, List, View, Edit, Check, Location } from '@element-plus/icons-vue'

// 统计数据 - 根据 recordList 动态计算
const statistics = computed(() => {
  const total = recordList.value.length
  const active = recordList.value.filter(r => r.status === 'ACTIVE').length
  const archived = recordList.value.filter(r => r.status === 'ARCHIVED').length
  const destroyed = recordList.value.filter(r => r.status === 'DESTROYED').length
  return {
    totalRecords: total,
    activeRecords: active,
    pendingArchive: archived,  // 已归档
    destroyedRecords: destroyed
  }
})
const statsList = computed(() => [
  { label: '记录总数', value: statistics.value.totalRecords, icon: Collection, class: 'bg-primary' },
  { label: '保存中', value: statistics.value.activeRecords, icon: Document, class: 'bg-success' },
  { label: '已归档', value: statistics.value.pendingArchive, icon: Box, class: 'bg-warning' },
  { label: '已销毁', value: statistics.value.destroyedRecords, icon: Delete, class: 'bg-danger' }
])

// 基础状态
const activeTab = ref('list')
const loading = ref(false)
const searchForm = reactive({ code: '', name: '', type: '', status: '', createDate: '', retentionPeriod: '' })
const pagination = reactive({ page: 1, pageSize: 10, total: 0 })

const defaultRecords = [
  { id: 1, code: 'REC-2026-001', name: '2026年1月质控记录', type: 'TECHNICAL', createDate: '2026-01-15', expiryDate: '2031-01-15', retentionPeriod: '5YEARS', location: 'MAIN', responsible: '张三', status: 'ACTIVE' },
  { id: 2, code: 'REC-2026-002', name: '2026年2月检验报告', type: 'TECHNICAL', createDate: '2026-02-10', expiryDate: '2031-02-10', retentionPeriod: '5YEARS', location: 'MAIN', responsible: '李四', status: 'ACTIVE' },
  { id: 3, code: 'REC-2026-003', name: '内部审核记录2026Q1', type: 'QUALITY', createDate: '2026-03-01', expiryDate: '2036-03-01', retentionPeriod: '10YEARS', location: 'BACKUP', responsible: '王五', status: 'ARCHIVED' }
]

// 表格数据
const recordList = ref<any[]>([])

const filteredRecordList = computed(() => {
  let result = [...recordList.value]
  Object.keys(searchForm).forEach(key => {
    if (searchForm[key]) result = result.filter(r => key === 'code' || key === 'name' ? r[key].toLowerCase().includes(searchForm[key].toLowerCase()) : r[key] === searchForm[key])
  })
  return result
})

// 在过滤结果变化时更新分页总数（避免 computed side effect）
watch(filteredRecordList, (val) => {
  pagination.total = val.length
}, { immediate: true })

const pendingArchiveList = computed(() => recordList.value.filter(r => r.status === 'ACTIVE' && isNearExpiry(r.expiryDate)))
const defaultDestructionRequests = [{ id: 1, recordCode: 'REC-2023-025', recordName: '2023年客户投诉记录', expiryDate: '2028-06-20', applicant: '张三', applyDate: '2026-03-05' }]
const destructionRequests = ref<any[]>([])

// 存储位置
const locations = ref([{ code: 'MAIN', name: '主服务器存储', device: 'NAS-001', position: '档案室', status: 'online', icon: 'Coin' }, { code: 'BACKUP', name: '备份服务器', device: 'NAS-002', position: '异地机房', status: 'online', icon: 'Coin' }])
const selectedLocation = ref('MAIN')
const locationDetail = reactive({ name: '主服务器存储', device: 'NAS-001', physical: '档案室 / 3号楼2层', manager: '张管理员', capacity: '10 TB', usedPercent: 65 })

// 弹窗控制
const dialogVisible = ref(false)
const dialogTitle = ref('新增记录')
const viewDialogVisible = ref(false)
const destructionDialogVisible = ref(false)
const currentRecord = ref({})
const formRef = ref<FormInstance>()
const listTableRef = ref()
const destructionTableRef = ref()

const form = reactive({ id: undefined, code: '', name: '', type: '', retentionPeriod: '', location: '', responsible: '', createDate: '', status: 'ACTIVE', description: '' })
const destructionForm = reactive({ id: 0, recordCode: '', recordName: '', decision: '', remark: '' })
const formRules: FormRules = { code: [{ required: true, message: '请输入记录编号', trigger: 'blur' }], name: [{ required: true, message: '请输入记录名称', trigger: 'blur' }], type: [{ required: true, message: '请选择记录类型', trigger: 'change' }], retentionPeriod: [{ required: true, message: '请选择保存期限', trigger: 'change' }], location: [{ required: true, message: '请选择保存位置', trigger: 'change' }], responsible: [{ required: true, message: '请输入责任人', trigger: 'blur' }], createDate: [{ required: true, message: '请选择创建日期', trigger: 'change' }], status: [{ required: true, message: '请选择状态', trigger: 'change' }] }

// 配置
const listColumns = [
  { prop: 'code', label: '记录编号', minWidth: 120, slot: 'code' },
  { prop: 'name', label: '记录名称', minWidth: 160 },
  { prop: 'type', label: '类型', width: 90, slot: 'type' },
  { prop: 'createDate', label: '创建日期', width: 100, slot: 'createDate' },
  { prop: 'retentionPeriod', label: '保存期限', width: 90, slot: 'retentionPeriod' },
  { prop: 'expiryDate', label: '到期日期', width: 100, slot: 'expiryDate' },
  { prop: 'status', label: '状态', width: 90, slot: 'status' }
]
const listSearchFields = [
  { type: 'input', prop: 'code', placeholder: '记录编号', span: 3 },
  { type: 'input', prop: 'name', placeholder: '记录名称', span: 3 },
  { type: 'select', prop: 'type', placeholder: '记录类型', span: 3, options: [{ label: '质量记录', value: 'QUALITY' }, { label: '技术记录', value: 'TECHNICAL' }, { label: '管理记录', value: 'ADMIN' }] },
  { type: 'select', prop: 'status', placeholder: '记录状态', span: 3, options: [{ label: '保存中', value: 'ACTIVE' }, { label: '已归档', value: 'ARCHIVED' }, { label: '即将过期', value: 'EXPIRING' }, { label: '待销毁', value: 'PENDING_DESTRUCTION' }, { label: '已销毁', value: 'DESTROYED' }] },
  { type: 'input', prop: 'createDate', placeholder: '创建日期', span: 3 },
  { type: 'select', prop: 'retentionPeriod', placeholder: '保存期限', span: 3, options: [{ label: '永久', value: 'PERMANENT' }, { label: '15年', value: '15YEARS' }, { label: '10年', value: '10YEARS' }, { label: '5年', value: '5YEARS' }, { label: '3年', value: '3YEARS' }, { label: '2年', value: '2YEARS' }, { label: '1年', value: '1YEAR' }] }
]
const archiveColumns = [
  { prop: 'code', label: '记录编号', minWidth: 120, slot: 'code' },
  { prop: 'name', label: '记录名称', minWidth: 160 },
  { prop: 'type', label: '类型', width: 90, slot: 'type' },
  { prop: 'createDate', label: '创建日期', width: 100, slot: 'createDate' },
  { prop: 'retentionPeriod', label: '保存期限', width: 90, slot: 'retentionPeriod' }
]
const destructionColumns = [
  { prop: 'recordCode', label: '记录编号', minWidth: 120, slot: 'recordCode' },
  { prop: 'recordName', label: '记录名称', minWidth: 160 },
  { prop: 'expiryDate', label: '到期日期', width: 100, slot: 'expiryDate' },
  { prop: 'applicant', label: '申请人', width: 90 },
  { prop: 'applyDate', label: '申请日期', width: 100, slot: 'applyDate' }
]
const retentionOptions = [{ label: '永久', value: 'PERMANENT' }, { label: '15年', value: '15YEARS' }, { label: '10年', value: '10YEARS' }, { label: '5年', value: '5YEARS' }, { label: '3年', value: '3YEARS' }, { label: '2年', value: '2YEARS' }, { label: '1年', value: '1YEAR' }]

// 格式化方法
const formatType = (type) => ({ QUALITY: '质量记录', TECHNICAL: '技术记录', ADMIN: '管理记录' }[type] || type || '-')
const getTypeTagType = (type) => ({ QUALITY: 'success', TECHNICAL: 'warning', ADMIN: 'info' }[type] || 'info')
const formatRetention = (period) => ({ PERMANENT: '永久', '15YEARS': '15年', '10YEARS': '10年', '5YEARS': '5年', '3YEARS': '3年', '2YEARS': '2年', '1YEAR': '1年' }[period] || period || '-')
const getRetentionClass = (period) => ({ PERMANENT: 'retention-permanent', '15YEARS': 'retention-long', '10YEARS': 'retention-long', '5YEARS': 'retention-medium', '3YEARS': 'retention-medium', '2YEARS': 'retention-short', '1YEAR': 'retention-short' }[period] || '')
const formatLocation = (location) => ({ MAIN: '主服务器', BACKUP: '备份服务器', PHYSICAL: '实体档案', CLOUD: '云存储' }[location] || location || '-')
const formatStatus = (status) => ({ ACTIVE: '保存中', ARCHIVED: '已归档', EXPIRING: '即将过期', PENDING_DESTRUCTION: '待销毁', DESTROYED: '已销毁' }[status] || status || '-')
const getStatusClass = (status) => ({ ACTIVE: 'status-active', ARCHIVED: 'status-archived', EXPIRING: 'status-expiring', PENDING_DESTRUCTION: 'status-pending-destruction', DESTROYED: 'status-destroyed' }[status] || '')
const getStatusTagType = (status) => ({ ACTIVE: 'success', ARCHIVED: 'info', EXPIRING: 'warning', PENDING_DESTRUCTION: 'danger', DESTROYED: 'info' }[status] || 'info')
const formatDate = (date) => date ? new Date(date).toLocaleDateString('zh-CN') : '-'
const isExpiringSoon = (date) => { if (!date) return false; const diff = Math.ceil((new Date(date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)); return diff <= 30 && diff >= 0 }
const isNearExpiry = (date) => { if (!date) return false; const diff = Math.ceil((new Date(date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)); return diff <= 90 && diff > 30 }

// 事件处理
let searchTimer: ReturnType<typeof setTimeout> | null = null
const handleListSearch = (form) => { loading.value = true; Object.assign(searchForm, form); if (searchTimer) clearTimeout(searchTimer); searchTimer = setTimeout(() => { loading.value = false; ElMessage.success(`检索完成，共找到 ${filteredRecordList.value.length} 条记录`) }, 300) }
const handleListReset = () => { Object.keys(searchForm).forEach(key => searchForm[key] = ''); ElMessage.success('已重置搜索条件') }
const handleSizeChange = (val) => { pagination.pageSize = val }
const handlePageChange = (val) => { pagination.page = val }
const handleExport = () => { ElMessage.success('导出功能开发中') }
const openAddModal = () => { dialogTitle.value = '新增记录'; Object.assign(form, { id: undefined, code: '', name: '', type: '', retentionPeriod: '', location: '', responsible: '', createDate: '', status: 'ACTIVE', description: '' }); dialogVisible.value = true }
const editRecord = (row) => { dialogTitle.value = '编辑记录'; Object.assign(form, row); dialogVisible.value = true }
const viewRecord = (row) => { currentRecord.value = row; viewDialogVisible.value = true }
const saveRecord = async () => { if (!formRef.value) return; await formRef.value.validate((valid) => { if (valid) { const expiry = new Date(form.createDate); const years = { PERMANENT: 100, '15YEARS': 15, '10YEARS': 10, '5YEARS': 5, '3YEARS': 3, '2YEARS': 2, '1YEAR': 1 }[form.retentionPeriod] || 0; expiry.setFullYear(expiry.getFullYear() + years); const data = { ...form, expiryDate: expiry.toISOString().split('T')[0] }; if (form.id) { const idx = recordList.value.findIndex(r => r.id === form.id); if (idx > -1) recordList.value[idx] = { ...recordList.value[idx], ...data }; ElMessage.success('保存成功') } else { recordList.value.push({ ...data, id: Math.max(...recordList.value.map(r => r.id), 0) + 1 }); ElMessage.success('新增成功') } dialogVisible.value = false } }) }
const archiveRecord = (row) => { if (row.status === 'ARCHIVED' || row.status === 'DESTROYED') return ElMessage.warning('该记录状态不允许归档'); ElMessageBox.confirm('确定要归档此记录吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'info' }).then(() => { const idx = recordList.value.findIndex(r => r.id === row.id); if (idx > -1) { recordList.value[idx].status = 'ARCHIVED'; ElMessage.success('归档成功') } }) }
const requestDestruction = (row) => { if (row.status === 'DESTROYED' || row.status === 'PENDING_DESTRUCTION') return ElMessage.warning('该记录已申请销毁或已销毁'); ElMessageBox.confirm('确定要申请销毁此记录吗？', '提示', { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }).then(() => { const idx = recordList.value.findIndex(r => r.id === row.id); if (idx > -1) { recordList.value[idx].status = 'PENDING_DESTRUCTION'; destructionRequests.value.push({ id: Date.now(), recordCode: row.code, recordName: row.name, expiryDate: row.expiryDate, applicant: '当前用户', applyDate: new Date().toISOString().split('T')[0] }); ElMessage.success('销毁申请已提交') } }) }
const handleSelectionChange = (val) => { }
const handleArchiveSelectionChange = (val) => { }
const openDestructionModal = (row) => { destructionForm.id = row.id; destructionForm.recordCode = row.recordCode; destructionForm.recordName = row.recordName; destructionForm.decision = ''; destructionForm.remark = ''; destructionDialogVisible.value = true }
const viewDestructionDetail = (row) => { ElMessageBox.alert(`记录编号: ${row.recordCode}\n记录名称: ${row.recordName}\n过期日期: ${formatDate(row.expiryDate)}\n申请人: ${row.applicant}\n申请日期: ${formatDate(row.applyDate)}\n状态: 待审批`, '销毁申请详情') }
const submitDestructionApproval = () => { if (!destructionForm.decision) return ElMessage.warning('请选择审批意见'); const idx = destructionRequests.value.findIndex(r => r.id === destructionForm.id); if (idx > -1) { const req = destructionRequests.value[idx]; destructionRequests.value.splice(idx, 1); if (destructionForm.decision === 'APPROVE') { const ridx = recordList.value.findIndex(r => r.code === req.recordCode); if (ridx > -1) recordList.value[ridx].status = 'DESTROYED'; ElMessage.success('审批通过，记录已销毁') } else if (destructionForm.decision === 'REJECT') { const ridx = recordList.value.findIndex(r => r.code === req.recordCode); if (ridx > -1) recordList.value[ridx].status = 'ACTIVE'; ElMessage.info('已拒绝销毁申请') } else { const ridx = recordList.value.findIndex(r => r.code === req.recordCode); if (ridx > -1) { recordList.value[ridx].status = 'ACTIVE'; const exp = new Date(recordList.value[ridx].expiryDate); exp.setFullYear(exp.getFullYear() + 2); recordList.value[ridx].expiryDate = exp.toISOString().split('T')[0] } ElMessage.success('已延长保存期限') } destructionDialogVisible.value = false } }
const selectLocation = (code) => { selectedLocation.value = code; const loc = locations.value.find(l => l.code === code); if (loc) { locationDetail.name = loc.name; locationDetail.device = loc.device; const map = { MAIN: { physical: '档案室 / 3号楼2层', manager: '张管理员', usedPercent: 65 }, BACKUP: { physical: '异地机房 / 5号楼1层', manager: '李管理员', usedPercent: 42 }, PHYSICAL: { physical: 'Room-101 / 质量部', manager: '王管理员', usedPercent: 70 }, CLOUD: { physical: '阿里云 / 华东1', manager: '赵管理员', usedPercent: 24 } }; const d = map[code]; if (d) { Object.assign(locationDetail, d) } } }
const addLocation = () => { ElMessage.info('新增存储位置功能开发中') }

// 从后端加载数据
const loadData = async () => {
  try {
    const res: any = await request.get('/internal/page-data/record-control')
    if (res.code === 200 && res.data) {
      if (res.data.records && Array.isArray(res.data.records)) {
        recordList.value = res.data.records
      } else {
        recordList.value = [...defaultRecords]
      }
      if (res.data.destructionRequests && Array.isArray(res.data.destructionRequests)) {
        destructionRequests.value = res.data.destructionRequests
      } else {
        destructionRequests.value = [...defaultDestructionRequests]
      }
    } else {
      recordList.value = [...defaultRecords]
      destructionRequests.value = [...defaultDestructionRequests]
    }
  } catch (e) {
    recordList.value = [...defaultRecords]
    destructionRequests.value = [...defaultDestructionRequests]
  }
  pagination.total = recordList.value.length
}

// 保存到后端
const saveToBackend = async () => {
  try {
    await request.post('/internal/page-data/record-control', {
      records: recordList.value,
      destructionRequests: destructionRequests.value
    })
  } catch (e) {
    console.error('保存记录数据失败', e)
  }
}

// 加载统计数据（已改为前端本地计算，无需API调用）
const loadStatistics = async () => {
  console.log('统计数据已自动计算:', statistics.value)
}

onMounted(() => { 
  loadData().then(() => {
    loadStatistics()
  })
})
onUnmounted(() => { if (searchTimer) clearTimeout(searchTimer) })
</script>

<style scoped lang="scss">
$primary-color: var(--medical-blue);
.record-control-page { min-height: 100vh; background: #f8fafc; }
.page-header { background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%); color: #1a365d; padding: 2rem 2.5rem; display: flex; justify-content: space-between; align-items: center;
  .header-left { h3 { margin: 0; font-weight: 600; font-size: 1.5rem; display: flex; align-items: center; gap: 8px; } p { margin: 0.25rem 0 0 0; opacity: 0.95; font-size: 0.9rem; } }
  .header-actions { display: flex; gap: 0.75rem; }
}
.page-content { padding: 24px; }
.stats-row { margin-bottom: 24px; }
.stats-card { background: white; border-radius: 16px; padding: 1.5rem; border: 1px solid #e0e6ed; transition: all 0.3s; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  &:hover { box-shadow: 0 12px 32px rgba(90, 103, 216, 0.15); transform: translateY(-4px); }
  .stats-icon { width: 56px; height: 56px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 1.75rem; margin-bottom: 1rem; color: white;
    &.bg-primary { background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%); }
    &.bg-success { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); }
    &.bg-warning { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
    &.bg-danger { background: linear-gradient(135deg, #fc466b 0%, #3f5efb 100%); }
  }
  .stats-value { font-size: 1.75rem; font-weight: 700; color: #2d3748; margin-bottom: 0.25rem; }
  .stats-label { font-size: 0.85rem; color: #718096; }
}
.record-code { background: #f8fafc; padding: 2px 8px; border-radius: 4px; font-family: monospace; color: $primary-color; font-size: 0.85rem; }
.retention-permanent { background: #e8f5e9; color: #2e7d32; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.retention-long { background: #e3f2fd; color: $primary-color; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.retention-medium { background: #fff3e0; color: #ef6c00; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.retention-short { background: #fce4ec; color: #c2185b; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.status-active { background: #e8f5e9; color: #2e7d32; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.status-archived { background: #e3f2fd; color: $primary-color; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.status-expiring { background: #fff3e0; color: #ef6c00; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.status-pending-destruction { background: #fce4ec; color: #c2185b; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.status-destroyed { background: #f5f5f5; color: #616161; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; }
.card-header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }
.location-list {
  .location-item { display: flex; justify-content: space-between; align-items: center; padding: 12px; border-radius: 8px; cursor: pointer; transition: all 0.3s; margin-bottom: 8px;
    &:hover { background: #f8fafc; }
    &.active { background: #f0f4ff; border: 1px solid $primary-color; }
    .location-info { display: flex; align-items: center; gap: 12px;
      .location-desc { font-size: 12px; color: #909399; margin-top: 2px; }
    }
  }
}
.text-danger { color: #f56c6c; }

// 表格不换行
:deep(.el-table) {
  .cell {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
</style>
