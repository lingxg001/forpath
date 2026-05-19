/**
 * 标本管理对话框逻辑
 */
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type { Specimen } from '../types/specimen'
import { specimenApi, updateSpecimen } from '../api/specimen'

export function useSpecimenDialog() {
  // 创建/编辑对话框
  const createDialogVisible = ref(false)
  const createFormRef = ref<FormInstance>()
  const isEdit = ref(false)
  const editId = ref<number | null>(null)
  const submitLoading = ref(false)

  const createForm = reactive({
    barcode: '',
    pathologyNo: '',
    patientName: '',
    patientId: '',
    specimenType: 'BIOPSY' as Specimen['specimenType'],
    specimenSite: '',
    quantity: 1,
    department: '',
    doctor: '',
    collectionTime: '',
    fixationTime: '',
    clinicalDiagnosis: '',
    clinicalHistory: '',
    remarks: ''
  })

  const createFormRules: FormRules = {
    barcode: [{ required: true, message: '请输入条码号', trigger: 'blur' }],
    pathologyNo: [{ required: true, message: '请输入病理号', trigger: 'blur' }],
    patientName: [{ required: true, message: '请输入患者姓名', trigger: 'blur' }],
    patientId: [{ required: true, message: '请输入患者ID', trigger: 'blur' }],
    specimenType: [{ required: true, message: '请选择样本类型', trigger: 'change' }],
    specimenSite: [{ required: true, message: '请输入取材部位', trigger: 'blur' }],
    quantity: [{ required: true, message: '请输入数量', trigger: 'blur' }],
    department: [{ required: true, message: '请选择送检科室', trigger: 'change' }],
    doctor: [{ required: true, message: '请输入送检医生', trigger: 'blur' }],
    collectionTime: [{ required: true, message: '请选择采集时间', trigger: 'change' }],
    clinicalDiagnosis: [{ required: true, message: '请输入临床诊断', trigger: 'blur' }]
  }

  // 接收对话框
  const receiveDialogVisible = ref(false)
  const receiveFormRef = ref<FormInstance>()
  const currentReceiveSpecimenId = ref<string>('')

  const receiveForm = reactive({
    receiver: '',
    receiveTime: '',
    specimenCondition: '合格' as '合格' | '不合格',
    rejectReason: '',
    remarks: ''
  })

  const receiveFormRules: FormRules = {
    receiver: [{ required: true, message: '请输入接收人', trigger: 'blur' }],
    receiveTime: [{ required: true, message: '请选择接收时间', trigger: 'change' }],
    specimenCondition: [{ required: true, message: '请选择标本状态', trigger: 'change' }],
    rejectReason: [{ required: true, message: '请输入拒收原因', trigger: 'blur' }]
  }

  // 详情对话框
  const detailDialogVisible = ref(false)

  // 打开创建对话框
  const openCreateModal = () => {
    isEdit.value = false
    editId.value = null
    Object.assign(createForm, {
      barcode: '',
      pathologyNo: `P${new Date().getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`,
      patientName: '',
      patientId: '',
      specimenType: 'BIOPSY',
      specimenSite: '',
      quantity: 1,
      department: '',
      doctor: '',
      collectionTime: '',
      fixationTime: '',
      clinicalDiagnosis: '',
      clinicalHistory: '',
      remarks: ''
    })
    createDialogVisible.value = true
  }

  // 打开编辑对话框
  const openEditModal = (row: Specimen) => {
    isEdit.value = true
    editId.value = row.id
    Object.assign(createForm, { ...row })
    createDialogVisible.value = true
  }

  // 打开接收对话框
  const openReceiveModal = (row: Specimen) => {
    currentReceiveSpecimenId.value = String(row.id)
    receiveForm.receiver = ''
    receiveForm.receiveTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
    receiveForm.specimenCondition = '合格'
    receiveForm.rejectReason = ''
    receiveForm.remarks = ''
    receiveDialogVisible.value = true
  }

  // 提交创建/编辑
  const submitCreate = async (allSpecimens: Specimen[], callback: () => void): Promise<boolean> => {
    if (!createFormRef.value) return false
    const valid = await createFormRef.value.validate().catch(() => false)
    if (!valid) return false

    submitLoading.value = true
    try {
      const submitData: any = {
        ...createForm,
        id: isEdit.value && editId.value ? String(editId.value) : undefined
      }
      
      const res: any = await specimenApi.save(submitData)
      
      if (res.code === 200) {
        if (isEdit.value) {
          ElMessage.success('样本信息更新成功')
        } else {
          ElMessage.success('样本登记成功')
        }
        createDialogVisible.value = false
        callback()
        return true
      } else {
        ElMessage.error(res.message || '保存失败')
        return false
      }
    } catch (error) {
      ElMessage.error('保存失败')
      console.error(error)
      return false
    } finally {
      submitLoading.value = false
    }
  }

  // 提交接收
  const submitReceive = async (currentSpecimen: Specimen | null, callback: () => void): Promise<boolean> => {
    if (!receiveFormRef.value || !currentSpecimen) return false

    const valid = await receiveFormRef.value.validate().catch(() => false)
    if (!valid) return false

    submitLoading.value = true
    try {
      const updateData: any = {
        ...currentSpecimen,
        status: receiveForm.specimenCondition === '不合格' ? 'REJECTED' : 'RECEIVED',
        receiver: receiveForm.specimenCondition === '不合格' ? '' : receiveForm.receiver,
        receiveTime: receiveForm.specimenCondition === '不合格' ? '' : receiveForm.receiveTime,
        remarks: receiveForm.remarks || currentSpecimen.remarks
      }
      
      const res: any = await updateSpecimen(String(currentSpecimen.id), updateData)
      
      if (res.code === 200) {
        if (receiveForm.specimenCondition === '不合格') {
          ElMessage.warning('样本已拒收')
        } else {
          ElMessage.success('样本接收成功')
        }
        receiveDialogVisible.value = false
        callback()
        return true
      } else {
        ElMessage.error(res.message || '操作失败')
        return false
      }
    } catch (error) {
      ElMessage.error('操作失败')
      console.error(error)
      return false
    } finally {
      submitLoading.value = false
    }
  }

  // 查看详情
  const viewDetail = (row: Specimen) => {
    detailDialogVisible.value = true
  }

  return {
    createDialogVisible,
    createFormRef,
    createForm,
    createFormRules,
    isEdit,
    submitLoading,
    receiveDialogVisible,
    receiveFormRef,
    receiveForm,
    receiveFormRules,
    detailDialogVisible,
    openCreateModal,
    openEditModal,
    openReceiveModal,
    submitCreate,
    submitReceive,
    viewDetail
  }
}
