<template>
  <el-dialog :title="isEdit ? '编辑试剂' : '新增试剂'" v-model="visible" width="800px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="试剂名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入试剂名称" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="试剂编号" prop="code">
            <el-input v-model="form.code" placeholder="请输入试剂编号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="类型" prop="type">
            <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
              <el-option label="试剂" value="REAGENT" />
              <el-option label="标准品" value="STANDARD" />
              <el-option label="质控品" value="CONTROL" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="CAS号" prop="cas_number">
            <el-input v-model="form.cas_number" placeholder="请输入CAS号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="批次号" prop="batch_number">
            <el-input v-model="form.batch_number" placeholder="请输入批次号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="规格型号" prop="specification">
            <el-input v-model="form.specification" placeholder="请输入规格型号" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="单位" prop="unit">
            <el-select v-model="form.unit" placeholder="请选择单位" style="width: 100%">
              <el-option label="瓶" value="瓶" />
              <el-option label="盒" value="盒" />
              <el-option label="支" value="支" />
              <el-option label="包" value="包" />
              <el-option label="套" value="套" />
              <el-option label="g" value="g" />
              <el-option label="mg" value="mg" />
              <el-option label="L" value="L" />
              <el-option label="mL" value="mL" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="生产厂家" prop="manufacturer">
            <el-input v-model="form.manufacturer" placeholder="请输入生产厂家" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="供应商" prop="supplier">
            <el-input v-model="form.supplier" placeholder="请输入供应商" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="存储条件" prop="storage_condition">
            <el-select v-model="form.storage_condition" placeholder="请选择存储条件" style="width: 100%">
              <el-option label="常温" value="常温" />
              <el-option label="2-8°C冷藏" value="2-8°C冷藏" />
              <el-option label="-20°C冷冻" value="-20°C冷冻" />
              <el-option label="-80°C超低温" value="-80°C超低温" />
              <el-option label="避光保存" value="避光保存" />
              <el-option label="干燥保存" value="干燥保存" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="存放位置" prop="storage_location">
            <el-input v-model="form.storage_location" placeholder="请输入存放位置" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="有效期" prop="expiry_date">
            <el-date-picker v-model="form.expiry_date" type="date" placeholder="请选择有效期" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="入库日期" prop="in_date">
            <el-date-picker v-model="form.in_date" type="date" placeholder="请选择入库日期" value-format="YYYY-MM-DD" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="库存数量" prop="stock_quantity">
            <el-input-number v-model="form.stock_quantity" :min="0" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="库存预警值" prop="min_stock">
            <el-input-number v-model="form.min_stock" :min="0" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

const props = defineProps<{
  modelValue: boolean
  editData: any
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  submit: [form: any]
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const isEdit = computed(() => !!props.editData)
const formRef = ref<FormInstance>()
const loading = ref(false)

const form = reactive({
  id: 0, name: '', code: '', type: 'REAGENT', cas_number: '', batch_number: '',
  specification: '', unit: '瓶', manufacturer: '', supplier: '',
  storage_condition: '常温', storage_location: '', expiry_date: '',
  in_date: new Date().toISOString().split('T')[0], stock_quantity: 0, min_stock: 5
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入试剂名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入试剂编号', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  batch_number: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  expiry_date: [{ required: true, message: '请选择有效期', trigger: 'change' }],
  stock_quantity: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  min_stock: [{ required: true, message: '请输入库存预警值', trigger: 'blur' }]
}

watch(() => props.editData, (val) => {
  if (val) Object.assign(form, val)
  else Object.assign(form, { id: 0, name: '', code: '', type: 'REAGENT', cas_number: '', batch_number: '', specification: '', unit: '瓶', manufacturer: '', supplier: '', storage_condition: '常温', storage_location: '', expiry_date: '', in_date: new Date().toISOString().split('T')[0], stock_quantity: 0, min_stock: 5 })
}, { immediate: true })

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) {
      emit('submit', { ...form })
    }
  })
}
</script>
