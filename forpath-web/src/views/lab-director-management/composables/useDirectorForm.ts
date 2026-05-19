import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { Director, Personnel, DirectorForm } from '../types/director'
import { createDefaultDirectorForm, readFileAsDataURL } from '../utils/helpers'
import { labDirectorApi } from '../api/lab-director'

/**
 * 主任表单管理
 */
export function useDirectorForm(
  personnelOptions: Personnel[],
  currentDirector: () => Director | null,
  updateCurrentDirector: (d: Director | null) => void,
  updateDirectorList: (fn: (list: Director[]) => void) => void,
  refreshData: () => void
) {
  const directorModalVisible = ref(false)
  const saving = ref(false)
  const previewAvatarUrl = ref('')
  const currentAvatarData = ref('')
  const directorFormRef = ref()

  const directorForm = reactive<DirectorForm>(createDefaultDirectorForm())

  const formRules = {
    personnelId: [{ required: true, message: '请选择人员', trigger: 'change' }],
    appointmentDate: [{ required: true, message: '请选择任命日期', trigger: 'change' }],
    authorities: [{ required: true, message: '请选择管理权限范围', trigger: 'change' }]
  }

  // 显示弹窗
  const showDirectorModal = () => {
    Object.assign(directorForm, createDefaultDirectorForm())
    previewAvatarUrl.value = ''
    currentAvatarData.value = ''
    directorModalVisible.value = true
  }

  // 预览新头像
  const previewNewAvatar = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    const dataUrl = await readFileAsDataURL(file)
    previewAvatarUrl.value = dataUrl
    currentAvatarData.value = dataUrl
  }

  // 保存主任
  const saveDirector = async () => {
    const valid = await directorFormRef.value?.validate().catch(() => false)
    if (!valid) return

    saving.value = true

    try {
      const person = personnelOptions.find(p => p.id === directorForm.personnelId)
      if (!person) {
        ElMessage.error('未找到选择的人员')
        saving.value = false
        return
      }

      // 处理前任主任离职 - 更新前任主任状态
      if (directorForm.isCurrent && currentDirector()) {
        const prevDirector = currentDirector()
        if (prevDirector && prevDirector.id) {
          await labDirectorApi.update(String(prevDirector.id), {
            ...convertDirectorToApiData(prevDirector),
            status: 'INACTIVE',
            expiryDate: directorForm.appointmentDate
          })
        }
      }

      // 创建新主任数据
      const newDirector: Director = {
        id: Date.now(),
        personnelId: directorForm.personnelId!,
        personnelName: person.name,
        title: directorForm.title,
        position: person.position,
        department: person.department,
        appointmentDate: directorForm.appointmentDate,
        authorities: directorForm.authorities,
        professionalBackground: directorForm.professionalBackground,
        managementScope: directorForm.managementScope,
        responsibilities: directorForm.responsibilities,
        isCurrent: directorForm.isCurrent === 1,
        avatar: currentAvatarData.value,
        status: directorForm.isCurrent === 1 ? 'ACTIVE' : 'INACTIVE'
      }

      // 调用 API 创建新主任
      const apiData = convertDirectorToApiData(newDirector)
      const res: any = await labDirectorApi.create(apiData)
      
      if (res.code === 200 || res.code === 201) {
        // 更新本地状态
        newDirector.id = res.data?.id ? Number(res.data.id) : newDirector.id
        
        updateDirectorList((list) => list.push(newDirector))

        if (directorForm.isCurrent) {
          updateCurrentDirector(newDirector)
        }

        directorModalVisible.value = false
        ElMessage.success('任命成功')
        refreshData()
      } else {
        ElMessage.error(res.message || '任命失败')
      }
    } catch (error) {
      console.error('保存主任失败:', error)
      ElMessage.error('保存失败，请稍后重试')
    } finally {
      saving.value = false
    }
  }

  return {
    directorModalVisible,
    saving,
    previewAvatarUrl,
    directorFormRef,
    directorForm,
    formRules,
    showDirectorModal,
    previewNewAvatar,
    saveDirector
  }
}

/**
 * 将 Director 转换为 API 需要的格式
 */
function convertDirectorToApiData(director: Director): any {
  return {
    name: director.personnelName || director.name || '',
    employeeId: String(director.personnelId || director.id || ''),
    departmentId: '1', // 默认部门ID
    position: director.title || director.position || '',
    phone: '',
    email: '',
    qualification: director.authorities?.[0] || '',
    appointmentDate: director.appointmentDate || new Date().toISOString().split('T')[0],
    expiryDate: director.leaveDate || director.endDate || '',
    status: director.status || 'ACTIVE',
    remarks: director.professionalBackground || ''
  }
}
