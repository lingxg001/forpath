import { ref, computed, type Ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as api from '../api'

export function useEquipmentModal(loadData: (type: string) => Promise<void>) {
  // 弹窗状态
  const eqModal = ref(false)
  const calModal = ref(false)
  const maintModal = ref(false)
  const verifModal = ref(false)
  const detailModal = ref(false)

  // 编辑数据
  const eqEditData = ref<any>(null)
  const verifEditData = ref<any>(null)
  const detailData = ref<any>({})

  // 弹窗标题
  const equipmentDialogTitle = computed(() => eqEditData.value ? '编辑设备' : '新增设备')

  // 打开设备弹窗
  const openEquipmentModal = (row?: any) => {
    eqEditData.value = row || null
    eqModal.value = true
  }

  // 打开验证弹窗
  const openVerificationModal = (row?: any) => {
    verifEditData.value = row || null
    verifModal.value = true
  }

  // 查看设备详情
  const viewEquipment = (row: any) => {
    detailData.value = row
    detailModal.value = true
  }

  // 从详情页编辑
  const editFromDetail = () => {
    detailModal.value = false
    openEquipmentModal(detailData.value)
  }

  // 查看记录详情
  const viewRecord = (row: any, activeTab: string) => {
    const maps: Record<string, { title: string }> = {
      calibration: { title: '校准记录详情' },
      maintenance: { title: '维护记录详情' },
      verification: { title: '验证记录详情' }
    }
    const m = maps[activeTab]
    ElMessageBox.alert(
      `记录编号：${row.calibrationCode || row.maintenanceCode || row.recordNo}<br>设备：${row.equipmentName}`,
      m?.title || '详情',
      { dangerouslyUseHTMLString: true }
    )
  }

  // 保存数据
  const save = async (type: string, data: any) => {
    const saveMap: Record<string, { save: (data: unknown) => Promise<unknown> }> = {
      equipment: api.equipmentApi,
      calibration: api.calibrationApi,
      maintenance: api.maintenanceApi,
      verification: api.verificationApi
    }

    await saveMap[type].save(data)
    ElMessage.success(data.id ? '更新成功' : '创建成功')

    // 关闭对应弹窗
    const modalMap: Record<string, Ref<boolean>> = {
      equipment: eqModal,
      calibration: calModal,
      maintenance: maintModal,
      verification: verifModal
    }
    modalMap[type].value = false

    // 清空编辑数据
    if (type === 'equipment') eqEditData.value = null
    if (type === 'verification') verifEditData.value = null

    // 刷新数据
    loadData(type)
  }

  // 删除数据
  const del = (type: string, row: any) => {
    const names: Record<string, string> = {
      equipment: '设备',
      calibration: '校准记录',
      maintenance: '维护记录',
      verification: '验证记录'
    }

    ElMessageBox.confirm(
      `确定要删除该${names[type]}吗？`,
      '提示',
      { type: 'warning' }
    ).then(() => {
      const deleteMap: Record<string, { delete: (id: string | number) => Promise<unknown> }> = {
        equipment: api.equipmentApi,
        calibration: api.calibrationApi,
        maintenance: api.maintenanceApi,
        verification: api.verificationApi
      }

      deleteMap[type].delete(row.id).then(() => {
        ElMessage.success('删除成功')
        loadData(type)
      })
    })
  }

  return {
    eqModal,
    calModal,
    maintModal,
    verifModal,
    detailModal,
    eqEditData,
    verifEditData,
    detailData,
    equipmentDialogTitle,
    openEquipmentModal,
    openVerificationModal,
    viewEquipment,
    editFromDetail,
    viewRecord,
    save,
    del
  }
}
