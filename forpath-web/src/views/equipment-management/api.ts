// 设备管理 API - 统一导出
// 已从 Mock 数据迁移到真实后端 API

export {
  // 基础 CRUD
  getEquipmentList,
  getEquipmentStatistics,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  
  // 校准记录
  getCalibrationList,
  createCalibration,
  deleteCalibration,
  
  // 维护记录
  getMaintenanceList,
  createMaintenance,
  deleteMaintenance,
  
  // 维修记录
  getRepairList,
  createRepair,
  updateRepair,
  deleteRepair,
  
  // 兼容旧代码的对象导出
  equipmentApi,
  calibrationApi,
  maintenanceApi,
  verificationApi,
  alertApi,
} from './api/equipment'
