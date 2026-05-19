<template>
  <el-dialog v-model="visible" title="新增维护记录" width="700px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="选择设备" prop="equipmentId">
            <el-select v-model="form.equipmentId" placeholder="请选择设备" style="width: 100%">
              <el-option v-for="item in equipmentList" :key="item.id" :label="`${item.name} (${item.model || '无型号'})`" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="维护类型" prop="maintenanceType">
            <el-select v-model="form.maintenanceType" placeholder="请选择" style="width: 100%" @change="handleTypeChange">
              <el-option label="日常维护" value="ROUTINE" />
              <el-option label="预防性维护" value="PREVENTIVE" />
              <el-option label="故障维修" value="CORRECTIVE" />
              <el-option label="紧急维修" value="EMERGENCY" />
              <el-option label="升级改造" value="UPGRADE" />
              <el-option label="移机" value="RELOCATION" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="维护日期" prop="maintenanceDate">
            <el-date-picker v-model="form.maintenanceDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="服务商">
            <el-input v-model="form.serviceProvider" placeholder="如：厂家工程师" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="故障描述">
            <el-input v-model="form.faultDescription" type="textarea" :rows="2" placeholder="请输入故障描述" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="维护措施">
            <el-input v-model="form.maintenanceMeasures" type="textarea" :rows="2" placeholder="请输入维护措施" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="更换配件">
            <el-input v-model="form.partsReplaced" placeholder="请输入更换配件" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="维护结果" prop="maintenanceResult">
            <el-select v-model="form.maintenanceResult" placeholder="请选择" style="width: 100%">
              <el-option label="已完成" value="COMPLETED" />
              <el-option label="待配件" value="PENDING_PARTS" />
              <el-option label="待外修" value="PENDING_EXTERNAL" />
              <el-option label="无法修复" value="UNREPAIRABLE" />
              <el-option label="已报废" value="DECOMMISSIONED" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="停机时长(小时)">
            <el-input-number v-model="form.downtimeHours" :min="0" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="维护费用">
            <el-input-number v-model="form.maintenanceCost" :precision="2" :min="0" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item>
            <el-checkbox v-model="form.affectsResults">影响检验结果，需验证</el-checkbox>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

const props = defineProps<{
  modelValue: boolean
  equipmentList: any[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  save: [data: any]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const formRef = ref<FormInstance>()
const form = reactive({
  equipmentId: null as number | null,
  maintenanceType: 'ROUTINE',
  maintenanceDate: '',
  serviceProvider: '',
  faultDescription: '',
  maintenanceMeasures: '',
  partsReplaced: '',
  maintenanceResult: 'COMPLETED',
  downtimeHours: 0,
  maintenanceCost: 0,
  affectsResults: false
})

const rules: FormRules = {
  equipmentId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  maintenanceType: [{ required: true, message: '请选择维护类型', trigger: 'change' }],
  maintenanceDate: [{ required: true, message: '请选择维护日期', trigger: 'change' }],
  maintenanceResult: [{ required: true, message: '请选择维护结果', trigger: 'change' }]
}

const handleTypeChange = (val: string) => {
  form.affectsResults = ['CORRECTIVE', 'EMERGENCY'].includes(val)
}

const handleSave = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) {
      const equipment = props.equipmentList.find(e => e.id === form.equipmentId)
      emit('save', { ...form, equipmentName: equipment?.name || '' })
      formRef.value?.resetFields()
    }
  })
}
</script>
