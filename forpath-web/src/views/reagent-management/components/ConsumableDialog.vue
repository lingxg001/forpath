<template>
  <el-dialog v-model="visible" :title="isEdit ? '编辑耗材' : '新增耗材'" width="700px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="耗材名称" prop="name"><el-input v-model="form.name" placeholder="请输入耗材名称" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="耗材编号" prop="code"><el-input v-model="form.code" placeholder="请输入耗材编号" /></el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="规格型号" prop="specification"><el-input v-model="form.specification" placeholder="请输入规格型号" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="单位" prop="unit">
            <el-select v-model="form.unit" placeholder="请选择单位" style="width: 100%">
              <el-option label="个" value="个" /><el-option label="包" value="包" /><el-option label="盒" value="盒" />
              <el-option label="箱" value="箱" /><el-option label="卷" value="卷" /><el-option label="套" value="套" />
              <el-option label="片" value="片" /><el-option label="支" value="支" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="生产厂家" prop="manufacturer"><el-input v-model="form.manufacturer" placeholder="请输入生产厂家" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="库存数量" prop="stock_quantity"><el-input-number v-model="form.stock_quantity" :min="0" style="width: 100%" /></el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="库存预警值" prop="min_stock"><el-input-number v-model="form.min_stock" :min="0" style="width: 100%" /></el-form-item>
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
import { ref, computed, watch, onUnmounted } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'

const props = defineProps<{ modelValue: boolean; editData: any }>()
const emit = defineEmits(['update:modelValue', 'submit'])

const visible = computed({ get: () => props.modelValue, set: v => emit('update:modelValue', v) })
const isEdit = computed(() => !!props.editData)
const formRef = ref<FormInstance>()
const loading = ref(false)
let submitTimer: ReturnType<typeof setTimeout> | null = null

const form = ref<any>({ name: '', code: '', specification: '', unit: '个', manufacturer: '', stock_quantity: 0, min_stock: 10 })

watch(() => props.editData, (data) => {
  if (data) form.value = { ...data }
  else form.value = { name: '', code: '', specification: '', unit: '个', manufacturer: '', stock_quantity: 0, min_stock: 10 }
}, { immediate: true })

const rules: FormRules = {
  name: [{ required: true, message: '请输入耗材名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入耗材编号', trigger: 'blur' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  stock_quantity: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  min_stock: [{ required: true, message: '请输入库存预警值', trigger: 'blur' }]
}

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) {
      loading.value = true
      submitTimer = setTimeout(() => { emit('submit', { ...form.value, id: props.editData?.id }); loading.value = false; visible.value = false }, 300)
    }
  })
}

onUnmounted(() => {
  if (submitTimer) clearTimeout(submitTimer)
})
</script>
