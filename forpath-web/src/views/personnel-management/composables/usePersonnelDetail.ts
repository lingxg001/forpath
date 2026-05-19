import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { PersonnelAPI } from '@/api/personnel'
import type { Personnel } from '@/types/personnel'

export function usePersonnelDetail() {
  // 详情弹窗
  const detailVisible = ref(false)
  const detailTitle = ref('')
  const detailData = reactive<Partial<Personnel>>({})

  // 查看详情
  const viewDetail = async (id: number) => {
    try {
      const res = await PersonnelAPI.getById(id)
      if (res.code === 200 && res.data) {
        Object.assign(detailData, res.data)
        detailTitle.value = `${res.data.name} - 详细信息`
        detailVisible.value = true
      } else {
        ElMessage.error('获取人员信息失败')
      }
    } catch (error) {
      ElMessage.error('获取人员信息失败')
    }
  }

  return {
    detailVisible,
    detailTitle,
    detailData,
    viewDetail
  }
}
