import type { CertItem, Personnel } from '@/types/personnel'

// 状态标签类型映射
export const STATUS_TYPE_MAP: Record<string, string> = {
  active: 'success',
  training: 'info',
  expiring: 'warning',
  expired: 'danger',
  inactive: 'info'
}

// 状态标签文本映射
export const STATUS_LABEL_MAP: Record<string, string> = {
  active: '在职授权',
  training: '培训中',
  expiring: '即将到期',
  expired: '已过期',
  inactive: '已离职'
}

// 获取状态标签类型
export const getStatusType = (status?: string): string => STATUS_TYPE_MAP[status || ''] || 'info'

// 获取状态标签文本
export const getStatusLabel = (status?: string): string => STATUS_LABEL_MAP[status || ''] || status || ''

// 计算剩余天数
export const getDaysUntil = (dateStr?: string): number => {
  if (!dateStr) return 9999
  const target = new Date(dateStr)
  const today = new Date()
  const diff = target.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// 获取过期样式类
export const getExpiryClass = (authExpiry?: string): string => {
  const days = getDaysUntil(authExpiry)
  if (days < 0) return 'expiry-warning'
  if (days < 90) return 'expiry-soon'
  return 'expiry-ok'
}

// 获取过期文本
export const getExpiryText = (authExpiry?: string): string => {
  const days = getDaysUntil(authExpiry)
  if (days < 0) return '已过期'
  if (days < 90) return `${days}天后到期`
  return '正常'
}

// 导出数据为 CSV
export const exportToCSV = (personnelList: Personnel[]): void => {
  let csv = '姓名,性别,出生年月,工号,部门,岗位,职称,学历,学位,毕业院校,专业,证书清单,授权项目,状态\n'
  personnelList.forEach((p: Personnel) => {
    const certSummary = p.certs ? p.certs.map((c: CertItem) => `${c.name}(${c.expiryDate || '长期'})`).join(';') : ''
    csv += `${p.name},${p.gender || ''},${p.birthMonth || ''},${p.code},${p.dept},${p.post || ''},${p.position || ''},${p.education || ''},${p.degree || ''},${p.school || ''},${p.major || ''},"${certSummary}","${p.authItems ? p.authItems.join(';') : ''}",${p.status}\n`
  })

  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `人员清单_${new Date().toISOString().split('T')[0]}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}
