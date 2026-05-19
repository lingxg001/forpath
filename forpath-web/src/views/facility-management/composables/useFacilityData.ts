import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { Statistics, SearchForm, Facility, MonitorRecord } from '../types'
import { DEFAULT_STATISTICS, MOCK_MONITOR_RECORDS } from '../utils/constants'
import { getFacilityList, getFacilityStatistics } from '../api/facility'

export function useFacilityData() {
  // 统计数据
  const statistics = reactive<Statistics>({ ...DEFAULT_STATISTICS })

  // 表格数据
  const loading = ref(false)
  const facilityList = ref<Facility[]>([])
  const currentPage = ref(1)
  const pageSize = ref(10)
  const totalElements = ref(0)

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    keyword: '',
    type: '',
    status: '',
    departmentId: null
  })

  // 监测记录（暂保留 mock，后续可替换为真实 API）
  const monitorRecords = ref<MonitorRecord[]>([...MOCK_MONITOR_RECORDS])

  // 加载统计数据
  const loadStatistics = async () => {
    try {
      const res: any = await getFacilityStatistics()
      if (res.code === 200 && res.data) {
        statistics.totalFacilities = res.data.total || 0
        statistics.activeFacilities = res.data.normal || 0
        statistics.todayMonitors = res.data.todayMonitors || 0
        statistics.abnormalCount = res.data.abnormalCount || 0
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }

  // 加载设施列表数据
  const loadFacilities = async () => {
    loading.value = true
    try {
      const params = {
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined,
        page: currentPage.value,
        size: pageSize.value
      }
      
      const res: any = await getFacilityList(params)
      
      if (res.code === 200 && res.data) {
        // 映射后端数据到前端类型
        facilityList.value = (res.data.list || []).map((item: any) => ({
          id: item.id,
          facilityCode: item.code || item.facilityCode || '',
          name: item.name,
          type: item.type || item.category || '',
          department: item.department ? { name: item.department } : undefined,
          location: item.location || '',
          biosafetyLevel: item.biosafetyLevel || '',
          status: item.status || 'ACTIVE',
          responsiblePerson: item.responsiblePerson ? { name: item.responsiblePerson } : undefined,
          description: item.remarks || item.description || ''
        }))
        
        totalElements.value = res.data.total || 0
        
        // 同时更新统计数据
        await loadStatistics()
      } else {
        ElMessage.error(res.message || '获取设施列表失败')
      }
    } catch (error) {
      console.error('加载设施数据失败:', error)
      ElMessage.error('加载设施数据失败')
    } finally {
      loading.value = false
    }
  }

  // 搜索处理
  const handleSearch = (form: any) => {
    searchForm.keyword = form.keyword || ''
    searchForm.type = form.type || ''
    searchForm.status = form.status || ''
    searchForm.departmentId = form.departmentId || null
    currentPage.value = 1
    loadFacilities()
  }

  // 分页变化
  const handleCurrentChange = (page: number) => {
    currentPage.value = page
    loadFacilities()
  }

  const handleSizeChange = (size: number) => {
    pageSize.value = size
    currentPage.value = 1
    loadFacilities()
  }

  onMounted(() => {
    loadFacilities()
  })

  return {
    statistics,
    loading,
    facilityList,
    currentPage,
    pageSize,
    totalElements,
    searchForm,
    monitorRecords,
    loadFacilities,
    handleSearch,
    handleCurrentChange,
    handleSizeChange
  }
}
