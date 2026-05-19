import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { storage } from '@/utils/storage'
import type { FormInstance } from 'element-plus'
import type { Personnel, Agreement, AgreementForm } from '../types'
import { USE_MOCK, STORAGE_KEY } from '../utils/constants'
import { confidentialityApi } from '../api/confidentiality'

export function useConfidentialityForm(
  personnelList: Personnel[],
  loadAgreements: () => Promise<void>,
  loadStatistics: () => Promise<void>
) {
  // 弹窗状态
  const dialogVisible = ref(false)
  const saving = ref(false)
  const dialogTitle = ref('新增保密协议')
  const formRef = ref<FormInstance>()

  // 表单数据
  const formData = reactive<AgreementForm>({
    agreementNo: '',
    personnelId: undefined,
    agreementType: '',
    validityType: '',
    signDate: '',
    expiryDate: '',
    remarks: ''
  })

  // 表单校验规则
  const formRules = {
    agreementNo: [{ required: true, message: '请输入协议编号', trigger: 'blur' }],
    personnelId: [{ required: true, message: '请选择人员', trigger: 'change' }],
    agreementType: [{ required: true, message: '请选择协议类型', trigger: 'change' }],
    validityType: [{ required: true, message: '请选择有效期类型', trigger: 'change' }],
    signDate: [{ required: true, message: '请选择签署日期', trigger: 'change' }]
  }

  // 打开新增弹窗
  const openAddModal = () => {
    dialogTitle.value = '新增保密协议'
    dialogVisible.value = true

    // 重置表单
    formData.agreementNo = ''
    formData.personnelId = undefined
    formData.agreementType = ''
    formData.validityType = ''
    formData.signDate = new Date().toISOString().split('T')[0]
    formData.expiryDate = ''
    formData.remarks = ''
  }

  // 保存协议
  const saveAgreement = async () => {
    if (!formRef.value) return

    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    saving.value = true

    if (USE_MOCK) {
      const agreements = storage.get<any[]>(STORAGE_KEY, [])

      const personnel = personnelList.find(p => p.id === formData.personnelId)

      agreements.push({
        id: agreements.length + 1,
        agreementNo: formData.agreementNo,
        personnelId: formData.personnelId,
        personnelName: personnel?.name || '未知',
        agreementType: formData.agreementType,
        validityType: formData.validityType,
        signDate: formData.signDate,
        expiryDate: formData.expiryDate,
        remarks: formData.remarks
      })

      storage.set(STORAGE_KEY, agreements)
      dialogVisible.value = false
      await loadAgreements()
      await loadStatistics()
      ElMessage.success('保存成功')
      saving.value = false
      return
    }

    // 使用真实API保存协议
    try {
      const personnel = personnelList.find(p => p.id === formData.personnelId)
      
      const data = {
        code: formData.agreementNo,
        type: formData.agreementType,
        title: `${personnel?.name || '未知'}的保密协议`,
        personnelId: String(formData.personnelId),
        personnelName: personnel?.name || '未知',
        signDate: formData.signDate,
        expireDate: formData.expiryDate,
        remarks: formData.remarks,
        status: '有效'
      }

      await confidentialityApi.save(data)
      
      dialogVisible.value = false
      await loadAgreements()
      await loadStatistics()
      ElMessage.success('保存成功')
    } catch (error) {
      console.error('保存失败:', error)
      ElMessage.error('保存失败: ' + (error as Error).message)
    } finally {
      saving.value = false
    }
  }

  return {
    dialogVisible,
    saving,
    dialogTitle,
    formRef,
    formData,
    formRules,
    openAddModal,
    saveAgreement
  }
}
