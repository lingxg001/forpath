/**
 * 不符合结果管理 - 常量定义
 */
import type { NonconformingResult } from '../types'

/** 状态标签映射 */
export const statusLabels: Record<string, string> = {
  'PENDING': '待处理',
  'INVESTIGATING': '调查中',
  'INVESTIGATED': '已调查',
  'CLOSED': '已关闭'
}

/** 原因类型标签映射 */
export const reasonTypeLabels: Record<string, string> = {
  'SPECIMEN': '样本不合格',
  'RESULT': '结果异常',
  'EQUIPMENT': '设备故障',
  'REAGENT': '试剂问题',
  'OPERATION': '操作失误',
  'OTHER': '其他原因'
}

/** 严重程度标签映射 */
export const severityLabels: Record<string, string> = {
  'MINOR': '轻微',
  'MODERATE': '一般',
  'SERIOUS': '严重',
  'CRITICAL': '重大'
}

/** 表单校验规则 */
export const formRules = {
  specimenNo: [
    { required: true, message: '请输入样本号', trigger: 'blur' },
    { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
  ],
  testItem: [
    { required: true, message: '请输入检测项目', trigger: 'blur' }
  ],
  reasonType: [
    { required: true, message: '请选择不符合原因', trigger: 'change' }
  ],
  discoveryDate: [
    { required: true, message: '请选择发现日期', trigger: 'change' }
  ],
  responsiblePerson: [
    { required: true, message: '请选择责任人', trigger: 'change' }
  ],
  severity: [
    { required: true, message: '请选择严重程度', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择处理状态', trigger: 'change' }
  ],
  description: [
    { required: true, message: '请输入不符合描述', trigger: 'blur' }
  ]
}

/** 获取状态标签类型 */
export const getStatusType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'PENDING': 'warning',
    'INVESTIGATING': 'primary',
    'INVESTIGATED': 'info',
    'CLOSED': 'success'
  }
  return typeMap[status] || 'info'
}

/** 获取原因类型标签类型 */
export const getReasonTypeType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'SPECIMEN': 'warning',
    'RESULT': 'danger',
    'EQUIPMENT': 'primary',
    'REAGENT': 'info',
    'OPERATION': 'danger',
    'OTHER': ''
  }
  return typeMap[type] || ''
}

/** 获取严重程度标签类型 */
export const getSeverityType = (severity: string): string => {
  const typeMap: Record<string, string> = {
    'MINOR': 'info',
    'MODERATE': 'warning',
    'SERIOUS': 'danger',
    'CRITICAL': 'danger'
  }
  return typeMap[severity] || 'info'
}

