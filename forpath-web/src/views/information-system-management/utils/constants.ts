import type { SystemItem } from '../types'

// 系统类型选项
export const systemTypes: Record<string, string> = {
  'LIS': '实验室信息系统(LIS)',
  'PACS': '影像存储系统(PACS)',
  'HIS': '医院信息系统(HIS)',
  'EMR': '电子病历系统(EMR)',
  'OTHER': '其他系统'
}

// 系统状态选项
export const systemStatuses: Record<string, string> = {
  'RUNNING': '运行中',
  'MAINTENANCE': '维护中',
  'UPGRADE': '升级中',
  'STOPPED': '已停用'
}

// 状态标签类型映射
export const statusTypeMap: Record<string, string> = {
  'RUNNING': 'success',
  'MAINTENANCE': 'warning',
  'UPGRADE': 'info',
  'STOPPED': 'danger'
}

// 数据库类型选项
export const databaseTypes = ['MYSQL', 'ORACLE', 'SQLSERVER', 'POSTGRESQL', 'MONGODB', '其他']

// 验证周期选项
export const validationCycles = [
  { label: '3个月', value: 3 },
  { label: '6个月', value: 6 },
  { label: '12个月', value: 12 },
  { label: '24个月', value: 24 }
]

// 空表单数据
export const emptyForm: SystemItem = {
  systemCode: '',
  name: '',
  type: '',
  status: '',
  version: '',
  vendor: '',
  goLiveDate: '',
  responsiblePersonId: null,
  nextValidationDate: '',
  validationCycle: 12,
  serverLocation: '',
  databaseType: '',
  description: '',
  validationRequirements: '',
  remarks: ''
}

// 表单验证规则
export const formRules = {
  systemCode: [{ required: true, message: '请输入系统编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择系统类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择系统状态', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
  vendor: [{ required: true, message: '请输入开发商', trigger: 'blur' }],
  goLiveDate: [{ required: true, message: '请选择上线日期', trigger: 'change' }],
  nextValidationDate: [{ required: true, message: '请选择下次验证日期', trigger: 'change' }]
}

// 模拟数据
export const mockSystemData: SystemItem[] = [
  { id: 1, systemCode: 'LIS-001', name: '实验室信息系统(LIS)', systemType: 'LIS', systemStatus: 'RUNNING', version: 'V3.2.1', vendor: 'XX科技有限公司', goLiveDate: '2020-03-15', responsiblePersonId: 1, responsiblePersonName: '张主任', nextValidationDate: '2025-06-15', validationCycle: 12, serverLocation: '机房A-机柜1', databaseType: 'MYSQL', description: '病理科核心信息系统，负责标本管理、报告生成', validationRequirements: '每年验证一次，包括功能测试、性能测试、安全测试' },
  { id: 2, systemCode: 'PACS-001', name: '影像存储系统(PACS)', systemType: 'PACS', systemStatus: 'RUNNING', version: 'V2.5.0', vendor: 'YY医疗科技', goLiveDate: '2019-08-20', responsiblePersonId: 2, responsiblePersonName: '李副主任', nextValidationDate: '2025-09-20', validationCycle: 12, serverLocation: '机房A-机柜2', databaseType: 'ORACLE', description: '数字切片存储系统，支持远程会诊', validationRequirements: '每年验证一次，检查存储完整性和访问性能' },
  { id: 3, systemCode: 'HIS-001', name: 'HIS接口系统', systemType: 'HIS', systemStatus: 'RUNNING', version: 'V5.1.2', vendor: 'ZZ信息系统公司', goLiveDate: '2021-01-10', responsiblePersonId: 3, responsiblePersonName: '王工程师', nextValidationDate: '2025-07-10', validationCycle: 6, serverLocation: '机房B-机柜1', databaseType: 'SQLSERVER', description: '与医院HIS系统对接，实现患者信息同步', validationRequirements: '每半年验证一次，确保数据传输准确性' },
  { id: 4, systemCode: 'EMR-001', name: '电子病历接口', systemType: 'EMR', systemStatus: 'MAINTENANCE', version: 'V1.8.3', vendor: 'WW医疗软件', goLiveDate: '2022-05-20', responsiblePersonId: 1, responsiblePersonName: '张主任', nextValidationDate: '2025-05-20', validationCycle: 12, serverLocation: '机房B-机柜2', databaseType: 'POSTGRESQL', description: '病理报告回传电子病历系统', validationRequirements: '每年验证一次，验证数据格式符合HL7标准' },
  { id: 5, systemCode: 'QC-001', name: '质控管理系统', systemType: 'OTHER', systemStatus: 'RUNNING', version: 'V2.0.0', vendor: '病理质控科技', goLiveDate: '2023-02-15', responsiblePersonId: 4, responsiblePersonName: '刘技师', nextValidationDate: '2025-08-15', validationCycle: 12, serverLocation: '机房A-机柜3', databaseType: 'MYSQL', description: '室内质控和室间质控数据管理系统', validationRequirements: '每年验证一次，包括质控规则验证' }
]
