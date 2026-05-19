/**
 * 标本管理核心逻辑
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { Specimen, Statistics, SearchForm, Pagination } from '../types/specimen'
import { STATUS_CLASS_MAP, STATUS_LABELS, SPECIMEN_TYPE_LABELS } from '../utils/constants'
import { specimenApi, getSpecimenList } from '../api/specimen'

export function useSpecimen() {
  // 数据
  const allSpecimens = ref<Specimen[]>([])
  const specimenList = ref<Specimen[]>([])
  const loading = ref(false)
  const currentSpecimen = ref<Specimen | null>(null)

  // 分页
  const pagination = reactive<Pagination>({
    current: 1,
    size: 10,
    total: 0
  })

  // 统计
  const statistics = reactive<Statistics>({
    total: 0,
    pending: 0,
    processing: 0,
    diagnosing: 0,
    reported: 0,
    rejected: 0
  })

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    pathologyNo: '',
    patientName: '',
    specimenType: '',
    status: '',
    dateRange: []
  })

  // 更新统计信息
  const updateStatistics = async () => {
    const stats = await specimenApi.getStatistics()
    Object.assign(statistics, stats)
  }

  // 获取列表数据（后端分页）
  const fetchData = async () => {
    loading.value = true
    try {
      const params: any = {
        page: pagination.current,
        size: pagination.size,
      }
      
      // 搜索条件
      if (searchForm.pathologyNo) {
        params.keyword = searchForm.pathologyNo
      } else if (searchForm.patientName) {
        params.keyword = searchForm.patientName
      }
      if (searchForm.specimenType) {
        params.specimenType = searchForm.specimenType
      }
      if (searchForm.status) {
        params.status = searchForm.status
      }

      const res: any = await getSpecimenList(params)
      if (res.code === 200 && res.data) {
        specimenList.value = res.data.list || []
        pagination.total = res.data.total || 0
        allSpecimens.value = specimenList.value // 保持兼容性
      } else {
        specimenList.value = []
        pagination.total = 0
      }
      
      // 更新统计
      await updateStatistics()
    } catch (error) {
      ElMessage.error('获取数据失败')
      console.error(error)
    } finally {
      loading.value = false
    }
  }

  // 本地筛选（备用方法，当需要前端筛选时使用）
  const filterData = () => {
    // 重新调用 API 获取数据
    pagination.current = 1
    fetchData()
  }

  // 搜索
  const handleSearch = () => {
    pagination.current = 1
    fetchData()
  }

  // 重置
  const handleReset = () => {
    searchForm.pathologyNo = ''
    searchForm.patientName = ''
    searchForm.specimenType = ''
    searchForm.status = ''
    searchForm.dateRange = []
    pagination.current = 1
    fetchData()
  }

  // 分页
  const handleSizeChange = (size: number) => {
    pagination.size = size
    fetchData()
  }

  const handleCurrentChange = (page: number) => {
    pagination.current = page
    fetchData()
  }

  // 刷新
  const refreshData = () => {
    fetchData()
    ElMessage.success('数据已刷新')
  }

  // 初始化
  const initData = () => {
    fetchData()
  }

  // 工具函数
  const getStatusClass = (status: string) => STATUS_CLASS_MAP[status as keyof typeof STATUS_CLASS_MAP] || 'pending'
  const getStatusLabel = (status: string) => STATUS_LABELS[status as keyof typeof STATUS_LABELS] || status
  const getSpecimenTypeLabel = (type: string) => SPECIMEN_TYPE_LABELS[type as keyof typeof SPECIMEN_TYPE_LABELS] || type

  return {
    specimenList,
    loading,
    pagination,
    statistics,
    currentSpecimen,
    searchForm,
    allSpecimens,
    handleSearch,
    handleReset,
    handleSizeChange,
    handleCurrentChange,
    refreshData,
    initData,
    filterData,
    fetchData,
    getStatusClass,
    getStatusLabel,
    getSpecimenTypeLabel
  }
}
