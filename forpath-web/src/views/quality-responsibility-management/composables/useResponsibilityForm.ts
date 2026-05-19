import { ref, reactive, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type { Responsibility } from '../types/responsibility'
import { createDefaultForm } from '../utils/helpers'

/**
 * 职责表单管理
 */
export function useResponsibilityForm(
  responsibilityList: () => Responsibility[],
  reloadData: () => void
) {
  const dialogVisible = ref(false)
  const dialogTitle = ref('新增质量职责')
  const saving = ref(false)
  const formRef = ref<FormInstance>()
  const kpiInput = ref('')

  const formData = reactive<Responsibility>(createDefaultForm())

  const formRules = {
    responsibilityName: [{ required: true, message: '请输入职责名称', trigger: 'blur' }],
    responsibilityType: [{ required: true, message: '请选择职责类型', trigger: 'change' }]
  }

  // 显示新增弹窗
  const showResponsibilityModal = () => {
    dialogTitle.value = '新增质量职责'
    Object.assign(formData, createDefaultForm())
    kpiInput.value = ''
    dialogVisible.value = true
  }

  // 显示编辑弹窗
  const editResponsibility = (item: Responsibility) => {
    dialogTitle.value = '编辑质量职责'
    Object.assign(formData, item)
    kpiInput.value = ''
    dialogVisible.value = true
  }

  // 添加 KPI
  const addKpi = () => {
    if (!kpiInput.value.trim()) return
    if (!formData.kpiList) formData.kpiList = []
    if (!formData.kpiList.includes(kpiInput.value.trim())) {
      formData.kpiList.push(kpiInput.value.trim())
    }
    kpiInput.value = ''
  }

  // 移除 KPI
  const removeKpi = (index: number) => {
    formData.kpiList?.splice(index, 1)
  }

  // 保存职责
  let saveTimer: ReturnType<typeof setTimeout> | null = null

  const saveResponsibility = async () => {
    if (!formRef.value) return
    
    const valid = await formRef.value.validate().catch(() => false)
    if (valid) {
      saving.value = true
      saveTimer = setTimeout(() => {
        ElMessage.success(formData.id ? '更新成功' : '新增成功')
        saving.value = false
        dialogVisible.value = false
        reloadData()
      }, 500)
    }
  }

  onUnmounted(() => {
    if (saveTimer) clearTimeout(saveTimer)
  })

  // 删除职责
  const deleteResponsibility = (item: Responsibility) => {
    ElMessageBox.confirm(
      `确定要删除职责"${item.responsibilityName}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      const list = responsibilityList()
      const index = list.findIndex(r => r.id === item.id)
      if (index > -1) {
        list.splice(index, 1)
        ElMessage.success('删除成功')
        reloadData()
      }
    }).catch(() => {})
  }

  return {
    dialogVisible,
    dialogTitle,
    saving,
    formRef,
    kpiInput,
    formData,
    formRules,
    showResponsibilityModal,
    editResponsibility,
    addKpi,
    removeKpi,
    saveResponsibility,
    deleteResponsibility
  }
}
