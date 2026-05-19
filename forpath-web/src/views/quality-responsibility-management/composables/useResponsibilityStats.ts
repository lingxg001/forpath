import { ref, computed } from 'vue'
import type { Responsibility } from '../types/responsibility'

/**
 * 职责统计管理
 */
export function useResponsibilityStats(responsibilityList: () => Responsibility[]) {
  const searchKeyword = ref('')
  const filterType = ref('')
  const filterDepartment = ref('')
  const filterStatus = ref('')

  // 统计数据
  const statTotal = computed(() => responsibilityList().length)
  const statManagement = computed(() => responsibilityList().filter(r => r.responsibilityType === 'MANAGEMENT').length)
  const statTechnical = computed(() => responsibilityList().filter(r => r.responsibilityType === 'TECHNICAL').length)
  const statQuality = computed(() => responsibilityList().filter(r => r.responsibilityType === 'QUALITY').length)
  const statSafety = computed(() => responsibilityList().filter(r => r.responsibilityType === 'SAFETY').length)
  const statUncovered = computed(() => responsibilityList().filter(r => r.status === 'PENDING').length)

  // 按类型筛选
  const filterByType = (type: string, reloadFn: () => void) => {
    filterType.value = type
    reloadFn()
  }

  // 按状态筛选
  const filterByStatus = (status: string, reloadFn: () => void) => {
    filterStatus.value = status
    reloadFn()
  }

  // 重置筛选
  const resetFilters = (reloadFn: () => void) => {
    searchKeyword.value = ''
    filterType.value = ''
    filterDepartment.value = ''
    filterStatus.value = ''
    reloadFn()
  }

  return {
    searchKeyword,
    filterType,
    filterDepartment,
    filterStatus,
    statTotal,
    statManagement,
    statTechnical,
    statQuality,
    statSafety,
    statUncovered,
    filterByType,
    filterByStatus,
    resetFilters
  }
}
