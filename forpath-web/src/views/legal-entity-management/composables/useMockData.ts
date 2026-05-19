import type { LegalEntity } from '../types/legalEntity'
import { USE_MOCK } from '../utils/constants'

// Mock 数据存储（内存中，不再使用 localStorage）
let mockLegalEntities: LegalEntity[] = []

// 默认数据
export const defaultLegalEntities: LegalEntity[] = [
  {
    id: 1,
    entityName: 'XX市人民医院',
    entityType: 'MEDICAL_INSTITUTION',
    unifiedCode: '91110108MA0012345X',
    legalRepresentative: '张三',
    medicalLicenseNo: 'PDY00123X',
    licenseExpiryDate: '2026-12-31',
    status: 'ACTIVE',
    registeredAddress: 'XX市XX区XX路123号',
    contactPhone: '010-12345678',
    createTime: '2024-01-15'
  },
  {
    id: 2,
    entityName: 'XX市中医院',
    entityType: 'MEDICAL_INSTITUTION',
    unifiedCode: '91110108MA0056789Y',
    legalRepresentative: '李四',
    medicalLicenseNo: 'PDY00456Y',
    licenseExpiryDate: '2025-06-30',
    status: 'ACTIVE',
    registeredAddress: 'XX市XX区YY路456号',
    contactPhone: '010-87654321',
    createTime: '2024-02-20'
  },
  {
    id: 3,
    entityName: 'XX检验中心',
    entityType: 'THIRD_PARTY_LAB',
    unifiedCode: '91110108MA0098765Z',
    legalRepresentative: '王五',
    medicalLicenseNo: 'PDY00789Z',
    licenseExpiryDate: '2025-03-15',
    status: 'ACTIVE',
    registeredAddress: 'XX市XX区ZZ路789号',
    contactPhone: '010-11112222',
    createTime: '2023-08-10'
  }
]

/**
 * Mock 数据管理
 */
export function useMockData() {
  const isMockMode = USE_MOCK

  // 从内存加载 Mock 数据
  const loadMockData = (): LegalEntity[] => {
    return [...mockLegalEntities]
  }

  // 保存到内存
  const saveMockData = (data: LegalEntity[]) => {
    mockLegalEntities = [...data]
  }

  // 初始化默认数据
  const initDefaultData = (): LegalEntity[] => [...defaultLegalEntities]

  // 初始化 Mock 数据
  const initMockData = (): LegalEntity[] => {
    if (!isMockMode) return []
    
    if (mockLegalEntities.length === 0) {
      mockLegalEntities = initDefaultData()
    }
    return [...mockLegalEntities]
  }

  // 获取当前 Mock 数据
  const getMockData = (): LegalEntity[] => mockLegalEntities

  // 设置 Mock 数据
  const setMockData = (data: LegalEntity[]) => {
    mockLegalEntities = data
    saveMockData(data)
  }

  return {
    isMockMode,
    initMockData,
    loadMockData,
    saveMockData,
    getMockData,
    setMockData
  }
}
