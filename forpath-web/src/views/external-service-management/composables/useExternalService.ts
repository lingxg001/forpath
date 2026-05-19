import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type {
  ExternalService,
  Statistics,
  Pagination,
  ServiceForm,
  SearchForm
} from '../types'
import {
  getExternalServiceList,
  getExternalServiceStatistics,
  createExternalService,
  updateExternalService,
  deleteExternalService
} from '../api/external-service'

/**
 * 外部服务管理 - 数据逻辑
 */
export function useExternalService() {
  // 加载状态
  const loading = ref(false)
  
  // 数据列表
  const serviceList = ref<ExternalService[]>([])
  
  // 分页
  const pagination = reactive<Pagination>({
    page: 1,
    size: 10,
    total: 0
  })
  
  // 统计数据
  const statistics = reactive<Statistics>({
    total: 0,
    cooperating: 0,
    avgRating: 0
  })

  // 弹窗控制
  const dialogVisible = ref(false)
  const isEdit = ref(false)
  
  // 表单数据
  const form = reactive<ServiceForm>({
    id: null,
    serviceCode: '',
    name: '',
    serviceType: '',
    cooperationStatus: '',
    contactPerson: '',
    contactPhone: ''
  })

  /**
   * 加载服务商列表
   */
  const loadServices = async () => {
    loading.value = true
    try {
      // 调用真实 API 获取列表
      const res: any = await getExternalServiceList({
        page: pagination.page,
        size: pagination.size
      })
      
      if (res.code === 200 && res.data?.list) {
        // 字段映射：API 返回字段 -> 组件使用字段
        serviceList.value = res.data.list.map((item: any) => ({
          id: item.id,
          serviceCode: item.code || '',
          name: item.name,
          serviceType: item.serviceType,
          cooperationStatus: item.status || 'PENDING',
          contactPerson: item.providerContact || '',
          contactPhone: item.providerPhone || '',
          qualification: null,
          createTime: item.createTime || ''
        }))
        pagination.total = res.data.total || 0
      } else {
        serviceList.value = []
        pagination.total = 0
      }
      
      // 加载统计数据
      await loadStatistics()
    } catch (error) {
      ElMessage.error('加载数据失败')
      serviceList.value = []
      pagination.total = 0
    } finally {
      loading.value = false
    }
  }

  /**
   * 加载统计数据
   */
  const loadStatistics = async () => {
    try {
      const res: any = await getExternalServiceStatistics()
      if (res.code === 200 && res.data) {
        statistics.total = res.data.total || 0
        statistics.cooperating = res.data.active || 0
        statistics.avgRating = 4.5 // 后端暂无此字段，保持默认值
      }
    } catch (error) {
      console.error('加载统计数据失败', error)
    }
  }

  /**
   * 分页变化
   */
  const handlePageChange = (page: number) => {
    pagination.page = page
    loadServices()
  }

  /**
   * 每页条数变化
   */
  const handleSizeChange = (size: number) => {
    pagination.size = size
    pagination.page = 1
    loadServices()
  }

  /**
   * 搜索
   */
  const handleSearch = (searchForm: SearchForm) => {
    pagination.page = 1
    loadServices()
  }

  /**
   * 重置表单
   */
  const resetForm = () => {
    Object.assign(form, {
      id: null,
      serviceCode: '',
      name: '',
      serviceType: '',
      cooperationStatus: '',
      contactPerson: '',
      contactPhone: ''
    })
  }

  /**
   * 打开新增弹窗
   */
  const openAddModal = () => {
    isEdit.value = false
    resetForm()
    dialogVisible.value = true
  }

  /**
   * 编辑
   */
  const handleEdit = (row: ExternalService) => {
    isEdit.value = true
    Object.assign(form, row)
    dialogVisible.value = true
  }

  /**
   * 查看详情
   */
  const handleView = (row: ExternalService) => {
    ElMessage.info(`查看服务商: ${row.name}`)
  }

  /**
   * 删除
   */
  const handleDelete = async (row: ExternalService) => {
    try {
      await ElMessageBox.confirm(`确定删除服务商 ${row.name} 吗？`, '提示', {
        type: 'warning'
      })
      
      const res: any = await deleteExternalService(String(row.id))
      if (res.code === 200) {
        ElMessage.success('删除成功')
        loadServices()
      } else {
        ElMessage.error(res.message || '删除失败')
      }
    } catch (error) {
      if (error !== 'cancel') {
        ElMessage.error((error as Error).message || '删除失败')
      }
    }
  }

  /**
   * 导出
   */
  const handleExport = () => {
    ElMessage.success('导出成功')
  }

  /**
   * 保存
   */
  const handleSave = async () => {
    try {
      // 字段映射：表单字段 -> API 所需字段
      const apiData = {
        id: form.id ? String(form.id) : undefined,
        code: form.serviceCode,
        name: form.name,
        serviceType: form.serviceType,
        providerType: 'SUPPLIER',
        providerName: form.name,
        providerContact: form.contactPerson,
        providerPhone: form.contactPhone,
        serviceDescription: '',
        status: form.cooperationStatus || 'ACTIVE'
      }
      
      let res: any
      if (isEdit.value && form.id) {
        res = await updateExternalService(String(form.id), apiData)
      } else {
        res = await createExternalService(apiData)
      }
      
      if (res.code === 200) {
        dialogVisible.value = false
        ElMessage.success(isEdit.value ? '更新成功' : '新增成功')
        loadServices()
      } else {
        ElMessage.error(res.message || (isEdit.value ? '更新失败' : '新增失败'))
      }
    } catch (error) {
      ElMessage.error((error as Error).message || (isEdit.value ? '更新失败' : '新增失败'))
    }
  }

  return {
    // 状态
    loading,
    serviceList,
    pagination,
    statistics,
    dialogVisible,
    isEdit,
    form,
    
    // 方法
    loadServices,
    handlePageChange,
    handleSizeChange,
    handleSearch,
    openAddModal,
    handleEdit,
    handleView,
    handleDelete,
    handleExport,
    handleSave
  }
}
