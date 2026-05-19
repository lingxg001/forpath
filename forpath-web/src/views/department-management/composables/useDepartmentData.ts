import { ref, computed } from 'vue'
import type { Department, Personnel, Statistics } from '../types/department'
import { 
  getDepartmentTree, 
  deleteDepartment 
} from '@/api/department'
import { getPersonnelOptions } from '@/api/personnel'
import { ElMessage, ElMessageBox } from 'element-plus'

/**
 * 部门数据管理 - 使用真实 API
 */
export function useDepartmentData() {
  const departmentTree = ref<Department[]>([])
  const currentDeptId = ref<string | null>(null)
  const currentDept = ref<Department | null>(null)
  const personnelList = ref<Personnel[]>([])
  const loading = ref(false)
  const treeLoading = ref(false)

  // 统计信息
  const statistics = computed<Statistics>(() => {
    let totalDepts = 0
    let totalPersonnel = 0

    const countDepts = (depts: Department[]) => {
      depts.forEach(dept => {
        totalDepts++
        totalPersonnel += dept._count?.personnel || 0
        if (dept.children) countDepts(dept.children)
      })
    }

    countDepts(departmentTree.value)

    return { 
      totalDepts, 
      totalPersonnel, 
      clinicalDepts: 0,  // 后端暂无此字段
      functionalDepts: 0 // 后端暂无此字段
    }
  })

  // 扁平化部门列表（用于下拉选择）
  const flatDepartments = computed(() => {
    const result: Department[] = []
    
    const flatten = (depts: Department[]) => {
      depts.forEach(dept => {
        result.push(dept)
        if (dept.children && dept.children.length > 0) {
          flatten(dept.children)
        }
      })
    }
    
    flatten(departmentTree.value)
    return result
  })

  // 辅助函数：兼容数组和分页格式
  const extractList = (data: any): any[] => {
    if (Array.isArray(data)) return data
    if (data && Array.isArray(data.list)) return data.list
    return []
  }

  // 加载部门树
  const loadDepartmentTree = async () => {
    treeLoading.value = true
    try {
      const res: any = await getDepartmentTree()
      if (res && res.code === 200) {
        departmentTree.value = extractList(res.data)
      } else {
        ElMessage.error(res?.message || '加载部门数据失败')
      }
    } catch (error) {
      console.error('加载部门树失败:', error)
      ElMessage.error('加载部门数据失败')
    } finally {
      treeLoading.value = false
    }
  }

  // 加载人员选项列表
  const loadPersonnelOptions = async () => {
    try {
      const res: any = await getPersonnelOptions({ status: 'active' })
      if (res && res.code === 200) {
        personnelList.value = extractList(res.data)
      }
    } catch (error) {
      console.error('加载人员列表失败:', error)
    }
  }

  // 树节点点击事件
  const handleNodeClick = (data: Department) => {
    currentDeptId.value = data.id
    currentDept.value = data
  }

  // 删除部门
  const handleDelete = async (id: string): Promise<boolean> => {
    try {
      await ElMessageBox.confirm('确定要删除该部门吗？删除后无法恢复', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      
      loading.value = true
      const res: any = await deleteDepartment(id)
      if (res && res.code === 200) {
        ElMessage.success('删除成功')
        await loadDepartmentTree()
        return true
      } else {
        ElMessage.error(res?.message || '删除失败')
        return false
      }
    } catch (error) {
      if (error === 'cancel') return false
      console.error('删除部门失败:', error)
      ElMessage.error(error?.message || '删除失败')
      return false
    } finally {
      loading.value = false
    }
  }

  // 刷新当前选中部门
  const refreshCurrentDept = () => {
    if (!currentDeptId.value) return
    
    const findDept = (depts: Department[]): Department | null => {
      for (const dept of depts) {
        if (dept.id === currentDeptId.value) return dept
        if (dept.children) {
          const found = findDept(dept.children)
          if (found) return found
        }
      }
      return null
    }
    
    currentDept.value = findDept(departmentTree.value)
  }

  return {
    // 状态
    departmentTree,
    currentDeptId,
    currentDept,
    personnelList,
    loading,
    treeLoading,
    statistics,
    flatDepartments,
    
    // 方法
    loadDepartmentTree,
    loadPersonnelOptions,
    handleNodeClick,
    handleDelete,
    refreshCurrentDept
  }
}
