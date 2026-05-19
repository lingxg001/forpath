import { ref } from 'vue'
import request from '@/utils/request'
import { USE_MOCK } from '../utils/constants'
import type { ResourceCounts } from '../types/hierarchy'

/**
 * 资源汇总 Composable
 */
export function useResourceSummary() {
  const personnelCount = ref(0)
  const equipmentCount = ref(0)
  const facilityCount = ref(0)

  const loadResourceSummary = async () => {
    try {
      if (USE_MOCK) {
        loadMockResourceSummary()
        return
      }
      
      await loadApiResourceSummary()
    } catch (error) {
      console.log('资源数据加载失败:', error)
    }
  }

  // Mock 模式加载资源数据
  const loadMockResourceSummary = () => {
    if (typeof window === 'undefined') return
    
    const personnel = storage.get<any[]>('mockPersonnel', [])
    const equipment = storage.get<any[]>('mockEquipment', [])
    const facilities = storage.get<any[]>('mockFacilities', [])
    
    personnelCount.value = personnel.length
    equipmentCount.value = equipment.length
    facilityCount.value = facilities.length
  }

  // API 模式加载资源数据
  const loadApiResourceSummary = async () => {
    try {
      // 使用内部兼容接口，fallback 会返回空列表
      const [personnelRes, equipmentRes, facilityRes] = await Promise.all([
        request.get('/internal/personnel').catch(() => null),
        request.get('/internal/equipment').catch(() => null),
        request.get('/internal/facilities').catch(() => null)
      ])
      
      // 后端返回格式 { code, message, data }
      if (personnelRes?.code === 200 && Array.isArray(personnelRes.data)) {
        personnelCount.value = personnelRes.data.length
      }
      if (equipmentRes?.code === 200 && Array.isArray(equipmentRes.data)) {
        equipmentCount.value = equipmentRes.data.length
      }
      if (facilityRes?.code === 200 && Array.isArray(facilityRes.data)) {
        facilityCount.value = facilityRes.data.length
      }
    } catch (error) {
      console.log('资源数据加载失败:', error)
    }
  }

  // 获取所有资源数量
  const getResourceCounts = (): ResourceCounts => ({
    personnel: personnelCount.value,
    equipment: equipmentCount.value,
    facility: facilityCount.value
  })

  return {
    personnelCount,
    equipmentCount,
    facilityCount,
    loadResourceSummary,
    getResourceCounts
  }
}
