import { ref, reactive, computed, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { PersonnelAPI } from '@/api/personnel'
import { PAGE_SIZE_ALL } from '@/constants/app'
import type { Personnel as ApiPersonnel, PersonnelQuery } from '@/api/personnel'
import type { Personnel, PersonnelQueryParams } from '@/types/personnel'

// 筛选表单类型
export interface FilterForm {
  name: string
  dept: string
  position: string
  status: string
}

// 解析证书数据（可能是 JSON 字符串或数组）
const parseCertificates = (certs: any): any[] => {
  if (!certs) return [];
  if (Array.isArray(certs)) return certs;
  if (typeof certs === 'string') {
    try {
      const parsed = JSON.parse(certs);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

// 后端数据转换为前端格式
const convertApiToFrontend = (apiData: ApiPersonnel): Personnel => {
  const certs = parseCertificates(apiData.certificates);
  
  return {
    id: parseInt(apiData.id) || 0,
    name: apiData.name,
    gender: apiData.gender === 'male' ? '男' : apiData.gender === 'female' ? '女' : '',
    birthMonth: apiData.birthDate || '',
    idCard: apiData.idCard || '',
    code: apiData.employeeNo,
    entryDate: apiData.hireDate || '',
    dept: apiData.department?.name || apiData.departmentId || '',
    post: apiData.position || '',
    position: apiData.title || '',
    education: apiData.education || '',
    degree: '',
    school: '',
    major: apiData.major || '',
    certs: certs.map((c: any) => ({
      name: c.name || '',
      number: c.number || '',
      issueDate: c.issueDate || '',
      expiryDate: c.expiryDate || ''
    })),
    authItems: [],
    authDate: '',
    authExpiry: '',
    phone: apiData.phone || '',
    email: apiData.email || '',
    remark: apiData.address || '',
    status: (apiData.status === 'active' ? 'active' : 
             apiData.status === 'resigned' ? 'inactive' : 
             apiData.status === 'suspended' ? 'inactive' : 'training') as any,
    createdAt: apiData.createdAt,
    updatedAt: apiData.updatedAt
  }
}

export function usePersonnelData() {
  // 加载状态
  const loading = ref(false)

  // 分页相关
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)

  // 统计数据
  const stats = reactive({
    total: 0,
    active: 0,
    training: 0,
    expiring: 0,
    expired: 0,
    inactive: 0
  })

  // 筛选表单
  const filterForm = reactive<FilterForm>({
    name: '',
    dept: '',
    position: '',
    status: ''
  })

  // 人员列表
  const personnelList = ref<Personnel[]>([])

  // 计算属性：查询参数
  const queryParams = computed<PersonnelQuery>(() => {
    const params: PersonnelQuery = {
      page: currentPage.value,
      size: pageSize.value
    }
    if (filterForm.name) params.keyword = filterForm.name
    if (filterForm.dept) params.departmentId = filterForm.dept
    if (filterForm.position) params.position = filterForm.position
    if (filterForm.status) params.status = filterForm.status
    return params
  })

  // 加载人员列表
  const loadData = async () => {
    loading.value = true
    try {
      const res: any = await PersonnelAPI.getList(queryParams.value)
      if (res && res.code === 200 && res.data) {
        personnelList.value = (res.data.list || []).map(convertApiToFrontend)
        total.value = res.data.total || 0
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      ElMessage.error('加载数据失败')
    } finally {
      loading.value = false
    }
  }

  // 更新统计
  const updateStats = async () => {
    try {
      const res: any = await PersonnelAPI.getList({ size: PAGE_SIZE_ALL })
      if (res && res.code === 200) {
        const allData = (res.data.list || []).map(convertApiToFrontend)
        stats.total = allData.length
        stats.active = allData.filter((p: Personnel) => p.status === 'active').length
        stats.training = allData.filter((p: Personnel) => p.status === 'training').length
        stats.expiring = allData.filter((p: Personnel) => p.status === 'expiring').length
        stats.expired = allData.filter((p: Personnel) => p.status === 'expired').length
        stats.inactive = allData.filter((p: Personnel) => p.status === 'inactive').length
      }
    } catch (error) {
      console.error('统计更新失败', error)
    }
  }

  // 应用筛选
  const applyFilter = () => {
    currentPage.value = 1
    loadData()
  }

  // 重置筛选
  const resetFilter = () => {
    filterForm.name = ''
    filterForm.dept = ''
    filterForm.position = ''
    filterForm.status = ''
    currentPage.value = 1
    loadData()
  }

  // 状态筛选
  const filterStatus = (status: string) => {
    filterForm.status = status === 'all' ? '' : status
    applyFilter()
  }

  // 防抖搜索
  let debounceTimer: ReturnType<typeof setTimeout> | null = null
  const debounceSearch = () => {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      applyFilter()
    }, 300)
  }

  onUnmounted(() => {
    if (debounceTimer) clearTimeout(debounceTimer)
  })

  // 分页事件
  const handleSizeChange = (val: number) => {
    pageSize.value = val
    loadData()
  }

  const handleCurrentChange = (val: number) => {
    currentPage.value = val
    loadData()
  }

  return {
    loading,
    currentPage,
    pageSize,
    total,
    stats,
    filterForm,
    personnelList,
    loadData,
    updateStats,
    applyFilter,
    resetFilter,
    filterStatus,
    debounceSearch,
    handleSizeChange,
    handleCurrentChange
  }
}
