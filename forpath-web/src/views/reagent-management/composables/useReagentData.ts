import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { ReagentItem, RecordItem, Statistics, ModalState } from '../types'
import { reagentApi, stockRecordApi } from '../api/reagent'

export function useReagentData() {
  const activeTab = ref('reagent')
  const loading = ref(false)

  // 统计数据
  const statistics = reactive<Statistics>({ total: 0, valid: 0, expiring: 0, expired: 0 })

  // 数据列表
  const reagentList = ref<ReagentItem[]>([])
  const consumableList = ref<ReagentItem[]>([])
  const inboundList = ref<RecordItem[]>([])
  const outboundList = ref<RecordItem[]>([])

  // 预警列表
  const lowStockList = computed(() =>
    [...reagentList.value, ...consumableList.value].filter(
      (item: ReagentItem) => item.min_stock && item.stock_quantity <= item.min_stock
    )
  )

  const expiringList = computed(() =>
    reagentList.value.filter((item: ReagentItem) => {
      if (!item.expiry_date) return false
      const days = getRemainingDays(item.expiry_date)
      return days > 0 && days <= 30
    })
  )

  const expiredList = computed(() =>
    reagentList.value.filter((item: ReagentItem) => {
      if (!item.expiry_date) return false
      return getRemainingDays(item.expiry_date) <= 0
    })
  )

  // 弹窗状态
  const reagentModal = reactive<ModalState>({ visible: false, isEdit: false })
  const consumableModal = reactive<ModalState>({ visible: false, isEdit: false })
  const detailModal = reactive({ visible: false, data: {} as any })

  // 表单数据
  const reagentForm = reactive<Partial<ReagentItem>>({})
  const consumableForm = reactive<Partial<ReagentItem>>({})

  // 获取剩余天数
  function getRemainingDays(expiryDate: string): number {
    const expiry = new Date(expiryDate).getTime()
    const now = Date.now()
    return Math.ceil((expiry - now) / (1000 * 60 * 60 * 24))
  }

  // 获取过期样式类
  function getExpiryClass(row: ReagentItem): string {
    if (!row.expiry_date) return ''
    const days = getRemainingDays(row.expiry_date)
    if (days <= 0) return 'expired'
    if (days <= 30) return 'expiring'
    return ''
  }

  // 获取状态类型
  function getStatusType(row: ReagentItem): any {
    if (!row.expiry_date) return 'info'
    const days = getRemainingDays(row.expiry_date)
    if (days <= 0) return 'danger'
    if (days <= 30) return 'warning'
    if (row.min_stock && row.stock_quantity <= row.min_stock) return 'danger'
    return 'success'
  }

  // 获取状态文本
  function getStatusText(row: ReagentItem): string {
    if (!row.expiry_date) return '未知'
    const days = getRemainingDays(row.expiry_date)
    if (days <= 0) return '已过期'
    if (days <= 30) return '即将过期'
    if (row.min_stock && row.stock_quantity <= row.min_stock) return '库存不足'
    return '在效期内'
  }

  // 更新统计
  function updateStatistics(stats: Statistics) {
    stats.total = reagentList.value.length + consumableList.value.length
    stats.valid = reagentList.value.filter((r: ReagentItem) => {
      const days = r.expiry_date ? getRemainingDays(r.expiry_date) : 0
      return days > 30
    }).length
    stats.expiring = expiringList.value.length
    stats.expired = expiredList.value.length
  }

  // 从后端获取统计数据
  async function fetchStatistics() {
    try {
      const stats = await reagentApi.getStatistics()
      Object.assign(statistics, stats)
    } catch (error) {
      console.error('获取统计数据失败:', error)
    }
  }

  // 初始化数据 - 从 API 获取
  async function initData(stats: Statistics) {
    try {
      // 获取试剂列表
      const list = await reagentApi.getList({ size: 999 })
      
      // 分类：REAGENT 和 STANDARD 归为试剂，CONSUMABLE 归为耗材
      reagentList.value = list.filter((item: ReagentItem) => 
        item.type === 'REAGENT' || item.type === 'STANDARD'
      )
      consumableList.value = list.filter((item: ReagentItem) => 
        item.type === 'CONSUMABLE'
      )

      // 获取库存记录列表
      const records = await stockRecordApi.getList({ size: 999 })
      inboundList.value = records.filter((item: RecordItem) => item.in_date)
      outboundList.value = records.filter((item: RecordItem) => item.out_date)

      // 更新统计
      updateStatistics(stats)
    } catch (error) {
      console.error('初始化数据失败:', error)
      ElMessage.error('数据加载失败')
    }
  }

  // 保存数据 - 调用 API
  async function saveItem(form: Partial<ReagentItem>, list: ReagentItem[], modal: ModalState, type: string) {
    try {
      const saveData = { ...form, type }
      const res: any = await reagentApi.save(saveData)
      
      if (res.code === 200) {
        if (modal.isEdit) {
          ElMessage.success('更新成功')
        } else {
          ElMessage.success('新增成功')
        }
        modal.visible = false
        // 重新加载数据
        await initData(statistics)
      } else {
        ElMessage.error(res.message || '操作失败')
      }
    } catch (error) {
      console.error('保存数据失败:', error)
      ElMessage.error('保存失败')
    }
  }

  // 删除数据 - 调用 API
  async function deleteItem(row: ReagentItem, list: ReagentItem[], name: string) {
    try {
      const res: any = await reagentApi.delete(String(row.id))
      
      if (res.code === 200) {
        ElMessage.success('删除成功')
        // 重新加载数据
        await initData(statistics)
      } else {
        ElMessage.error(res.message || '删除失败')
      }
    } catch (error) {
      console.error('删除数据失败:', error)
      ElMessage.error('删除失败')
    }
  }

  onMounted(() => {
    loading.value = true
    initData(statistics).finally(() => {
      loading.value = false
    })
  })

  return {
    activeTab,
    loading,
    statistics,
    reagentList,
    consumableList,
    inboundList,
    outboundList,
    lowStockList,
    expiringList,
    expiredList,
    reagentModal,
    consumableModal,
    detailModal,
    reagentForm,
    consumableForm,
    getRemainingDays,
    getExpiryClass,
    getStatusType,
    getStatusText,
    initData,
    updateStatistics,
    saveItem,
    deleteItem
  }
}
