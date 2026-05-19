import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { storage } from '@/utils/storage'
import type { Personnel, Agreement, Statistics } from '../types'
import {
  USE_MOCK,
  STORAGE_KEY,
  MOCK_PERSONNEL,
  DEFAULT_STATISTICS,
  DEFAULT_AGREEMENTS
} from '../utils/constants'
import { getDaysUntil } from '../utils/helpers'
import { confidentialityApi } from '../api/confidentiality'
import request from '@/utils/request'

export function useConfidentialityData() {
  // 加载状态
  const loading = ref(false)

  // 数据列表
  const personnelList = ref<Personnel[]>([])
  const agreementList = ref<Agreement[]>([])

  // 统计数据
  const statistics = reactive<Statistics>({ ...DEFAULT_STATISTICS })

  // 搜索关键词
  const searchKeyword = ref('')

  // 加载人员列表
  const loadPersonnel = async () => {
    if (USE_MOCK) {
      personnelList.value = [...MOCK_PERSONNEL]
      return
    }

    try {
      const result = await request.get('/internal/personnel?size=1000')
      if (result.code === 0 || result.code === 200) {
        personnelList.value = result.data.list || result.data.content || []
      }
    } catch (error) {
      console.error('加载人员失败:', error)
      ElMessage.error('加载人员列表失败')
    }
  }

  // 加载统计数据
  const loadStatistics = async () => {
    if (USE_MOCK) {
      const agreements = storage.get<any[]>(STORAGE_KEY, [])

      statistics.totalAgreements = agreements.length
      statistics.activeCount = agreements.filter((a: Agreement) => {
        if (!a.expiryDate) return true
        return new Date(a.expiryDate) > new Date()
      }).length
      statistics.pendingCount = 0
      statistics.expiringCount = agreements.filter((a: Agreement) => {
        if (!a.expiryDate) return false
        const days = getDaysUntil(a.expiryDate)
        return days > 0 && days <= 30
      }).length
      return
    }

    // 使用真实API获取统计数据
    try {
      const stats = await confidentialityApi.getStatistics()
      statistics.totalAgreements = stats.total || 0
      statistics.activeCount = stats.active || 0
      statistics.pendingCount = 0
      statistics.expiringCount = stats.expired || 0
    } catch (error) {
      console.error('加载统计数据失败:', error)
      ElMessage.error('加载统计数据失败')
    }
  }

  // 加载协议列表
  const loadAgreements = async () => {
    loading.value = true

    if (USE_MOCK) {
      let agreements = storage.get<any[]>(STORAGE_KEY)

      // 初始化默认数据
      if (!agreements) {
        storage.set(STORAGE_KEY, DEFAULT_AGREEMENTS)
        agreements = DEFAULT_AGREEMENTS
      }

      if (searchKeyword.value) {
        agreements = agreements.filter((a: Agreement) =>
          a.personnelName?.includes(searchKeyword.value)
        )
      }

      agreementList.value = agreements
      loading.value = false
      return
    }

    // 使用真实API获取协议列表
    try {
      const params = searchKeyword.value ? { keyword: searchKeyword.value } : undefined
      const agreements = await confidentialityApi.getList(params)
      agreementList.value = agreements
    } catch (error) {
      console.error('加载协议失败:', error)
      ElMessage.error('加载协议列表失败')
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    personnelList,
    agreementList,
    statistics,
    searchKeyword,
    loadPersonnel,
    loadStatistics,
    loadAgreements
  }
}
