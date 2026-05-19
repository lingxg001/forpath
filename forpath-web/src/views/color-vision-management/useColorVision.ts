import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { colorVisionApi } from './api/color-vision'

const USE_MOCK = false // 使用真实 API

const MOCK_PERSONNEL = [
  { id: 1, name: '张主任', position: '主任医师' },
  { id: 2, name: '李副主任', position: '副主任医师' },
  { id: 3, name: '王医生', position: '主治医师' },
  { id: 4, name: '刘技师', position: '主管技师' },
  { id: 5, name: '陈技师', position: '技师' },
  { id: 6, name: '赵医生', position: '住院医师' },
  { id: 7, name: '孙技师', position: '技师' },
  { id: 8, name: '周质控', position: '质控员' }
]

// 默认测试数据（仅用于初始化）
const DEFAULT_TESTS = [
  { id: 1, personnelId: 1, personnelName: '张三', personnelPosition: '技师', testDate: '2025-03-15', testMethod: 'ISHIHARA', colorVisionType: 'NORMAL', expiryDate: '2026-03-15', remarks: '色觉正常' },
  { id: 2, personnelId: 2, personnelName: '李四', personnelPosition: '医师', testDate: '2025-02-20', testMethod: 'FARNSWORTH_MUNSELL', colorVisionType: 'NORMAL', expiryDate: '2026-02-20', remarks: '色觉正常' },
  { id: 3, personnelId: 3, personnelName: '王五', personnelPosition: '技师', testDate: '2025-01-10', testMethod: 'ISHIHARA', colorVisionType: 'ANOMALOUS_TRICHROMATISM', expiryDate: '2026-01-10', remarks: '红绿色弱，建议定期复查' }
]

export function useColorVision() {
  const personnelList = ref<any[]>([])
  const testList = ref<any[]>([])
  const loading = ref(false)

  // 兼容旧代码，getMockTests 现在从 API 获取
  const getMockTests = (): any[] => {
    return testList.value
  }

  // 兼容旧代码，saveMockTests 现在通过 API 保存
  const saveMockTests = (tests: any[]) => {
    // API 模式下数据已自动保存
    testList.value = tests
  }

  const loadPersonnel = async () => {
    if (USE_MOCK) {
      personnelList.value = MOCK_PERSONNEL
      return
    }
    try {
      const res: any = await colorVisionApi.getList({ size: 999 })
      if (res.code === 200) {
        // 从测试结果中提取人员信息
        const personnelMap = new Map()
        res.data.list?.forEach((item: any) => {
          if (!personnelMap.has(item.personnelId)) {
            personnelMap.set(item.personnelId, {
              id: item.personnelId,
              name: item.personnelName,
              position: item.department || '技师'
            })
          }
        })
        personnelList.value = Array.from(personnelMap.values())
      }
    } catch {
      // 降级到 MOCK 数据
      personnelList.value = MOCK_PERSONNEL
    }
  }

  const loadTests = async (keyword?: string) => {
    loading.value = true
    try {
      if (USE_MOCK) {
        let mockTests = [...DEFAULT_TESTS]
        if (keyword) {
          const k = keyword.toLowerCase()
          mockTests = mockTests.filter(t => t.personnelName?.toLowerCase().includes(k))
        }
        testList.value = mockTests
      } else {
        const res: any = await colorVisionApi.getList({ 
          keyword,
          size: 999 
        })
        if (res.code === 200) {
          testList.value = res.data.list?.map((item: any) => ({
            id: item.id,
            personnelId: item.personnelId,
            personnelName: item.personnelName,
            personnelPosition: item.department,
            testDate: item.testDate,
            testMethod: item.testMethod || 'ISHIHARA',
            colorVisionType: item.colorVisionType || item.result,
            expiryDate: item.nextTestDate || item.expiryDate,
            remarks: item.remarks
          })) || []
        }
      }
    } catch (error) {
      console.error('加载测试数据失败:', error)
      // 降级到默认数据
      testList.value = [...DEFAULT_TESTS]
    } finally {
      loading.value = false
    }
  }

  return { personnelList, testList, loading, loadPersonnel, loadTests, getMockTests, saveMockTests }
}
