<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑设备' : '新增设备'" width="800px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="设备名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入设备名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="资产编号">
            <el-input v-model="form.asset_code" placeholder="如：PATH-EQ-001" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="设备分类">
            <el-select v-model="form.equipment_category" placeholder="请选择" style="width: 100%">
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
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="型号">
            <el-input v-model="form.model" placeholder="请输入型号" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="制造商">
            <el-input v-model="form.manufacturer" placeholder="请输入制造商" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="序列号">
            <el-input v-model="form.serial_number" placeholder="请输入序列号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="安装位置">
            <el-input v-model="form.location" placeholder="如：病理技术室" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="所属科室">
            <el-input v-model="form.department" placeholder="如：病理中心" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="责任人">
            <el-input v-model="form.responsible_person" placeholder="责任人姓名" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="设备状态">
            <el-select v-model="form.status" placeholder="请选择" style="width: 100%">
              <el-option label="在用" value="IN_USE" />
              <el-option label="维修" value="MAINTENANCE" />
              <el-option label="校准" value="CALIBRATION" />
              <el-option label="闲置" value="STORED" />
              <el-option label="报废" value="RETIRED" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="采购日期">
            <el-date-picker v-model="form.purchase_date" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="安装日期">
            <el-date-picker v-model="form.installation_date" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="保修到期">
            <el-date-picker v-model="form.warranty_expiry" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="校准周期(月)">
            <el-input-number v-model="form.calibration_cycle" :min="1" :max="60" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="维护周期(月)">
            <el-input-number v-model="form.maintenance_cycle" :min="1" :max="60" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="技术参数">
            <el-input v-model="form.technical_params" type="textarea" :rows="2" placeholder="请输入技术参数" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="应用范围">
            <el-input v-model="form.application_scope" type="textarea" :rows="2" placeholder="请输入应用范围" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input v-model="form.remarks" type="textarea" :rows="2" placeholder="请输入备注" />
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
import { ref, reactive, watch, computed } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

const props = defineProps<{
  modelValue: boolean
  isEdit: boolean
  data: any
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
  name: '',
  asset_code: '',
  equipment_category: '',
  model: '',
  manufacturer: '',
  serial_number: '',
  location: '',
  department: '',
  responsible_person: '',
  status: 'IN_USE',
  purchase_date: '',
  installation_date: '',
  warranty_expiry: '',
  calibration_cycle: 12,
  maintenance_cycle: 6,
  technical_params: '',
  application_scope: '',
  remarks: ''
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入设备名称', trigger: 'blur' }]
}

watch(() => props.data, (val) => {
  if (val) {
    Object.assign(form, val)
  } else {
    Object.assign(form, {
      id: null, name: '', asset_code: '', equipment_category: '', model: '', manufacturer: '',
      serial_number: '', location: '', department: '', responsible_person: '', status: 'IN_USE',
      purchase_date: '', installation_date: '', warranty_expiry: '', calibration_cycle: 12,
      maintenance_cycle: 6, technical_params: '', application_scope: '', remarks: ''
    })
  }
}, { immediate: true })

const handleSave = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) {
      emit('save', { ...form })
    }
  })
}
</script>
