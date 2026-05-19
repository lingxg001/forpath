/**
 * 报告管理常量
 */
import type { ReportRecord } from '../types'

/** 状态标签映射 */
export const STATUS_LABELS: Record<string, string> = {
  'PENDING_REVIEW': '待审核',
  'PUBLISHED': '已发布',
  'MODIFIED': '已修改',
  'CANCELLED': '已作废'
}

/** 报告类型标签映射 */
export const REPORT_TYPE_LABELS: Record<string, string> = {
  'ROUTINE': '常规病理',
  'IHC': '免疫组化',
  'MOLECULAR': '分子病理',
  'CYTOLOGY': '细胞学',
  'FROZEN': '冰冻快速'
}

/** 状态类型映射 */
export const STATUS_TYPE_MAP: Record<string, string> = {
  'PENDING_REVIEW': 'warning',
  'PUBLISHED': 'success',
  'MODIFIED': 'primary',
  'CANCELLED': 'danger'
}

/** 报告类型样式映射 */
export const REPORT_TYPE_STYLE_MAP: Record<string, string> = {
  'ROUTINE': 'success',
  'IHC': 'warning',
  'MOLECULAR': 'danger',
  'CYTOLOGY': 'primary',
  'FROZEN': 'info'
}

/** 生成模拟数据 */
export const generateMockData = (): ReportRecord[] => [
  {
    id: 1, reportNo: 'R20260316001', patientName: '张三', patientId: 'PT001', gender: '男', age: 45,
    reportType: 'ROUTINE', testItems: '组织病理学检查',
    result: '(胃窦)黏膜慢性炎，轻度肠上皮化生', referenceRange: '正常黏膜组织',
    reporter: '张医生', auditor: '李主任', status: 'PUBLISHED', reportTime: '2026-03-16 14:30:00'
  },
  {
    id: 2, reportNo: 'R20260316002', patientName: '李四', patientId: 'PT002', gender: '女', age: 52,
    reportType: 'IHC', testItems: 'HER2免疫组化检测',
    result: 'HER2(+++)，阳性', referenceRange: '阴性/弱阳性/阳性',
    reporter: '李医生', status: 'PENDING_REVIEW', reportTime: '2026-03-16 10:15:00'
  },
  {
    id: 3, reportNo: 'R20260316003', patientName: '王五', patientId: 'PT003', gender: '男', age: 38,
    reportType: 'MOLECULAR', testItems: 'EGFR基因突变检测',
    result: '19外显子缺失突变(+)', referenceRange: '野生型/突变型',
    reporter: '王医生', auditor: '张主任', status: 'PUBLISHED', reportTime: '2026-03-16 09:45:00'
  },
  {
    id: 4, reportNo: 'R20260315001', patientName: '赵六', patientId: 'PT004', gender: '女', age: 65,
    reportType: 'ROUTINE', testItems: '组织病理学检查',
    result: '(右肺上叶)中分化鳞状细胞癌', referenceRange: '正常肺组织',
    reporter: '刘医生', auditor: '李主任', status: 'MODIFIED', reportTime: '2026-03-15 16:20:00',
    remarks: '补充免疫组化结果'
  },
  {
    id: 5, reportNo: 'R20260315002', patientName: '孙七', patientId: 'PT005', gender: '男', age: 28,
    reportType: 'CYTOLOGY', testItems: '宫颈TCT检查',
    result: '未见上皮内病变(NILM)', referenceRange: 'NILM/ASC-US/LSIL/HSIL',
    reporter: '张医生', auditor: '王主任', status: 'PUBLISHED', reportTime: '2026-03-15 11:30:00'
  },
  {
    id: 6, reportNo: 'R20260315003', patientName: '周八', patientId: 'PT006', gender: '女', age: 41,
    reportType: 'FROZEN', testItems: '术中冰冻快速病理',
    result: '纤维腺瘤，良性', referenceRange: '良性/交界性/恶性',
    reporter: '李医生', status: 'PENDING_REVIEW', reportTime: '2026-03-15 10:00:00'
  },
  {
    id: 7, reportNo: 'R20260314001', patientName: '吴九', patientId: 'PT007', gender: '男', age: 55,
    reportType: 'MOLECULAR', testItems: 'KRAS/NRAS/BRAF基因检测',
    result: 'KRAS突变(+)，NRAS/BRAF野生型', referenceRange: '野生型/突变型',
    reporter: '王医生', auditor: '张主任', status: 'CANCELLED', reportTime: '2026-03-14 15:45:00',
    remarks: '样本质量问题，需重新采样'
  },
  {
    id: 8, reportNo: 'R20260314002', patientName: '郑十', patientId: 'PT008', gender: '女', age: 33,
    reportType: 'IHC', testItems: 'PD-L1表达检测',
    result: 'TPS=45%，CPS=52', referenceRange: 'TPS<1%/1-49%/>50%',
    reporter: '刘医生', auditor: '李主任', status: 'PUBLISHED', reportTime: '2026-03-14 09:20:00'
  },
  {
    id: 9, reportNo: 'R20260313001', patientName: '钱十一', patientId: 'PT009', gender: '男', age: 48,
    reportType: 'ROUTINE', testItems: '组织病理学检查',
    result: '(甲状腺)乳头状癌，经典型', referenceRange: '正常甲状腺组织',
    reporter: '张医生', auditor: '王主任', status: 'PUBLISHED', reportTime: '2026-03-13 14:00:00'
  },
  {
    id: 10, reportNo: 'R20260313002', patientId: 'PT010', patientName: '陈十二', gender: '女', age: 29,
    reportType: 'CYTOLOGY', testItems: '胸水细胞学检查',
    result: '查见腺癌细胞', referenceRange: '阴性/可疑/阳性',
    reporter: '李医生', auditor: '张主任', status: 'PENDING_REVIEW', reportTime: '2026-03-13 11:00:00'
  },
  {
    id: 11, reportNo: 'R20260312001', patientName: '林十三', patientId: 'PT011', gender: '男', age: 62,
    reportType: 'IHC', testItems: '淋巴瘤免疫组化套餐',
    result: 'CD20(+), CD79a(+), BCL-2(+), Ki-67 60%', referenceRange: '根据标记组合判读',
    reporter: '王医生', auditor: '李主任', status: 'PUBLISHED', reportTime: '2026-03-12 16:30:00'
  },
  {
    id: 12, reportNo: 'R20260312002', patientName: '黄十四', patientId: 'PT012', gender: '女', age: 36,
    reportType: 'MOLECULAR', testItems: 'ALK融合基因检测',
    result: 'ALK重排阳性(EML4-ALK)', referenceRange: '阴性/阳性',
    reporter: '刘医生', auditor: '张主任', status: 'MODIFIED', reportTime: '2026-03-12 10:45:00',
    remarks: '更新检测方法说明'
  }
]
