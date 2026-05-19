import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type { FacilityForm } from '../types'
import { createFacility, updateFacility, deleteFacility } from '../api/facility'

export function useFacilityForm(loadFacilities: () => Promise<void>) {
  // 弹窗状态
  const facilityDialogVisible = ref(false)
  const facilityDialogTitle = computed(() => isEdit.value ? '编辑设施' : '新增设施')
  const facilityFormRef = ref<FormInstance>()
  const isEdit = ref(false)
  const saving = ref(false)

  // 表单数据
  const facilityForm = reactive<FacilityForm>({
    id: null,
    facilityCode: '',
    name: '',
    type: '',
    departmentId: null,
    location: '',
    biosafetyLevel: '',
    status: 'ACTIVE',
    responsiblePersonId: null,
    description: ''
  })

  // 表单校验规则
  const facilityRules: FormRules = {
    facilityCode: [{ required: true, message: '请输入设施编号', trigger: 'blur' }],
    name: [{ required: true, message: '请输入设施名称', trigger: 'blur' }],
    type: [{ required: true, message: '请选择设施类型', trigger: 'change' }],
    status: [{ required: true, message: '请选择状态', trigger: 'change' }]
  }

  // 重置表单
  const resetForm = () => {
    Object.assign(facilityForm, {
      id: null,
      facilityCode: '',
      name: '',
      type: '',
      departmentId: null,
      location: '',
      biosafetyLevel: '',
      status: 'ACTIVE',
      responsiblePersonId: null,
      description: ''
    })
  }

  // 新增设施
  const openAddModal = () => {
    isEdit.value = false
    resetForm()
    facilityDialogVisible.value = true
  }

  // 编辑设施
  const editFacility = (row: any) => {
    isEdit.value = true
    Object.assign(facilityForm, {
      ...row,
      departmentId: row.department?.id,
      responsiblePersonId: row.responsiblePerson?.id
    })
    facilityDialogVisible.value = true
  }

  // 删除设施
  const handleDeleteFacility = async (row: any) => {
    try {
      await ElMessageBox.confirm(`确定删除设施 ${row.name} 吗？`, '提示', {
        type: 'warning'
      })
      
      const res: any = await deleteFacility(String(row.id))
      
      if (res.code === 200) {
        ElMessage.success('删除成功')
        await loadFacilities()
      } else {
        ElMessage.error(res.message || '删除失败')
      }
    } catch (error) {
      if (error !== 'cancel') {
        console.error('删除设施失败:', error)
        ElMessage.error('删除设施失败')
      }
    }
  }

  // 保存设施
  const saveFacility = async () => {
    if (!facilityFormRef.value) return
    
    const valid = await facilityFormRef.value.validate().catch(() => false)
    if (valid) {
      saving.value = true
      try {
        // 将前端表单数据映射到后端 API 格式
        const apiData = {
          code: facilityForm.facilityCode,
          name: facilityForm.name,
          category: facilityForm.type,
          type: facilityForm.type,
          location: facilityForm.location,
          department: facilityForm.departmentId ? String(facilityForm.departmentId) : undefined,
          responsiblePerson: facilityForm.responsiblePersonId ? String(facilityForm.responsiblePersonId) : undefined,
          status: facilityForm.status,
          remarks: facilityForm.description
        }
        
        let res: any
        
        if (isEdit.value && facilityForm.id) {
          // 更新设施
          res = await updateFacility(String(facilityForm.id), apiData)
        } else {
          // 创建设施
          res = await createFacility(apiData)
        }
        
        if (res.code === 200) {
          facilityDialogVisible.value = false
          ElMessage.success(isEdit.value ? '更新成功' : '新增成功')
          await loadFacilities()
        } else {
          ElMessage.error(res.message || (isEdit.value ? '更新失败' : '新增失败'))
        }
      } catch (error) {
        console.error('保存设施失败:', error)
        ElMessage.error('保存设施失败')
      } finally {
        saving.value = false
      }
    }
  }

  return {
    facilityDialogVisible,
    facilityDialogTitle,
    facilityFormRef,
    facilityForm,
    facilityRules,
    isEdit,
    saving,
    openAddModal,
    editFacility,
    deleteFacility: handleDeleteFacility,
    saveFacility
  }
}
