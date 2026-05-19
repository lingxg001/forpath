// 管理评审业务逻辑
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type {
  Review, ActionItem, Statistics, SearchForm, ActionSearchForm,
  Pagination, ReviewModal, DetailModal, ActionModal, ReviewForm, ActionForm
} from '../types'
import {
  mockActions, reviewRules, reviewInputItems,
  outputStats, recentImprovements, recentResources, recentChanges,
  getStatusType, getPriorityType, getActionStatusType
} from '../utils/constants'
import { managementReviewApi } from '../api/management-review'

// API 数据转换为前端 Review 类型
function apiToReview(item: any): Review {
  return {
    id: item.id,
    code: item.code,
    date: item.reviewDate || '',
    host: item.chairPerson || '',
    participants: Array.isArray(item.participants) ? item.participants.join('、') : (item.participants || ''),
    content: item.policyReview || item.goalAchievement || item.auditResults || '',
    conclusion: item.decisions || '',
    inputs: item.improvementItems ? item.improvementItems.map((i: any) => i.title || String(i)) : [],
    status: mapApiStatusToFrontend(item.status),
    actionCount: item.improvementItems?.length || 0,
    remarks: item.remarks || '',
    createTime: item.createTime,
    updateTime: item.updateTime
  }
}

// 前端 Review 类型转换为 API 数据
function reviewToApi(form: ReviewForm): any {
  return {
    id: form.id,
    code: form.code,
    reviewDate: form.date,
    chairPerson: form.host,
    participants: form.participants ? form.participants.split('、').filter(Boolean) : [],
    reviewType: 'annual',
    policyReview: form.content,
    decisions: form.conclusion,
    improvementItems: form.inputs.map(input => ({ title: input })),
    status: mapFrontendStatusToApi(form.status),
    remarks: form.remarks
  }
}

// API 状态映射到前端
function mapApiStatusToFrontend(status: string): Review['status'] {
  const map: Record<string, Review['status']> = {
    'planned': '待召开',
    'completed': '已完成',
    'closed': '已完成'
  }
  return map[status] || '待召开'
}

// 前端状态映射到 API
function mapFrontendStatusToApi(status: string): string {
  const map: Record<string, string> = {
    '待召开': 'planned',
    '已完成': 'completed'
  }
  return map[status] || 'planned'
}

