import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import { colorVisionApi } from '../api/color-vision'

export interface ColorVisionForm {
  personnelId: number | undefined
  testDate: string
  testMethod: string
  colorVisionType: string
  expiryDate: string
  remarks: string
}

export function useColorVisionForm(
  personnelList: any[],
  getMockTests: () => any[],
  saveMockTests: (tests: any[]) => void,
  loadTests: () => Promise<void>
) {
  const dialogVisible = ref(false)
  const saveLoading = ref(false)
  const formRef = ref<FormInstance>()

  const formData = reactive<ColorVisionForm>({
    personnelId: undefined,
    testDate: '',
    testMethod: '',
    colorVisionType: '',
    expiryDate: '',
    remarks: ''
  })

  const formRules = {
    personnelId: [{ required: true, message: '请选择人员', trigger: 'change' }],
    testDate: [{ required: true, message: '请选择检查日期', trigger: 'change' }],
    testMethod: [{ required: true, message: '请选择检查方式', trigger: 'change' }],
    colorVisionType: [{ required: true, message: '请选择色觉类型', trigger: 'change' }],
    expiryDate: [{ required: true, message: '请选择有效期', trigger: 'change' }]
  }

  // 打开新增弹窗
  const openAddModal = () => {
    resetForm()
    dialogVisible.value = true
  }

  // 重置表单
  const resetForm = () => {
    formData.personnelId = undefined
    formData.testDate = new Date().toISOString().split('T')[0]
    formData.testMethod = ''
    formData.colorVisionType = ''
    formData.remarks = ''
    formData.expiryDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0]
    formRef.value?.resetFields()
  }

  // 保存测试
  const saveTest = async () => {
    if (!formRef.value) return

    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    saveLoading.value = true
    try {
      const personnel = personnelList.find(p => p.id === formData.personnelId)
      
      // 构建符合后端格式的数据
      const saveData = {
        code: `CV${Date.now()}`,
        personnelId: String(formData.personnelId),
        personnelName: personnel?.name || '未知',
        department: personnel?.department || personnel?.position || '',
        testDate: formData.testDate,
        result: formData.colorVisionType === 'NORMAL' ? '正常' : '异常',
        tester: '',
        remarks: formData.remarks,
        nextTestDate: formData.expiryDate,
        status: '已完成'
      }

      const res: any = await colorVisionApi.save(saveData)
      if (res.code === 200 || res.code === 201) {
        dialogVisible.value = false
        await loadTests()
        ElMessage.success('保存成功')
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
    } finally {
      saveLoading.value = false
    }
  }

  return {
    dialogVisible,
    saveLoading,
    formRef,
    formData,
    formRules,
    openAddModal,
    resetForm,
    saveTest
  }
}
