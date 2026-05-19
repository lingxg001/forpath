import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { LegalEntity, SearchForm } from '../types/legalEntity'
import { DEFAULT_PAGE_SIZE } from '../utils/constants'
import { defaultLegalEntities } from './useMockData'
import request from '@/utils/request'

/**
 * 实体列表管理
 */
export function useEntityList(
  mockDataRef: () => LegalEntity[]
) {
  const loading = ref(false)
  const currentPage = ref(1)
  const pageSize = ref(DEFAULT_PAGE_SIZE)
  const totalElements = ref(0)
  const legalEntityList = ref<LegalEntity[]>([])
  const currentEntity = ref<LegalEntity | null>(null)
  const detailVisible = ref(false)

  // 加载列表
  const loadLegalEntities = async (searchForm: SearchForm) => {
    loading.value = true
    try {
      let allData: LegalEntity[] = []
      try {
        const res: any = await request.get('/internal/page-data/legal-entity-management')
        if (res.code === 200 && res.data && Array.isArray(res.data)) {
          allData = res.data
        } else {
          allData = [...defaultLegalEntities]
        }
      } catch (e) {
        allData = [...defaultLegalEntities]
      }

      // 关键词搜索
      let filtered = [...allData]
      if (searchForm.keyword) {
        const keyword = searchForm.keyword.toLowerCase()
        filtered = filtered.filter(e =>
          (e.entityName?.toLowerCase().includes(keyword)) ||
          (e.unifiedCode?.toLowerCase().includes(keyword)) ||
          (e.legalRepresentative?.toLowerCase().includes(keyword))
        )
      }

      // 实体类型筛选
      if (searchForm.entityType) {
        filtered = filtered.filter(e => e.entityType === searchForm.entityType)
      }

      // 状态筛选
      if (searchForm.status) {
        filtered = filtered.filter(e => e.status === searchForm.status)
      }

      totalElements.value = filtered.length

      // 分页
      const start = (currentPage.value - 1) * pageSize.value
      const end = start + pageSize.value
      legalEntityList.value = filtered.slice(start, end)
    } catch (error) {
      ElMessage.error('加载数据失败: ' + (error as Error).message)
    } finally {
      loading.value = false
    }
  }

  // 查看实体
  const viewEntity = (row: LegalEntity) => {
    currentEntity.value = row
    detailVisible.value = true
  }

  // 分页处理
  const handleSizeChange = (val: number, searchForm: SearchForm) => {
    pageSize.value = val
    loadLegalEntities(searchForm)
  }

  const handleCurrentChange = (val: number, searchForm: SearchForm) => {
    currentPage.value = val
    loadLegalEntities(searchForm)
  }

  return {
    loading,
    currentPage,
    pageSize,
    totalElements,
    legalEntityList,
    currentEntity,
    detailVisible,
    loadLegalEntities,
    viewEntity,
    handleSizeChange,
    handleCurrentChange
  }
}
