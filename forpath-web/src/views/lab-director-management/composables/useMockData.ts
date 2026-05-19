import { ref } from 'vue'
import type { Personnel, Director } from '../types/director'
import { labDirectorApi } from '../api/lab-director'
import { ElMessage } from 'element-plus'

// Mock 人员数据 - 已清空，从API获取
const MOCK_PERSONNEL: Personnel[] = []

/**
 * Mock 数据管理 - 已改为使用真实 API
 */
export function useMockData() {
  const personnelOptions = ref<Personnel[]>(MOCK_PERSONNEL)

  // 加载当前主任 - 从 API 获取现任主任
  const loadCurrentDirector = async (): Promise<Director | null> => {
    try {
      const list = await labDirectorApi.getList({ status: 'ACTIVE' })
      if (list && list.length > 0) {
        // 找到现任的主任
        const current = list.find((d: any) => d.status === 'ACTIVE')
        if (current) {
          return convertApiToDirector(current)
        }
      }
      return null
    } catch (error) {
      console.error('加载现任主任失败:', error)
      return null
    }
  }

  // 保存当前主任 - 使用 API 创建或更新
  const saveCurrentDirector = async (director: Director | null) => {
    if (!director) return
    try {
      if (director.id) {
        // 尝试更新现有主任，如果失败则创建新记录
        try {
          await labDirectorApi.update(String(director.id), convertDirectorToApi(director))
        } catch (updateError: any) {
          if (updateError?.response?.status === 404) {
            // 记录不存在，创建新记录
            const newDirector = { ...director, id: undefined as any }
            const res = await labDirectorApi.create(convertDirectorToApi(newDirector))
            if (res.data?.id) {
              director.id = Number(res.data.id)
            }
          } else {
            throw updateError
          }
        }
      } else {
        // 创建新主任
        const res = await labDirectorApi.create(convertDirectorToApi(director))
        if (res.data?.id) {
          director.id = Number(res.data.id)
        }
      }
    } catch (error) {
      console.error('保存主任失败:', error)
      ElMessage.error('保存主任失败')
    }
  }

  // 加载历史主任列表 - 从 API 获取
  const loadDirectorHistory = async (): Promise<Director[]> => {
    try {
      const list = await labDirectorApi.getList()
      // 过滤出非现任的主任作为历史记录
      return list
        .filter((d: any) => d.status !== 'ACTIVE')
        .map((d: any) => convertApiToDirector(d))
    } catch (error) {
      console.error('加载主任历史失败:', error)
      return []
    }
  }

  // 保存历史主任列表 - 单个保存（API 不支持批量保存）
  const saveDirectorHistory = async (directors: Director[]) => {
    try {
      for (const director of directors) {
        if (director.id) {
          await labDirectorApi.update(String(director.id), convertDirectorToApi(director))
        }
      }
    } catch (error) {
      console.error('保存历史主任失败:', error)
    }
  }

  return {
    personnelOptions,
    loadCurrentDirector,
    saveCurrentDirector,
    loadDirectorHistory,
    saveDirectorHistory
  }
}

/**
 * API 数据格式转换为前端 Director 格式
 */
function convertApiToDirector(item: any): Director {
  return {
    id: Number(item.id) || Date.now(),
    personnelId: Number(item.employeeId) || 0,
    personnelName: item.name,
    name: item.name,
    title: item.position,
    position: item.position,
    department: item.department?.name || item.department || '',
    appointmentDate: item.appointmentDate?.split('T')[0] || '',
    endDate: item.expiryDate?.split('T')[0] || '',
    leaveDate: item.expiryDate?.split('T')[0] || '',
    appointmentNo: item.employeeId || '',
    authorities: item.qualification ? [item.qualification] : [],
    professionalBackground: item.remarks || '',
    managementScope: '',
    responsibilities: '',
    isCurrent: item.status === 'ACTIVE',
    status: item.status,
    avatar: ''
  }
}

/**
 * 前端 Director 格式转换为 API 数据格式
 */
function convertDirectorToApi(director: Director): any {
  return {
    id: director.id ? String(director.id) : undefined,
    name: director.personnelName || director.name || '',
    employeeId: String(director.personnelId || director.id || ''),
    departmentId: '1', // 默认部门ID
    position: director.title || director.position || '',
    phone: '',
    email: '',
    qualification: director.authorities?.[0] || '',
    appointmentDate: director.appointmentDate || new Date().toISOString().split('T')[0],
    expiryDate: director.leaveDate || director.endDate || '',
    status: director.isCurrent ? 'ACTIVE' : (director.status || 'INACTIVE'),
    remarks: director.professionalBackground || ''
  }
}
