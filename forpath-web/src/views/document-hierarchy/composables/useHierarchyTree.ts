import { ref, type Ref, unref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { HierarchyNodeData, NodeFormData } from '../types/hierarchy'
import { USE_MOCK } from '../utils/constants'
import { 
  findNodeById, 
  removeNodeById, 
  collectParentIds,
  initDefaultMockData 
} from '../utils/helpers'
import {
  getDocumentHierarchyTree,
  getDocumentHierarchyById,
  createDocumentHierarchy,
  updateDocumentHierarchy,
  deleteDocumentHierarchy,
  initializeDocumentHierarchy
} from '../api/document-hierarchy'

/**
 * 文件体系树管理 Composable
 */
export function useHierarchyTree(
  mockDataRef: Ref<HierarchyNodeData[]> | HierarchyNodeData[],
  setMockData: (data: HierarchyNodeData[]) => void
) {
  const hierarchyData = ref<HierarchyNodeData[]>([])
  const currentNode = ref<HierarchyNodeData | null>(null)
  const expandedKeys = ref<number[]>([])

  // 加载文件体系
  const loadHierarchy = async () => {
    try {
      if (USE_MOCK) {
        hierarchyData.value = unref(mockDataRef)
        return
      }
      
      const res: any = await getDocumentHierarchyTree()
      if (res.code === 200 && res.data) {
        hierarchyData.value = res.data
      }
    } catch (error) {
      console.error('加载文件体系失败:', error)
      hierarchyData.value = []
    }
  }

  // 选择节点
  const selectNode = async (nodeId: number) => {
    try {
      if (USE_MOCK) {
        const node = findNodeById(unref(mockDataRef), nodeId)
        if (node) {
          currentNode.value = { ...node }
        }
        return
      }
      
      const res: any = await getDocumentHierarchyById(String(nodeId))
      if (res.code === 200 && res.data) {
        currentNode.value = res.data
      }
    } catch (error) {
      console.error('加载节点详情失败:', error)
    }
  }

  // 初始化标准体系
  const initializeStandardHierarchy = async () => {
    try {
      await ElMessageBox.confirm(
        '确定要初始化标准文件体系吗？这将创建CNAS-CL02:2023要求的文件结构。',
        '确认初始化',
        { type: 'warning' }
      )
      
      if (USE_MOCK) {
        const newData = initDefaultMockData()
        setMockData(newData)
        hierarchyData.value = newData
        ElMessage.success('初始化完成！')
        return
      }
      
      const res: any = await initializeDocumentHierarchy()
      
      if (res.code === 200) {
        ElMessage.success('初始化完成！页面将刷新...')
        window.location.reload()
      } else {
        ElMessage.error(res.message || '初始化失败')
      }
    } catch (error: any) {
      if (error !== 'cancel') {
        console.error('初始化失败:', error)
        const status = error.response?.status
        const url = error.config?.url
        ElMessage.error(`初始化失败: ${status === 404 ? '接口不存在' : (error.message || '未知错误')} (${url || ''})`)
      }
    }
  }

  // 保存节点（新增或更新）
  const saveNode = async (formData: NodeFormData): Promise<boolean> => {
    const data = {
      name: formData.name,
      code: formData.code,
      type: formData.documentLevel,
      parentId: formData.parentId ? String(formData.parentId) : undefined,
      description: formData.description,
      sortOrder: formData.sortOrder,
      status: 'DRAFT'
    }
    
    try {
      if (USE_MOCK) {
        return saveMockNode(formData, data)
      }
      
      return await saveApiNode(formData, data)
    } catch (error) {
      ElMessage.error('保存失败')
      return false
    }
  }

  // Mock 模式保存节点
  const saveMockNode = (formData: NodeFormData, data: any): boolean => {
    const currentData = [...unref(mockDataRef)]
    
    if (formData.id) {
      // 更新节点
      const node = findNodeById(currentData, formData.id)
      if (node) {
        Object.assign(node, data)
      }
    } else {
      // 新增节点
      const newNode: HierarchyNodeData = { 
        id: Date.now(), 
        ...data,
        documentLevel: formData.documentLevel,
        children: [], 
        status: 'DRAFT' 
      }
      
      if (formData.parentId) {
        const parent = findNodeById(currentData, formData.parentId)
        if (parent) {
          if (!parent.children) parent.children = []
          parent.children.push(newNode)
        } else {
          currentData.push(newNode)
        }
      } else {
        currentData.push(newNode)
      }
    }
    
    setMockData(currentData)
    hierarchyData.value = currentData
    return true
  }

  // API 模式保存节点
  const saveApiNode = async (formData: NodeFormData, data: any): Promise<boolean> => {
    let res: any
    
    if (formData.id) {
      res = await updateDocumentHierarchy(String(formData.id), data)
    } else {
      res = await createDocumentHierarchy(data)
    }
    
    if (res.code === 200) {
      await loadHierarchy()
      return true
    } else {
      ElMessage.error('保存失败: ' + (res.message || '未知错误'))
      return false
    }
  }

  // 删除节点
  const deleteNode = async (nodeId: number): Promise<boolean> => {
    try {
      await ElMessageBox.confirm('确定要删除该节点吗？删除后不可恢复。', '确认删除', { 
        type: 'warning' 
      })
      
      if (USE_MOCK) {
        const newData = removeNodeById([...unref(mockDataRef)], nodeId)
        setMockData(newData)
        hierarchyData.value = newData
        
        if (currentNode.value?.id === nodeId) {
          currentNode.value = null
        }
        ElMessage.success('节点删除成功')
        return true
      }
      
      const res: any = await deleteDocumentHierarchy(String(nodeId))
      
      if (res.code === 200) {
        await loadHierarchy()
        if (currentNode.value?.id === nodeId) {
          currentNode.value = null
        }
        ElMessage.success('节点删除成功')
        return true
      } else {
        ElMessage.error('删除失败: ' + (res.message || '未知错误'))
        return false
      }
    } catch (error) {
      if (error !== 'cancel') {
        console.error('删除失败:', error)
      }
      return false
    }
  }

  // 展开所有
  const expandAll = () => {
    expandedKeys.value = collectParentIds(hierarchyData.value)
  }

  // 折叠所有
  const collapseAll = () => {
    expandedKeys.value = []
  }

  return {
    hierarchyData,
    currentNode,
    expandedKeys,
    loadHierarchy,
    selectNode,
    initializeStandardHierarchy,
    saveNode,
    deleteNode,
    expandAll,
    collapseAll
  }
}
