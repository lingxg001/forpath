/**
 * 危急值管理常量
 */
import type { CVTypeOption, StatCardConfig } from '../types'

/** 存储键 */
export const STORAGE_KEY = 'mockCriticalValues'

/** 危急值类型选项 */
export const CV_TYPE_OPTIONS: CVTypeOption[] = [
  { label: '术中冰冻-恶性肿瘤', value: 'FROZEN_MALIGNANT', shortLabel: 'FROZEN' },
  { label: '术中冰冻-意外发现', value: 'FROZEN_UNEXPECTED', shortLabel: 'FROZEN' },
  { label: '细胞学-恶性肿瘤', value: 'CYTOLOGY_MALIGNANT', shortLabel: 'CYTOLOGY' },
  { label: '细胞学-急性白血病', value: 'CYTOLOGY_ACUTE_LEUKEMIA', shortLabel: 'CYTOLOGY' },
  { label: '活检-恶性肿瘤', value: 'BIOPSY_MALIGNANT', shortLabel: 'BIOPSY' },
  { label: '活检-急性白血病', value: 'BIOPSY_ACUTE_LEUKEMIA', shortLabel: 'BIOPSY' },
  { label: '特殊染色-阳性', value: 'SPECIAL_STAIN_POSITIVE', shortLabel: 'SPECIAL' },
  { label: '其他危急值', value: 'OTHER_CRITICAL', shortLabel: 'OTHER' }
]

/** 统计卡片配置 */
export const STAT_CARD_CONFIGS: StatCardConfig[] = [
  { key: 'totalCV', label: '危急值总数', class: 'danger', icon: 'WarningFilled' },
  { key: 'pendingReport', label: '待报告', class: 'warning', icon: 'Clock' },
  { key: 'reportedCount', label: '已报告', class: 'info', icon: 'Phone' },
  { key: 'confirmedCount', label: '已确认', class: 'success', icon: 'CircleCheck' }
]

/** 表格列配置 */
export const TABLE_COLUMNS = [
  { prop: 'pathologyNo', label: '病理号', minWidth: 120 },
  { prop: 'patientName', label: '患者姓名', minWidth: 100 },
  { prop: 'cvType', label: '危急值类型', minWidth: 120 },
  { prop: 'discoveryTime', label: '发现时间', minWidth: 150 },
  { prop: 'reportTime', label: '报告时间', minWidth: 150 },
  { prop: 'recipientName', label: '接收人', minWidth: 100 },
  { prop: 'status', label: '状态', minWidth: 100 }
]

/** 报告方式选项 */
export const REPORT_METHOD_OPTIONS = [
  { label: '电话', value: 'PHONE' },
  { label: 'LIS系统', value: 'LIS_SYSTEM' },
  { label: '当面告知', value: 'IN_PERSON' },
  { label: '传真', value: 'FAX' }
]

/** 默认模拟数据 */
export const DEFAULT_MOCK_DATA = [
  {
    id: 1,
    pathologyNo: 'P20250306001',
    patientName: '张三',
    cvType: 'FROZEN_MALIGNANT',
    discoveryTime: '2025-03-06 10:30',
    status: 'PENDING',
    cvDescription: '术中快速病理提示恶性肿瘤'
  },
  {
    id: 2,
    pathologyNo: 'P20250306002',
    patientName: '李四',
    cvType: 'CYTOLOGY_MALIGNANT',
    discoveryTime: '2025-03-06 14:15',
    reportTime: '2025-03-06 14:20',
    recipientName: '王医生',
    status: 'REPORTED',
    cvDescription: '胸水细胞学发现癌细胞',
    reportMethod: 'PHONE',
    remarks: '已电话通知'
  },
  {
    id: 3,
    pathologyNo: 'P20250305001',
    patientName: '赵五',
    cvType: 'BIOPSY_ACUTE_LEUKEMIA',
    discoveryTime: '2025-03-05 09:00',
    reportTime: '2025-03-05 09:10',
    recipientName: '李主任',
    status: 'CONFIRMED',
    cvDescription: '骨髓活检提示急性白血病',
    reportMethod: 'PHONE'
  }
]
