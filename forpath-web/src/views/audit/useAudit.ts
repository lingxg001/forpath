import { ref, reactive } from 'vue'
import type { AuditItem, Stats } from './types'
import { auditApi } from './api/audit'

export function useAudit() {
  const loading = ref(false)
  const auditList = ref<AuditItem[]>([])
  
  const stats = reactive<Stats>({
    total: 0, annual: 0, monthly: 0, special: 0,
    pending: 0, inprogress: 0, completed: 0, totalFindings: 0
  })

  const initData = async () => {
    loading.value = true
    try {
      const [list, statistics] = await Promise.all([
        auditApi.getList({ size: 999 }),
        auditApi.getStatistics()
      ])
      auditList.value = list
      Object.assign(stats, statistics)
    } catch (error) {
      console.error('加载审核数据失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 兼容旧代码，保存操作现在通过 API 自动处理
  const saveData = () => {
    // API 模式下数据已自动保存，无需额外操作
  }

  const calculateStats = () => {
    // 统计数据已从 API 获取，如需本地计算可启用以下代码
    // stats.total = auditList.value.length
    // stats.annual = auditList.value.filter(a => a.auditType === '年度审核').length
    // stats.monthly = auditList.value.filter(a => a.auditType === '月度审核').length
    // stats.special = auditList.value.filter(a => a.auditType === '专项审核').length
    // stats.pending = auditList.value.filter(a => a.status === '待执行').length
    // stats.inprogress = auditList.value.filter(a => a.status === '进行中').length
    // stats.completed = auditList.value.filter(a => a.status === '已完成').length
    // stats.totalFindings = auditList.value.reduce((sum, a) => sum + (a.findings || 0), 0)
  }

  return {
    loading,
    auditList,
    stats,
    initData,
    saveData,
    calculateStats
  }
}
