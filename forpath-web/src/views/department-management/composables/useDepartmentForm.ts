import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type { Department, DeptForm } from '../types/department'
import { createDefaultDeptForm } from '../utils/helpers'
import { createDepartment, updateDepartment } from '@/api/department'
import { FORM_RULES } from '../utils/constants'

/**
 * 部门表单管理 - 使用真实 API
 */
export function useDepartmentForm(
  departmentTree: () => Department[],
  refreshTree: () => void,
  currentDeptId: () => string | null,
  currentDept: () => Department | null
) {
  const deptModalVisible = ref(false)
  const isEditMode = ref(false)
  const deptFormRef = ref<FormInstance>()
  const loading = ref(false)

  const deptForm = reactive<DeptForm>(createDefaultDeptForm())

  // 表单验证规则
  const deptRules = FORM_RULES

  // 打开新增弹窗
  const openAddModal = (parentId: string | null = null) => {
    isEditMode.value = false
    Object.assign(deptForm, createDefaultDeptForm())
    deptForm.parentId = parentId
    deptModalVisible.value = true
  }

  // 打开编辑弹窗
  const openEditModal = () => {
    const dept = currentDept()
    
    if (!dept) {
      ElMessage.error('请先选择一个部门')
      return
    }

    isEditMode.value = true
    Object.assign(deptForm, {
      id: dept.id,
      name: dept.name || '',
      code: dept.code || '',
      parentId: dept.parentId || null,
      description: dept.description || '',
      status: dept.status || 'active',
      sortOrder: dept.sortOrder || 0
    })
    deptModalVisible.value = true
  }

  // 保存部门
  const saveDepartment = async (): Promise<boolean> => {
    if (!deptFormRef.value) return false

    const valid = await deptFormRef.value.validate().catch(() => false)
    if (!valid) return false

    loading.value = true
    try {
      const data = {
        name: deptForm.name.trim(),
        code: deptForm.code.trim(),
        parentId: deptForm.parentId,
        description: deptForm.description?.trim() || '',
        status: deptForm.status,
        sortOrder: deptForm.sortOrder || 0
      }

      let res: any
      if (deptForm.id) {
        // 更新
        res = await updateDepartment(deptForm.id, data)
      } else {
        // 创建
        res = await createDepartment(data)
      }

      if (res && res.code === 200) {
        ElMessage.success(deptForm.id ? '更新成功' : '创建成功')
        deptModalVisible.value = false
        await refreshTree()
        return true
      } else {
        ElMessage.error(res?.message || '保存失败')
        return false
      }
    } catch (error) {
      console.error('保存部门失败:', error)
      ElMessage.error(error?.message || '保存失败')
      return false
    } finally {
      loading.value = false
    }
  }

  // 关闭弹窗
  const closeModal = () => {
    deptModalVisible.value = false
    deptFormRef.value?.resetFields()
  }

  return {
    // 状态
    deptModalVisible,
    isEditMode,
    deptFormRef,
    deptForm,
    deptRules,
    loading,
    
    // 方法
    openAddModal,
    openEditModal,
    saveDepartment,
    closeModal
  }
}
