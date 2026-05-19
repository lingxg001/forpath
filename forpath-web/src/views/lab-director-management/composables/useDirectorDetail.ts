import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { Director, DetailItem } from '../types/director'
// Authority text mapping is used via AUTHORITY_MAP in template

/**
 * 主任详情管理
 */
export function useDirectorDetail(
  directorList: () => Director[],
  currentDirector: () => Director | null
) {
  const detailModalVisible = ref(false)
  const currentDetail = ref<Director | null>(null)

  // 详情项目
  const detailItems = computed<DetailItem[]>(() => {
    if (!currentDetail.value) return []
    
    return [
      { key: 'name', label: '姓名', value: currentDetail.value.personnelName || currentDetail.value.name || '未知' },
      { key: 'position', label: '职位', value: currentDetail.value.position || '-' },
      { key: 'department', label: '部门', value: currentDetail.value.department || '-' },
      { key: 'status', label: '任期状态', value: '' },
      { key: 'appointmentDate', label: '任命日期', value: currentDetail.value.appointmentDate || '-' },
      { key: 'endDate', label: '离任日期', value: currentDetail.value.endDate || currentDetail.value.leaveDate || (currentDetail.value.isCurrent ? '至今' : '-') },
      { key: 'authorities', label: '权限范围', value: '' },
      { key: 'professionalBackground', label: '专业背景', value: currentDetail.value.professionalBackground || '-' },
      { key: 'managementScope', label: '管理范围', value: currentDetail.value.managementScope || '-' },
      { key: 'responsibilities', label: '职责描述', value: currentDetail.value.responsibilities || '-' }
    ]
  })

  // 查看详情
  const viewDirector = async (id: number) => {
    const director = directorList().find(d => d.id === id) || 
                    (currentDirector()?.id === id ? currentDirector() : null)
    
    if (director) {
      currentDetail.value = director
      detailModalVisible.value = true
    } else {
      ElMessage.error('未找到该主任记录')
    }
  }

  return {
    detailModalVisible,
    currentDetail,
    detailItems,
    viewDirector
  }
}
