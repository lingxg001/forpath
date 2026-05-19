// 室间质评管理 - 业务逻辑组合式函数

import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { FormInstance } from 'element-plus'
import { Crop, MagicStick, Monitor, DataAnalysis, Grid } from '@element-plus/icons-vue'
import { ONE_MINUTE_MS } from '@/constants/app'
import type { EqaItem, EqaStats, EqaFilter, EqaForm, PageInfo, OrgType } from '../types'
import {
  defaultStats,
  years,
  organizations,
  projectTypes,
  batches,
  results,
  formRules,
  defaultForm
} from '../utils/constants'
import { eqaApi } from '../api/eqa'
import { ElMessage } from 'element-plus'

export function useEqa() {
  // 当前时间
  const currentTime = ref('')
  let timeTimer: number

  const updateTime = () => {
    const now = new Date()
    currentTime.value = now.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // 统计数据
  const stats = ref<EqaStats>({ ...defaultStats })

  // 筛选条件
  const filter = ref<EqaFilter>({
    year: '',
    organization: '',
    projectType: '',
    status: ''
  })

  // 质评列表数据
  const eqaList = ref<EqaItem[]>([])
  const loading = ref(false)
  const page = ref<PageInfo>({ current: 1, size: 10, total: 0 })

  // 筛选后的列表
  const filteredList = computed(() => {
    let result = eqaList.value
    if (filter.value.year) result = result.filter(item => item.year === Number(filter.value.year))
    if (filter.value.organization) result = result.filter(item => item.organization === filter.value.organization)
    if (filter.value.projectType) result = result.filter(item => item.projectType === filter.value.projectType)
    if (filter.value.status) result = result.filter(item => item.status === filter.value.status)
    return result
  })

  // 详情对话框
  const detailVisible = ref(false)
  const detailData = ref<Partial<EqaItem>>({})

  const viewDetail = (row: EqaItem) => {
    detailData.value = { ...row }
    detailVisible.value = true
  }

  // 编辑对话框
  const dialogVisible = ref(false)
  const dialogTitle = ref('新增质评项目')
  const formRef = ref<FormInstance>()
  const form = ref<EqaForm>({ ...defaultForm })
  const isEdit = ref(false)
  const editId = ref<number | null>(null)

  // 方法
  const getOrgType = (org: string): OrgType => {
    if (org.includes('国家卫健委')) return 'danger'
    if (org.includes('CAP')) return 'warning'
    if (org.includes('CCPI')) return 'success'
    return 'info'
  }

  const getOrgShortName = (org: string): string => {
    if (org.includes('国家卫健委')) return '国家'
    if (org.includes('CAP')) return 'CAP'
    if (org.includes('CCPI')) return 'CCPI'
    return '省/市'
  }

  const getTypeIcon = (type: string) => {
    if (type.includes('HE')) return Crop
    if (type.includes('免疫组化')) return MagicStick
    if (type.includes('细胞学')) return Monitor
    if (type.includes('分子')) return DataAnalysis
    return Grid
  }

  const getTypeIconClass = (type: string): string => {
    if (type.includes('HE')) return 'type-he'
    if (type.includes('免疫组化')) return 'type-ihc'
    if (type.includes('细胞学')) return 'type-cyto'
    if (type.includes('分子')) return 'type-molecular'
    return 'type-special'
  }

  const getScoreClass = (score: number): string => {
    if (score >= 95) return 'success'
    if (score >= 80) return 'warning'
    return 'danger'
  }

  const getResultType = (result: string): string => {
    if (result === '合格') return 'success'
    if (result === '不合格') return 'danger'
    return 'info'
  }

  const getStatusType = (status: string): string => {
    if (status === 'completed') return 'success'
    if (status === 'pending') return 'warning'
    return 'info'
  }

  const getStatusText = (status: string): string => {
    if (status === 'completed') return '已完成'
    if (status === 'pending') return '进行中'
    return '待开始'
  }

  // 获取统计数据
  const fetchStatistics = async () => {
    try {
      const data = await eqaApi.getStatistics()
      stats.value = data
    } catch (error) {
      console.error('获取统计数据失败:', error)
    }
  }

  // 获取列表数据
  const fetchList = async () => {
    loading.value = true
    try {
      const data = await eqaApi.getList({
        page: page.value.current,
        size: page.value.size
      })
      eqaList.value = data
      page.value.total = data.length
    } catch (error) {
      console.error('获取列表数据失败:', error)
      ElMessage.error('获取数据失败')
    } finally {
      loading.value = false
    }
  }

  // 搜索和重置
  const searchData = async () => {
    loading.value = true
    try {
      const data = await eqaApi.search({
        year: filter.value.year,
        organization: filter.value.organization,
        projectType: filter.value.projectType,
        status: filter.value.status
      })
      eqaList.value = data
    } catch (error) {
      console.error('搜索数据失败:', error)
      ElMessage.error('搜索失败')
    } finally {
      loading.value = false
    }
  }

  const resetFilter = () => {
    filter.value = { year: '', organization: '', projectType: '', status: '' }
    searchData()
  }

  // 分页
  const handleSizeChange = (val: number) => {
    page.value.size = val
    fetchList()
  }

  const handleCurrentChange = (val: number) => {
    page.value.current = val
    fetchList()
  }

  // 打开对话框
  const openDialog = (row?: EqaItem) => {
    if (row) {
      isEdit.value = true
      editId.value = row.id
      dialogTitle.value = '编辑质评项目'
      form.value = { ...row, remark: row.remark || '' }
    } else {
      isEdit.value = false
      editId.value = null
      dialogTitle.value = '新增质评项目'
      form.value = { ...defaultForm }
    }
    dialogVisible.value = true
  }

  // 保存
  const handleSubmit = async () => {
    if (!formRef.value) return
    const valid = await formRef.value.validate().catch(() => false)
    if (valid) {
      try {
        const submitData = {
          ...form.value,
          id: isEdit.value && editId.value ? String(editId.value) : undefined
        }
        const res: any = await eqaApi.save(submitData)
        if (res.code === 200) {
          ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
          dialogVisible.value = false
          await fetchList()
          await fetchStatistics()
        } else {
          ElMessage.error(res.message || '保存失败')
        }
      } catch (error) {
        console.error('保存失败:', error)
        ElMessage.error('保存失败')
      }
    }
  }

  // 导出
  const exportData = () => {
    const csvContent = [
      ['室间质评管理报告'],
      ['生成时间:', new Date().toLocaleString('zh-CN')],
      [''],
      ['ID', '年度', '批次', '质评机构', '项目类型', '项目名称', '样本数', '结果', '得分', '准确率', '报告日期'],
      ...filteredList.value.map(item => [
        item.id, item.year, item.batch, item.organization, item.projectType,
        item.projectName, item.sampleCount, item.result, item.score,
        item.accuracy + '%', item.reportDate
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `室间质评报告_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    URL.revokeObjectURL(link.href)
    document.body.removeChild(link)
  }

  // 生命周期
  onMounted(() => {
    updateTime()
    timeTimer = window.setInterval(updateTime, ONE_MINUTE_MS)
    fetchList()
    fetchStatistics()
  })

  onUnmounted(() => {
    clearInterval(timeTimer)
  })

  return {
    // 状态
    currentTime,
    stats,
    filter,
    eqaList,
    loading,
    page,
    filteredList,
    detailVisible,
    detailData,
    dialogVisible,
    dialogTitle,
    formRef,
    form,
    isEdit,

    // 常量
    years,
    organizations,
    projectTypes,
    batches,
    results,
    formRules,

    // 方法
    updateTime,
    getOrgType,
    getOrgShortName,
    getTypeIcon,
    getTypeIconClass,
    getScoreClass,
    getResultType,
    getStatusType,
    getStatusText,
    viewDetail,
    openDialog,
    searchData,
    resetFilter,
    handleSizeChange,
    handleCurrentChange,
    handleSubmit,
    exportData
  }
}
