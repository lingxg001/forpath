import { reactive, ref } from 'vue'
import type { SearchForm } from '../types/legalEntity'

/**
 * 筛选和搜索管理
 */
export function useFilters(
  loadEntities: (form: SearchForm) => void
) {
  const currentPage = ref(1)

  const searchForm = reactive<SearchForm>({
    keyword: '',
    entityType: '',
    status: ''
  })

  // 重置筛选
  const resetFilters = () => {
    searchForm.keyword = ''
    searchForm.entityType = ''
    searchForm.status = ''
    currentPage.value = 1
    loadEntities(searchForm)
  }

  // 统计卡片点击
  const handleStatClick = (type: string) => {
    switch (type) {
      case 'active':
        searchForm.status = 'ACTIVE'
        break
      case 'expiring':
        searchForm.status = ''
        break
      case 'medical':
        searchForm.entityType = 'MEDICAL_INSTITUTION'
        break
      default:
        searchForm.status = ''
        searchForm.entityType = ''
    }
    currentPage.value = 1
    loadEntities(searchForm)
  }

  return {
    searchForm,
    resetFilters,
    handleStatClick
  }
}
