// 文档层级数据管理 - 使用真实 API
import type { HierarchyNodeData } from '../types/hierarchy'
import { USE_MOCK } from '../utils/constants'
import { 
  getDocumentHierarchyTree, 
  createDocumentHierarchy, 
  updateDocumentHierarchy, 
  deleteDocumentHierarchy 
} from '../api/document-hierarchy'

// 本地数据缓存
let hierarchyDataCache: HierarchyNodeData[] = []

/**
 * 文档层级数据管理 Composable
 */
export function useMockData() {
  const isMockMode = USE_MOCK
  
  // 从 API 加载数据
  const loadMockData = async (): Promise<HierarchyNodeData[]> => {
    if (typeof window === 'undefined') return []
    try {
      const res: any = await getDocumentHierarchyTree()
      if (res.code === 200 && res.data) {
        return res.data
      }
      return []
    } catch {
      return []
    }
  }
  
  // 保存数据（API 模式下无需手动保存，操作后自动刷新）
  const saveMockData = (data: HierarchyNodeData[]) => {
    hierarchyDataCache = data
  }
  
  // 初始化默认数据（仅在 Mock 模式使用）
  const initDefaultMockData = (): HierarchyNodeData[] => {
    const baseId = Date.now()
    return [
      {
        id: baseId,
        name: '质量手册',
        code: 'QM-01',
        documentLevel: 'LEVEL_1',
        type: 'LEVEL_1',
        isoClause: '4.0',
        status: 'DRAFT',
        children: [
          { id: baseId + 1, name: '质量方针和目标', code: '4.1', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '4.1', status: 'DRAFT' },
          { id: baseId + 2, name: '质量管理体系文件', code: '4.3', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '4.3', status: 'DRAFT' }
        ]
      },
      {
        id: baseId + 3,
        name: '程序文件',
        code: 'PF',
        documentLevel: 'LEVEL_2',
        type: 'LEVEL_2',
        isoClause: '7.0',
        status: 'DRAFT',
        children: [
          { id: baseId + 4, name: '人员管理程序', code: '7.2', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '7.2', status: 'DRAFT' },
          { id: baseId + 5, name: '设备管理程序', code: '7.4', documentLevel: 'LEVEL_2', type: 'LEVEL_2', isoClause: '7.4', status: 'DRAFT' }
        ]
      }
    ]
  }
  
  // 检查并初始化数据
  const initMockData = async (): Promise<HierarchyNodeData[]> => {
    if (isMockMode) {
      hierarchyDataCache = initDefaultMockData()
      return hierarchyDataCache
    }
    
    // API 模式：从服务器加载
    hierarchyDataCache = await loadMockData()
    return hierarchyDataCache
  }
  
  // 获取当前数据引用
  const getMockData = (): HierarchyNodeData[] => hierarchyDataCache
  
  // 设置数据
  const setMockData = (data: HierarchyNodeData[]) => {
    hierarchyDataCache = data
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
