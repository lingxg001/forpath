// 内部审核业务逻辑
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import type {
  InternalAudit,
  FormData,
  SearchForm,
  Stats,
  StatItem,
  PageState,
  ModalState,
  DetailState
} from '../types'
import {
  statusOpts,
  types,
  formRules,
  getStatusType,
  defaultForm
} from '../utils/constants'
import { internalAuditApi } from '../api/internal-audit'

export function useInternalAudit() {
  // 加载状态
  const loading = ref(false)

  // 列表数据
  const list = ref<InternalAudit[]>([])

  // 分页
  const page = reactive<PageState>({ current: 1, size: 10, total: 0 })

  // 表单引用
  const formRef = ref<FormInstance>()

  // 弹窗状态
  const modal = reactive<ModalState>({ show: false, title: '新增审核计划', isEdit: false, editId: null })

  // 详情状态
  const detail = reactive<DetailState>({ show: false, data: {} })

  // 表单数据
  const form = reactive<FormData>({ ...defaultForm })

  // 校验规则
  const rules: FormRules = formRules

  // 后台统计数据（用于计算统计卡片）
  const backendStats = reactive({ total: 0, done: 0, nc: 0, rate: 0 })

  // 统计数据
  const stats = computed<Stats>(() => ({
    total: backendStats.total,
    done: backendStats.done,
    nc: backendStats.nc,
    rate: backendStats.rate
  }))

  // 统计卡片列表
  const statsList = computed<StatItem[]>(() => [
    { value: stats.value.total, label: '审核计划数', type: 'primary' },
    { value: stats.value.done, label: '已完成', type: 'success' },
    { value: stats.value.nc, label: '不符合项数', type: 'warning' },
    { value: stats.value.rate + '%', label: '整改完成率', type: 'info' }
  ])

  // 初始化数据
  const init = async () => {
    loading.value = true
    try {
      const [listData, statistics] = await Promise.all([
        internalAuditApi.getList({ page: page.current, size: page.size }),
        internalAuditApi.getStatistics()
      ])
      list.value = listData
      Object.assign(backendStats, statistics)
      page.total = listData.length
    } catch (error) {
      ElMessage.error('获取数据失败')
    } finally {
      loading.value = false
    }
  }

  // 搜索
  const onSearch = async (p: Partial<SearchForm>) => {
    loading.value = true
    try {
      const result = await internalAuditApi.search(p)
      list.value = result
      page.total = result.length
    } catch (error) {
      ElMessage.error('搜索失败')
    } finally {
      loading.value = false
    }
  }

  // 重置
  const onReset = () => {
    init()
    ElMessage.success('已重置')
  }

  // 生成审核编号
  const generateAuditNo = () => {
    return `IA-${new Date().getFullYear()}-${String(list.value.length + 1).padStart(3, '0')}`
  }

  // 打开弹窗
  const openModal = (row?: InternalAudit) => {
    if (row) {
      modal.isEdit = true
      modal.title = '编辑审核计划'
      modal.editId = row.id
      Object.assign(form, row)
    } else {
      modal.isEdit = false
      modal.title = '新增审核计划'
      modal.editId = null
      Object.assign(form, { ...defaultForm, auditNo: generateAuditNo() })
    }
    modal.show = true
  }

  // 保存
  const save = async () => {
    if (!formRef.value) return

    const valid = await formRef.value.validate().catch(() => false)
    if (!valid) return

    try {
      await internalAuditApi.save(form)
      ElMessage.success(modal.isEdit ? '更新成功' : '创建成功')
      modal.show = false
      init()
    } catch (error) {
      ElMessage.error('保存失败')
    }
  }

  // 删除
  const del = (row: InternalAudit) => {
    ElMessageBox.confirm('确定删除这条记录吗？', '提示', { type: 'warning' }).then(async () => {
      try {
        await internalAuditApi.delete(row.id)
        ElMessage.success('删除成功')
        init()
      } catch (error) {
        ElMessage.error('删除失败')
      }
    })
  }

  // 查看详情
  const viewDetail = (row: InternalAudit) => {
    detail.data = row
    detail.show = true
  }

  onMounted(init)

  return {
    // 状态
    loading,
    list,
    page,
    formRef,
    modal,
    detail,
    form,
    rules,
    statsList,

    // 常量
    statusOpts,
    types,

    // 方法
    onSearch,
    onReset,
    openModal,
    save,
    del,
    viewDetail,
    getStatusType
  }
}
