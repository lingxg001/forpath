<template>
  <el-dialog title="详情信息" v-model="visible" width="600px" destroy-on-close>
    <el-descriptions :column="2" border v-if="data">
      <el-descriptions-item label="名称">{{ data.name }}</el-descriptions-item>
      <el-descriptions-item label="编号">{{ data.code || '-' }}</el-descriptions-item>
      <el-descriptions-item label="批次号">{{ data.batch_number || '-' }}</el-descriptions-item>
      <el-descriptions-item label="CAS号">{{ data.cas_number || '-' }}</el-descriptions-item>
      <el-descriptions-item label="规格型号">{{ data.specification || '-' }}</el-descriptions-item>
      <el-descriptions-item label="单位">{{ data.unit || '-' }}</el-descriptions-item>
      <el-descriptions-item label="生产厂家">{{ data.manufacturer || '-' }}</el-descriptions-item>
      <el-descriptions-item label="供应商">{{ data.supplier || '-' }}</el-descriptions-item>
      <el-descriptions-item label="存储条件">{{ data.storage_condition || '-' }}</el-descriptions-item>
      <el-descriptions-item label="存放位置">{{ data.storage_location || '-' }}</el-descriptions-item>
      <el-descriptions-item label="有效期">{{ data.expiry_date || '-' }}</el-descriptions-item>
      <el-descriptions-item label="入库日期">{{ data.in_date || '-' }}</el-descriptions-item>
      <el-descriptions-item label="库存数量">
        <el-tag :type="data.stock_quantity <= data.min_stock ? 'danger' : 'success'">
          {{ data.stock_quantity }} {{ data.unit }}
        </el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="库存预警值">{{ data.min_stock }}</el-descriptions-item>
    </el-descriptions>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: boolean
  data: any
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})
</script>
