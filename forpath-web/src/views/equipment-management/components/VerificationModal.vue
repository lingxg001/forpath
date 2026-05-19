<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑验证记录' : '新增验证记录'" width="600px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备" prop="equipmentId">
            <el-select v-model="form.equipmentId" placeholder="请选择设备" style="width: 100%">
              <el-option v-for="item in equipmentList" :key="item.id" :label="`${item.name} (${item.model || '无型号'})`" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="验证日期" prop="verificationDate">
            <el-date-picker v-model="form.verificationDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="触发原因" prop="triggerReason">
            <el-select v-model="form.triggerReason" placeholder="请选择" style="width: 100%">
              <el-option label="新设备验收" value="新设备验收" />
              <el-option label="定期验证" value="定期验证" />
              <el-option label="维修后验证" value="维修后验证" />
              <el-option label="搬迁后验证" value="搬迁后验证" />
              <el-option label="其他" value="其他" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="验证结果">
            <el-select v-model="form.result" placeholder="请选择" style="width: 100%">
              <el-option label="通过" value="PASS" />
              <el-option label="失败" value="FAIL" />
              <el-option label="待定" value="PENDING" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input v-model="form.remarks" type="textarea" :rows="3" placeholder="输入验证备注..." />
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
import { ref, reactive, computed, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

const props = defineProps<{
  modelValue: boolean
  isEdit: boolean
  data: any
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
  id: null as number | null,
  equipmentId: null as number | null,
  verificationDate: '',
  triggerReason: '',
  result: 'PASS',
  remarks: ''
})

const rules: FormRules = {
  equipmentId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  verificationDate: [{ required: true, message: '请选择验证日期', trigger: 'change' }],
  triggerReason: [{ required: true, message: '请选择触发原因', trigger: 'change' }]
}

watch(() => props.data, (val) => {
  if (val) {
    Object.assign(form, val)
  } else {
    Object.assign(form, { id: null, equipmentId: null, verificationDate: '', triggerReason: '', result: 'PASS', remarks: '' })
  }
}, { immediate: true })

const handleSave = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) emit('save', { ...form })
  })
}
</script>
