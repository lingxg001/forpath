import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type { Communication, CommunicationForm } from '../types/communication'
import { MOCK_PERSONNEL } from '../utils/constants'
import { createDefaultForm } from '../utils/helpers'
import { createCommunication } from '../api/communication'

/**
 * 沟通表单管理
 */
export function useCommunicationForm(
  _initMockData: () => Communication[],
  reloadData: () => void,
  saveToBackend?: () => Promise<void>
) {
  const dialogVisible = ref(false)
  const formRef = ref<FormInstance>()
  
  const form = reactive<CommunicationForm>(createDefaultForm())

  const formRules = {
    communicationType: [{ required: true, message: '请选择沟通类型', trigger: 'change' }],
    priorityLevel: [{ required: true, message: '请选择优先级', trigger: 'change' }],
    subject: [{ required: true, message: '请输入沟通主题', trigger: 'blur' }],
    initiatorId: [{ required: true, message: '请选择发起人', trigger: 'change' }]
  }

  // 显示新增弹窗
  const showAddDialog = () => {
    Object.assign(form, createDefaultForm())
    dialogVisible.value = true
  }

  // 保存沟通
  const saveCommunication = async () => {
    if (!formRef.value) return
    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      // 构建后端 API 所需的数据格式
      const backendData: any = {
        type: mapTypeToBackend(form.communicationType),
        code: `COMM${Date.now()}`,
        topic: form.subject,
        content: form.content,
        participants: MOCK_PERSONNEL.find(p => p.id === form.initiatorId)?.name || '未知',
        method: form.communicationMethod,
        targetType: form.targetType,
        targetObject: form.targetName,
        organizer: MOCK_PERSONNEL.find(p => p.id === form.initiatorId)?.name || '未知',
        priority: form.priorityLevel,
        communicationDate: form.communicationDate,
        requiresReply: form.requiresReply,
        replyDeadline: form.replyDeadline,
        status: 'pending'
      }

      const res: any = await createCommunication(backendData)
      
      if (res.code === 200) {
        dialogVisible.value = false
        ElMessage.success('创建成功')
        reloadData()
        await saveToBackend?.()
      } else {
        ElMessage.error(res.message || '创建失败')
      }
    } catch (error) {
      console.error('保存沟通记录失败:', error)
      ElMessage.error('创建失败')
    }
  }

  // 前端类型映射为后端类型
  const mapTypeToBackend = (type: string): string => {
    const map: Record<string, string> = {
      'INTERNAL': 'meeting',
      'EXTERNAL': 'other',
      'REGULATORY': 'other',
      'CUSTOMER': 'other',
      'EMERGENCY': 'other'
    }
    return map[type] || 'other'
  }

  return {
    dialogVisible,
    formRef,
    form,
    formRules,
    showAddDialog,
    saveCommunication
  }
}
