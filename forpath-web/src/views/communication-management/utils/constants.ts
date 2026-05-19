// 常量定义

// 沟通类型映射
export const TYPE_MAP: Record<string, { name: string; class: string }> = {
  INTERNAL: { name: '内部', class: 'type-INTERNAL' },
  EXTERNAL: { name: '外部', class: 'type-EXTERNAL' },
  REGULATORY: { name: '监管', class: 'type-REGULATORY' },
  CUSTOMER: { name: '客户', class: 'type-CUSTOMER' },
  EMERGENCY: { name: '紧急', class: 'type-EMERGENCY' }
}

// 沟通方式映射
export const METHOD_MAP: Record<string, string> = {
  MEETING: '会议',
  EMAIL: '邮件',
  PHONE: '电话',
  MEMO: '备忘录',
  REPORT: '报告',
  NOTICE: '通知'
}

// 目标对象映射
export const TARGET_MAP: Record<string, string> = {
  INTERNAL_STAFF: '内部员工',
  DEPARTMENT: '部门',
  MANAGEMENT: '管理层',
  EXTERNAL_ORG: '外部机构',
  CUSTOMER: '客户',
  REGULATOR: '监管部门',
  SUPPLIER: '供应商',
  PATIENT: '患者',
  GROUP: '小组'
}

// 优先级映射
export const PRIORITY_MAP: Record<string, string> = {
  HIGH: '高',
  MEDIUM: '中',
  LOW: '低',
  NORMAL: '中',
  URGENT: '高'
}

// 状态映射
export const STATUS_MAP: Record<string, string> = {
  PENDING: '待处理',
  PROCESSING: '处理中',
  COMPLETED: '已完成',
  OVERDUE: '已逾期'
}

// 模拟人员数据
export const MOCK_PERSONNEL = [
  { id: 1, name: '张主任', position: '主任医师' },
  { id: 2, name: '李副主任', position: '副主任医师' },
  { id: 3, name: '王医生', position: '主治医师' },
  { id: 4, name: '刘技师', position: '主管技师' },
  { id: 5, name: '周质控', position: '质控员' }
]

// 会议列表
export const MEETING_LIST = [
  {
    name: '管理评审会议',
    description: '频率：每年一次 | 参与：管理层、质量负责人、技术负责人',
    status: '已安排'
  },
  {
    name: '内部审核会议',
    description: '频率：每年一次 | 参与：审核组、被审核部门',
    status: '已安排'
  },
  {
    name: '质量改进会议',
    description: '频率：每季度 | 参与：质量负责人、各部门代表',
    status: '已安排'
  },
  {
    name: '安全委员会会议',
    description: '频率：每季度 | 参与：安全负责人、实验室人员',
    status: '待安排'
  }
]

// 默认沟通数据
export const DEFAULT_COMMUNICATIONS = [
  {
    id: 1,
    communicationType: 'INTERNAL',
    communicationMethod: 'MEETING',
    subject: '月度质量例会',
    targetObject: '病理科全体成员',
    targetType: 'DEPARTMENT',
    initiatorName: '张主任',
    content: '讨论本月质控指标及改进措施',
    priorityLevel: 'NORMAL',
    status: 'COMPLETED',
    createdAt: '2024-03-15T09:00:00',
    replyDeadline: '2024-03-15',
    needReply: false
  },
  {
    id: 2,
    communicationType: 'EXTERNAL',
    communicationMethod: 'EMAIL',
    subject: '设备维修进度确认',
    targetObject: '设备供应商',
    targetType: 'SUPPLIER',
    initiatorName: '李工程师',
    content: '确认切片机维修完成时间及验收安排',
    priorityLevel: 'HIGH',
    status: 'PENDING',
    createdAt: '2024-03-20T14:30:00',
    replyDeadline: '2024-03-25',
    needReply: true
  },
  {
    id: 3,
    communicationType: 'REGULATORY',
    communicationMethod: 'REPORT',
    subject: 'CNAS年度监督评审报告',
    targetObject: '认可委评审组',
    targetType: 'REGULATOR',
    initiatorName: '王质控员',
    content: '提交年度监督评审所需资料',
    priorityLevel: 'URGENT',
    status: 'PENDING',
    createdAt: '2024-03-22T10:00:00',
    replyDeadline: '2024-03-30',
    needReply: true
  },
  {
    id: 4,
    communicationType: 'CUSTOMER',
    communicationMethod: 'PHONE',
    subject: '检验结果咨询',
    targetObject: '患者家属',
    targetType: 'PATIENT',
    initiatorName: '刘医生',
    content: '解答患者关于病理报告疑问',
    priorityLevel: 'HIGH',
    status: 'COMPLETED',
    createdAt: '2024-03-18T16:20:00',
    replyDeadline: '2024-03-18',
    needReply: false
  },
  {
    id: 5,
    communicationType: 'INTERNAL',
    communicationMethod: 'MEMO',
    subject: '新设备操作规程培训',
    targetObject: '技术员组',
    targetType: 'GROUP',
    initiatorName: '陈技师长',
    content: '组织新脱水机操作培训',
    priorityLevel: 'NORMAL',
    status: 'COMPLETED',
    createdAt: '2024-03-10T11:00:00',
    replyDeadline: '2024-03-12',
    needReply: true
  }
]

// localStorage key
export const STORAGE_KEY = 'mockCommunications'
