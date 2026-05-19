import { ref } from 'vue'
import type { Communication } from '../types/communication'

/**
 * 详情对话框管理
 */
export function useDetailDialog() {
  const detailDialogVisible = ref(false)
  const currentRow = ref<Communication | null>(null)

  const viewCommunication = (row: Communication) => {
    currentRow.value = row
    detailDialogVisible.value = true
  }

  return {
    detailDialogVisible,
    currentRow,
    viewCommunication
  }
}
