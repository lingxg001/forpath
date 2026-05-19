import type { HierarchyNodeData } from '../types/hierarchy'
import { INVALID_NAMES, STATUS_LABELS, STATUS_TYPE_MAP } from './constants'

/**
 * 递归查找节点
 */
export const findNodeById = (nodes: HierarchyNodeData[], id: number): HierarchyNodeData | null => {
  for (const node of nodes) {
    if (node.id === id) return node
    if (node.children) {
      const found = findNodeById(node.children, id)
      if (found) return found
    }
  }
  return null
}

/**
 * 递归删除节点
 */
export const removeNodeById = (nodes: HierarchyNodeData[], id: number): HierarchyNodeData[] => {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].id === id) {
      nodes.splice(i, 1)
      return nodes
    }
    if (nodes[i].children) {
      nodes[i].children = removeNodeById(nodes[i].children!, id)
    }
  }
  return nodes
}

/**
 * 收集所有有子节点的节点ID
 */
export const collectParentIds = (nodes: HierarchyNodeData[]): number[] => {
  let ids: number[] = []
  nodes.forEach(node => {
    if (node.children && node.children.length > 0) {
      ids.push(node.id)
      ids = ids.concat(collectParentIds(node.children))
    }
  })
  return ids
}

/**
 * 递归遍历所有节点
 */
export const traverseNodes = <T>(
  nodes: HierarchyNodeData[],
  callback: (node: HierarchyNodeData) => T | void
): void => {
  nodes.forEach(node => {
    callback(node)
    if (node.children) {
      traverseNodes(node.children, callback)
    }
  })
}

/**
 * 递归计数器
 */
export const countNodes = (
  nodes: HierarchyNodeData[],
  predicate?: (node: HierarchyNodeData) => boolean
): number => {
  let count = 0
  traverseNodes(nodes, node => {
    if (!predicate || predicate(node)) {
      count++
    }
  })
  return count
}

/**
 * 获取状态标签
 */
export const getStatusLabel = (status?: string): string => {
  return STATUS_LABELS[status || 'NOT_CREATED'] || '未创建'
}

/**
 * 获取状态类型
 */
export const getStatusType = (status?: string): string => {
  return STATUS_TYPE_MAP[status || 'NOT_CREATED'] || 'info'
}

/**
 * 格式化日期
 */
export const formatDate = (date?: string): string => {
  if (!date) return '未设置'
  return new Date(date).toLocaleDateString('zh-CN')
}

/**
 * 验证数据是否有效
 */
export const isDataValid = (data: HierarchyNodeData[]): boolean => {
  if (!data || data.length === 0) return false
  
  const validateNode = (node: HierarchyNodeData): boolean => {
    if (INVALID_NAMES.some(n => node.name?.includes(n))) {
      return false
    }
    if (node.children) {
      return node.children.every(validateNode)
    }
    return true
  }
  
  return data.every(validateNode)
}

/**
 * 检查节点是否为处理中状态
 */
export const isProcessingStatus = (status?: string): boolean => {
  return ['DRAFT', 'REVIEWING', 'APPROVED'].includes(status || '')
}

/**
 * 检查节点是否为已发布状态
 */
export const isPublishedStatus = (status?: string): boolean => {
  return status === 'PUBLISHED'
}

/**
 * 初始化默认 Mock 数据
 */
export const initDefaultMockData = (): HierarchyNodeData[] => {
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
