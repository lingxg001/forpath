import { ref, reactive, computed, onMounted } from 'vue'
import type { Equipment, Statistics, CalibrationRecord, MaintenanceRecord, VerificationRecord, AlertRecord } from '../types'
import * as api from '../api'

export function useEquipmentData() {
  // 当前激活的标签页
  const activeTab = ref('list')

  // 加载状态
  const loading = ref(false)
  const calLoading = ref(false)
  const maintLoading = ref(false)
  const verifLoading = ref(false)
  const alertLoading = ref(false)

  // 分页
  const pagination = reactive({ current: 1, size: 10, total: 0 })

  // 统计数据
  const statistics = reactive<Statistics>({
    total: 0,
    normal: 0,
    maintenance: 0,
    calibration: 0,
    retired: 0,
    calibrationDue: 0,
    alertCount: 0
  })

  // 数据列表
  const equipmentList = ref<Equipment[]>([])
  const calibrationList = ref<CalibrationRecord[]>([])
  const maintenanceList = ref<MaintenanceRecord[]>([])
  const verificationList = ref<VerificationRecord[]>([])
  const alertList = ref<AlertRecord[]>([])

  // 在用设备列表（用于弹窗选择）
  const inUseList = computed(() => equipmentList.value.filter((e: Equipment) => e.status === 'IN_USE'))

  // 统计卡片数据
  const statList = computed(() => [
    { label: '设备总数', value: statistics.total, type: 'primary' },
    { label: '正常运行', value: statistics.normal, type: 'success' },
    { label: '维护中', value: statistics.maintenance, type: 'warning' },
    { label: '校准到期', value: statistics.calibrationDue, type: 'danger' },
    { label: '校准中', value: statistics.calibration, type: 'info' },
    { label: '已报废', value: statistics.retired, type: 'secondary' }
  ])

  // 判断是否即将到期（30天内）
  const isAlert = (date: string) => {
    if (!date) return false
    const alertTime = 30 * 24 * 60 * 60 * 1000 // 30天
    return new Date(date).getTime() <= Date.now() + alertTime
  }

  // 加载数据
  const loadData = async (type: string) => {
    const loaders: Record<string, () => Promise<void>> = {
      equipment: async () => {
        loading.value = true
        try {
          equipmentList.value = await api.equipmentApi.getList()
          pagination.total = equipmentList.value.length
          const stats = await api.equipmentApi.getStatistics()
          Object.assign(statistics, stats)
        } finally {
          loading.value = false
        }
      },
      calibration: async () => {
        calLoading.value = true
        try {
          calibrationList.value = await api.calibrationApi.getList()
        } finally {
          calLoading.value = false
        }
      },
      maintenance: async () => {
        maintLoading.value = true
        try {
          maintenanceList.value = await api.maintenanceApi.getList()
        } finally {
          maintLoading.value = false
        }
      },
      verification: async () => {
        verifLoading.value = true
        try {
          verificationList.value = await api.verificationApi.getList()
        } finally {
          verifLoading.value = false
        }
      },
      alert: async () => {
        alertLoading.value = true
        try {
          alertList.value = await api.alertApi.getList()
          statistics.alertCount = alertList.value.filter((a: AlertRecord) => a.daysRemaining <= 7).length
        } finally {
          alertLoading.value = false
        }
      }
    }

    await loaders[type]?.()
  }

  // 搜索处理
  const handleSearch = (type: string, form: any) => {
    const searchMap: Record<string, () => void> = {
      equipment: () => {
        api.equipmentApi.search(form).then(r => {
          equipmentList.value = r
          pagination.total = r.length
        })
      },
      calibration: () => {
        api.calibrationApi.search(form).then(r => {
          calibrationList.value = r
        })
      },
      maintenance: () => {
        api.maintenanceApi.search(form).then(r => {
          maintenanceList.value = r
        })
      },
      verification: () => {
        api.verificationApi.search(form).then(r => {
          verificationList.value = r
        })
      },
      alert: () => {
        api.alertApi.search(form).then(r => {
          alertList.value = r
        })
      }
    }

    searchMap[type]?.()
  }

  // 分页变化
  const handlePageChange = (page: number) => {
    pagination.current = page
  }

  // 标签页切换
  const handleTabChange = (tab: string) => {
    const loaders: Record<string, () => void> = {
      calibration: () => loadData('calibration'),
      maintenance: () => loadData('maintenance'),
      verification: () => loadData('verification'),
      alert: () => loadData('alert')
    }
    loaders[tab]?.()
  }

  // 初始化加载设备列表
  onMounted(() => {
    loadData('equipment')
  })

  return {
    activeTab,
    loading,
    calLoading,
    maintLoading,
    verifLoading,
    alertLoading,
    pagination,
    statistics,
    statList,
    equipmentList,
    calibrationList,
    maintenanceList,
    verificationList,
    alertList,
    inUseList,
    isAlert,
    loadData,
    handleSearch,
    handlePageChange,
    handleTabChange
  }
}
