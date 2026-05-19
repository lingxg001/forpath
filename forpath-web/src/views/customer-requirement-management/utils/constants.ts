import type { ContractReview, LabelMap, StatusTypeMap } from '../types'

// 状态标签映射
export const statusLabels: LabelMap = {
  'PENDING': '待评审',
  'IN_REVIEW': '评审中',
  'APPROVED': '已批准',
  'REJECTED': '已拒绝',
  'CANCELLED': '已取消'
}

// 状态标签类型映射
export const statusTypeMap: StatusTypeMap = {
  'PENDING': 'info',
  'IN_REVIEW': 'warning',
  'APPROVED': 'success',
  'REJECTED': 'danger',
  'CANCELLED': 'info'
}

// 合同类型标签映射
export const contractTypeLabels: LabelMap = {
  'ROUTINE': '常规检测',
  'SPECIAL': '特殊检测',
  'REFERRAL': '外送检测',
  'RESEARCH': '科研合作'
}

// 合同类型标签颜色
export const contractTypeTypeMap: StatusTypeMap = {
  'ROUTINE': 'success',
  'SPECIAL': 'warning',
  'REFERRAL': 'info',
  'RESEARCH': 'primary'
}

// 合同类型选项
export const contractTypeOptions = [
  { label: '常规检测', value: 'ROUTINE' },
  { label: '特殊检测', value: 'SPECIAL' },
  { label: '外送检测', value: 'REFERRAL' },
  { label: '科研合作', value: 'RESEARCH' }
]

// 合同状态选项
export const statusOptions = [
  { label: '待评审', value: 'PENDING' },
  { label: '评审中', value: 'IN_REVIEW' },
  { label: '已批准', value: 'APPROVED' },
  { label: '已拒绝', value: 'REJECTED' },
  { label: '已取消', value: 'CANCELLED' }
]

// 表单校验规则
export const formRules = {
  contractNo: [{ required: true, message: '请输入合同编号', trigger: 'blur' }],
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  customerName: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
  contractType: [{ required: true, message: '请选择合同类型', trigger: 'change' }],
  amount: [{ required: true, message: '请输入合同金额', trigger: 'blur' }],
  submitDate: [{ required: true, message: '请选择提交日期', trigger: 'change' }],
  status: [{ required: true, message: '请选择合同状态', trigger: 'change' }]
}

// 默认表单数据
export const defaultFormData: Partial<ContractReview> = {
  contractNo: '',
  projectName: '',
  customerName: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  contractType: 'ROUTINE',
  amount: 0,
  submitDate: '',
  startDate: '',
  endDate: '',
  reviewer: '',
  status: 'PENDING',
  testRequirements: '',
  reviewComments: '',
  remarks: ''
}

