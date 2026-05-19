import { ref } from 'vue'
import type { LegalEntity } from '../types/legalEntity'
import { USE_MOCK } from '../utils/constants'
import { isExpiringSoon } from '../utils/helpers'
import request from '@/utils/request'

/**
 * 统计数据管理
 */
export function useStatistics(mockDataRef: () => LegalEntity[]) {
  const statTotal = ref(0)
  const statActive = ref(0)
  const statExpiring = ref(0)
  const statMedical = ref(0)

  // 加载统计数据
  const loadStatistics = async () => {
    if (USE_MOCK) {
      loadMockStatistics()
      return
    }

    try {
      const data = await request.get('/internal/legal-entities/statistics')
      if (data.code === 0 || data.code === 200) {
        statTotal.value = data.data?.legalEntityTotal || data.data?.total || 0
        statActive.value = data.data?.legalEntityActive || data.data?.active || 0
      }
    } catch (error) {
      console.error('加载统计失败:', error)
    }
  }

  // Mock 模式加载统计
  const loadMockStatistics = () => {
    const entities = mockDataRef()
    statTotal.value = entities.length
    statActive.value = entities.filter(e => e.status === 'ACTIVE').length
    statExpiring.value = entities.filter(e => {
      if (!e.licenseExpiryDate) return false
      return isExpiringSoon(e.licenseExpiryDate)
    }).length
    statMedical.value = entities.filter(e => e.medicalLicenseNo).length
  }

  return {
    statTotal,
    statActive,
    statExpiring,
    statMedical,
    loadStatistics
  }
}
