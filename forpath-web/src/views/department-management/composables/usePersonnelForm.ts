import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { USE_MOCK, MOCK_USERS, MOCK_DEPARTMENT_PERSONNEL } from '../utils/constants'
import { createDefaultPersonnelForm } from '../utils/helpers'

/**
 * 人员表单管理
 */
export function usePersonnelForm(
  currentDeptId: () => number | null,
  loadDepartmentPersonnel: (deptId: number) => void
) {
  const personnelModalVisible = ref(false)
  const personnelFormRef = ref<FormInstance>()

  const personnelForm = reactive(createDefaultPersonnelForm())

  const personnelRules: FormRules = {
    userId: [{ required: true, message: '请选择人员', trigger: 'change' }]
  }

  // 打开添加人员弹窗
  const openAddPersonnelModal = () => {
    const deptId = currentDeptId()
    if (!deptId) {
      ElMessage.error('请先选择一个部门')
      return
    }
    Object.assign(personnelForm, createDefaultPersonnelForm())
    personnelModalVisible.value = true
  }

  // 保存人员
  const savePersonnel = async () => {
    if (!personnelFormRef.value) return

    const valid = await personnelFormRef.value.validate().catch(() => false)
    if (!valid) return

    const data = {
      userId: personnelForm.userId,
      position: personnelForm.position.trim(),
      isPrimary: personnelForm.isPrimary
    }

    const deptId = currentDeptId()
    if (!deptId) return

    if (USE_MOCK) {
      const user = MOCK_USERS.find(u => u.id === data.userId)
      if (!user) {
        ElMessage.error('用户不存在')
        return
      }

      if (!MOCK_DEPARTMENT_PERSONNEL[deptId]) {
        MOCK_DEPARTMENT_PERSONNEL[deptId] = []
      }

      MOCK_DEPARTMENT_PERSONNEL[deptId].push({
        id: Date.now(),
        userId: data.userId!,
        name: user.name,
        position: data.position || '职员',
        isManager: data.isPrimary
      })

      ElMessage.success('添加成功')
      personnelModalVisible.value = false
      loadDepartmentPersonnel(deptId)
      return
    }

    try {
      const response = await fetch(`/api/departments/${deptId}/personnel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      const result = await response.json()

      if (result.success) {
        ElMessage.success('添加成功')
        personnelModalVisible.value = false
        loadDepartmentPersonnel(deptId)
      } else {
        ElMessage.error(result.message || '添加失败')
      }
    } catch (error) {
      ElMessage.error('添加失败')
    }
  }

  // 移除人员
  const removePersonnel = async (id: number) => {
    try {
      await ElMessageBox.confirm('确定要将该人员从部门中移除吗？', '确认移除', { type: 'warning' })

      const deptId = currentDeptId()
      if (!deptId) return

      if (USE_MOCK) {
        if (MOCK_DEPARTMENT_PERSONNEL[deptId]) {
          MOCK_DEPARTMENT_PERSONNEL[deptId] = MOCK_DEPARTMENT_PERSONNEL[deptId].filter(p => p.id !== id)
          ElMessage.success('移除成功')
          loadDepartmentPersonnel(deptId)
        }
        return
      }

      const response = await fetch(`/api/departments/personnel/${id}`, { method: 'DELETE' })
      const result = await response.json()

      if (result.success) {
        ElMessage.success('移除成功')
        loadDepartmentPersonnel(deptId)
      } else {
        ElMessage.error(result.message || '移除失败')
      }
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error('移除失败')
      }
    }
  }

  return {
    personnelModalVisible,
    personnelFormRef,
    personnelForm,
    personnelRules,
    openAddPersonnelModal,
    savePersonnel,
    removePersonnel
  }
}
