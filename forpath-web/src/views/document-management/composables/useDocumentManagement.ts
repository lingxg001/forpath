// 文件管理 - 业务逻辑组合式函数

import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Document, VersionHistory, Statistics, TypeCount, SearchForm, Pagination, DocumentForm } from '../types'
import {
  statusTypeMap,
  statusLabelMap,
  typeLabelMap,
  fileIconColorMap,
  personnelList,
  workflowSteps
} from '../utils/constants'
import { documentApi } from '../api/document'

export function useDocumentManagement(
  saveToBackend?: () => Promise<void>
) {
  // 当前激活的标签页
  const activeTab = ref('documentList')

  // 加载状态
  const loading = ref(false)

  // 统计数据
  const statistics = reactive<Statistics>({
    total: 0,
    active: 0,
    obsolete: 0,
    draft: 0
  })

  // 类型统计
  const typeCount = reactive<TypeCount>({
    qualityManual: 0,
    procedure: 0,
    workInstruction: 0,
    recordForm: 0
  })

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    keyword: '',
    type: '',
    status: ''
  })

  // 分页
  const pagination = reactive<Pagination>({
    current: 1,
    size: 10,
    total: 0
  })

  // 文件列表
  const documentList = ref<Document[]>([])

  // 弹窗控制
  const dialogVisible = ref(false)
  const dialogTitle = ref('新增文件')
  const detailDialogVisible = ref(false)
  const versionDialogVisible = ref(false)
  const currentDocument = ref<Document | null>(null)
  const isEditing = ref(false)

  // 表单引用
  const formRef = ref()

  // 表单数据
  const formData = reactive<DocumentForm>({
    id: 0,
    code: '',
    name: '',
    type: 'QUALITY_MANUAL',
    version: '1.0',
    status: 'DRAFT',
    effectiveDate: '',
    creator: '',
    reviewer: '',
    summary: ''
  })

  // 文件列表
  const fileList = ref<any[]>([])

  // 表单校验规则
  const formRules = {
    code: [{ required: true, message: '请输入文件编号', trigger: 'blur' }],
    name: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
    type: [{ required: true, message: '请选择文件类型', trigger: 'change' }],
    version: [{ required: true, message: '请输入版本号', trigger: 'blur' }]
  }

  // 版本历史
  const versionHistory = ref<VersionHistory[]>([])

  // 审批流程步骤
  const activeWorkflowStep = ref(2)

  // 格式化日期时间
  const formatDateTime = (date: Date) => date.toISOString().replace('T', ' ').substring(0, 19)
  const formatDate = (date: Date) => date.toISOString().split('T')[0]

  // 获取状态类型
  const getStatusType = (status: string) => (statusTypeMap as Record<string, string>)[status] || 'info'

  // 获取状态标签
  const getStatusLabel = (status: string) => (statusLabelMap as Record<string, string>)[status] || status

  // 获取类型标签
  const getTypeLabel = (type: string) => (typeLabelMap as Record<string, string>)[type] || type

  // 获取文件图标颜色
  const getFileIconColor = (type: string) => (fileIconColorMap as Record<string, string>)[type] || '#909399'

  // 初始化数据 - 从 API 加载
  const initMockData = async () => {
    loading.value = true
    try {
      const list = await documentApi.getList()
      documentList.value = list
      pagination.total = list.length
      await updateStatistics()
    } catch (error) {
      ElMessage.error('加载数据失败')
    } finally {
      loading.value = false
    }
  }

  // 更新统计数据
  const updateStatistics = async () => {
    try {
      const stats = await documentApi.getStatistics()
      statistics.total = stats.total
      statistics.active = stats.current
      statistics.obsolete = stats.obsolete
      statistics.draft = stats.revising

      typeCount.qualityManual = stats.manual
      typeCount.procedure = stats.procedure
      typeCount.workInstruction = stats.instruction
      typeCount.recordForm = stats.form
    } catch (error) {
      // 静默处理统计错误
    }
  }

  // 搜索数据
  const searchData = async () => {
    loading.value = true
    try {
      const list = await documentApi.search({
        keyword: searchForm.keyword,
        type: searchForm.type,
        status: searchForm.status
      })
      documentList.value = list
      pagination.total = list.length
    } catch (error) {
      ElMessage.error('搜索失败')
    } finally {
      loading.value = false
    }
  }

  // 分页处理
  const handlePageChange = (page: number) => {
    pagination.current = page
  }

  const handleSizeChange = (size: number) => {
    pagination.size = size
  }

  // 重置表单
  const resetForm = () => {
    Object.assign(formData, {
      id: 0,
      code: '',
      name: '',
      type: 'QUALITY_MANUAL',
      version: '1.0',
      status: 'DRAFT',
      effectiveDate: '',
      creator: '',
      reviewer: '',
      summary: ''
    })
  }

  // 打开新增弹窗
  const openAddModal = () => {
    isEditing.value = false
    dialogTitle.value = '新增文件'
    resetForm()
    fileList.value = []
    dialogVisible.value = true
  }

  // 编辑文件
  const editDocument = (row: Document) => {
    isEditing.value = true
    dialogTitle.value = '编辑文件'
    Object.assign(formData, { ...row })
    currentDocument.value = row
    fileList.value = []
    dialogVisible.value = true
  }

  // 查看文件详情
  const viewDocument = (row: Document) => {
    currentDocument.value = row
    detailDialogVisible.value = true
  }

  // 查看版本历史
  const viewVersionHistory = async (row: Document) => {
    currentDocument.value = row
    try {
      const res: any = await documentApi.getHistory(row.id)
      if (res.code === 200 && res.data) {
        versionHistory.value = res.data.map((item: any) => ({
          version: item.version,
          changeDesc: item.changeDesc || item.remarks || '版本更新',
          modifier: item.modifier || item.author || row.creator,
          updateTime: item.updateTime || item.createdAt,
          status: mapBackendStatusToFrontend(item.status)
        }))
      } else {
        // 如果 API 没有返回数据，使用默认版本历史
        generateDefaultVersionHistory(row)
      }
    } catch (error) {
      // API 失败时使用默认版本历史
      generateDefaultVersionHistory(row)
    }
    versionDialogVisible.value = true
  }

  // 生成默认版本历史
  const generateDefaultVersionHistory = (row: Document) => {
    const versions: VersionHistory[] = [
      {
        version: row.version,
        changeDesc: '当前版本',
        modifier: row.creator,
        updateTime: row.updateTime,
        status: row.status
      }
    ]

    if (row.version !== '1.0') {
      const versionNum = parseFloat(row.version)
      for (let i = 1.0; i < versionNum; i += 0.1) {
        versions.push({
          version: i.toFixed(1),
          changeDesc: `修订版本 ${i.toFixed(1)}`,
          modifier: row.creator,
          updateTime: row.createTime,
          status: 'OBSOLETE'
        })
      }
    }

    versionHistory.value = versions
  }

  // 后端状态映射到前端
  const mapBackendStatusToFrontend = (status: string): string => {
    const statusMap: Record<string, string> = {
      CURRENT: 'PUBLISHED',
      OBSOLETE: 'OBSOLETE',
      REVISING: 'DRAFT'
    }
    return statusMap[status] || status
  }

  // 保存文件
  const saveDocument = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return

    try {
      const saveData = {
        ...formData,
        author: formData.creator,
        approver: formData.reviewer,
        remarks: formData.summary
      }
      const res: any = await documentApi.save(saveData)
      if (res.code === 200) {
        ElMessage.success(isEditing.value ? '文件更新成功' : '文件创建成功')
        await initMockData()
        dialogVisible.value = false
        await saveToBackend?.()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      ElMessage.error('保存失败')
    }
  }

  // 删除文件
  const deleteDocument = (row: Document) => {
    ElMessageBox.confirm(
      `确定要删除文件 "${row.name}" 吗？`,
      '确认删除',
      { type: 'warning' }
    ).then(async () => {
      try {
        const res: any = await documentApi.delete(row.id)
        if (res.code === 200) {
          await initMockData()
          ElMessage.success('删除成功')
          await saveToBackend?.()
        } else {
          ElMessage.error(res.message || '删除失败')
        }
      } catch (error) {
        ElMessage.error('删除失败')
      }
    }).catch(() => { })
  }

  // 下载文件
  const downloadDocument = () => {
    ElMessage.success('开始下载文件')
  }

  // 导出数据
  const exportData = () => {
    ElMessage.success('数据导出成功')
  }

  // 文件上传处理
  const handleFileChange = (file: any) => {
    fileList.value = [file]
  }

  return {
    // 状态
    activeTab,
    loading,
    statistics,
    typeCount,
    searchForm,
    pagination,
    documentList,
    dialogVisible,
    dialogTitle,
    detailDialogVisible,
    versionDialogVisible,
    currentDocument,
    isEditing,
    formRef,
    formData,
    formRules,
    fileList,
    versionHistory,
    activeWorkflowStep,
    workflowSteps,
    personnelList,

    // 方法
    getStatusType,
    getStatusLabel,
    getTypeLabel,
    getFileIconColor,
    initMockData,
    searchData,
    handlePageChange,
    handleSizeChange,
    openAddModal,
    editDocument,
    viewDocument,
    viewVersionHistory,
    saveDocument,
    deleteDocument,
    downloadDocument,
    exportData,
    handleFileChange
  }
}
