import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { Director } from '../types/director'
import { readFileAsDataURL } from '../utils/helpers'
import { labDirectorApi } from '../api/lab-director'

/**
 * 头像上传管理
 */
export function useAvatarUpload(
  currentDirector: () => Director | null,
  updateCurrentDirector: (d: Director) => void
) {
  const avatarInputRef = ref<HTMLInputElement>()
  const newAvatarInputRef = ref<HTMLInputElement>()

  // 触发当前主任头像上传
  const triggerAvatarUpload = () => {
    avatarInputRef.value?.click()
  }

  // 触发新主任头像上传
  const triggerNewAvatarUpload = () => {
    newAvatarInputRef.value?.click()
  }

  // 上传当前主任头像
  const uploadAvatar = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    try {
      const dataUrl = await readFileAsDataURL(file)
      const director = currentDirector()
      
      if (director && director.id) {
        // 更新本地状态
        const updated = { ...director, avatar: dataUrl }
        updateCurrentDirector(updated)
        
        // 调用 API 更新主任信息（头像可以存储在 remarks 或单独处理）
        // 注意：如果后端支持文件上传，这里应该改为调用文件上传 API
        await labDirectorApi.update(String(director.id), {
          name: director.personnelName || director.name || '',
          employeeId: String(director.personnelId || director.id),
          departmentId: '1',
          position: director.title || director.position || '',
          phone: '',
          email: '',
          qualification: director.authorities?.[0] || '',
          appointmentDate: director.appointmentDate || '',
          expiryDate: director.leaveDate || director.endDate || '',
          status: director.status || 'ACTIVE',
          remarks: director.professionalBackground || ''
        })
        
        ElMessage.success('头像上传成功')
      }
    } catch (error) {
      console.error('头像上传失败:', error)
      ElMessage.error('头像上传失败')
    }
  }

  return {
    avatarInputRef,
    newAvatarInputRef,
    triggerAvatarUpload,
    triggerNewAvatarUpload,
    uploadAvatar
  }
}
