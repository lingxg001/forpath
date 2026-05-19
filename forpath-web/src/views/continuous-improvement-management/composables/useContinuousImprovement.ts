// 持续改进管理 - 业务逻辑组合式函数

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { ImprovementItem, ImprovementForm, ImprovementStats, ImprovementCategory, SearchForm } from '../types'
import { improvementApi } from '../api/improvement'
import {
  catOptions,
  statusOptions,
  pdcaList,
  pdcaDetails,
  categoryMeta,
  columns,
  searchFields,
  formRules,
  defaultForm
} from '../utils/constants'

// API 数据转换为前端类型
function apiToItem(item: any): ImprovementItem {
  return {
    id: Number(item.id) || 0,
    code: item.code || '',
    category: item.category || '',
    theme: item.title || '',
    currentStatus: item.currentSituation || item.description || '',
    target: item.targetSituation || '',
    measures: item.improvementMeasures || '',
    owner: item.responsiblePerson || '',
    pdcaStage: item.pdcaStage || 'plan',
    status: item.status || '待启动',
    startDate: item.plannedStartDate?.split('T')[0] || '',
    deadline: item.plannedEndDate?.split('T')[0] || '',
    remarks: item.remarks || ''
  }
}

// 前端表单转换为 API 数据
function formToApi(form: ImprovementForm): any {
  return {
    id: form.id ? String(form.id) : undefined,
    code: form.code,
    title: form.theme,
    category: form.category,
    description: form.currentStatus,
    currentSituation: form.currentStatus,
    targetSituation: form.target,
    improvementMeasures: form.measures,
    responsiblePerson: form.owner,
    pdcaStage: form.pdcaStage,
    status: form.status,
    plannedStartDate: form.startDate,
    plannedEndDate: form.deadline,
    remarks: form.remarks
  }
}

export function useContinuousImprovement() {
  // 列表数据
  const list = ref<ImprovementItem[]>([])
  const loading = ref(false)

  // 激活状态
  const activePDCA = ref('')
  const activeCategory = ref('')

  // 搜索筛选
  const searchKeyword = ref('')
  const filterStatus = ref('')

  // 弹窗控制
  const dialogVisible = ref(false)
  const viewVisible = ref(false)
  const compareVisible = ref(false)

  // 当前数据
  const viewItem = ref<ImprovementItem | null>(null)
  const compareItem = ref<ImprovementItem | null>(null)

  // 表单
  const formRef = ref()
  const form = ref<ImprovementForm>({ ...defaultForm })

  // 统计数据
  const stats = computed<ImprovementStats[]>(() => [
    { key: 'total', label: '改进项目', value: list.value.length, icon: 'Collection' },
    { key: 'progress', label: '进行中', value: list.value.filter(i => i.status === '进行中').length, icon: 'Loading' },
    { key: 'completed', label: '已完成', value: list.value.filter(i => i.status === '已完成').length, icon: 'CircleCheck' },
    { key: 'verification', label: '效果验证', value: list.value.filter(i => i.status === '效果验证').length, icon: 'Search' }
  ])

  // PDCA详情
  const pdcaDetail = computed(() => pdcaDetails[activePDCA.value] || { title: '', type: 'info', content: '' })

  // 类别列表
  const categories = computed<ImprovementCategory[]>(() =>
    catOptions.map((c, i) => ({
      key: c,
      name: c,
      icon: categoryMeta[c]?.icon || 'Timer',
      color: categoryMeta[c]?.color || 'linear-gradient(135deg,#0077b6,#00b4d8)',
      count: list.value.filter(x => x.category === c).length
    }))
  )

  // 过滤后的列表
  const filteredList = computed(() => {
    let result = list.value
    
    if (activeCategory.value) {
      result = result.filter(i => i.category === activeCategory.value)
    }
    
    if (filterStatus.value) {
      result = result.filter(i => i.status === filterStatus.value)
    }
    
    if (searchKeyword.value) {
      const k = searchKeyword.value.toLowerCase()
      result = result.filter(i => 
        i.code.toLowerCase().includes(k) || 
        i.theme.toLowerCase().includes(k)
      )
    }
    
    return result
  })

  // 状态标签类型
  const statusType = (s: string): string => {
    const map: Record<string, string> = {
      '已完成': 'success',
      '进行中': 'warning',
      '效果验证': 'info',
      '待启动': ''
    }
    return map[s] || 'info'
  }

  // 类别标签类型
  const catType = (c: string): string => {
    const map: Record<string, string> = {
      '流程优化': 'primary',
      '质量提升': 'success',
      '成本控制': 'warning',
      '效率提高': 'info'
    }
    return map[c] || ''
  }

  // PDCA标签类型
  const pdcaType = (p: string): string => {
    const map: Record<string, string> = {
      plan: 'info',
      do: 'warning',
      check: 'success',
      act: 'danger'
    }
    return map[p] || 'info'
  }

  // PDCA标签文本
  const pdcaLabel = (p: string): string => {
    const map: Record<string, string> = {
      plan: 'Plan 计划',
      do: 'Do 执行',
      check: 'Check 检查',
      act: 'Act 处理'
    }
    return map[p] || p
  }

  // 搜索处理
  const handleSearch = (f: SearchForm) => {
    searchKeyword.value = f.keyword || ''
    filterStatus.value = f.status || ''
  }

  // 重置处理
  const handleReset = () => {
    searchKeyword.value = ''
    filterStatus.value = ''
  }

  // 打开弹窗
  const openDialog = (row?: ImprovementItem) => {
    if (row) {
      form.value = { ...row }
    } else {
      const maxId = list.value.length ? Math.max(...list.value.map(i => i.id)) : 0
      const newCode = `IM-2024-${String(maxId + 1).padStart(3, '0')}`
      form.value = { ...defaultForm, code: newCode }
    }
    dialogVisible.value = true
  }

  // 保存
  const save = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return

    try {
      const apiData = formToApi(form.value)
      const res: any = await improvementApi.save(apiData)
      
      if (res.code === 200) {
        ElMessage.success(form.value.id ? '修改成功' : '新增成功')
        dialogVisible.value = false
        await initData() // 刷新列表
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
    }
  }

  // 删除
  const remove = async (id: number) => {
    try {
      const res: any = await improvementApi.delete(String(id))
      if (res.code === 200) {
        ElMessage.success('删除成功')
        await initData() // 刷新列表
      } else {
        ElMessage.error(res.message || '删除失败')
      }
    } catch (error) {
      ElMessage.error('删除失败')
    }
  }

  // 初始化数据
  const initData = async () => {
    loading.value = true
    try {
      const res: any = await improvementApi.getList()
      if (Array.isArray(res)) {
        // improvementApi.getList 已经转换过数据格式
        list.value = res.map(apiToItem)
      } else {
        list.value = []
      }
    } catch (error) {
      ElMessage.error('获取数据失败')
      list.value = []
    } finally {
      loading.value = false
    }
  }

  return {
    // 状态
    list,
    loading,
    activePDCA,
    activeCategory,
    searchKeyword,
    filterStatus,
    dialogVisible,
    viewVisible,
    compareVisible,
    viewItem,
    compareItem,
    formRef,
    form,

    // 计算属性
    stats,
    pdcaDetail,
    categories,
    filteredList,

    // 常量
    catOptions,
    statusOptions,
    pdcaList,
    columns,
    searchFields,
    formRules,

    // 方法
    statusType,
    catType,
    pdcaType,
    pdcaLabel,
    handleSearch,
    handleReset,
    openDialog,
    save,
    remove,
    initData
  }
}
