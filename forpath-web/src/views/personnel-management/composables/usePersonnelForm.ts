import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { PersonnelAPI } from '@/api/personnel'
import type { PersonnelForm, CertItem, Personnel } from '@/types/personnel'
import type { Personnel as ApiPersonnel } from '@/api/personnel'
import { getDaysUntil } from '../utils/helpers'

const createEmptyForm = (): PersonnelForm => ({
  name: '',
  gender: '',
  birthMonth: '',
  idCard: '',
  code: '',
  entryDate: '',
  dept: '',
  post: '',
  position: '',
  education: '',
  degree: '',
  school: '',
  major: '',
  certs: [],
  authItems: [],
  authDate: '',
  authExpiry: '',
  phone: '',
  email: '',
  remark: ''
})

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

// 后端数据转换为前端表单
const convertApiToForm = (apiData: ApiPersonnel): PersonnelForm => {
  const certs = parseCertificates(apiData.certificates);
  
  return {
    name: apiData.name,
    gender: apiData.gender === 'male' ? '男' : apiData.gender === 'female' ? '女' : '',
    birthMonth: apiData.birthDate || '',
    idCard: apiData.idCard || '',
    code: apiData.employeeNo,
    entryDate: apiData.hireDate || '',
    dept: apiData.department?.name || '',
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
    remark: apiData.description || ''
  }
}

// 前端表单转换为后端格式
const convertFormToApi = (form: PersonnelForm): any => {
  return {
    name: form.name,
    employeeNo: form.code,
    gender: form.gender === '男' ? 'male' : form.gender === '女' ? 'female' : 'other',
    birthDate: form.birthMonth || null,
    idCard: form.idCard || null,
    phone: form.phone || null,
    email: form.email || null,
    address: form.remark || null,
    education: form.education || null,
    major: form.major || null,
    title: form.position || null,
    position: form.post || null,
    hireDate: form.entryDate || null,
    certificates: form.certs || [],
    status: 'active'
  }
}

export function usePersonnelForm(
  loadData: () => void,
  updateStats: () => void
) {
  // 弹窗相关
  const dialogVisible = ref(false)
  const dialogTitle = ref('新增人员')
  const formRef = ref()
  const isEdit = ref(false)
  const currentId = ref<string | null>(null)

  // 表单数据
  const form = reactive<PersonnelForm>(createEmptyForm())

  // 打开新增弹窗
  const openAddDialog = () => {
    isEdit.value = false
    currentId.value = null
    dialogTitle.value = '新增人员'
    resetForm()
    dialogVisible.value = true
  }

  // 重置表单
  const resetForm = () => {
    const empty = createEmptyForm()
    Object.assign(form, empty)
  }

  // 添加证书行
  const addCertRow = () => {
    form.certs.push({
      name: '',
      number: '',
      issueDate: '',
      expiryDate: ''
    })
  }

  // 删除证书行
  const removeCertRow = (idx: number) => {
    form.certs.splice(idx, 1)
  }

  // 编辑人员
  const editPerson = async (id: number) => {
    try {
      const res: any = await PersonnelAPI.getById(String(id))
      if (res && res.code === 200 && res.data) {
        const apiData = res.data as ApiPersonnel
        isEdit.value = true
        currentId.value = String(id)
        dialogTitle.value = '编辑人员'

        Object.assign(form, convertApiToForm(apiData))
        dialogVisible.value = true
      } else {
        ElMessage.error('获取人员信息失败')
      }
    } catch (error) {
      console.error('获取人员信息失败:', error)
      ElMessage.error('获取人员信息失败')
    }
  }

  // 计算状态
  const calculateStatus = (): string => {
    if (form.authItems.length === 0) {
      return 'training'
    }

    let minCertDays = 9999
    form.certs.forEach((cert: CertItem) => {
      if (cert.expiryDate) {
        const days = getDaysUntil(cert.expiryDate)
        if (days < minCertDays) minCertDays = days
      }
    })
    const authDays = getDaysUntil(form.authExpiry)
    const minDays = Math.min(minCertDays, authDays)

    if (minDays < 0) return 'expired'
    if (minDays < 90) return 'expiring'
    return 'active'
  }

  // 保存人员
  const savePerson = async () => {
    // 必填验证
    if (!form.name || !form.gender || !form.code || !form.dept || !form.post || !form.entryDate) {
      ElMessage.error('请填写必填项（姓名、性别、工号、部门、岗位、入职日期）')
      return
    }

    const personData = convertFormToApi(form)

    try {
      if (isEdit.value && currentId.value) {
        const res: any = await PersonnelAPI.update(currentId.value, personData)
        if (res && res.code === 200) {
          ElMessage.success('修改成功')
          dialogVisible.value = false
          loadData()
          updateStats()
        } else {
          ElMessage.error('修改失败：' + (res?.message || '未知错误'))
        }
      } else {
        const res: any = await PersonnelAPI.create(personData)
        if (res && res.code === 200) {
          ElMessage.success('添加成功')
          dialogVisible.value = false
          loadData()
          updateStats()
        } else {
          ElMessage.error('添加失败：' + (res?.message || '未知错误'))
        }
      }
    } catch (error) {
      console.error('保存失败:', error)
      ElMessage.error('操作失败：' + (error?.message || '未知错误'))
    }
  }

  // 删除人员
  const deletePerson = async (id: number) => {
    try {
      const { ElMessageBox } = await import('element-plus')
      await ElMessageBox.confirm('确定要删除该人员吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      const res: any = await PersonnelAPI.delete(String(id))
      if (res && res.code === 200) {
        ElMessage.success('删除成功')
        loadData()
        updateStats()
      } else {
        ElMessage.error('删除失败：' + (res?.message || '未知错误'))
      }
    } catch (error) {
      // 用户取消
    }
  }

  return {
    dialogVisible,
    dialogTitle,
    formRef,
    isEdit,
    currentId,
    form,
    openAddDialog,
    resetForm,
    addCertRow,
    removeCertRow,
    editPerson,
    savePerson,
    deletePerson
  }
}
