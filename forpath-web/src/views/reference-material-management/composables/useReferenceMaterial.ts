import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance } from 'element-plus'
import type { ReferenceMaterial, SearchForm } from '../types'
import { emptyForm, mockData as defaultMaterialList } from '../utils/constants'
import request from '@/utils/request'

/**
 * 参考物质管理 - 数据逻辑
 */
export function useReferenceMaterial() {
  // 加载状态
  const loading = ref(false)
  const saving = ref(false)
  const dialogVisible = ref(false)
  const detailVisible = ref(false)
  const isEdit = ref(false)
  
  // 弹窗标题
  const dialogTitle = computed(() => isEdit.value ? '编辑参考物质' : '新增参考物质')
  
  // 分页
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  
  // 数据列表
  const materialList = ref<ReferenceMaterial[]>([])
  const currentMaterial = ref<ReferenceMaterial | null>(null)
  
  // 表单引用
  const formRef = ref<FormInstance>()
  
  // 搜索表单
  const searchForm = reactive<SearchForm>({
    keyword: '',
    type: '',
    status: ''
  })
  
  // 表单数据
  const formData = reactive<ReferenceMaterial>({ ...emptyForm })

  // 计算属性 - 统计
  const statTotal = computed(() => materialList.value.length)
  const statActive = computed(() => materialList.value.filter(m => m.status === 'ACTIVE').length)
  const statExpiring = computed(() => materialList.value.filter(m => m.status === 'EXPIRING_SOON').length)
  const statExpired = computed(() => materialList.value.filter(m => m.status === 'EXPIRED').length)

  /**
   * 加载数据
   */
  const loadData = async () => {
    loading.value = true
    try {
      const res: any = await request.get('/internal/page-data/reference-material-management')
      if (res.code === 200 && res.data && Array.isArray(res.data)) {
        materialList.value = res.data
        total.value = materialList.value.length
      } else {
        materialList.value = [...defaultMaterialList]
        total.value = materialList.value.length
      }
    } catch (e) {
      materialList.value = [...defaultMaterialList]
      total.value = materialList.value.length
    } finally {
      loading.value = false
    }
  }

  // 保持向后兼容的别名
  const loadMaterials = loadData

  /**
   * 初始化数据
   */
  const initMockData = async () => {
    await loadData()
  }

  /**
   * 保存数据到后端
   */
  const saveToBackend = async () => {
    try {
      await request.post('/internal/page-data/reference-material-management', materialList.value)
    } catch (e) {
      console.error('保存数据失败', e)
    }
  }

  /**
   * 搜索
   */
  const handleSearch = () => {
    currentPage.value = 1
    loadMaterials()
  }

  /**
   * 重置搜索
   */
  const handleReset = () => {
    searchForm.keyword = ''
    searchForm.type = ''
    searchForm.status = ''
    loadMaterials()
  }

  /**
   * 重置表单
   */
  const resetForm = () => {
    Object.assign(formData, { ...emptyForm })
  }

  /**
   * 显示新增弹窗
   */
  const showAddModal = () => {
    isEdit.value = false
    resetForm()
    dialogVisible.value = true
  }

  /**
   * 编辑
   */
  const handleEdit = (row: ReferenceMaterial) => {
    isEdit.value = true
    Object.assign(formData, row)
    dialogVisible.value = true
  }

  /**
   * 查看详情
   */
  const handleView = (row: ReferenceMaterial) => {
    currentMaterial.value = row
    detailVisible.value = true
  }
  
  /**
   * 返回
   */
  const goBack = () => {
    window.history.back()
  }

  /**
   * 保存
   */
  const handleSave = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return
    
    saving.value = true
    try {
      if (formData.id) {
        const index = materialList.value.findIndex(item => item.id === formData.id)
        if (index !== -1) {
          materialList.value[index] = { ...materialList.value[index], ...formData }
        }
        ElMessage.success('更新成功')
      } else {
        const newId = Date.now()
        materialList.value.unshift({ ...formData, id: newId })
        ElMessage.success('新增成功')
      }

      await saveToBackend()
      dialogVisible.value = false
    } catch (error) {
      ElMessage.error('保存失败')
      console.error(error)
    } finally {
      saving.value = false
    }
  }

  /**
   * 分页变化
   */
  const handleSizeChange = (val: number) => {
    pageSize.value = val
    loadMaterials()
  }

  const handleCurrentChange = (val: number) => {
    currentPage.value = val
    loadMaterials()
  }

  /**
   * 获取类型文本
   */
  const getTypeText = (type: string) => {
    const map: Record<string, string> = {
      STANDARD: '标准物质',
      QC: '质控品',
      CALIBRATION: '校准品',
      REFERENCE: '参考物质'
    }
    return map[type] || type
  }

  const getTypeTagType = (type: string) => {
    const map: Record<string, 'primary' | 'success' | 'info' | 'warning' | 'danger'> = {
      STANDARD: 'success',
      QC: 'primary',
      CALIBRATION: 'warning',
      REFERENCE: 'info'
    }
    return map[type] || ''
  }

  /**
   * 获取状态文本
   */
  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      ACTIVE: '在用',
      INACTIVE: '停用',
      EXPIRING_SOON: '即将过期',
      EXPIRED: '已过期'
    }
    return map[status] || status
  }

  const getStatusTagType = (status: string) => {
    const map: Record<string, 'primary' | 'success' | 'info' | 'warning' | 'danger'> = {
      ACTIVE: 'success',
      INACTIVE: 'info',
      EXPIRING_SOON: 'warning',
      EXPIRED: 'danger'
    }
    return map[status] || ''
  }

  /**
   * 获取有效期样式
   */
  const getExpiryClass = (expiryDate: string) => {
    if (!expiryDate) return ''
    const expiry = new Date(expiryDate)
    const now = new Date()
    const warningDate = new Date()
    warningDate.setDate(warningDate.getDate() + 90)

    if (expiry < now) return 'expiry-expired'
    if (expiry < warningDate) return 'expiry-warning'
    return 'expiry-ok'
  }

  return {
    // 状态
    loading,
    saving,
    dialogVisible,
    detailVisible,
    dialogTitle,
    isEdit,
    currentPage,
    pageSize,
    total,
    materialList,
    currentMaterial,
    formRef,
    searchForm,
    formData,
    
    // 计算属性
    statTotal,
    statActive,
    statExpiring,
    statExpired,
    
    // 方法
    loadData,
    loadMaterials,
    handleSearch,
    handleReset,
    showAddModal,
    handleEdit,
    handleView,
    handleSave,
    handleSizeChange,
    handleCurrentChange,
    getTypeText,
    getTypeTagType,
    getStatusText,
    getStatusTagType,
    getExpiryClass,
    goBack
  }
}
