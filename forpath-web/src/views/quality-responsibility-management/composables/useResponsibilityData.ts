import { ref } from 'vue'
import type { Responsibility, Department, Personnel, MatrixRow } from '../types/responsibility'
import { DEFAULT_MATRIX_DATA } from '../utils/constants'
import { responsibilityApi, departmentApi, personnelApi } from '../api/quality-responsibility'

/**
 * 职责数据管理
 */
export function useResponsibilityData() {
  const responsibilityList = ref<Responsibility[]>([])
  const departmentOptions = ref<Department[]>([])
  const personnelOptions = ref<Personnel[]>([])
  const matrixData = ref<MatrixRow[]>(DEFAULT_MATRIX_DATA)
  const matrixVisible = ref(false)
  const currentDetail = ref<Responsibility | null>(null)
  const detailVisible = ref(false)

  // 加载职责列表
  const loadResponsibilities = async () => {
    try {
      const list = await responsibilityApi.getList()
      responsibilityList.value = list
    } catch (error) {
      console.error('加载职责列表失败:', error)
      responsibilityList.value = []
    }
  }

  // 加载部门选项
  const loadDepartments = async () => {
    try {
      const list = await departmentApi.getList()
      departmentOptions.value = list
    } catch (error) {
      console.error('加载部门列表失败:', error)
      departmentOptions.value = []
    }
  }

  // 加载人员选项
  const loadPersonnel = async () => {
    try {
      const list = await personnelApi.getList()
      personnelOptions.value = list
    } catch (error) {
      console.error('加载人员列表失败:', error)
      personnelOptions.value = []
    }
  }

  // 显示矩阵对话框
  const showMatrixDialog = () => {
    matrixVisible.value = true
  }

  // 查看职责详情
  const viewResponsibility = (item: Responsibility) => {
    currentDetail.value = item
    detailVisible.value = true
  }

  // 初始化数据
  const initData = async () => {
    await Promise.all([
      loadResponsibilities(),
      loadDepartments(),
      loadPersonnel()
    ])
  }

  return {
    responsibilityList,
    departmentOptions,
    personnelOptions,
    matrixData,
    matrixVisible,
    currentDetail,
    detailVisible,
    loadResponsibilities,
    loadDepartments,
    loadPersonnel,
    showMatrixDialog,
    viewResponsibility,
    initData
  }
}