// 模拟数据
export const generateMockData = (): ContractReview[] => {
  return [
    {
      id: 1,
      contractNo: 'CTR-2024-001',
      projectName: '某三甲医院病理检测服务协议',
      customerName: '上海市第一人民医院',
      contactPerson: '张主任',
      contactPhone: '13800138001',
      contactEmail: 'zhang@hospital.com',
      contractType: 'ROUTINE',
      amount: 150000.00,
      submitDate: '2024-03-15',
      startDate: '2024-04-01',
      endDate: '2025-03-31',
      reviewer: '张主任',
      status: 'APPROVED',
      testRequirements: '常规组织病理检测、免疫组化检测、细胞学检测',
      reviewComments: '客户资质齐全，检测能力满足要求，同意签订',
      remarks: '年度框架协议'
    },
    {
      id: 2,
      contractNo: 'CTR-2024-002',
      projectName: '肿瘤基因检测合作',
      customerName: '华大基因研究院',
      contactPerson: '李经理',
      contactPhone: '13900139002',
      contactEmail: 'li@genomics.cn',
      contractType: 'RESEARCH',
      amount: 280000.00,
      submitDate: '2024-03-18',
      startDate: '2024-04-15',
      endDate: '2025-04-14',
      reviewer: '王质量主管',
      status: 'IN_REVIEW',
      testRequirements: 'NGS基因检测、数据分析、报告解读',
      reviewComments: '正在评估技术能力和设备配置',
      remarks: '需技术主管进一步评估'
    },
    {
      id: 3,
      contractNo: 'CTR-2024-003',
      projectName: '疑难病例外送检测',
      customerName: '北京协和医院',
      contactPerson: '王教授',
      contactPhone: '13700137003',
      contractType: 'REFERRAL',
      amount: 85000.00,
      submitDate: '2024-03-20',
      reviewer: '张主任',
      status: 'PENDING',
      testRequirements: '特殊染色、分子病理检测',
      remarks: ''
    },
    {
      id: 4,
      contractNo: 'CTR-2024-004',
      projectName: '皮肤淋巴瘤FISH检测',
      customerName: '中国医学科学院皮肤病医院',
      contactPerson: '陈主任',
      contactPhone: '13600136004',
      contactEmail: 'chen@derma.cn',
      contractType: 'SPECIAL',
      amount: 120000.00,
      submitDate: '2024-03-22',
      startDate: '2024-05-01',
      endDate: '2024-12-31',
      reviewer: '赵技术主管',
      status: 'REJECTED',
      testRequirements: 'FISH检测、基因重排分析',
      reviewComments: '当前设备不支持该项检测，建议转送其他机构',
      remarks: '设备能力不足'
    },
    {
      id: 5,
      contractNo: 'CTR-2024-005',
      projectName: '妇科细胞学筛查项目',
      customerName: '广州市妇幼保健院',
      contactPerson: '刘科长',
      contactPhone: '13500135005',
      contractType: 'ROUTINE',
      amount: 95000.00,
      submitDate: '2024-03-25',
      startDate: '2024-04-20',
      endDate: '2024-10-19',
      reviewer: '李副主任',
      status: 'APPROVED',
      testRequirements: 'TCT细胞学检测、HPV分型检测',
      reviewComments: '常规项目，能力满足，同意',
      remarks: ''
    },
    {
      id: 6,
      contractNo: 'CTR-2024-006',
      projectName: '胃癌HER2检测',
      customerName: '四川大学华西医院',
      contactPerson: '周主任',
      contactPhone: '13400134006',
      contactEmail: 'zhou@scu.edu.cn',
      contractType: 'SPECIAL',
      amount: 68000.00,
      submitDate: '2024-03-28',
      startDate: '2024-04-10',
      endDate: '2025-04-09',
      reviewer: '赵技术主管',
      status: 'APPROVED',
      testRequirements: '免疫组化HER2检测、FISH验证',
      reviewComments: '技术能力符合要求',
      remarks: ''
    },
    {
      id: 7,
      contractNo: 'CTR-2024-007',
      projectName: '淋巴瘤分型检测',
      customerName: '浙江大学医学院附属第一医院',
      contactPerson: '吴教授',
      contactPhone: '13300133007',
      contractType: 'SPECIAL',
      amount: 175000.00,
      submitDate: '2024-04-01',
      reviewer: '王质量主管',
      status: 'PENDING',
      testRequirements: '流式细胞术、免疫组化、分子检测',
      remarks: '等待客户补充样本要求说明'
    },
    {
      id: 8,
      contractNo: 'CTR-2024-008',
      projectName: '前列腺癌基因检测',
      customerName: '中山大学肿瘤防治中心',
      contactPerson: '郑主任',
      contactPhone: '13200132008',
      contactEmail: 'zheng@sysucc.org.cn',
      contractType: 'RESEARCH',
      amount: 320000.00,
      submitDate: '2024-04-05',
      startDate: '2024-05-01',
      endDate: '2026-04-30',
      reviewer: '张主任',
      status: 'IN_REVIEW',
      testRequirements: '多基因panel检测、生物信息学分析',
      reviewComments: '正在评估数据安全和伦理合规性',
      remarks: '科研合作项目，需伦理委员会审批'
    },
    {
      id: 9,
      contractNo: 'CTR-2024-009',
      projectName: '甲状腺细针穿刺细胞学',
      customerName: '山东大学齐鲁医院',
      contactPerson: '孙主任',
      contactPhone: '13100131009',
      contractType: 'ROUTINE',
      amount: 56000.00,
      submitDate: '2024-04-08',
      startDate: '2024-04-15',
      endDate: '2024-12-31',
      reviewer: '李副主任',
      status: 'APPROVED',
      testRequirements: '细胞学涂片、液基细胞学',
      reviewComments: '常规项目，同意签订',
      remarks: ''
    },
    {
      id: 10,
      contractNo: 'CTR-2024-010',
      projectName: '肺腺癌ALK检测',
      customerName: '复旦大学附属肿瘤医院',
      contactPerson: '钱教授',
      contactPhone: '13000130010',
      contactEmail: 'qian@fudan.edu.cn',
      contractType: 'SPECIAL',
      amount: 145000.00,
      submitDate: '2024-04-10',
      startDate: '2024-05-01',
      endDate: '2025-04-30',
      reviewer: '赵技术主管',
      status: 'APPROVED',
      testRequirements: 'Ventana ALK(D5F3)检测、FISH验证',
      reviewComments: '技术能力满足，同意',
      remarks: ''
    },
    {
      id: 11,
      contractNo: 'CTR-2024-011',
      projectName: '结直肠癌MSI检测',
      customerName: '南京医科大学第一附属医院',
      contactPerson: '冯主任',
      contactPhone: '12900129011',
      contractType: 'SPECIAL',
      amount: 78000.00,
      submitDate: '2024-04-12',
      reviewer: '王质量主管',
      status: 'PENDING',
      testRequirements: '免疫组化MMR蛋白检测、PCR-MSI检测',
      remarks: '等待质控方案确认'
    },
    {
      id: 12,
      contractNo: 'CTR-2024-012',
      projectName: 'HER2低表达检测',
      customerName: '天津医科大学肿瘤医院',
      contactPerson: '卫教授',
      contactPhone: '12800128012',
      contactEmail: 'wei@tjmuch.com',
      contractType: 'SPECIAL',
      amount: 168000.00,
      submitDate: '2024-04-15',
      startDate: '2024-05-01',
      endDate: '2025-04-30',
      reviewer: '张主任',
      status: 'APPROVED',
      testRequirements: '免疫组化HER2检测（含低表达判读）',
      reviewComments: '技术能力满足，同意签订',
      remarks: '注意低表达判读培训'
    }
  ]
}