export function useManagementReview() {
  // 当前标签页
  const activeTab = ref('list')

  // 加载状态
  const loading = ref(false)
  const actionLoading = ref(false)

  // 统计数据
  const statistics = reactive<Statistics>({
    totalReviews: 0,
    totalActions: 0,
    completedActions: 0,
    pendingActions: 0
  })

  // 搜索表单
  const searchForm = reactive<SearchForm>({
    keyword: '',
    status: '',
    year: ''
  })

  const actionSearch = reactive<ActionSearchForm>({
    keyword: '',
    status: '',
    priority: ''
  })

  // 分页
  const pagination = reactive<Pagination>({
    current: 1,
    size: 10,
    total: 0,
    start: 0,
    end: 0
  })

  // 数据列表
  const reviewList = ref<Review[]>([])
  const actionList = ref<ActionItem[]>([])

  // 弹窗状态
  const reviewModal = reactive<ReviewModal>({
    visible: false,
    title: '新增管理评审',
    isEdit: false
  })

  const detailModal = reactive<DetailModal>({
    visible: false,
    data: {}
  })

  const actionModal = reactive<ActionModal>({
    visible: false,
    data: {}
  })

  // 表单引用
  const reviewFormRef = ref<FormInstance>()
  const actionFormRef = ref<FormInstance>()

  // 表单数据
  const reviewForm = reactive<ReviewForm>({
    code: '',
    date: '',
    host: '',
    participants: '',
    content: '',
    conclusion: '',
    inputs: [],
    status: '待召开',
    actionCount: 0,
    remarks: ''
  })

  const actionForm = reactive<ActionForm>({
    id: 0,
    content: '',
    progress: 0,
    status: '进行中',
    updateRemark: ''
  })

  // 待处理措施数量
  const pendingActionCount = computed(() => {
    return actionList.value.filter(item => item.status !== '已完成').length
  })

  // 从 API 加载数据
  const loadData = async () => {
    loading.value = true
    try {
      // 加载评审列表
      const listRes: any = await managementReviewApi.getList({
        page: pagination.current,
        size: pagination.size
      })
      if (listRes.code === 200 && listRes.data?.list) {
        reviewList.value = listRes.data.list.map(apiToReview)
        pagination.total = listRes.data.total || 0
      } else {
        reviewList.value = []
        pagination.total = 0
      }

      // 加载统计数据
      const statsRes: any = await managementReviewApi.getStatistics()
      if (statsRes.code === 200) {
        statistics.totalReviews = statsRes.data.total || 0
      }

      updatePagination()
      updateActionStatistics()
    } catch (error) {
      console.error('加载数据失败:', error)
      ElMessage.error('加载数据失败')
    } finally {
      loading.value = false
    }
  }

  // 更新统计数据
  const updateStatistics = () => {
    statistics.totalReviews = reviewList.value.length
    updateActionStatistics()
  }

  // 更新措施统计（措施数据仍使用 mock）
  const updateActionStatistics = () => {
    statistics.totalActions = actionList.value.length
    statistics.completedActions = actionList.value.filter(item => item.status === '已完成').length
    statistics.pendingActions = actionList.value.filter(item => item.status !== '已完成').length
  }

  // 更新分页
  const updatePagination = () => {
    pagination.start = pagination.total > 0 ? (pagination.current - 1) * pagination.size + 1 : 0
    pagination.end = Math.min(pagination.current * pagination.size, pagination.total)
  }

  // 搜索评审
  const searchReviews = async () => {
    loading.value = true
    try {
      const params: any = {
        page: pagination.current,
        size: pagination.size
      }
      if (searchForm.keyword) {
        params.keyword = searchForm.keyword
      }
      if (searchForm.status) {
        params.status = mapFrontendStatusToApi(searchForm.status)
      }

      const res: any = await managementReviewApi.getList(params)
      if (res.code === 200 && res.data?.list) {
        reviewList.value = res.data.list.map(apiToReview)
        pagination.total = res.data.total || 0
        updatePagination()
      }
    } catch (error) {
      console.error('搜索失败:', error)
      ElMessage.error('搜索失败')
    } finally {
      loading.value = false
    }
  }

  // 分页切换
  const handlePageChange = (page: number) => {
    pagination.current = page
    loadData()
  }

  // 标签页切换
  const handleTabChange = (tab: string) => {
    console.log('切换到标签页:', tab)
  }

  // 重置评审表单
  const resetReviewForm = () => {
    reviewForm.id = undefined
    reviewForm.code = ''
    reviewForm.date = ''
    reviewForm.host = ''
    reviewForm.participants = ''
    reviewForm.content = ''
    reviewForm.conclusion = ''
    reviewForm.inputs = []
    reviewForm.status = '待召开'
    reviewForm.actionCount = 0
    reviewForm.remarks = ''
  }

  // 打开新增弹窗
  const openAddModal = () => {
    reviewModal.title = '新增管理评审'
    reviewModal.isEdit = false
    resetReviewForm()
    reviewForm.date = new Date().toISOString().split('T')[0]
    reviewModal.visible = true
  }

  // 打开编辑弹窗
  const openEditModal = (row: Review) => {
    reviewModal.title = '编辑管理评审'
    reviewModal.isEdit = true
    Object.assign(reviewForm, row)
    reviewModal.visible = true
  }

  // 保存评审
  const saveReview = async () => {
    if (!reviewFormRef.value) return

    const valid = await reviewFormRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      const backendData = reviewToApi(reviewForm)
      const res: any = await managementReviewApi.save(backendData)
      
      if (res.code === 200) {
        ElMessage.success(reviewModal.isEdit ? '修改成功！' : '新增成功！')
        reviewModal.visible = false
        await loadData()
      } else {
        ElMessage.error(res.message || '保存失败')
      }
    } catch (error) {
      console.error('保存失败:', error)
      ElMessage.error('保存失败')
    }
  }

  // 查看评审详情
  const viewReviewDetail = (row: Review) => {
    detailModal.data = row
    detailModal.visible = true
  }

  // 编辑当前评审
  const editCurrentReview = () => {
    detailModal.visible = false
    Object.assign(reviewForm, detailModal.data)
    reviewModal.title = '编辑管理评审'
    reviewModal.isEdit = true
    reviewModal.visible = true
  }

  // 删除评审
  const deleteReview = (row: Review) => {
    ElMessageBox.confirm(
      `确定要删除评审 "${row.code}" 吗？`,
      '确认删除',
      { confirmButtonText: '确定', cancelButtonText: '取消', type: 'warning' }
    ).then(async () => {
      try {
        const res: any = await managementReviewApi.delete(String(row.id))
        if (res.code === 200) {
          ElMessage.success('删除成功！')
          await loadData()
        } else {
          ElMessage.error(res.message || '删除失败')
        }
      } catch (error) {
        console.error('删除失败:', error)
        ElMessage.error('删除失败')
      }
    })
  }

  // 查看措施详情
  const viewActionDetail = (row: ActionItem) => {
    ElMessageBox.alert(
      `<div>
        <p><strong>措施编号：</strong>${row.code}</p>
        <p><strong>措施内容：</strong>${row.content}</p>
        <p><strong>来源评审：</strong>${row.sourceReview}</p>
        <p><strong>责任人：</strong>${row.responsible}</p>
        <p><strong>完成期限：</strong>${row.deadline}</p>
        <p><strong>优先级：</strong>${row.priority}</p>
        <p><strong>当前进度：</strong>${row.progress}%</p>
        <p><strong>状态：</strong>${row.status}</p>
      </div>`,
      '措施详情',
      { confirmButtonText: '关闭', dangerouslyUseHTMLString: true }
    )
  }

  // 更新措施进度
  const updateActionProgress = (row: ActionItem) => {
    Object.assign(actionForm, row)
    actionModal.visible = true
  }

  // 保存措施更新
  const saveActionUpdate = () => {
    const index = actionList.value.findIndex(item => item.id === actionForm.id)
    if (index !== -1) {
      actionList.value[index].progress = actionForm.progress
      actionList.value[index].status = actionForm.status
      updateActionStatistics()
      ElMessage.success('更新成功！')
    }
    actionModal.visible = false
  }

  // 导出功能
  const exportReviews = () => {
    ElMessage.success('评审记录导出成功！')
  }

  const exportActions = () => {
    ElMessage.success('措施跟踪导出成功！')
  }

  onMounted(() => {
    // 初始化措施 mock 数据（措施暂无 API）
    actionList.value = [...mockActions]
    updateActionStatistics()
    // 从 API 加载评审数据
    loadData()
  })

  return {
    // 状态
    activeTab,
    loading,
    actionLoading,
    statistics,
    searchForm,
    actionSearch,
    pagination,
    reviewList,
    actionList,
    reviewModal,
    detailModal,
    actionModal,
    reviewFormRef,
    actionFormRef,
    reviewForm,
    actionForm,
    pendingActionCount,

    // 常量
    reviewInputItems,
    outputStats,
    recentImprovements,
    recentResources,
    recentChanges,
    reviewRules,

    // 方法
    searchReviews,
    handlePageChange,
    handleTabChange,
    openAddModal,
    openEditModal,
    saveReview,
    viewReviewDetail,
    editCurrentReview,
    deleteReview,
    viewActionDetail,
    updateActionProgress,
    saveActionUpdate,
    exportReviews,
    exportActions,
    getStatusType,
    getPriorityType,
    getActionStatusType
  }
}
