// 风险管理 - 业务逻辑组合式函数

import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { RiskItem, RiskForm, MatrixCell, MatrixRow, RiskStats } from '../types'
import {
  probabilityLevels,
  severityLevels,
  levelMap,
  statusMap,
  probabilityTypeMap,
  severityTypeMap,
  riskLevelTypeMap,
  statusTypeMap,
  formRules
} from '../utils/constants'
import { riskApi, getRiskById } from '../api/risk'

export function useRiskManagement() {
  const router = useRouter()

  // 统计数据
  const stats = ref<RiskStats>({
    total: 0,
    high: 0,
    medium: 0,
    low: 0
  })

  // 加载状态
  const loading = ref(false)

  // 风险列表
  const riskList = ref<RiskItem[]>([])

  // 弹窗控制
  const dialogVisible = ref(false)
  const viewDialogVisible = ref(false)
  const isEdit = ref(false)

  // 当前行数据
  const currentRow = ref<RiskItem>({} as RiskItem)

  // 表单引用
  const formRef = ref()

  // 表单数据
  const form = reactive<RiskForm>({
    id: '',
    riskNo: '',
    code: '',
    description: '',
    riskDesc: '',
    category: '设备风险',
    probability: '',
    severity: '',
    impact: '',
    level: 'MEDIUM',
    riskLevel: '',
    status: 'IDENTIFIED',
    mitigation: '',
    response: '',
    owner: ''
  })

  // 矩阵筛选
  const matrixFilter = ref('all')

  // 状态筛选
  const filterStatus = ref('ALL')

  // 过滤后的风险列表
  const filteredRisks = computed(() => {
    if (filterStatus.value === 'ALL') {
      return riskList.value
    }
    return riskList.value.filter(r => r.status === filterStatus.value)
  })

  // 计算风险等级
  const calculateRiskLevel = (probability: string, severity: string): { level: 'high' | 'medium' | 'low'; text: string } => {
    const probIndex = probabilityLevels.indexOf(probability)
    const sevIndex = severityLevels.indexOf(severity)
    const score = (5 - probIndex) * (5 - sevIndex)

    if (score >= 12) return { level: 'high', text: '高风险' }
    if (score >= 6) return { level: 'medium', text: '中风险' }
    return { level: 'low', text: '低风险' }
  }

  // 获取风险等级描述
  const getLevelDescription = (level: string): string => levelMap[level]?.label || level

  // 获取状态描述
  const getStatusDescription = (status: string): string => statusMap[status]?.label || status

  // 获取可能性标签类型
  const getProbabilityType = (probability: string): string => probabilityTypeMap[probability] || 'info'

  // 获取严重性标签类型
  const getSeverityType = (severity: string): string => severityTypeMap[severity] || 'info'

  // 获取风险等级标签类型
  const getRiskLevelType = (riskLevel: string): string => riskLevelTypeMap[riskLevel] || 'info'

  // 获取状态标签类型
  const getStatusType = (status: string): string => statusTypeMap[status] || 'info'

  // 矩阵数据
  const matrixData = computed((): MatrixRow[] => {
    return probabilityLevels.map(prob => ({
      probability: prob,
      cells: severityLevels.map(sev => {
        const { level, text } = calculateRiskLevel(prob, sev)
        const risks = riskList.value.filter(r => r.probability === prob && r.severity === sev)
        return {
          probability: prob,
          severity: sev,
          level,
          levelText: text,
          risks
        }
      })
    }))
  })

  // 矩阵单元格是否可见
  const isMatrixCellVisible = (cell: MatrixCell): boolean => {
    if (matrixFilter.value === 'all') return true
    return cell.level === matrixFilter.value
  }

  // 格式化日期
  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('zh-CN')
  }

  // 更新统计数据
  const updateStats = async () => {
    try {
      const statsData = await riskApi.getStatistics()
      stats.value = {
        total: statsData.total || 0,
        high: statsData.high || 0,
        medium: statsData.medium || 0,
        low: statsData.low || 0
      }
    } catch (error) {
      console.error('获取统计数据失败:', error)
    }
  }

  // 筛选变化
  const handleFilterChange = () => {
    // 筛选逻辑已在 computed 中处理
  }

  // 矩阵单元格点击
  const handleMatrixCellClick = (cell: MatrixCell) => {
    if (cell.risks.length === 0) {
      ElMessage.info(`${cell.probability}可能性 × ${cell.severity}严重性: 暂无风险`)
      return
    }
    ElMessage.success(`${cell.levelText}区域 (${cell.probability} × ${cell.severity}): ${cell.risks.length}个风险`)
  }

  // 返回上一页
  const goBack = () => router.back()

  // 将后端数据转换为前端 RiskItem 格式
  const convertToRiskItem = (item: any): RiskItem => {
    // 概率和严重性的数值转换为中文描述
    const probabilityMap: Record<number, string> = { 1: '极低', 2: '低', 3: '中', 4: '高', 5: '极高' }
    const severityMap: Record<number, string> = { 1: '极低', 2: '低', 3: '中', 4: '高', 5: '极高' }
    
    return {
      id: item.id,
      riskNo: item.code,
      code: item.code,
      description: item.description,
      riskDesc: item.description,
      category: item.category || '设备风险',
      probability: probabilityMap[item.probability] || '中',
      severity: severityMap[item.severity] || '中',
      impact: severityMap[item.severity] || '中',
      level: item.riskLevel || 'MEDIUM',
      riskLevel: item.riskLevel === 'HIGH' ? '高风险' : item.riskLevel === 'MEDIUM' ? '中风险' : '低风险',
      status: item.status || 'IDENTIFIED',
      mitigation: item.controlMeasures || '',
      response: item.controlMeasures || '',
      owner: item.responsiblePerson || '',
      createTime: item.createTime || item.targetDate,
      updateTime: item.updateTime || item.actualDate
    } as RiskItem
  }

  // 将前端表单数据转换为后端 API 格式
  const convertToApiFormat = (formData: RiskForm): any => {
    // 中文概率/严重性转换为数值
    const probabilityMap: Record<string, number> = { '极低': 1, '低': 2, '中': 3, '高': 4, '极高': 5 }
    const severityMap: Record<string, number> = { '极低': 1, '低': 2, '中': 3, '高': 4, '极高': 5 }
    
    return {
      id: formData.id || undefined,
      code: formData.riskNo || formData.code,
      name: formData.description || formData.riskDesc,
      category: formData.category,
      department: '',
      description: formData.riskDesc || formData.description,
      probability: probabilityMap[formData.probability] || 3,
      severity: severityMap[formData.severity] || 3,
      riskLevel: formData.level,
      controlMeasures: formData.mitigation || formData.response,
      responsiblePerson: formData.owner,
      targetDate: formData.createTime,
      status: formData.status,
      actualDate: formData.updateTime,
      effectiveness: '',
      remarks: ''
    }
  }

  // 打开新增弹窗
  const openAddModal = async (id?: string) => {
    isEdit.value = !!id
    if (id) {
      try {
        loading.value = true
        const res: any = await getRiskById(id)
        if (res.code === 200 && res.data) {
          const risk = convertToRiskItem(res.data)
          Object.assign(form, risk)
        } else {
          ElMessage.error('获取风险详情失败')
        }
      } catch (error) {
        console.error('获取风险详情失败:', error)
        ElMessage.error('获取风险详情失败')
      } finally {
        loading.value = false
      }
    } else {
      // 生成新的风险编号
      const timestamp = Date.now().toString().slice(-6)
      const newRiskNo = `R-${new Date().getFullYear()}-${timestamp}`
      Object.assign(form, {
        id: '',
        riskNo: newRiskNo,
        code: newRiskNo,
        description: '',
        riskDesc: '',
        category: '设备风险',
        probability: '中',
        severity: '中',
        impact: '中',
        level: 'MEDIUM',
        riskLevel: '中风险',
        status: 'IDENTIFIED',
        mitigation: '',
        response: '',
        owner: ''
      })
    }
    dialogVisible.value = true
  }

  // 编辑风险
  const editRisk = (id: string) => openAddModal(id)

  // 查看风险
  const viewRisk = async (id: string) => {
    try {
      loading.value = true
      const res: any = await getRiskById(id)
      if (res.code === 200 && res.data) {
        currentRow.value = convertToRiskItem(res.data)
        viewDialogVisible.value = true
      } else {
        ElMessage.error('获取风险详情失败')
      }
    } catch (error) {
      console.error('获取风险详情失败:', error)
      ElMessage.error('获取风险详情失败')
    } finally {
      loading.value = false
    }
  }

  // 删除风险
  const deleteRisk = (id: string) => {
    ElMessageBox.confirm('确定要删除这个风险吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(async () => {
      try {
        loading.value = true
        const res: any = await riskApi.delete(id)
        if (res.code === 200) {
          // 从列表中移除已删除的风险
          riskList.value = riskList.value.filter(item => item.id !== id)
          await updateStats()
          ElMessage.success('删除成功')
        } else {
          ElMessage.error(res.message || '删除失败')
        }
      } catch (error) {
        console.error('删除风险失败:', error)
        ElMessage.error('删除失败')
      } finally {
        loading.value = false
      }
    }).catch(() => {})
  }

  // 提交表单
  const handleSubmit = async () => {
    if (!formRef.value) return
    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      loading.value = true
      const apiData = convertToApiFormat(form)
      const res: any = await riskApi.save(apiData)
      
      if (res.code === 200) {
        ElMessage.success(isEdit.value ? '修改成功' : '新增成功')
        dialogVisible.value = false
        // 刷新列表和统计数据
        await getRiskList()
      } else {
        ElMessage.error(res.message || (isEdit.value ? '修改失败' : '新增失败'))
      }
    } catch (error) {
      console.error(isEdit.value ? '更新风险失败:' : '创建风险失败:', error)
      ElMessage.error(isEdit.value ? '修改失败' : '新增失败')
    } finally {
      loading.value = false
    }
  }

  // 重置表单
  const resetForm = () => {
    Object.assign(form, {
      id: '',
      riskNo: '',
      code: '',
      description: '',
      riskDesc: '',
      category: '设备风险',
      probability: '',
      severity: '',
      impact: '',
      level: 'MEDIUM',
      riskLevel: '',
      status: 'IDENTIFIED',
      mitigation: '',
      response: '',
      owner: ''
    })
  }

  // 获取风险列表
  const getRiskList = async () => {
    loading.value = true
    try {
      const list = await riskApi.getList()
      riskList.value = list.map((item: any) => convertToRiskItem(item))
      await updateStats()
    } catch (error) {
      console.error('获取风险列表失败:', error)
      ElMessage.error('获取风险列表失败')
    } finally {
      loading.value = false
    }
  }

  return {
    // 状态
    stats,
    loading,
    riskList,
    filteredRisks,
    dialogVisible,
    viewDialogVisible,
    isEdit,
    currentRow,
    formRef,
    form,
    matrixFilter,
    filterStatus,
    matrixData,

    // 常量
    formRules,

    // 方法
    updateStats,
    handleFilterChange,
    isMatrixCellVisible,
    handleMatrixCellClick,
    getProbabilityType,
    getSeverityType,
    getRiskLevelType,
    getStatusType,
    getLevelDescription,
    getStatusDescription,
    formatDate,
    goBack,
    openAddModal,
    editRisk,
    viewRisk,
    deleteRisk,
    handleSubmit,
    resetForm,
    getRiskList
  }
}
