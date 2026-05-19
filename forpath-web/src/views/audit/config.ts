import type { ColumnConfig } from '@/components/BaseTable/index.vue'

export const getStatusType = (status: string): 'success' | 'warning' | 'primary' | 'danger' => {
  const typeMap: Record<string, 'success' | 'warning' | 'primary' | 'danger'> = {
    '已完成': 'success',
    '进行中': 'warning',
    '待执行': 'primary'
  }
  return typeMap[status] || 'primary'
}

export const columns: ColumnConfig[] = [
  { prop: 'auditNo', label: '审核编号', minWidth: 120 },
  { prop: 'auditDate', label: '审核日期', minWidth: 110 },
  { prop: 'scope', label: '审核范围', minWidth: 180, emptyText: '-' },
  { prop: 'leader', label: '审核组长', minWidth: 100 },
  { prop: 'auditor', label: '审核员', minWidth: 100 },
  { prop: 'findings', label: '审核发现', minWidth: 100 },
  {
    prop: 'ncCount',
    label: '不符合项',
    minWidth: 100,
    tag: {
      type: (val: number) => val > 0 ? 'warning' : 'success'
    }
  },
  { prop: 'conclusion', label: '审核结论', minWidth: 120, emptyText: '-' },
  {
    prop: 'status',
    label: '状态',
    minWidth: 90,
    tag: {
      type: (val: string) => getStatusType(val)
    }
  }
]

export const statCards = [
  { key: 'annual', label: '年度计划', type: 'primary' },
  { key: 'pending', label: '待执行', type: 'warning' },
  { key: 'inprogress', label: '进行中', type: 'info' },
  { key: 'completed', label: '已完成', type: 'success' }
]

export const defaultMockAudits = [
  {
    id: 1, auditNo: 'IA-2024-001', auditType: '年度计划',
    scope: '质量管理体系全要素审核', auditDate: '2024-01-15',
    auditor: '张三', status: '已完成', findings: 2,
    correctiveAction: '已制定整改措施，已完成验证',
    leader: '张三', ncCount: 2,
    description: '对质量管理体系所有要素进行全面审核',
    conclusion: '体系运行有效，符合CNAS-CL02:2023要求'
  },
  {
    id: 2, auditNo: 'IA-2024-002', auditType: '月度审核',
    scope: '样本采集流程', auditDate: '2024-02-20',
    auditor: '李四', status: '已完成', findings: 0,
    correctiveAction: '无不符合项',
    leader: '李四', ncCount: 0,
    description: '样本采集流程合规性检查',
    conclusion: '样本采集流程符合规范要求'
  },
  {
    id: 3, auditNo: 'IA-2024-003', auditType: '年度计划',
    scope: '设备管理与校准', auditDate: '2024-03-10',
    auditor: '王五', status: '进行中', findings: 1,
    correctiveAction: '待制定整改计划',
    leader: '王五', ncCount: 1,
    description: '设备管理程序执行情况审核', conclusion: ''
  },
  {
    id: 4, auditNo: 'IA-2024-004', auditType: '专项审核',
    scope: '信息系统安全', auditDate: '2024-04-05',
    auditor: '赵六', status: '待执行', findings: 0,
    correctiveAction: '', leader: '赵六', ncCount: 0,
    description: 'LIMS系统数据安全专项审核', conclusion: ''
  },
  {
    id: 5, auditNo: 'IA-2024-005', auditType: '月度审核',
    scope: '质量控制程序', auditDate: '2024-05-15',
    auditor: '钱七', status: '待执行', findings: 0,
    correctiveAction: '', leader: '钱七', ncCount: 0,
    description: '室内质控和室间质评执行情况', conclusion: ''
  },
  {
    id: 6, auditNo: 'IA-2024-006', auditType: '年度计划',
    scope: '人员培训与能力评估', auditDate: '2024-06-20',
    auditor: '孙八', status: '待执行', findings: 0,
    correctiveAction: '', leader: '孙八', ncCount: 0,
    description: '人员培训档案和能力评估审核', conclusion: ''
  }
]
