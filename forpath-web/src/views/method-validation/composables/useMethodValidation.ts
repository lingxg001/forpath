// 方法学验证管理 - 业务逻辑组合式函数

import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type {
  ValidationItem,
  ValidationPlan,
  MethodComparison,
  ValidationReport,
  ValidationForm,
  PlanForm,
  ComparisonForm
} from '../types'
import {
  statusMap,
  typeLabels,
  initialStats
} from '../utils/constants'
import {
  validationApi,
  validationPlanApi,
  methodComparisonApi,
  validationReportApi
} from '../api/method-validation'

export function useMethodValidation() {
  // 状态
  const activeTab = ref('list')
  const tableRefs = reactive<any>({})
  const currentRow = ref<any>(null)
  const modals = reactive({
    validation: false,
    plan: false,
    comparison: false,
    detail: false,
    dataEntry: false
  })

  // 表单
  const form = reactive({
    validation: {
      id: null as number | null,
      code: '',
      name: '',
      type: '',
      method: '',
      startDate: '',
      endDate: '',
      operator: '',
      reviewer: '',
      purpose: '',
      criteria: '',
      remarks: '',
      status: 'PENDING'
    } as ValidationForm,
    plan: {
      id: null as number | null,
      code: '',
      name: '',
      startDate: '',
      endDate: '',
      description: ''
    } as PlanForm,
    comparison: {
      code: '',
      name: '',
      oldMethod: '',
      newMethod: '',
      sampleCount: 20,
      comparisonDate: '',
      conclusion: ''
    } as ComparisonForm
  })

  // 统计数据
  const stats = reactive([...initialStats])

  // 加载状态
  const loading = reactive({
    list: false,
    plan: false,
    comparison: false,
    report: false
  })

  // 表格数据
  const tableData = reactive<{ list: ValidationItem[]; plan: ValidationPlan[]; comparison: MethodComparison[]; report: ValidationReport[] }>({
    list: [],
    plan: [],
    comparison: [],
    report: []
  })

  // 搜索表单
  const searchForms: Record<string, unknown> = {
    list: {},
    plan: {},
    comparison: {},
    report: {}
  }

  // 获取状态样式类
  const getStatusClass = (s: string) => `status-badge status-${s}`

  // 加载数据
  const loadData = async (tab: string, filter = {}) => {
    loading[tab as keyof typeof loading] = true
    const { keyword, status, type, method } = filter as any

    try {
      let data: any[] = []

      switch (tab) {
        case 'list':
          data = await validationApi.search({ keyword, status, type, method })
          // 更新统计
          const statistics = await validationApi.getStatistics()
          stats[0].value = statistics.pending
          stats[1].value = statistics.inProgress
          stats[2].value = statistics.completed
          stats[3].value = statistics.expired
          break
        case 'plan':
          data = await validationPlanApi.search({ keyword, status })
          break
        case 'comparison':
          data = await methodComparisonApi.search({ keyword, status })
          break
        case 'report':
          data = await validationReportApi.search({ keyword, status })
          break
      }

      // 前端过滤（如果后端没有实现过滤）
      tableData[tab as keyof typeof tableData] = data.filter((item: any) => {
        if (keyword && !item.name?.toLowerCase().includes(keyword.toLowerCase()) &&
            !item.code?.toLowerCase().includes(keyword.toLowerCase())) return false
        if (status && item.status !== status) return false
        if (type && item.type !== type) return false
        if (method && item.method !== method) return false
        return true
      }) as any
    } catch (error) {
      ElMessage.error('加载数据失败')
      console.error(error)
    } finally {
      loading[tab as keyof typeof loading] = false
    }
  }

  // 搜索处理
  const handleSearch = (tab: string, formData: any) => {
    searchForms[tab] = formData
    loadData(tab, formData)
  }

  // 重置处理
  const handleReset = (tab: string) => {
    searchForms[tab] = {}
    loadData(tab)
  }

  // 刷新
  const refresh = (tab: string) => {
    loadData(tab, searchForms[tab])
  }

  // 打开弹窗
  const openModal = (type: keyof typeof modals, row?: any) => {
    const f = form[type as keyof typeof form] as any
    if (row) {
      Object.assign(f, row)
    } else {
      Object.keys(f).forEach(k => {
        f[k] = k === 'sampleCount' ? 20 : (k === 'status' ? 'PENDING' : '')
      })
    }
    modals[type] = true
  }

  // 保存验证项目
  const saveValidation = async () => {
    if (!form.validation.code || !form.validation.name ||
        !form.validation.type || !form.validation.method) {
      return ElMessage.warning('请填写必填项')
    }

    try {
      const res: any = await validationApi.save(form.validation)
      if (res.code === 200) {
        modals.validation = false
        loadData('list', searchForms.list)
        ElMessage.success('保存成功')
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
      console.error(error)
    }
  }

  // 保存计划
  const savePlan = async () => {
    if (!form.plan.name) {
      return ElMessage.warning('请输入计划名称')
    }

    try {
      const res: any = await validationPlanApi.save(form.plan)
      if (res.code === 200) {
        modals.plan = false
        loadData('plan', searchForms.plan)
        ElMessage.success('保存成功')
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
      console.error(error)
    }
  }

  // 保存比对
  const saveComparison = async () => {
    try {
      const res: any = await methodComparisonApi.save(form.comparison as any)
      if (res.code === 200) {
        ElMessage.success('方法比对保存成功')
        modals.comparison = false
        loadData('comparison', searchForms.comparison)
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
      console.error(error)
    }
  }

  // 查看详情
  const viewDetail = (row: any) => {
    currentRow.value = row
    modals.detail = true
  }

  // 编辑行
  const editRow = (row: any) => {
    const t = activeTab.value === 'list' ? 'validation' :
              activeTab.value === 'plan' ? 'plan' : ''
    if (t) openModal(t as any, row)
  }

  // 从详情编辑
  const editFromDetail = () => {
    modals.detail = false
    if (currentRow.value) editRow(currentRow.value)
  }

  // 数据录入
  const openDataEntry = (row: any) => {
    ElMessage.info(`数据录入: ${row.name}`)
  }

  // 批量导入
  const batchImport = () => {
    ElMessage.info('批量导入功能')
  }

  // 生成报告
  const generateReport = () => {
    ElMessage.info('生成报告功能')
  }

  // 初始化
  onMounted(() => {
    ['list', 'plan', 'comparison', 'report'].forEach(t => loadData(t))
  })

  return {
    // 状态
    activeTab,
    tableRefs,
    currentRow,
    modals,
    form,
    stats,
    loading,
    tableData,

    // 常量映射
    statusMap,
    typeLabels,

    // 方法
    getStatusClass,
    loadData,
    handleSearch,
    handleReset,
    refresh,
    openModal,
    saveValidation,
    savePlan,
    saveComparison,
    viewDetail,
    editRow,
    editFromDetail,
    openDataEntry,
    batchImport,
    generateReport
  }
}
