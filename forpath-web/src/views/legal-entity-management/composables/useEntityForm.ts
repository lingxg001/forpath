import { reactive, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type { LegalEntity } from '../types/legalEntity'
import { createEmptyEntity, formatDate } from '../utils/helpers'
import request from '@/utils/request'

/**
 * 实体表单管理
 */
export function useEntityForm(
  mockDataRef: () => LegalEntity[],
  setMockData: (data: LegalEntity[]) => void,
  refreshList: () => void,
  refreshStats: () => void
) {
  const dialogVisible = ref(false)
  const dialogTitle = ref('新增法律实体')
  const saving = ref(false)
  const formRef = ref<FormInstance>()

  const formData = reactive<LegalEntity>(createEmptyEntity())

  const isEdit = computed(() => !!formData.id)

  // 表单验证规则
  const formRules: FormRules = {
    entityName: [
      { required: true, message: '请输入实体名称', trigger: 'blur' },
      { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
    ],
    entityType: [
      { required: true, message: '请选择实体类型', trigger: 'change' }
    ],
    unifiedCode: [
      { required: true, message: '请输入统一社会信用代码', trigger: 'blur' },
      { pattern: /^[A-Z0-9]{18}$/, message: '统一社会信用代码为18位字母数字组合', trigger: 'blur' }
    ],
    legalRepresentative: [
      { required: true, message: '请输入法定代表人', trigger: 'blur' }
    ],
    registeredAddress: [
      { required: true, message: '请输入注册地址', trigger: 'blur' }
    ]
  }

  // 显示弹窗
  const showLegalEntityModal = (entity?: LegalEntity) => {
    dialogVisible.value = true
    if (entity) {
      dialogTitle.value = '编辑法律实体'
      Object.assign(formData, entity)
    } else {
      dialogTitle.value = '新增法律实体'
      resetForm()
    }
  }

  // 重置表单
  const resetForm = () => {
    Object.assign(formData, {
      id: undefined,
      ...createEmptyEntity()
    })
    formRef.value?.resetFields()
  }

  // 保存数据到后端
  const saveToBackend = async (data: LegalEntity[]) => {
    try {
      await request.post('/internal/page-data/legal-entity-management', data)
    } catch (e) {
      console.error('保存数据失败', e)
    }
  }

  // 保存实体
  const saveLegalEntity = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return

    saving.value = true
    try {
      const entity: LegalEntity = {
        ...formData,
        status: 'ACTIVE'
      }

      const entities = [...mockDataRef()]

      if (isEdit.value) {
        const index = entities.findIndex(e => e.id === formData.id)
        if (index !== -1) {
          entities[index] = { ...entities[index], ...entity }
        }
        ElMessage.success('更新成功')
      } else {
        const newId = Date.now()
        entity.id = newId
        entity.createTime = formatDate(new Date())
        entities.push(entity)
        ElMessage.success('创建成功')
      }

      setMockData(entities)
      await saveToBackend(entities)
      dialogVisible.value = false
      refreshList()
      refreshStats()
    } catch (error) {
      ElMessage.error('保存失败: ' + (error as Error).message)
    } finally {
      saving.value = false
    }
  }

  // 编辑实体
  const editEntity = (row: LegalEntity) => {
    showLegalEntityModal(row)
  }

  return {
    dialogVisible,
    dialogTitle,
    saving,
    formRef,
    formData,
    isEdit,
    formRules,
    showLegalEntityModal,
    resetForm,
    saveLegalEntity,
    editEntity
  }
}
