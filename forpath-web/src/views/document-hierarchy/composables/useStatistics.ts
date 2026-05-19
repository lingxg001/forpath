import { computed, type Ref } from 'vue'
import type { HierarchyNodeData } from '../types/hierarchy'
import { countNodes, isPublishedStatus, isProcessingStatus } from '../utils/helpers'

/**
 * 统计计算 Composable
 */
export function useStatistics(hierarchyData: Ref<HierarchyNodeData[]>) {
  // 总节点数
  const statTotal = computed(() => countNodes(hierarchyData.value))
  
  // 已发布节点数
  const statPublished = computed(() => 
    countNodes(hierarchyData.value, node => 
      isPublishedStatus(node.fileStatus || node.status)
    )
  )
  
  // 进行中节点数
  const statProcessing = computed(() => 
    countNodes(hierarchyData.value, node => 
      isProcessingStatus(node.fileStatus || node.status)
    )
  )
  
  // 未创建节点数
  const statNotCreated = computed(() => 
    countNodes(hierarchyData.value, node => {
      const status = node.fileStatus || node.status
      return !status || status === 'NOT_CREATED'
    })
  )
  
  // 必须文件已完成数（一级和二级且已发布）
  const requiredCompleted = computed(() => 
    countNodes(hierarchyData.value, node => 
      ['LEVEL_1', 'LEVEL_2'].includes(node.documentLevel) &&
      isPublishedStatus(node.fileStatus || node.status)
    )
  )
  
  // 必须文件总数（一级和二级）
  const requiredTotal = computed(() => 
    countNodes(hierarchyData.value, node => 
      ['LEVEL_1', 'LEVEL_2'].includes(node.documentLevel)
    )
  )
  
  // 完成率百分比
  const completionRate = computed(() => 
    requiredTotal.value > 0 
      ? Math.round((requiredCompleted.value / requiredTotal.value) * 100) 
      : 0
  )

  return {
    statTotal,
    statPublished,
    statProcessing,
    statNotCreated,
    requiredCompleted,
    requiredTotal,
    completionRate
  }
}
