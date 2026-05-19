import { ref, computed } from 'vue'
import type { Director, StatItem } from '../types/director'
import { DUTIES, CNAS_REQUIREMENTS } from '../utils/constants'
import { calculateTerm } from '../utils/helpers'
import { labDirectorApi } from '../api/lab-director'
import { ElMessage } from 'element-plus'

/**
 * 主任数据管理
 */
export function useDirectorData(
  loadCurrent: () => Promise<Director | null>,
  loadHistory: () => Promise<Director[]>,
  saveCurrent: (d: Director | null) => Promise<void>,
  _saveHistory: (d: Director[]) => Promise<void>
) {
  const loading = ref(false)
  const currentDirector = ref<Director | null>(null)
  const directorList = ref<Director[]>([])
  const directorTableList = ref<Director[]>([])
  const currentFilter = ref('all')
  const searchKeyword = ref('')
  const filterStatus = ref('')
  const appointmentCount = ref(0)

  // 统计列表
  const statsList = computed<StatItem[]>(() => [
    { key: 'total', label: '历任主任人数', value: directorList.value.length, icon: 'User', iconClass: 'blue' },
    { key: 'term', label: '现任任期', value: statCurrentTerm.value, icon: 'Timer', iconClass: 'green' },
    { key: 'compliance', label: 'CNAS合规率', value: currentDirector.value ? '100%' : '-', icon: 'Checked', iconClass: 'purple' },
    { key: 'documents', label: '任命文件数', value: appointmentCount.value, icon: 'DocumentChecked', iconClass: 'orange' }
  ])

  // 现任任期计算
  const statCurrentTerm = computed(() => calculateTerm(currentDirector.value?.appointmentDate))

  // CNAS 要求和职责
  const cnasRequirements = CNAS_REQUIREMENTS
  const duties = DUTIES

  // 初始化数据
  const initData = async () => {
    loading.value = true
    try {
      // 从 API 加载历史主任列表
      directorList.value = await loadHistory()
      
      // 从 API 加载现任主任
      const current = await loadCurrent()
      if (current) {
        currentDirector.value = current
      } else {
        // 没有现任主任，保持为空
        currentDirector.value = null
      }
      
      appointmentCount.value = directorList.value.length + (currentDirector.value ? 1 : 0)
      await loadDirectors()
    } catch (error) {
      console.error('初始化数据失败:', error)
      ElMessage.error('加载数据失败')
    } finally {
      loading.value = false
    }
  }

  // 加载主任列表
  const loadDirectors = async () => {
    loading.value = true
    
    try {
      let allDirectors: Director[] = [...directorList.value]
      if (currentDirector.value) {
        allDirectors = [currentDirector.value, ...allDirectors]
      }

      // 筛选
      let filtered = [...allDirectors]
      if (currentFilter.value === 'current') {
        filtered = filtered.filter(d => d.isCurrent)
      } else if (currentFilter.value === 'history') {
        filtered = filtered.filter(d => !d.isCurrent)
      }

      // 关键词搜索
      if (searchKeyword.value) {
        const keyword = searchKeyword.value.toLowerCase()
        filtered = filtered.filter(d => 
          (d.personnelName || d.name || '').toLowerCase().includes(keyword) ||
          (d.title || '').toLowerCase().includes(keyword)
        )
      }

      // 状态筛选
      if (filterStatus.value) {
        if (filterStatus.value === 'current') {
          filtered = filtered.filter(d => d.isCurrent)
        } else if (filterStatus.value === 'history') {
          filtered = filtered.filter(d => !d.isCurrent)
        }
      }

      // 排序
      directorTableList.value = filtered.sort((a, b) => 
        new Date(b.appointmentDate || 0).getTime() - new Date(a.appointmentDate || 0).getTime()
      )
    } catch (error) {
      console.error('加载主任列表失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 搜索处理
  const handleSearch = (form: { keyword?: string; status?: string }) => {
    searchKeyword.value = form.keyword || ''
    filterStatus.value = form.status || ''
    loadDirectors()
  }

  // 重置处理
  const handleReset = () => {
    searchKeyword.value = ''
    filterStatus.value = ''
    loadDirectors()
  }

  return {
    loading,
    currentDirector,
    directorList,
    directorTableList,
    currentFilter,
    appointmentCount,
    statsList,
    cnasRequirements,
    duties,
    initData,
    loadDirectors,
    handleSearch,
    handleReset
  }
}
