<template>
  <el-dialog v-model="visible" title="设备详情" width="900px" destroy-on-close>
    <el-row :gutter="20">
      <el-col :span="12">
        <h6 class="text-primary mb-3">基本信息</h6>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="设备名称">{{ data.name || '-' }}</el-descriptions-item>
          <el-descriptions-item label="资产编号">{{ data.asset_code || '-' }}</el-descriptions-item>
          <el-descriptions-item label="分类">{{ categoryLabels[data.equipment_category] || '-' }}</el-descriptions-item>
          <el-descriptions-item label="型号">{{ data.model || '-' }}</el-descriptions-item>
          <el-descriptions-item label="制造商">{{ data.manufacturer || '-' }}</el-descriptions-item>
          <el-descriptions-item label="序列号">{{ data.serial_number || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <span :class="['status-badge', `status-${data.status}`]">{{ statusLabels[data.status] }}</span>
          </el-descriptions-item>
        </el-descriptions>
      </el-col>
      <el-col :span="12">
        <h6 class="text-primary mb-3">管理信息</h6>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="安装位置">{{ data.location || '-' }}</el-descriptions-item>
          <el-descriptions-item label="所属科室">{{ data.department || '-' }}</el-descriptions-item>
          <el-descriptions-item label="责任人">{{ data.responsible_person || '-' }}</el-descriptions-item>
          <el-descriptions-item label="采购日期">{{ data.purchase_date || '-' }}</el-descriptions-item>
          <el-descriptions-item label="安装日期">{{ data.installation_date || '-' }}</el-descriptions-item>
          <el-descriptions-item label="保修到期">{{ data.warranty_expiry || '-' }}</el-descriptions-item>
          <el-descriptions-item label="下次校准">{{ data.nextCalibrationDate || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-col>
    </el-row>
    <el-divider />
    <el-row>
      <el-col :span="24">
        <h6 class="text-primary mb-3">技术参数</h6>
        <p class="text-muted">{{ data.technical_params || '-' }}</p>
      </el-col>
      <el-col :span="24" class="mt-3">
        <h6 class="text-primary mb-3">应用范围</h6>
        <p class="text-muted">{{ data.application_scope || '-' }}</p>
      </el-col>
    </el-row>
    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" @click="handleEdit">
        <el-icon><Edit /></el-icon> 编辑
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Edit } from '@element-plus/icons-vue'
import { statusLabels, categoryLabels } from '../config'

const props = defineProps<{
  modelValue: boolean
  data: any
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  edit: []
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const handleEdit = () => emit('edit')
</script>

<style scoped lang="scss">
.text-primary { color: var(--medical-blue); }
.text-muted { color: #718096; }
.mb-3 { margin-bottom: 1rem; }
.mt-3 { margin-top: 1rem; }
.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;
  &.status-IN_USE { background: #dcfce7; color: #166534; }
  &.status-MAINTENANCE { background: #fef9c3; color: #854d0e; }
  &.status-CALIBRATION { background: #fef9c3; color: #854d0e; }
  &.status-RETIRED { background: #fee2e2; color: #991b1b; }
  &.status-STORED { background: #f1f5f9; color: #475569; }
}
</style>