/** 生成 Mock 数据 */
export const generateMockData = (): NonconformingResult[] => {
  return [
    {
      id: 1,
      specimenNo: 'PATH-2024-0156',
      testItem: '胃黏膜活检病理检查',
      reasonType: 'SPECIMEN',
      discoveryDate: '2024-03-15',
      responsiblePerson: '张技师',
      severity: 'MODERATE',
      status: 'CLOSED',
      description: '样本固定不及时，导致组织自溶，影响诊断',
      impactScope: '需重新采集样本，延误诊断2天',
      initialAction: '立即通知临床重新采样',
      rootCause: '样本接收后未及时固定，固定液量不足',
      correctiveAction: '加强样本接收培训，规定30分钟内必须固定',
      investigator: '王质量主管',
      investigationDate: '2024-03-16',
      responsibleDept: '病理科',
      dueDate: '2024-03-20',
      verificationResult: 'EFFECTIVE',
      reporter: '李医师',
      remarks: '已对相关人员进行培训'
    },
    {
      id: 2,
      specimenNo: 'PATH-2024-0189',
      testItem: '免疫组化检查（HER2）',
      reasonType: 'REAGENT',
      discoveryDate: '2024-03-18',
      responsiblePerson: '李技师',
      severity: 'SERIOUS',
      status: 'INVESTIGATING',
      description: '抗体效价下降，导致染色结果不稳定',
      impactScope: '影响3例样本的检测结果，需重新检测',
      initialAction: '暂停使用该批次抗体，更换新批次',
      reporter: '赵医师',
      remarks: '正在调查试剂储存条件'
    },
    {
      id: 3,
      specimenNo: 'PATH-2024-0201',
      testItem: '术中快速冰冻病理诊断',
      reasonType: 'OPERATION',
      discoveryDate: '2024-03-20',
      responsiblePerson: '王医师',
      severity: 'CRITICAL',
      status: 'PENDING',
      description: '冰冻切片厚度不均匀，影响诊断准确性',
      impactScope: '术中诊断延迟15分钟',
      initialAction: '立即更换切片刀，重新制片',
      reporter: '张主任',
      remarks: '需进行切片技术培训'
    },
    {
      id: 4,
      specimenNo: 'PATH-2024-0215',
      testItem: '宫颈液基细胞学检查（TCT）',
      reasonType: 'EQUIPMENT',
      discoveryDate: '2024-03-21',
      responsiblePerson: '刘技师',
      severity: 'MODERATE',
      status: 'CLOSED',
      description: '液基细胞制片机故障，导致细胞分布不均',
      impactScope: '5例样本制片不合格，需重新制片',
      initialAction: '启用备用设备，联系厂家维修',
      rootCause: '设备滤网堵塞，未按时维护',
      correctiveAction: '制定设备维护计划，每周清洁滤网',
      investigator: '赵技术主管',
      investigationDate: '2024-03-22',
      responsibleDept: '设备科',
      dueDate: '2024-03-25',
      verificationResult: 'EFFECTIVE',
      reporter: '孙医师',
      remarks: '设备已维修，运行正常'
    },
    {
      id: 5,
      specimenNo: 'PATH-2024-0228',
      testItem: '乳腺肿块切除标本病理检查',
      reasonType: 'RESULT',
      discoveryDate: '2024-03-22',
      responsiblePerson: '赵医师',
      severity: 'SERIOUS',
      status: 'INVESTIGATED',
      description: '免疫组化Ki-67指数判读误差较大',
      impactScope: '影响治疗方案选择',
      initialAction: '组织病理会诊，重新判读',
      rootCause: '计数方法不统一，缺乏标准化流程',
      correctiveAction: '制定Ki-67判读标准操作规程，双人复核',
      investigator: '张主任',
      investigationDate: '2024-03-23',
      responsibleDept: '病理科',
      dueDate: '2024-03-30',
      verificationResult: 'PENDING',
      reporter: '李副主任',
      remarks: '等待验证结果'
    },
    {
      id: 6,
      specimenNo: 'PATH-2024-0235',
      testItem: '骨髓活检病理检查',
      reasonType: 'SPECIMEN',
      discoveryDate: '2024-03-23',
      responsiblePerson: '张技师',
      severity: 'MINOR',
      status: 'CLOSED',
      description: '骨髓组织取材过小，难以完整评估',
      impactScope: '建议临床重新取材',
      initialAction: '与临床沟通，说明取材要求',
      rootCause: '临床取材经验不足',
      correctiveAction: '组织临床培训，提供取材指南',
      investigator: '王质量主管',
      investigationDate: '2024-03-24',
      responsibleDept: '病理科',
      dueDate: '2024-04-01',
      verificationResult: 'EFFECTIVE',
      reporter: '周医师',
      remarks: '已向相关科室发送取材指南'
    },
    {
      id: 7,
      specimenNo: 'PATH-2024-0241',
      testItem: '肺癌基因检测（EGFR）',
      reasonType: 'RESULT',
      discoveryDate: '2024-03-24',
      responsiblePerson: '李技师',
      severity: 'SERIOUS',
      status: 'PENDING',
      description: 'PCR扩增效率低，导致假阴性结果',
      impactScope: '1例样本需重新检测',
      initialAction: '重新提取DNA，优化扩增条件',
      reporter: '吴医师',
      remarks: '正在查找原因'
    },
    {
      id: 8,
      specimenNo: 'PATH-2024-0256',
      testItem: '特殊染色（PAS）',
      reasonType: 'REAGENT',
      discoveryDate: '2024-03-25',
      responsiblePerson: '刘技师',
      severity: 'MINOR',
      status: 'INVESTIGATING',
      description: 'PAS染色过染，背景过深',
      impactScope: '2例样本染色不清晰',
      initialAction: '调整染色时间，重新配制染液',
      reporter: '郑医师',
      remarks: '怀疑染液浓度过高'
    },
    {
      id: 9,
      specimenNo: 'PATH-2024-0268',
      testItem: '淋巴结活检病理检查',
      reasonType: 'OPERATION',
      discoveryDate: '2024-03-26',
      responsiblePerson: '王医师',
      severity: 'MODERATE',
      status: 'CLOSED',
      description: '切片标记错误，导致样本混淆',
      impactScope: '2例样本标记需重新核对',
      initialAction: '立即停止操作，核对所有样本',
      rootCause: '工作量大，疲劳导致疏忽',
      correctiveAction: '实行双人核对制度，限制连续工作时长',
      investigator: '李副主任',
      investigationDate: '2024-03-27',
      responsibleDept: '病理科',
      dueDate: '2024-04-05',
      verificationResult: 'EFFECTIVE',
      reporter: '陈医师',
      remarks: '已实施双人核对制度'
    },
    {
      id: 10,
      specimenNo: 'PATH-2024-0280',
      testItem: 'FISH检测（HER2）',
      reasonType: 'EQUIPMENT',
      discoveryDate: '2024-03-27',
      responsiblePerson: '赵医师',
      severity: 'SERIOUS',
      status: 'PENDING',
      description: '荧光显微镜光源不稳定，影响信号判读',
      impactScope: '4例样本需重新观察',
      initialAction: '联系设备科检修，使用备用显微镜',
      reporter: '钱主任',
      remarks: '设备已过保修期，考虑更换'
    },
    {
      id: 11,
      specimenNo: 'PATH-2024-0295',
      testItem: '结直肠癌MSI检测',
      reasonType: 'OTHER',
      discoveryDate: '2024-03-28',
      responsiblePerson: '孙技师',
      severity: 'MODERATE',
      status: 'INVESTIGATED',
      description: '质控品结果异常，提示检测系统不稳定',
      impactScope: '当批次检测需重新进行',
      initialAction: '更换质控品，重新校准设备',
      rootCause: '质控品储存温度异常',
      correctiveAction: '加强质控品管理，每日记录温度',
      investigator: '王质量主管',
      investigationDate: '2024-03-29',
      responsibleDept: '质控科',
      dueDate: '2024-04-10',
      verificationResult: 'PENDING',
      reporter: '冯医师',
      remarks: '质控管理已加强'
    },
    {
      id: 12,
      specimenNo: 'PATH-2024-0302',
      testItem: '皮肤病变活检',
      reasonType: 'SPECIMEN',
      discoveryDate: '2024-03-29',
      responsiblePerson: '周技师',
      severity: 'MINOR',
      status: 'PENDING',
      description: '样本干燥，表皮与真皮分离',
      impactScope: '局部组织结构观察受影响',
      initialAction: '建议临床补充送检',
      reporter: '吴医师',
      remarks: '需加强样本保湿措施'
    }
  ]
}
