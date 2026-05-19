import { ref, reactive } from 'vue'
import request from '@/utils/request'

export interface ReagentItem {
  id: number
  name: string
  code: string
  cas_number?: string
  batch_number: string
  specification?: string
  manufacturer?: string
  supplier?: string
  storage_condition?: string
  storage_location?: string
  expiry_date?: string
  in_date?: string
  stock_quantity: number
  unit: string
  min_stock: number
  type: 'REAGENT' | 'STANDARD' | 'CONTROL'
}

export interface ConsumableItem {
  id: number
  name: string
  code: string
  specification?: string
  manufacturer?: string
  stock_quantity: number
  unit: string
  min_stock: number
  type: 'CONSUMABLE'
}

export function useReagentData() {
  const loading = ref(false)
  const consumableLoading = ref(false)

  const reagentList = ref<ReagentItem[]>([])
  const consumableList = ref<ConsumableItem[]>([])

  const pagination = reactive({ currentPage: 1, pageSize: 10, total: 0 })
  const consumablePagination = reactive({ currentPage: 1, pageSize: 10, total: 0 })

  const filters = reactive({ keyword: '', supplier: '', status: '' })
  const consumableFilters = reactive({ keyword: '', manufacturer: '' })

  const reagentModal = reactive({ visible: false, isEdit: false, loading: false, editId: 0 })
  const consumableModal = reactive({ visible: false, isEdit: false, loading: false, editId: 0 })
  const detailModal = reactive({ visible: false, data: null as any })

  const reagentForm = reactive<Partial<ReagentItem>>({
    name: '', code: '', type: 'REAGENT', cas_number: '', batch_number: '',
    specification: '', unit: '瓶', manufacturer: '', supplier: '',
    storage_condition: '常温', storage_location: '', expiry_date: '',
    in_date: new Date().toISOString().split('T')[0], stock_quantity: 0, min_stock: 5
  })

  const consumableForm = reactive<Partial<ConsumableItem>>({
    name: '', code: '', specification: '', unit: '个',
    manufacturer: '', stock_quantity: 0, min_stock: 10
  })

  const getStatusType = (row: ReagentItem): string => {
    const today = new Date()
    if (!row.expiry_date) return 'info'
    const days = Math.ceil((new Date(row.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    if (days < 0) return 'danger'
    if (days <= 30) return 'warning'
    if (row.stock_quantity <= row.min_stock) return 'warning'
    return 'success'
  }

  const getStatusText = (row: ReagentItem): string => {
    const today = new Date()
    if (!row.expiry_date) return '未知'
    const days = Math.ceil((new Date(row.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    if (days < 0) return '已过期'
    if (days <= 30) return '即将过期'
    if (row.stock_quantity <= row.min_stock) return '库存不足'
    return '在效期内'
  }

  const getExpiryClass = (row: ReagentItem): string => {
    const today = new Date()
    if (!row.expiry_date) return ''
    const days = Math.ceil((new Date(row.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    if (days < 0) return 'expired'
    if (days <= 30) return 'expiring'
    return ''
  }

  const updateStatistics = () => {
    const allItems = [...reagentList.value, ...consumableList.value]
    const today = new Date()
    // 这里可以根据实际需求更新统计
  }

  const defaultReagents = [
      {
        id: 1, name: '氯化钠', code: 'RE-2024-001', cas_number: '7647-14-5',
        batch_number: 'LOT202401001', specification: '分析纯, 500g/瓶',
        manufacturer: '国药集团化学试剂有限公司', supplier: '国药集团',
        storage_condition: '常温', storage_location: 'A1-01-01',
        expiry_date: '2026-12-31', in_date: '2024-01-15',
        stock_quantity: 50, unit: '瓶', min_stock: 10, type: 'REAGENT'
      },
      {
        id: 2, name: '乙醇', code: 'RE-2024-002', cas_number: '64-17-5',
        batch_number: 'LOT202402001', specification: '无水乙醇, 500mL/瓶',
        manufacturer: '西陇科学股份有限公司', supplier: '西陇科学',
        storage_condition: '避光保存', storage_location: 'A1-02-03',
        expiry_date: '2025-06-30', in_date: '2024-02-20',
        stock_quantity: 30, unit: '瓶', min_stock: 5, type: 'REAGENT'
      },
      {
        id: 3, name: '盐酸', code: 'RE-2024-003', cas_number: '7647-01-0',
        batch_number: 'LOT202403001', specification: '优级纯, 500mL/瓶',
        manufacturer: '广东光华科技股份有限公司', supplier: '光华科技',
        storage_condition: '常温', storage_location: 'A1-03-02',
        expiry_date: '2025-12-31', in_date: '2024-03-10',
        stock_quantity: 20, unit: '瓶', min_stock: 5, type: 'REAGENT'
      },
      {
        id: 6, name: '标准血清', code: 'STD-2024-001', cas_number: '-',
        batch_number: 'STD202401001', specification: '人源标准血清, 5mL/支',
        manufacturer: '国家标准物质中心', supplier: '国家标准物质中心',
        storage_condition: '-20°C冷冻', storage_location: 'C2-01-01',
        expiry_date: '2026-06-30', in_date: '2024-01-10',
        stock_quantity: 12, unit: '支', min_stock: 3, type: 'STANDARD'
      },
      {
        id: 7, name: '质控血清 Level 1', code: 'QC-2024-001', cas_number: '-',
        batch_number: 'QC202401001', specification: '生化质控品水平1, 5mL/支',
        manufacturer: '伯乐生命医学产品', supplier: '伯乐',
        storage_condition: '2-8°C冷藏', storage_location: 'B2-01-01',
        expiry_date: '2025-09-30', in_date: '2024-02-15',
        stock_quantity: 20, unit: '支', min_stock: 5, type: 'CONTROL'
      }
    ]

    const defaultConsumables = [
      {
        id: 101, name: '移液器吸头', code: 'CO-2024-001',
        specification: '1000μL, 蓝色, 无菌', manufacturer: 'Eppendorf',
        stock_quantity: 5000, unit: '个', min_stock: 1000, type: 'CONSUMABLE'
      },
      {
        id: 102, name: '离心管', code: 'CO-2024-002',
        specification: '15mL, 锥形底, 无菌', manufacturer: 'Corning',
        stock_quantity: 800, unit: '个', min_stock: 200, type: 'CONSUMABLE'
      },
      {
        id: 103, name: '培养皿', code: 'CO-2024-003',
        specification: '90mm, 无菌', manufacturer: 'BD Falcon',
        stock_quantity: 300, unit: '个', min_stock: 100, type: 'CONSUMABLE'
      },
      {
        id: 104, name: 'PCR管', code: 'CO-2024-004',
        specification: '0.2mL, 平盖, 透明', manufacturer: 'Axygen',
        stock_quantity: 2000, unit: '个', min_stock: 500, type: 'CONSUMABLE'
      },
      {
        id: 105, name: '乳胶手套', code: 'CO-2024-005',
        specification: '中号, 无粉, 一次性', manufacturer: '爱马斯',
        stock_quantity: 50, unit: '盒', min_stock: 20, type: 'CONSUMABLE'
      }
    ]

    pagination.total = reagentList.value.length
    consumablePagination.total = consumableList.value.length
  }

  const initData = async () => {
    loading.value = true
    try {
      const res: any = await request.get('/internal/page-data/reagent')
      if (res.data && res.data.code === 200 && res.data.data) {
        const data = res.data.data
        reagentList.value = data.reagentList || defaultReagents
        consumableList.value = data.consumableList || defaultConsumables
      } else {
        reagentList.value = defaultReagents
        consumableList.value = defaultConsumables
      }
    } catch (e) {
      reagentList.value = defaultReagents
      consumableList.value = defaultConsumables
    } finally {
      loading.value = false
      pagination.total = reagentList.value.length
      consumablePagination.total = consumableList.value.length
    }
  }

  const saveToBackend = async () => {
    try {
      await request.post('/internal/page-data/reagent', {
        reagentList: reagentList.value,
        consumableList: consumableList.value
      })
    } catch (e) {
      console.error('保存失败:', e)
    }
  }

  return {
    loading, consumableLoading,
    reagentList, consumableList,
    pagination, consumablePagination,
    filters, consumableFilters,
    reagentModal, consumableModal, detailModal,
    reagentForm, consumableForm,
    initData, updateStatistics, getStatusType, getStatusText, getExpiryClass, saveToBackend
  }
}
