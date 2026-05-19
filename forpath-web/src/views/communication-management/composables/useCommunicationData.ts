import { ref, reactive, computed } from 'vue'
import type { Communication, Meeting, CalendarDay, Filters, Pagination, Statistics } from '../types/communication'
import { 
  MEETING_LIST, 
  MOCK_PERSONNEL
} from '../utils/constants'
import { getCommunicationList, getCommunicationStatistics } from '../api/communication'

/**
 * 沟通数据管理
 */
export function useCommunicationData() {
  const loading = ref(false)
  const communicationList = ref<Communication[]>([])
  const currentRow = ref<Communication | null>(null)
  const currentView = ref('list')
  const currentMonth = ref(new Date())

  const filters = reactive<Filters>({
    keyword: '',
    type: '',
    priority: '',
    status: ''
  })

  const pagination = reactive<Pagination>({
    currentPage: 1,
    pageSize: 20,
    total: 0
  })

  const statistics = reactive<Statistics>({
    total: 0,
    pending: 0,
    overdue: 0,
    completed: 0
  })

  // 人员列表
  const personnelList = ref(MOCK_PERSONNEL)
  const meetingList = ref<Meeting[]>(MEETING_LIST)

  // 日历月份显示
  const calendarMonth = computed(() => {
    const year = currentMonth.value.getFullYear()
    const month = currentMonth.value.getMonth() + 1
    return `${year}年${month}月`
  })

  // 日历天数
  const calendarDays = computed<CalendarDay[]>(() => {
    const year = currentMonth.value.getFullYear()
    const month = currentMonth.value.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const today = new Date()

    const days: CalendarDay[] = []

    // 填充月初空白
    for (let i = 0; i < firstDay; i++) {
      days.push({ date: '', isCurrentMonth: false, isToday: false, hasEvent: false })
    }

    // 填充日期
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday = today.getDate() === day &&
                     today.getMonth() === month &&
                     today.getFullYear() === year
      const hasEvent = day % 7 === 3
      days.push({ date: day, isCurrentMonth: true, isToday, hasEvent })
    }

    return days
  })

  // API 数据映射：将后端数据格式映射为前端格式
  const mapApiDataToCommunication = (item: any): Communication => ({
    id: item.id,
    communicationType: item.type || item.communicationType || 'INTERNAL',
    communicationMethod: item.method || item.communicationMethod || 'MEETING',
    subject: item.topic || item.subject || '',
    content: item.content || '',
    targetObject: item.targetObject || item.participants || '',
    targetType: item.targetType || 'DEPARTMENT',
    initiatorName: item.organizer || item.initiatorName || '',
    priorityLevel: item.priority || item.priorityLevel || 'NORMAL',
    status: mapApiStatusToFrontend(item.status),
    createdAt: item.createdAt || item.createTime || new Date().toISOString(),
    communicationDate: item.communicationDate || item.createdAt?.split('T')[0] || '',
    replyDeadline: item.replyDeadline || '',
    requiresReply: item.requiresReply || false,
    needReply: item.needReply || false
  })

  // 状态映射：将后端状态映射为前端状态
  const mapApiStatusToFrontend = (status: string): string => {
    const map: Record<string, string> = {
      pending: 'PENDING',
      in_progress: 'PROCESSING',
      completed: 'COMPLETED',
      '待进行': 'PENDING',
      '进行中': 'PROCESSING',
      '已完成': 'COMPLETED'
    }
    return map[status] || status || 'PENDING'
  }

  // 加载统计数据
  const loadStatistics = async () => {
    try {
      const res: any = await getCommunicationStatistics()
      if (res.code === 200 && res.data) {
        statistics.total = res.data.total || 0
        statistics.pending = res.data.pending || 0
        statistics.completed = res.data.completed || 0
        statistics.overdue = res.data.overdue || 0
      }
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }

  // 加载沟通列表
  const loadCommunications = async () => {
    loading.value = true

    try {
      const params: any = {
        page: pagination.currentPage,
        size: pagination.pageSize
      }

      if (filters.type) {
        params.type = filters.type
      }
      if (filters.status) {
        params.status = filters.status
      }
      if (filters.keyword) {
        params.keyword = filters.keyword
      }

      const res: any = await getCommunicationList(params)
      
      if (res.code === 200 && res.data) {
        const list = res.data.list || res.data.records || []
        communicationList.value = list.map(mapApiDataToCommunication)
        pagination.total = res.data.total || 0
      } else {
        communicationList.value = []
        pagination.total = 0
      }
    } catch (error) {
      console.error('加载沟通列表失败:', error)
      communicationList.value = []
      pagination.total = 0
    } finally {
      loading.value = false
    }
  }

  // 分页处理
  const handleSizeChange = (val: number) => {
    pagination.pageSize = val
    loadCommunications()
  }

  const handleCurrentChange = (val: number) => {
    pagination.currentPage = val
    loadCommunications()
  }

  // 重置筛选
  const resetFilters = () => {
    filters.keyword = ''
    filters.type = ''
    filters.priority = ''
    filters.status = ''
    pagination.currentPage = 1
    loadCommunications()
  }

  // 日历操作
  const changeMonth = (delta: number) => {
    const newDate = new Date(currentMonth.value)
    newDate.setMonth(newDate.getMonth() + delta)
    currentMonth.value = newDate
  }

  const goToToday = () => {
    currentMonth.value = new Date()
  }

  // 统计卡片点击
  const handleStatClick = (type: string) => {
    if (type === 'pending') {
      filters.status = 'PENDING'
    } else if (type === 'overdue') {
      filters.status = 'PENDING'
    } else if (type === 'completed') {
      filters.status = 'COMPLETED'
    } else {
      filters.status = ''
    }
    loadCommunications()
  }

  // 初始化
  const initData = () => {
    loadStatistics()
    loadCommunications()
  }

  // 保留旧函数签名以兼容调用方（但不再使用 localStorage）
  const initMockData = (): Communication[] => {
    return communicationList.value
  }

  return {
    loading,
    communicationList,
    currentRow,
    currentView,
    currentMonth,
    filters,
    pagination,
    statistics,
    personnelList,
    meetingList,
    calendarMonth,
    calendarDays,
    loadCommunications,
    loadStatistics,
    handleSizeChange,
    handleCurrentChange,
    resetFilters,
    changeMonth,
    goToToday,
    handleStatClick,
    initMockData,
    initData
  }
}
