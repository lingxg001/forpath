import { ref } from 'vue'

export function useColorVisionDetail() {
  const viewDialogVisible = ref(false)
  const currentViewTest = ref<any>(null)

  const viewTest = (row: any) => {
    currentViewTest.value = row
    viewDialogVisible.value = true
  }

  return {
    viewDialogVisible,
    currentViewTest,
    viewTest
  }
}
