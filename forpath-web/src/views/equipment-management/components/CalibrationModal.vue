<template>
  <el-dialog v-model="visible" title="新增校准记录" width="700px" destroy-on-close>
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
          <el-form-item label="校准类型" prop="calibrationType">
            <el-select v-model="form.calibrationType" placeholder="请选择" style="width: 100%">
              <el-option label="校准" value="CALIBRATION" />
              <el-option label="检定" value="VERIFICATION" />
              <el-option label="内部核查" value="INTERNAL_CHECK" />
              <el-option label="期间核查" value="PERIODIC_CHECK" />
              <el-option label="修复后验证" value="REPAIR_VERIFICATION" />
              <el-option label="验收校准" value="ACCEPTANCE" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="校准日期" prop="calibrationDate">
            <el-date-picker v-model="form.calibrationDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="下次校准">
            <el-date-picker v-model="form.nextCalibrationDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="校准机构">
            <el-input v-model="form.calibrationOrg" placeholder="如：XX计量测试中心" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="证书编号">
            <el-input v-model="form.certificateNo" placeholder="请输入证书编号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="校准结果" prop="calibrationResult">
            <el-select v-model="form.calibrationResult" placeholder="请选择" style="width: 100%">
              <el-option label="合格" value="PASS" />
              <el-option label="有条件合格" value="CONDITIONAL_PASS" />
              <el-option label="不合格" value="FAIL" />
              <el-option label="不适用" value="NOT_APPLICABLE" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="校准费用">
            <el-input-number v-model="form.calibrationCost" :precision="2" :min="0" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="校准结论">
            <el-input v-model="form.calibrationConclusion" type="textarea" :rows="2" placeholder="请输入校准结论" />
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
  calibrationType: 'CALIBRATION',
  calibrationDate: '',
  nextCalibrationDate: '',
  calibrationOrg: '',
  certificateNo: '',
  calibrationResult: 'PASS',
  calibrationCost: 0,
  calibrationConclusion: ''
})

const rules: FormRules = {
  equipmentId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  calibrationType: [{ required: true, message: '请选择校准类型', trigger: 'change' }],
  calibrationDate: [{ required: true, message: '请选择校准日期', trigger: 'change' }],
  calibrationResult: [{ required: true, message: '请选择校准结果', trigger: 'change' }]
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
