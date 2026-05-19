import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { colorVisionApi } from '../api/color-vision'
import { getDaysUntil } from '../utils/helpers'
import request from '@/utils/request'

export function useColorVisionData() {
  const personnelList = ref<any[]>([])
  const testList = ref<any[]>([])
  const loading = ref(false)

  // 统计数据
  const stats = computed(() => {
    const total = testList.value.length
    const normal = testList.value.filter(t => t.result === '正常' || t.colorVisionType === 'NORMAL').length
    const abnormal = total - normal
    const expiring = testList.value.filter(t => {
      const expiryDate = t.expiryDate || t.nextTestDate
      if (!expiryDate) return false
      const days = getDaysUntil(expiryDate)
      return days > 0 && days <= 30
    }).length

    return [
      { label: '筛查总数', value: total, type: 'primary', icon: 'View' },
      { label: '色觉正常', value: normal, type: 'success', icon: 'Check' },
      { label: '色觉异常', value: abnormal, type: 'warning', icon: 'Warning' },
      { label: '即将到期', value: expiring, type: 'danger', icon: 'Calendar' }
    ]
  })

  // 加载人员列表
  const loadPersonnel = async () => {
    try {
      const result = await request.get('/internal/personnel', { params: { size: PAGE_SIZE_LARGE } })
      if (result.success) {
        personnelList.value = result.data.content || []
      }
    } catch {
      ElMessage.error('加载人员列表失败')
    }
  }

  // 加载测试列表
  const loadTests = async (keyword?: string) => {
    loading.value = true
    try {
      const params = keyword ? { keyword } : undefined
      const list = await colorVisionApi.getList(params)
      testList.value = list
    } catch (error) {
      ElMessage.error('加载测试列表失败')
    } finally {
      loading.value = false
    }
  }

  // 为了保持兼容性的空函数（原 getMockTests 功能）
  const getMockTests = (): any[] => {
    return testList.value
  }

  // 为了保持兼容性的空函数（原 saveMockTests 功能）
  const saveMockTests = (tests: any[]): void => {
    // API 模式下无需手动保存到 localStorage
    testList.value = tests
  }

  return {
    personnelList,
    testList,
    loading,
    stats,
    loadPersonnel,
    loadTests,
    getMockTests,
    saveMockTests
  }
}
