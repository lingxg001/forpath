/**
 * ISO15189 向导 API - 真实后端接口
 * 用于保存和获取用户的向导进度数据
 */
import request from '@/utils/request'

// 向导进度数据
export interface WizardProgress {
  step: number
  tasks: Record<string, boolean>
}

// 向导进度响应
export interface WizardProgressResponse {
  id?: string
  userId?: string
  step: number
  tasks: string // JSON字符串
  createdAt?: string
  updatedAt?: string
}

/**
 * 获取向导进度
 */
export function getWizardProgress() {
  return request.get('/internal/iso15189-wizard/progress')
}

/**
 * 保存向导进度
 */
export function saveWizardProgress(data: WizardProgress) {
  return request.post('/internal/iso15189-wizard/progress', data)
}

/**
 * 更新向导进度
 */
export function updateWizardProgress(id: string, data: WizardProgress) {
  return request.put(`/internal/iso15189-wizard/progress/${id}`, data)
}

/**
 * 删除向导进度
 */
export function deleteWizardProgress() {
  return request.delete('/internal/iso15189-wizard/progress')
}

// ==================== API 对象导出（兼容旧代码） ====================

export const iso15189WizardApi = {
  /**
   * 获取进度
   */
  getProgress: async (): Promise<WizardProgress | null> => {
    try {
      const res: any = await getWizardProgress()
      if (res.code === 200 && res.data) {
        const tasks = res.data.tasks
        return {
          step: res.data.step || 1,
          tasks: tasks && typeof tasks === 'string' ? JSON.parse(tasks) : (tasks || {}),
        }
      }
      return null
    } catch (error) {
      console.error('获取向导进度失败:', error)
      return null
    }
  },

  /**
   * 保存进度
   */
  saveProgress: async (data: WizardProgress): Promise<boolean> => {
    try {
      const res: any = await saveWizardProgress(data)
      return res.code === 200
    } catch (error) {
      console.error('保存向导进度失败:', error)
      return false
    }
  },

  /**
   * 重置进度
   */
  resetProgress: async (): Promise<boolean> => {
    try {
      const res: any = await deleteWizardProgress()
      return res.code === 200
    } catch (error) {
      console.error('重置向导进度失败:', error)
      return false
    }
  },
}
