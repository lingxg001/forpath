// 体系文件 - 业务逻辑组合式函数

import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Document, Statistics, DocumentForm } from '../types'
import {
  statusLabelMap,
  statusTypeMap,
  levelLabelMap,
  levelTypeMap,
  progressColors
} from '../utils/constants'
import { managementDocumentApi } from '../api/management-document'

export function useManagementDocuments(
  saveToBackend?: () => Promise<void>
) {
  const router = useRouter()

  // 统计数据
  const statistics = reactive<Statistics>({
    total: 0,
    published: 0,
    draft: 0,
    revising: 0,
    obsolete: 0
  })

  // 文件列表
  const documentList = ref<Document[]>([])

  // 按层级分类的文件
  const qualityManualDocs = computed(() => documentList.value.filter(d => d.type === 'quality_manual'))
  const procedureDocs = computed(() => documentList.value.filter(d => d.type === 'procedure'))
  const instructionDocs = computed(() => documentList.value.filter(d => d.type === 'instruction'))
  const recordDocs = computed(() => documentList.value.filter(d => d.type === 'record'))

  // 完成率
  const completionRate = computed(() => {
    if (statistics.total === 0) return 0
    return Math.round((statistics.published / statistics.total) * 100)
  })

  // 弹窗控制
  const dialogVisible = ref(false)
  const detailDialogVisible = ref(false)
  const isEditing = ref(false)
  const currentDocument = ref<Document | null>(null)
  const formRef = ref()

  // 表单数据
  const formData = reactive<DocumentForm>({
    id: '',
    code: '',
    name: '',
    type: 'quality_manual',
    version: 'V1.0',
    status: 'draft',
    effectiveDate: '',
    isoClause: '',
    owner: '',
    summary: ''
  })

  // 表单验证规则
  const formRules = {
    code: [{ required: true, message: '请输入文件编号', trigger: 'blur' }],
    name: [{ required: true, message: '请输入文件名称', trigger: 'blur' }],
    type: [{ required: true, message: '请选择文件层级', trigger: 'change' }],
    status: [{ required: true, message: '请选择文件状态', trigger: 'change' }]
  }

  // 获取状态标签
  const getStatusLabel = (status: string) => (statusLabelMap as Record<string, string>)[status] || status
  const getStatusType = (status: string) => (statusTypeMap as Record<string, string>)[status] || 'info'

  // 获取层级标签
  const getLevelLabel = (type: string) => (levelLabelMap as Record<string, string>)[type] || type
  const getLevelType = (type: string) => (levelTypeMap as Record<string, string>)[type] || 'info'

  // 格式化日期时间
  const formatDateTime = (date: Date) => date.toISOString().replace('T', ' ').substring(0, 19)

  // 加载数据（从 API 获取）
  const loadData = async () => {
    try {
      const [list, stats] = await Promise.all([
        managementDocumentApi.getList(),
        managementDocumentApi.getStatistics()
      ])
      documentList.value = list.map((item: any) => convertApiItemToDocument(item))
      updateStatisticsFromApi(stats)
    } catch (error) {
      ElMessage.error('加载数据失败')
      console.error('加载数据失败:', error)
    }
  }

  // 从 API 统计数据更新
  const updateStatisticsFromApi = (stats: any) => {
    statistics.total = stats.total || 0
    statistics.published = stats.current || 0
    statistics.draft = 0
    statistics.revising = stats.revising || 0
    statistics.obsolete = stats.obsolete || 0
  }

  // 更新统计（本地计算）
  const updateStatistics = () => {
    const list = documentList.value
    statistics.total = list.length
    statistics.published = list.filter(d => d.status === 'published').length
    statistics.draft = list.filter(d => d.status === 'draft').length
    statistics.revising = list.filter(d => d.status === 'revising').length
    statistics.obsolete = list.filter(d => d.status === 'obsolete').length
  }

  // 重置表单
  const resetForm = (type?: string) => {
    Object.assign(formData, {
      id: '',
      code: '',
      name: '',
      type: type || 'quality_manual',
      version: 'V1.0',
      status: 'draft',
      effectiveDate: '',
      isoClause: '',
      owner: '',
      summary: ''
    })
  }

  // 打开新增文件弹窗
  const openAddDocumentModal = () => {
    isEditing.value = false
    resetForm()
    dialogVisible.value = true
  }

  // 按类型添加文件
  const addDocument = (type: string) => {
    isEditing.value = false
    resetForm(type)
    dialogVisible.value = true
  }

  // 编辑文件
  const editDocument = (doc: Document) => {
    isEditing.value = true
    currentDocument.value = doc
    Object.assign(formData, { ...doc })
    dialogVisible.value = true
  }

  // 查看文件
  const viewDocument = (doc: Document) => {
    currentDocument.value = doc
    detailDialogVisible.value = true
  }

  // 去编辑器
  const goToEditor = (doc: Document | null) => {
    if (!doc) return
    detailDialogVisible.value = false
    router.push(`/document/editor?id=${doc.id}`)
  }

  // 保存文件
  const saveDocument = async () => {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid) return

    try {
      const now = new Date()
      const documentData = {
        ...formData,
        category: formData.type,
        updateTime: formatDateTime(now)
      }

      if (isEditing.value && currentDocument.value) {
        await managementDocumentApi.update(currentDocument.value.id, documentData)
        ElMessage.success('文件更新成功')
      } else {
        await managementDocumentApi.create({
          ...documentData,
          createTime: formatDateTime(now)
        })
        ElMessage.success('文件创建成功')
      }

      await loadData()
      dialogVisible.value = false
      await saveToBackend?.()
    } catch (error) {
      ElMessage.error('保存失败')
      console.error('保存失败:', error)
    }
  }

  // 删除文件
  const deleteDocument = (doc: Document) => {
    ElMessageBox.confirm(
      `确定要删除文件 "${doc.name}" 吗？`,
      '确认删除',
      { type: 'warning' }
    ).then(async () => {
      try {
        await managementDocumentApi.delete(doc.id)
        await loadData()
        ElMessage.success('删除成功')
        await saveToBackend?.()
      } catch (error) {
        ElMessage.error('删除失败')
        console.error('删除失败:', error)
      }
    }).catch(() => {})
  }

  // API 数据转换为前端 Document 类型
  const convertApiItemToDocument = (item: any): Document => {
    const statusMap: Record<string, string> = {
      'CURRENT': 'published',
      'OBSOLETE': 'obsolete',
      'REVISING': 'draft'
    }
    
    const categoryMap: Record<string, string> = {
      'MANUAL': 'quality_manual',
      'PROCEDURE': 'procedure',
      'INSTRUCTION': 'instruction',
      'FORM': 'record'
    }

    return {
      id: item.id,
      code: item.code,
      name: item.name,
      type: (categoryMap[item.category] || item.category || 'quality_manual') as any,
      version: item.version || 'V1.0',
      status: (statusMap[item.status] || item.status || 'draft') as any,
      effectiveDate: item.effectiveDate?.split('T')[0] || '',
      isoClause: item.remarks || '',
      owner: item.author?.name || item.authorId || '',
      summary: item.content || '',
      createTime: item.createTime || item.createdAt,
      updateTime: item.updateTime || item.updatedAt
    }
  }

  return {
    // 状态
    statistics,
    documentList,
    qualityManualDocs,
    procedureDocs,
    instructionDocs,
    recordDocs,
    completionRate,
    dialogVisible,
    detailDialogVisible,
    isEditing,
    currentDocument,
    formRef,
    formData,
    formRules,
    progressColors,

    // 方法
    getStatusLabel,
    getStatusType,
    getLevelLabel,
    getLevelType,
    initMockData: loadData,
    openAddDocumentModal,
    addDocument,
    editDocument,
    viewDocument,
    goToEditor,
    saveDocument,
    deleteDocument
  }
}
