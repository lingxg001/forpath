// 检查方式选项
export const TEST_METHOD_OPTIONS = [
  { value: 'ISHIHARA', label: '石原氏色觉检查表' },
  { value: 'FARNSWORTH_MUNSELL', label: 'Farnsworth-Munsell 100色相测试' },
  { value: 'ANOMALOSCOPE', label: '异常镜检查' },
  { value: 'COLOR_ARRANGEMENT', label: '色排测试' }
]

// 色觉类型选项
export const VISION_TYPE_OPTIONS = [
  { value: 'NORMAL', label: '正常色觉' },
  { value: 'ANOMALOUS_TRICHROMATISM', label: '异常三色觉' },
  { value: 'DICHROMATISM', label: '二色觉' },
  { value: 'MONOCHROMATISM', label: '单色觉' }
]

// Mock 人员数据
export const MOCK_PERSONNEL = [
  { id: 1, name: '张主任', position: '主任医师' },
  { id: 2, name: '李副主任', position: '副主任医师' },
  { id: 3, name: '王医生', position: '主治医师' },
  { id: 4, name: '刘技师', position: '主管技师' },
  { id: 5, name: '陈技师', position: '技师' },
  { id: 6, name: '赵医生', position: '住院医师' },
  { id: 7, name: '孙技师', position: '技师' },
  { id: 8, name: '周质控', position: '质控员' }
]

// 默认测试数据
export const DEFAULT_TESTS = [
  { id: 1, personnelId: 1, personnelName: '张三', personnelPosition: '技师', testDate: '2025-03-15', testMethod: 'ISHIHARA', colorVisionType: 'NORMAL', expiryDate: '2026-03-15', remarks: '色觉正常' },
  { id: 2, personnelId: 2, personnelName: '李四', personnelPosition: '医师', testDate: '2025-02-20', testMethod: 'FARNSWORTH_MUNSELL', colorVisionType: 'NORMAL', expiryDate: '2026-02-20', remarks: '色觉正常' },
  { id: 3, personnelId: 3, personnelName: '王五', personnelPosition: '技师', testDate: '2025-01-10', testMethod: 'ISHIHARA', colorVisionType: 'ANOMALOUS_TRICHROMATISM', expiryDate: '2026-01-10', remarks: '红绿色弱，建议定期复查' }
]

// localStorage key
export const STORAGE_KEY = 'mockColorVisionTests'
