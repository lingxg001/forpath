import { ref } from 'vue'
import type { Agreement } from '../types'

export function useConfidentialityDetail() {
  // 查看弹窗
  const viewDialogVisible = ref(false)
  const currentAgreement = ref<Agreement | null>(null)

  // 查看协议详情
  const viewAgreement = (row: Agreement) => {
    currentAgreement.value = row
    viewDialogVisible.value = true
  }

  return {
    viewDialogVisible,
    currentAgreement,
    viewAgreement
  }
}
