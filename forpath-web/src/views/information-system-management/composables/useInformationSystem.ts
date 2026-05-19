import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type {
  SystemItem,
  PersonnelItem,
  Statistics,
  FilterForm
} from '../types'
import {
  systemTypes,
  systemStatuses,
  statusTypeMap,
  emptyForm
} from '../utils/constants'
import {
  getSystemPage,
  getSystemStatistics,
  getPersonnelList,
  createSystem,
  updateSystem,
  deleteSystemById
} from '../api/information-system'

/**
 * 信息系统管理 - 数据逻辑
 */
export function useInformationSystem() {
  // 加载状态
  const loading = ref(false)
  const saving = ref(false)
  
  // 弹窗控制
  const modalVisible = ref(false)
  const isEdit = ref(false)
  
  // 分页
  const currentPage = ref(1)
  const pageSize = ref(10)
  const totalElements = ref(0)
  
  // 数据列表
  const systemList = ref<SystemItem[]>([])
  const personnelList = ref<PersonnelItem[]>([])
  
  // 表单引用
  const formRef = ref<FormInstance>()
  
  // 筛选表单
  const filterForm = reactive<FilterForm>({
    keyword: '',
    type: '',
    status: ''
  })
  
  // 统计数据
  const statistics = reactive<Statistics>({
    total: 0,
    running: 0,
    expiringSoon: 0
  })
  
  // 表单数据
  const formData = reactive<SystemItem>({ ...emptyForm })

  /**
   * 获取状态标签类型
   */
  const getStatusType = (status?: string): string => {
    return statusTypeMap[status || ''] || 'info'
  }

  /**
   * 获取验证日期样式
   */
  const getValidationClass = (dateStr?: string): string => {
    if (!dateStr) return ''
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const validationDate = new Date(dateStr)
    const diffDays = Math.ceil((validationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return 'validation-warning'
    if (diffDays <= 30) return 'validation-soon'
    return ''
  }

  /**
   * 加载系统列表
   */
  const loadSystems = async () => {
    loading.value = true
    try {
      const res = await getSystemPage({
        pageNum: currentPage.value,
        pageSize: pageSize.value,
        keyword: filterForm.keyword,
        type: filterForm.type,
        status: filterForm.status
      })
      systemList.value = res.list || []
      totalElements.value = res.total || 0
    } catch (error) {
      console.error('加载系统列表失败:', error)
      ElMessage.error('加载系统列表失败')
    } finally {
      loading.value = false
    }
  }

  /**
   * 加载统计数据
   */
  const loadStatistics = async () => {
    try {
      const res = await getSystemStatistics()
      statistics.total = res.total || 0
      statistics.running = res.running || 0
      statistics.expiringSoon = res.expiringSoon || 0
    } catch (error) {
      console.error('加载统计数据失败:', error)
    }
  }

  /**
   * 加载人员列表
   */
  const loadPersonnel = async () => {
    try {
      const res = await getPersonnelList()
      personnelList.value = res || []
    } catch (error) {
      console.error('加载人员列表失败:', error)
      personnelList.value = []
    }
  }

  /**
   * 搜索
   */
  const handleSearch = () => {
    currentPage.value = 1
    loadSystems()
  }

  /**
   * 重置筛选
   */
  const resetFilters = () => {
    filterForm.keyword = ''
    filterForm.type = ''
    filterForm.status = ''
    currentPage.value = 1
    loadSystems()
  }

  /**
   * 分页变化
   */
  const handleSizeChange = (size: number) => {
    pageSize.value = size
    currentPage.value = 1
    loadSystems()
  }

  const handleCurrentChange = (page: number) => {
    currentPage.value = page
    loadSystems()
  }

  /**
   * 重置表单
   */
  const resetForm = () => {
    Object.assign(formData, { ...emptyForm })
  }

  /**
   * 打开新增弹窗
   */
  const openAddModal = () => {
    isEdit.value = false
    resetForm()
    modalVisible.value = true
    loadPersonnel()
  }

  /**
   * 编辑系统
   */
  const editSystem = async (id: number) => {
    const item = systemList.value.find(s => s.id === id)
    if (!item) return
    
    isEdit.value = true
    Object.assign(formData, {
      ...item,
      type: item.systemType,
      status: item.systemStatus
    })
    modalVisible.value = true
    loadPersonnel()
  }

  /**
   * 保存系统
   */
  const saveSystem = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    
    saving.value = true
    try {
      const submitData = {
        ...formData,
        systemType: formData.type,
        systemStatus: formData.status
      }
      
      if (isEdit.value && formData.id) {
        await updateSystem(formData.id, submitData)
        ElMessage.success('更新成功')
      } else {
        await createSystem(submitData)
        ElMessage.success('新增成功')
      }
      
      modalVisible.value = false
      loadSystems()
      loadStatistics()
    } catch (error) {
      console.error('保存系统失败:', error)
      ElMessage.error('保存失败')
    } finally {
      saving.value = false
    }
  }

  /**
   * 删除系统
   */
  const deleteSystem = async (id: number) => {
    try {
      await ElMessageBox.confirm('确定要删除该系统吗？', '提示', {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      })
      
      await deleteSystemById(id)
      ElMessage.success('删除成功')
      loadSystems()
      loadStatistics()
    } catch (error) {
      // 用户取消或删除失败
      if (error !== 'cancel') {
        console.error('删除系统失败:', error)
        ElMessage.error('删除失败')
      }
    }
  }

  /**
   * 返回
   */
  const goBack = () => {
    window.history.back()
  }

  return {
    // 状态
    loading,
    saving,
    modalVisible,
    isEdit,
    currentPage,
    pageSize,
    totalElements,
    systemList,
    personnelList,
    formRef,
    filterForm,
    statistics,
    formData,
    
    // 常量
    systemTypes,
    systemStatuses,
    
    // 方法
    loadSystems,
    loadStatistics,
    loadPersonnel,
    handleSearch,
    resetFilters,
    handleSizeChange,
    handleCurrentChange,
    openAddModal,
    editSystem,
    saveSystem,
    deleteSystem,
    getStatusType,
    getValidationClass,
    goBack
  }
}
