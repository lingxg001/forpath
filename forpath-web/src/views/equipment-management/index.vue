<template>
  <div class="equipment-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><Tools /></el-icon> 设备管理</h3>
        <p>CNAS-CL02:2023 Clause 6.4 - 设备校准、维护与性能验证</p>
      </div>
      <div>
        <el-button type="info" plain @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增设备
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示 -->
    <div class="mx-4 mt-3">
      <el-alert type="info" :closable="false" class="alert-clause">
        <template #title>
          <div class="d-flex align-items-start">
            <el-icon class="me-2 mt-1"><Collection /></el-icon>
            <div>
              <strong>6.4 设备</strong> 设备应定期校准、维护，确保检测结果的准确性。需建立设备台账、校准计划和维护记录
              <div class="small text-muted mt-1">
                <el-icon class="me-1"><Document /></el-icon>关联文件: 设备管理程序、校准管理程序、维护保养程序
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>

    <div class="p-4">
      <!-- 统计卡片 -->
      <el-row :gutter="12" class="mb-4">
        <el-col :span="4">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statistics.total }}</div>
            <div class="stat-label">设备总数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.normal }}</div>
            <div class="stat-label">正常运行</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.maintenance }}</div>
            <div class="stat-label">维护中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statistics.calibrationDue }}</div>
            <div class="stat-label">校准到期</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-info">
            <div class="stat-value">{{ statistics.calibration }}</div>
            <div class="stat-label">校准中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-secondary">
            <div class="stat-value">{{ statistics.retired }}</div>
            <div class="stat-label">已报废</div>
          </div>
        </el-col>
      </el-row>

      <!-- 功能标签页 -->
      <el-tabs v-model="activeTab" class="nav-tabs-custom" @tab-change="handleTabChange">
        <el-tab-pane name="list">
          <template #label>
            <span><el-icon><List /></el-icon> 设备台账</span>
          </template>
          <!-- 设备台账内容 -->
          <div class="filter-section">
            <el-row :gutter="12" class="mb-3">
              <el-col :span="6">
                <el-input
                  v-model="searchForm.keyword"
                  placeholder="搜索设备名称/型号/编号..."
                  clearable
                  @keyup.enter="searchEquipment"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.status" placeholder="全部状态" clearable @change="searchEquipment">
                  <el-option label="全部状态" value="" />
                  <el-option label="在用" value="IN_USE" />
                  <el-option label="维修" value="MAINTENANCE" />
                  <el-option label="校准" value="CALIBRATION" />
                  <el-option label="报废" value="RETIRED" />
                  <el-option label="闲置" value="STORED" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.category" placeholder="全部分类" clearable @change="searchEquipment">
                  <el-option label="全部分类" value="" />
                  <el-option label="显微镜" value="MICROSCOPE" />
                  <el-option label="组织处理设备" value="PROCESSOR" />
                  <el-option label="包埋设备" value="EMBEDDING" />
                  <el-option label="切片设备" value="MICROTOME" />
                  <el-option label="染色设备" value="STAINER" />
                  <el-option label="封片设备" value="COVERSLIPPER" />
                  <el-option label="免疫组化设备" value="IHC" />
                  <el-option label="分子病理设备" value="MOLECULAR" />
                  <el-option label="成像系统" value="IMAGING" />
                  <el-option label="图像分析系统" value="ANALYZER" />
                  <el-option label="存储设备" value="STORAGE" />
                  <el-option label="其他设备" value="OTHER" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="searchForm.location" placeholder="全部位置" clearable @change="searchEquipment">
                  <el-option label="全部位置" value="" />
                  <el-option label="病理技术室" value="病理技术室" />
                  <el-option label="病理诊断中心" value="病理诊断中心" />
                  <el-option label="免疫组化中心" value="免疫组化中心" />
                  <el-option label="分子病理中心" value="分子病理中心" />
                  <el-option label="细胞病理中心" value="细胞病理中心" />
                </el-select>
              </el-col>
              <el-col :span="6" class="text-end">
                <el-dropdown>
                  <el-button type="primary" plain>
                    <el-icon><Download /></el-icon> 导出
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="exportEquipment">
                        <el-icon><DocumentChecked /></el-icon> 导出设备台账
                      </el-dropdown-item>
                      <el-dropdown-item @click="exportReport">
                        <el-icon><TrendCharts /></el-icon> 导出统计报表
                      </el-dropdown-item>
                      <el-dropdown-item divided @click="downloadTemplate">
                        <el-icon><Download /></el-icon> 下载导入模板
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </el-col>
            </el-row>
          </div>

          <!-- 设备列表 -->
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><List /></el-icon> 设备清单</span>
              <span class="text-muted small">共 {{ pagination.total }} 条记录</span>
            </div>
            <el-table :data="equipmentList" class="table-modern" v-loading="loading">
              <el-table-column prop="asset_code" label="资产编号" min-width="120" />
              <el-table-column prop="name" label="设备名称" min-width="150">
                <template #default="{ row }">
                  <strong>{{ row.name }}</strong>
                </template>
              </el-table-column>
              <el-table-column prop="equipment_category" label="分类" min-width="120">
                <template #default="{ row }">
                  <span class="category-badge">{{ categoryLabels[row.equipment_category] || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="model" label="型号" min-width="120" />
              <el-table-column prop="location" label="位置" min-width="120" />
              <el-table-column prop="responsible_person" label="责任人" min-width="100" />
              <el-table-column prop="status" label="状态" min-width="100">
                <template #default="{ row }">
                  <span :class="['status-badge', `status-${row.status}`]">
                    {{ statusLabels[row.status] }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="nextCalibrationDate" label="下次校准" min-width="120">
                <template #default="{ row }">
                  <span v-if="row.nextCalibrationDate" :class="{ 'text-danger': isCalibrationAlert(row.nextCalibrationDate) }">
                    <el-icon v-if="isCalibrationAlert(row.nextCalibrationDate)"><Warning /></el-icon>
                    {{ row.nextCalibrationDate }}
                  </span>
                  <span v-else>-</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="200">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewEquipmentDetail(row)">查看</el-button>
                  <el-button size="small" type="success" plain @click="openEditModal(row)">编辑</el-button>
                  <el-button size="small" type="danger" plain @click="deleteEquipment(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
            <div class="card-footer">
              <span class="text-muted small">
                显示 {{ pagination.start }} - {{ pagination.end }} 中
              </span>
              <el-pagination
                v-model:current-page="pagination.current"
                v-model:page-size="pagination.size"
                :total="pagination.total"
                layout="prev, pager, next"
                @current-change="handlePageChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- 校准记录 -->
        <el-tab-pane name="calibration">
          <template #label>
            <span><el-icon><ScaleToOriginal /></el-icon> 校准记录</span>
          </template>
          <div class="filter-section">
            <el-row :gutter="12" class="mb-3">
              <el-col :span="6">
                <el-input v-model="calSearch.keyword" placeholder="搜索设备/证书编号" clearable>
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="calSearch.type" placeholder="全部类型" clearable>
                  <el-option label="全部类型" value="" />
                  <el-option label="校准" value="CALIBRATION" />
                  <el-option label="检定" value="VERIFICATION" />
                  <el-option label="内部核查" value="INTERNAL_CHECK" />
                  <el-option label="期间核查" value="PERIODIC_CHECK" />
                </el-select>
              </el-col>
              <el-col :span="4">
                <el-select v-model="calSearch.result" placeholder="全部结果" clearable>
                  <el-option label="全部结果" value="" />
                  <el-option label="合格" value="PASS" />
                  <el-option label="有条件合格" value="CONDITIONAL_PASS" />
                  <el-option label="不合格" value="FAIL" />
                </el-select>
              </el-col>
              <el-col :span="10" class="text-end">
                <el-button type="success" plain @click="exportCalibrations">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
                <el-button type="primary" plain @click="loadCalibrations">
                  <el-icon><RefreshRight /></el-icon> 刷新
                </el-button>
                <el-button type="primary" class="btn-action" @click="openCalibrationModal">
                  <el-icon><Plus /></el-icon> 新增
                </el-button>
              </el-col>
            </el-row>
          </div>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><ScaleToOriginal /></el-icon> 校准记录</span>
            </div>
            <el-table :data="calibrationList" class="table-modern" v-loading="calLoading">
              <el-table-column prop="calibrationCode" label="记录编号" min-width="120" />
              <el-table-column prop="equipmentName" label="设备名称" min-width="150" />
              <el-table-column prop="calibrationType" label="校准类型" min-width="100">
                <template #default="{ row }">
                  {{ calibrationTypeLabels[row.calibrationType] || row.calibrationType }}
                </template>
              </el-table-column>
              <el-table-column prop="calibrationDate" label="校准日期" min-width="120" />
              <el-table-column prop="nextCalibrationDate" label="下次校准" min-width="120" />
              <el-table-column prop="calibrationOrg" label="校准机构" min-width="150" />
              <el-table-column prop="calibrationResult" label="结果" min-width="100">
                <template #default="{ row }">
                  <el-tag :type="getCalibrationResultType(row.calibrationResult)">
                    {{ calibrationResultLabels[row.calibrationResult] || row.calibrationResult }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="150">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewCalibration(row)">查看</el-button>
                  <el-button size="small" type="danger" plain @click="deleteCalibration(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 维护记录 -->
        <el-tab-pane name="maintenance">
          <template #label>
            <span><el-icon><FirstAidKit /></el-icon> 维护记录</span>
          </template>
          <div class="filter-section">
            <el-row :gutter="12" class="mb-3">
              <el-col :span="6">
                <el-input v-model="maintSearch.keyword" placeholder="搜索设备名称/型号" clearable>
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="maintSearch.type" placeholder="全部类型" clearable>
                  <el-option label="全部类型" value="" />
                  <el-option label="日常维护" value="ROUTINE" />
                  <el-option label="预防性维护" value="PREVENTIVE" />
                  <el-option label="故障维修" value="CORRECTIVE" />
                  <el-option label="紧急维修" value="EMERGENCY" />
                </el-select>
              </el-col>
              <el-col :span="14" class="text-end">
                <el-button type="success" plain @click="exportMaintenance">
                  <el-icon><Download /></el-icon> 导出
                </el-button>
                <el-button type="primary" plain @click="loadMaintenance">
                  <el-icon><RefreshRight /></el-icon> 刷新
                </el-button>
                <el-button type="primary" class="btn-action" @click="openMaintenanceModal">
                  <el-icon><Plus /></el-icon> 新增
                </el-button>
              </el-col>
            </el-row>
          </div>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><FirstAidKit /></el-icon> 维护记录</span>
            </div>
            <el-table :data="maintenanceList" class="table-modern" v-loading="maintLoading">
              <el-table-column prop="maintenanceCode" label="记录编号" min-width="120" />
              <el-table-column prop="equipmentName" label="设备名称" min-width="150" />
              <el-table-column prop="maintenanceType" label="维护类型" min-width="100">
                <template #default="{ row }">
                  {{ maintenanceTypeLabels[row.maintenanceType] || row.maintenanceType }}
                </template>
              </el-table-column>
              <el-table-column prop="maintenanceDate" label="维护日期" min-width="120" />
              <el-table-column prop="faultDescription" label="故障描述" min-width="150" show-overflow-tooltip />
              <el-table-column prop="maintenanceResult" label="处理结果" min-width="100">
                <template #default="{ row }">
                  {{ maintenanceResultLabels[row.maintenanceResult] || row.maintenanceResult }}
                </template>
              </el-table-column>
              <el-table-column prop="affectsResults" label="影响检验" min-width="100">
                <template #default="{ row }">
                  <el-tag :type="row.affectsResults ? 'danger' : 'success'">
                    {{ row.affectsResults ? '是' : '否' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="150">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewMaintenance(row)">查看</el-button>
                  <el-button size="small" type="danger" plain @click="deleteMaintenance(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 性能验证 -->
        <el-tab-pane name="verification">
          <template #label>
            <span><el-icon><CircleCheck /></el-icon> 性能验证</span>
          </template>
          <div class="filter-section">
            <el-row :gutter="12" class="mb-3">
              <el-col :span="6">
                <el-input v-model="verifSearch.keyword" placeholder="搜索设备名称/型号" clearable>
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :span="4">
                <el-select v-model="verifSearch.status" placeholder="全部状态" clearable>
                  <el-option label="全部状态" value="" />
                  <el-option label="待审" value="PENDING" />
                  <el-option label="已批" value="APPROVED" />
                  <el-option label="已拒" value="REJECTED" />
                </el-select>
              </el-col>
              <el-col :span="14" class="text-end">
                <el-button type="primary" plain @click="loadVerifications">
                  <el-icon><RefreshRight /></el-icon> 刷新
                </el-button>
                <el-button type="primary" class="btn-action" @click="openVerificationModal">
                  <el-icon><Plus /></el-icon> 新增验证记录
                </el-button>
              </el-col>
            </el-row>
          </div>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><CircleCheck /></el-icon> 性能验证记录</span>
            </div>
            <el-table :data="verificationList" class="table-modern" v-loading="verifLoading">
              <el-table-column prop="recordNo" label="记录编号" min-width="120" />
              <el-table-column prop="equipmentName" label="设备名称" min-width="150" />
              <el-table-column prop="triggerReason" label="触发原因" min-width="120" />
              <el-table-column prop="verificationDate" label="验证日期" min-width="120" />
              <el-table-column prop="result" label="验证结果" min-width="100">
                <template #default="{ row }">
                  <el-tag :type="row.result === 'PASS' ? 'success' : row.result === 'FAIL' ? 'danger' : 'warning'">
                    {{ row.result === 'PASS' ? '通过' : row.result === 'FAIL' ? '失败' : '待定' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="审批状态" min-width="100">
                <template #default="{ row }">
                  <el-tag :type="row.status === 'APPROVED' ? 'success' : row.status === 'PENDING' ? 'warning' : 'danger'">
                    {{ row.status === 'APPROVED' ? '已批准' : row.status === 'PENDING' ? '待审批' : '已拒绝' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" fixed="right" min-width="200">
                <template #default="{ row }">
                  <el-button size="small" type="primary" plain @click="viewVerification(row)">查看</el-button>
                  <el-button size="small" type="warning" plain @click="editVerification(row)">编辑</el-button>
                  <el-button size="small" type="danger" plain @click="deleteVerification(row)">删除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 到期提醒 -->
        <el-tab-pane name="alert">
          <template #label>
            <span>
              <el-icon><Bell /></el-icon> 到期提醒
              <el-badge v-if="alertCount > 0" :value="alertCount" class="ms-1" type="danger" />
            </span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <span><el-icon><Bell /></el-icon> 设备到期提醒</span>
            </div>
            <div class="card-body">
              <div v-if="alertList.length === 0" class="text-center text-muted py-4">
                暂无提醒
              </div>
              <div v-else>
                <el-timeline>
                  <el-timeline-item
                    v-for="alert in alertList"
                    :key="alert.id"
                    :type="alert.type === 'CALIBRATION' ? 'danger' : 'warning'"
                    :icon="alert.type === 'CALIBRATION' ? ScaleToOriginal : FirstAidKit"
                  >
                    <div class="alert-item">
                      <h5>{{ alert.equipmentName }} ({{ alert.equipmentCode }})</h5>
                      <p>到期日期: {{ alert.dueDate }} (剩余 {{ alert.daysRemaining }} 天)</p>
                      <el-tag :type="alert.type === 'CALIBRATION' ? 'danger' : 'warning'">
                        {{ alert.type === 'CALIBRATION' ? '校准到期' : '维护到期' }}
                      </el-tag>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑设备弹窗 -->
    <el-dialog
      v-model="equipmentModal.visible"
      :title="equipmentModal.title"
      width="800px"
      destroy-on-close
    >
      <el-form ref="equipmentFormRef" :model="equipmentForm" :rules="equipmentRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备名称" prop="name">
              <el-input v-model="equipmentForm.name" placeholder="请输入设备名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="资产编号">
              <el-input v-model="equipmentForm.asset_code" placeholder="如：PATH-EQ-001" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="设备分类">
              <el-select v-model="equipmentForm.equipment_category" placeholder="请选择" style="width: 100%">
                <el-option label="显微镜" value="MICROSCOPE" />
                <el-option label="组织处理设备" value="PROCESSOR" />
                <el-option label="包埋设备" value="EMBEDDING" />
                <el-option label="切片设备" value="MICROTOME" />
                <el-option label="染色设备" value="STAINER" />
                <el-option label="封片设备" value="COVERSLIPPER" />
                <el-option label="免疫组化设备" value="IHC" />
                <el-option label="分子病理设备" value="MOLECULAR" />
                <el-option label="成像系统" value="IMAGING" />
                <el-option label="图像分析系统" value="ANALYZER" />
                <el-option label="存储设备" value="STORAGE" />
                <el-option label="其他设备" value="OTHER" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="型号">
              <el-input v-model="equipmentForm.model" placeholder="请输入型号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="制造商">
              <el-input v-model="equipmentForm.manufacturer" placeholder="请输入制造商" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="序列号">
              <el-input v-model="equipmentForm.serial_number" placeholder="请输入序列号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="安装位置">
              <el-input v-model="equipmentForm.location" placeholder="如：病理技术室" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="所属科室">
              <el-input v-model="equipmentForm.department" placeholder="如：病理中心" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="责任人">
              <el-input v-model="equipmentForm.responsible_person" placeholder="责任人姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="设备状态">
              <el-select v-model="equipmentForm.status" placeholder="请选择" style="width: 100%">
                <el-option label="在用" value="IN_USE" />
                <el-option label="维修" value="MAINTENANCE" />
                <el-option label="校准" value="CALIBRATION" />
                <el-option label="闲置" value="STORED" />
                <el-option label="报废" value="RETIRED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="采购日期">
              <el-date-picker v-model="equipmentForm.purchase_date" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="安装日期">
              <el-date-picker v-model="equipmentForm.installation_date" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="保修到期">
              <el-date-picker v-model="equipmentForm.warranty_expiry" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="校准周期(月)">
              <el-input-number v-model="equipmentForm.calibration_cycle" :min="1" :max="60" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维护周期(月)">
              <el-input-number v-model="equipmentForm.maintenance_cycle" :min="1" :max="60" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="技术参数">
              <el-input v-model="equipmentForm.technical_params" type="textarea" :rows="2" placeholder="请输入技术参数" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="应用范围">
              <el-input v-model="equipmentForm.application_scope" type="textarea" :rows="2" placeholder="请输入应用范围" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="equipmentForm.remarks" type="textarea" :rows="2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="equipmentModal.visible = false">取消</el-button>
        <el-button type="primary" class="btn-action" @click="saveEquipment">保存</el-button>
      </template>
    </el-dialog>

    <!-- 校准记录弹窗 -->
    <el-dialog
      v-model="calibrationModal.visible"
      title="新增校准记录"
      width="700px"
      destroy-on-close
    >
      <el-form ref="calibrationFormRef" :model="calibrationForm" :rules="calibrationRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="选择设备" prop="equipmentId">
              <el-select v-model="calibrationForm.equipmentId" placeholder="请选择设备" style="width: 100%">
                <el-option
                  v-for="item in inUseEquipmentList"
                  :key="item.id"
                  :label="`${item.name} (${item.model || '无型号'})`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="校准类型" prop="calibrationType">
              <el-select v-model="calibrationForm.calibrationType" placeholder="请选择" style="width: 100%">
                <el-option label="校准" value="CALIBRATION" />
                <el-option label="检定" value="VERIFICATION" />
                <el-option label="内部核查" value="INTERNAL_CHECK" />
                <el-option label="期间核查" value="PERIODIC_CHECK" />
                <el-option label="修复后验证" value="REPAIR_VERIFICATION" />
                <el-option label="验收校准" value="ACCEPTANCE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="校准日期" prop="calibrationDate">
              <el-date-picker v-model="calibrationForm.calibrationDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="下次校准">
              <el-date-picker v-model="calibrationForm.nextCalibrationDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="校准机构">
              <el-input v-model="calibrationForm.calibrationOrg" placeholder="如：XX计量测试中心" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="证书编号">
              <el-input v-model="calibrationForm.certificateNo" placeholder="请输入证书编号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="校准结果" prop="calibrationResult">
              <el-select v-model="calibrationForm.calibrationResult" placeholder="请选择" style="width: 100%" @change="handleCalibrationResultChange">
                <el-option label="合格" value="PASS" />
                <el-option label="有条件合格" value="CONDITIONAL_PASS" />
                <el-option label="不合格" value="FAIL" />
                <el-option label="不适用" value="NOT_APPLICABLE" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="校准费用">
              <el-input-number v-model="calibrationForm.calibrationCost" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="校准结论">
              <el-input v-model="calibrationForm.calibrationConclusion" type="textarea" :rows="2" placeholder="请输入校准结论" />
            </el-form-item>
          </el-col>
          <el-col v-if="calibrationForm.calibrationResult === 'FAIL'" :span="24">
            <el-form-item label="不合格处理">
              <el-input v-model="calibrationForm.nonConformanceAction" type="textarea" :rows="2" placeholder="请输入不合格处理措施" />
            </el-form-item>
            <el-col :span="24">
              <el-checkbox v-model="calibrationForm.affectsPreviousResults">影响既往检验结果，需追溯</el-checkbox>
            </el-col>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="calibrationModal.visible = false">取消</el-button>
        <el-button type="primary" class="btn-action" @click="saveCalibration">保存</el-button>
      </template>
    </el-dialog>

    <!-- 维护记录弹窗 -->
    <el-dialog
      v-model="maintenanceModal.visible"
      title="新增维护记录"
      width="700px"
      destroy-on-close
    >
      <el-form ref="maintenanceFormRef" :model="maintenanceForm" :rules="maintenanceRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="选择设备" prop="equipmentId">
              <el-select v-model="maintenanceForm.equipmentId" placeholder="请选择设备" style="width: 100%">
                <el-option
                  v-for="item in inUseEquipmentList"
                  :key="item.id"
                  :label="`${item.name} (${item.model || '无型号'})`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维护类型" prop="maintenanceType">
              <el-select v-model="maintenanceForm.maintenanceType" placeholder="请选择" style="width: 100%" @change="handleMaintenanceTypeChange">
                <el-option label="日常维护" value="ROUTINE" />
                <el-option label="预防性维护" value="PREVENTIVE" />
                <el-option label="故障维修" value="CORRECTIVE" />
                <el-option label="紧急维修" value="EMERGENCY" />
                <el-option label="升级改造" value="UPGRADE" />
                <el-option label="移机" value="RELOCATION" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维护日期" prop="maintenanceDate">
              <el-date-picker v-model="maintenanceForm.maintenanceDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="服务商">
              <el-input v-model="maintenanceForm.serviceProvider" placeholder="如：厂家工程师" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="故障描述">
              <el-input v-model="maintenanceForm.faultDescription" type="textarea" :rows="2" placeholder="请输入故障描述" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="维护措施">
              <el-input v-model="maintenanceForm.maintenanceMeasures" type="textarea" :rows="2" placeholder="请输入维护措施" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="更换配件">
              <el-input v-model="maintenanceForm.partsReplaced" placeholder="请输入更换配件" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维护结果" prop="maintenanceResult">
              <el-select v-model="maintenanceForm.maintenanceResult" placeholder="请选择" style="width: 100%">
                <el-option label="已完成" value="COMPLETED" />
                <el-option label="待配件" value="PENDING_PARTS" />
                <el-option label="待外修" value="PENDING_EXTERNAL" />
                <el-option label="无法修复" value="UNREPAIRABLE" />
                <el-option label="已报废" value="DECOMMISSIONED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="停机时长(小时)">
              <el-input-number v-model="maintenanceForm.downtimeHours" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="维护费用">
              <el-input-number v-model="maintenanceForm.maintenanceCost" :precision="2" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item>
              <el-checkbox v-model="maintenanceForm.affectsResults">影响检验结果，需验证</el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="maintenanceModal.visible = false">取消</el-button>
        <el-button type="primary" class="btn-action" @click="saveMaintenance">保存</el-button>
      </template>
    </el-dialog>

    <!-- 设备详情弹窗 -->
    <el-dialog v-model="detailModal.visible" title="设备详情" width="900px" destroy-on-close>
      <el-row :gutter="20">
        <el-col :span="12">
          <h6 class="text-primary mb-3">基本信息</h6>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="设备名称">{{ detailModal.data.name || '-' }}</el-descriptions-item>
            <el-descriptions-item label="资产编号">{{ detailModal.data.asset_code || '-' }}</el-descriptions-item>
            <el-descriptions-item label="分类">{{ categoryLabels[detailModal.data.equipment_category] || '-' }}</el-descriptions-item>
            <el-descriptions-item label="型号">{{ detailModal.data.model || '-' }}</el-descriptions-item>
            <el-descriptions-item label="制造商">{{ detailModal.data.manufacturer || '-' }}</el-descriptions-item>
            <el-descriptions-item label="序列号">{{ detailModal.data.serial_number || '-' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <span :class="['status-badge', `status-${detailModal.data.status}`]">
                {{ statusLabels[detailModal.data.status] }}
              </span>
            </el-descriptions-item>
          </el-descriptions>
        </el-col>
        <el-col :span="12">
          <h6 class="text-primary mb-3">管理信息</h6>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="安装位置">{{ detailModal.data.location || '-' }}</el-descriptions-item>
            <el-descriptions-item label="所属科室">{{ detailModal.data.department || '-' }}</el-descriptions-item>
            <el-descriptions-item label="责任人">{{ detailModal.data.responsible_person || '-' }}</el-descriptions-item>
            <el-descriptions-item label="采购日期">{{ detailModal.data.purchase_date || '-' }}</el-descriptions-item>
            <el-descriptions-item label="安装日期">{{ detailModal.data.installation_date || '-' }}</el-descriptions-item>
            <el-descriptions-item label="保修到期">{{ detailModal.data.warranty_expiry || '-' }}</el-descriptions-item>
            <el-descriptions-item label="下次校准">{{ detailModal.data.nextCalibrationDate || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-col>
      </el-row>
      <el-divider />
      <el-row>
        <el-col :span="24">
          <h6 class="text-primary mb-3">技术参数</h6>
          <p class="text-muted">{{ detailModal.data.technical_params || '-' }}</p>
        </el-col>
        <el-col :span="24" class="mt-3">
          <h6 class="text-primary mb-3">应用范围</h6>
          <p class="text-muted">{{ detailModal.data.application_scope || '-' }}</p>
        </el-col>
      </el-row>
      <template #footer>
        <el-button @click="detailModal.visible = false">关闭</el-button>
        <el-button type="primary" @click="editCurrentEquipment">
          <el-icon><Edit /></el-icon> 编辑
        </el-button>
      </template>
    </el-dialog>

    <!-- 验证记录弹窗 -->
    <el-dialog
      v-model="verificationModal.visible"
      :title="verificationModal.title"
      width="600px"
      destroy-on-close
    >
      <el-form ref="verificationFormRef" :model="verificationForm" :rules="verificationRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="设备" prop="equipmentId">
              <el-select v-model="verificationForm.equipmentId" placeholder="请选择设备" style="width: 100%">
                <el-option
                  v-for="item in inUseEquipmentList"
                  :key="item.id"
                  :label="`${item.name} (${item.model || '无型号'})`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证日期" prop="verificationDate">
              <el-date-picker v-model="verificationForm.verificationDate" type="date" placeholder="请选择" style="width: 100%" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="触发原因" prop="triggerReason">
              <el-select v-model="verificationForm.triggerReason" placeholder="请选择" style="width: 100%">
                <el-option label="新设备验收" value="新设备验收" />
                <el-option label="定期验证" value="定期验证" />
                <el-option label="维修后验证" value="维修后验证" />
                <el-option label="搬迁后验证" value="搬迁后验证" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验证结果">
              <el-select v-model="verificationForm.result" placeholder="请选择" style="width: 100%">
                <el-option label="通过" value="PASS" />
                <el-option label="失败" value="FAIL" />
                <el-option label="待定" value="PENDING" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="verificationForm.remarks" type="textarea" :rows="3" placeholder="输入验证备注..." />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="verificationModal.visible = false">取消</el-button>
        <el-button type="primary" @click="saveVerification">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { Tools, ArrowLeft, Plus, List, Search, Download, DocumentChecked, TrendCharts, Edit, ScaleToOriginal, FirstAidKit } from '@element-plus/icons-vue'

// ==================== 常量定义 ====================
const statusLabels: Record<string, string> = {
  'IN_USE': '在用',
  'MAINTENANCE': '维修中',
  'CALIBRATION': '校准中',
  'RETIRED': '报废',
  'STORED': '闲置'
}

const categoryLabels: Record<string, string> = {
  'MICROSCOPE': '显微镜',
  'PROCESSOR': '组织处理设备',
  'EMBEDDING': '包埋设备',
  'MICROTOME': '切片设备',
  'STAINER': '染色设备',
  'COVERSLIPPER': '封片设备',
  'IHC': '免疫组化设备',
  'MOLECULAR': '分子病理设备',
  'IMAGING': '成像系统',
  'ANALYZER': '图像分析系统',
  'STORAGE': '存储设备',
  'OTHER': '其他设备'
}

const calibrationTypeLabels: Record<string, string> = {
  'CALIBRATION': '校准',
  'VERIFICATION': '检定',
  'INTERNAL_CHECK': '内部核查',
  'PERIODIC_CHECK': '期间核查',
  'REPAIR_VERIFICATION': '修复后验证',
  'ACCEPTANCE': '验收校准'
}

const calibrationResultLabels: Record<string, string> = {
  'PASS': '合格',
  'CONDITIONAL_PASS': '有条件合格',
  'FAIL': '不合格',
  'NOT_APPLICABLE': '不适用'
}

const maintenanceTypeLabels: Record<string, string> = {
  'ROUTINE': '日常维护',
  'PREVENTIVE': '预防性维护',
  'CORRECTIVE': '故障维修',
  'EMERGENCY': '紧急维修',
  'UPGRADE': '升级改造',
  'RELOCATION': '移机'
}

const maintenanceResultLabels: Record<string, string> = {
  'COMPLETED': '已完成',
  'PENDING_PARTS': '待配件',
  'PENDING_EXTERNAL': '待外修',
  'UNREPAIRABLE': '无法修复',
  'DECOMMISSIONED': '已报废'
}

// ==================== 响应式数据 ====================
const activeTab = ref('list')
const loading = ref(false)
const calLoading = ref(false)
const maintLoading = ref(false)
const verifLoading = ref(false)

// 统计数据
const statistics = reactive({
  total: 0,
  normal: 0,
  maintenance: 0,
  calibration: 0,
  retired: 0,
  calibrationDue: 0
})

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
  category: '',
  location: ''
})

const calSearch = reactive({
  keyword: '',
  type: '',
  result: ''
})

const maintSearch = reactive({
  keyword: '',
  type: ''
})

const verifSearch = reactive({
  keyword: '',
  status: ''
})

// 分页
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0,
  start: 0,
  end: 0
})

// 数据列表
const equipmentList = ref<any[]>([])
const calibrationList = ref<any[]>([])
const maintenanceList = ref<any[]>([])
const verificationList = ref<any[]>([])
const alertList = ref<any[]>([])
const alertCount = computed(() => alertList.value.length)

// 在用设备列表（用于下拉选择）
const inUseEquipmentList = computed(() => {
  return equipmentList.value.filter(e => e.status === 'IN_USE')
})

// ==================== 弹窗数据 ====================
const equipmentModal = reactive({
  visible: false,
  title: '新增设备',
  isEdit: false,
  currentId: null as number | null
})

const equipmentForm = reactive({
  name: '',
  asset_code: '',
  equipment_category: '',
  model: '',
  manufacturer: '',
  serial_number: '',
  location: '',
  department: '',
  responsible_person: '',
  status: 'IN_USE',
  purchase_date: '',
  installation_date: '',
  warranty_expiry: '',
  calibration_cycle: 12,
  maintenance_cycle: 6,
  technical_params: '',
  application_scope: '',
  remarks: ''
})

const equipmentFormRef = ref<FormInstance>()
const equipmentRules: FormRules = {
  name: [{ required: true, message: '请输入设备名称', trigger: 'blur' }]
}

const calibrationModal = reactive({
  visible: false
})

const calibrationForm = reactive({
  equipmentId: null as number | null,
  calibrationType: 'CALIBRATION',
  calibrationDate: '',
  nextCalibrationDate: '',
  calibrationOrg: '',
  certificateNo: '',
  calibrationResult: 'PASS',
  calibrationCost: 0,
  calibrationConclusion: '',
  nonConformanceAction: '',
  affectsPreviousResults: false
})

const calibrationFormRef = ref<FormInstance>()
const calibrationRules: FormRules = {
  equipmentId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  calibrationType: [{ required: true, message: '请选择校准类型', trigger: 'change' }],
  calibrationDate: [{ required: true, message: '请选择校准日期', trigger: 'change' }],
  calibrationResult: [{ required: true, message: '请选择校准结果', trigger: 'change' }]
}

const maintenanceModal = reactive({
  visible: false
})

const maintenanceForm = reactive({
  equipmentId: null as number | null,
  maintenanceType: 'ROUTINE',
  maintenanceDate: '',
  serviceProvider: '',
  faultDescription: '',
  maintenanceMeasures: '',
  partsReplaced: '',
  maintenanceResult: 'COMPLETED',
  downtimeHours: 0,
  maintenanceCost: 0,
  affectsResults: false
})

const maintenanceFormRef = ref<FormInstance>()
const maintenanceRules: FormRules = {
  equipmentId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  maintenanceType: [{ required: true, message: '请选择维护类型', trigger: 'change' }],
  maintenanceDate: [{ required: true, message: '请选择维护日期', trigger: 'change' }],
  maintenanceResult: [{ required: true, message: '请选择维护结果', trigger: 'change' }]
}

const verificationModal = reactive({
  visible: false,
  title: '新增验证记录'
})

const verificationForm = reactive({
  id: null as number | null,
  equipmentId: null as number | null,
  verificationDate: '',
  triggerReason: '',
  result: 'PASS',
  remarks: ''
})

const verificationFormRef = ref<FormInstance>()
const verificationRules: FormRules = {
  equipmentId: [{ required: true, message: '请选择设备', trigger: 'change' }],
  verificationDate: [{ required: true, message: '请选择验证日期', trigger: 'change' }],
  triggerReason: [{ required: true, message: '请选择触发原因', trigger: 'change' }]
}

const detailModal = reactive({
  visible: false,
  data: {} as any
})

// ==================== 方法 ====================

// 检查校准是否即将到期
const isCalibrationAlert = (nextCalDate: string) => {
  if (!nextCalDate) return false
  const nextCal = new Date(nextCalDate).getTime()
  const now = Date.now()
  const thirtyDays = 30 * 24 * 60 * 60 * 1000
  return nextCal <= now + thirtyDays
}

// 获取校准结果标签类型
const getCalibrationResultType = (result: string) => {
  switch (result) {
    case 'PASS': return 'success'
    case 'CONDITIONAL_PASS': return 'warning'
    case 'FAIL': return 'danger'
    default: return 'info'
  }
}

// 加载设备列表
const loadEquipmentList = async () => {
  loading.value = true
  try {
    // 从 localStorage 获取数据
    const stored = localStorage.getItem('mockEquipment')
    let list = stored ? JSON.parse(stored) : []
    
    // 过滤
    if (searchForm.keyword) {
      list = list.filter((e: any) => 
        (e.name && e.name.includes(searchForm.keyword)) || 
        (e.asset_code && e.asset_code.includes(searchForm.keyword))
      )
    }
    if (searchForm.status) {
      list = list.filter((e: any) => e.status === searchForm.status)
    }
    if (searchForm.category) {
      list = list.filter((e: any) => e.equipment_category === searchForm.category)
    }
    if (searchForm.location) {
      list = list.filter((e: any) => e.location && e.location.includes(searchForm.location))
    }
    
    equipmentList.value = list
    pagination.total = list.length
    pagination.start = list.length > 0 ? 1 : 0
    pagination.end = list.length
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStatistics = () => {
  const stored = localStorage.getItem('mockEquipment')
  const list = stored ? JSON.parse(stored) : []
  
  statistics.total = list.length
  statistics.normal = list.filter((e: any) => e.status === 'IN_USE').length
  statistics.maintenance = list.filter((e: any) => e.status === 'MAINTENANCE').length
  statistics.calibration = list.filter((e: any) => e.status === 'CALIBRATION').length
  statistics.retired = list.filter((e: any) => e.status === 'RETIRED').length
  
  // 校准到期统计（30天内）
  statistics.calibrationDue = list.filter((e: any) => {
    const nextCal = e.nextCalibrationDate
    return nextCal && new Date(nextCal) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  }).length
}

// 加载校准记录
const loadCalibrations = () => {
  calLoading.value = true
  const stored = localStorage.getItem('mockCalibrations')
  let list = stored ? JSON.parse(stored) : []
  
  // 过滤
  if (calSearch.keyword) {
    list = list.filter((c: any) => 
      c.equipmentName?.includes(calSearch.keyword) || 
      c.certificateNo?.includes(calSearch.keyword)
    )
  }
  if (calSearch.type) {
    list = list.filter((c: any) => c.calibrationType === calSearch.type)
  }
  if (calSearch.result) {
    list = list.filter((c: any) => c.calibrationResult === calSearch.result)
  }
  
  calibrationList.value = list
  calLoading.value = false
}

// 加载维护记录
const loadMaintenance = () => {
  maintLoading.value = true
  const stored = localStorage.getItem('mockMaintenance')
  let list = stored ? JSON.parse(stored) : []
  
  // 过滤
  if (maintSearch.keyword) {
    list = list.filter((m: any) => 
      m.equipmentName?.includes(maintSearch.keyword)
    )
  }
  if (maintSearch.type) {
    list = list.filter((m: any) => m.maintenanceType === maintSearch.type)
  }
  
  maintenanceList.value = list
  maintLoading.value = false
}

// 加载验证记录
const loadVerifications = () => {
  verifLoading.value = true
  const stored = localStorage.getItem('mockVerifications')
  let list = stored ? JSON.parse(stored) : []
  
  // 如果没有数据，初始化默认数据
  if (list.length === 0) {
    list = [
      { id: 1, recordNo: 'VER-2024-001', equipmentId: 1, equipmentName: '五人共览显微镜', triggerReason: '新设备验收', verificationDate: '2024-03-15', result: 'PASS', status: 'APPROVED', verifier: '张主任', approver: '李副主任', remarks: '设备性能符合要求' },
      { id: 2, recordNo: 'VER-2024-002', equipmentId: 2, equipmentName: '轮转式切片机', triggerReason: '定期验证', verificationDate: '2024-03-20', result: 'PASS', status: 'APPROVED', verifier: '王技师', approver: '张主任', remarks: '切片厚度精度达标' },
      { id: 3, recordNo: 'VER-2024-003', equipmentId: 3, equipmentName: '全自动组织脱水机', triggerReason: '维修后验证', verificationDate: '2024-03-25', result: 'PENDING', status: 'PENDING', verifier: null, approver: null, remarks: null }
    ]
    localStorage.setItem('mockVerifications', JSON.stringify(list))
  }
  
  // 过滤
  if (verifSearch.keyword) {
    list = list.filter((v: any) => 
      v.equipmentName?.includes(verifSearch.keyword) || 
      v.recordNo?.includes(verifSearch.keyword)
    )
  }
  if (verifSearch.status) {
    list = list.filter((v: any) => v.status === verifSearch.status)
  }
  
  verificationList.value = list
  verifLoading.value = false
}

// 加载到期提醒
const loadAlerts = () => {
  // 模拟数据
  alertList.value = [
    { id: 1, type: 'CALIBRATION', equipmentName: '轮转式切片机', equipmentCode: 'PATH-EQ-002', dueDate: '2025-08-20', daysRemaining: 15 },
    { id: 2, type: 'MAINTENANCE', equipmentName: '五人共览显微镜', equipmentCode: 'PATH-EQ-003', dueDate: '2025-04-10', daysRemaining: 5 }
  ]
}

// 搜索设备
const searchEquipment = () => {
  pagination.current = 1
  loadEquipmentList()
}

// 分页变化
const handlePageChange = (page: number) => {
  pagination.current = page
  loadEquipmentList()
}

// Tab切换
const handleTabChange = (tab: string) => {
  switch (tab) {
    case 'calibration':
      loadCalibrations()
      break
    case 'maintenance':
      loadMaintenance()
      break
    case 'verification':
      loadVerifications()
      break
    case 'alert':
      loadAlerts()
      break
  }
}

// 打开新增设备弹窗
const openAddModal = () => {
  equipmentModal.title = '新增设备'
  equipmentModal.isEdit = false
  equipmentModal.currentId = null
  
  // 重置表单
  Object.assign(equipmentForm, {
    name: '',
    asset_code: '',
    equipment_category: '',
    model: '',
    manufacturer: '',
    serial_number: '',
    location: '',
    department: '',
    responsible_person: '',
    status: 'IN_USE',
    purchase_date: '',
    installation_date: '',
    warranty_expiry: '',
    calibration_cycle: 12,
    maintenance_cycle: 6,
    technical_params: '',
    application_scope: '',
    remarks: ''
  })
  
  equipmentModal.visible = true
}

// 打开编辑设备弹窗
const openEditModal = (row: any) => {
  equipmentModal.title = '编辑设备'
  equipmentModal.isEdit = true
  equipmentModal.currentId = row.id
  
  Object.assign(equipmentForm, {
    name: row.name || '',
    asset_code: row.asset_code || '',
    equipment_category: row.equipment_category || '',
    model: row.model || '',
    manufacturer: row.manufacturer || '',
    serial_number: row.serial_number || '',
    location: row.location || '',
    department: row.department || '',
    responsible_person: row.responsible_person || '',
    status: row.status || 'IN_USE',
    purchase_date: row.purchase_date || '',
    installation_date: row.installation_date || '',
    warranty_expiry: row.warranty_expiry || '',
    calibration_cycle: row.calibration_cycle || 12,
    maintenance_cycle: row.maintenance_cycle || 6,
    technical_params: row.technical_params || '',
    application_scope: row.application_scope || '',
    remarks: row.remarks || ''
  })
  
  equipmentModal.visible = true
}

// 保存设备
const saveEquipment = async () => {
  if (!equipmentFormRef.value) return
  
  await equipmentFormRef.value.validate((valid) => {
    if (!valid) return
    
    const stored = localStorage.getItem('mockEquipment')
    let list = stored ? JSON.parse(stored) : []
    
    if (equipmentModal.isEdit && equipmentModal.currentId) {
      // 更新
      const index = list.findIndex((e: any) => e.id === equipmentModal.currentId)
      if (index !== -1) {
        list[index] = {
          ...list[index],
          ...equipmentForm,
          id: equipmentModal.currentId
        }
      }
      ElMessage.success('设备更新成功')
    } else {
      // 新增
      const newId = Math.max(...list.map((e: any) => e.id), 0) + 1
      list.push({
        ...equipmentForm,
        id: newId
      })
      ElMessage.success('设备创建成功')
    }
    
    localStorage.setItem('mockEquipment', JSON.stringify(list))
    equipmentModal.visible = false
    loadEquipmentList()
    loadStatistics()
  })
}

// 删除设备
const deleteEquipment = (row: any) => {
  ElMessageBox.confirm('确定要删除该设备吗？此操作不可恢复！', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const stored = localStorage.getItem('mockEquipment')
    let list = stored ? JSON.parse(stored) : []
    list = list.filter((e: any) => e.id !== row.id)
    localStorage.setItem('mockEquipment', JSON.stringify(list))
    ElMessage.success('设备删除成功')
    loadEquipmentList()
    loadStatistics()
  }).catch(() => {})
}

// 查看设备详情
const viewEquipmentDetail = (row: any) => {
  detailModal.data = row
  detailModal.visible = true
}

// 编辑当前设备
const editCurrentEquipment = () => {
  detailModal.visible = false
  openEditModal(detailModal.data)
}

// 打开校准记录弹窗
const openCalibrationModal = () => {
  Object.assign(calibrationForm, {
    equipmentId: null,
    calibrationType: 'CALIBRATION',
    calibrationDate: '',
    nextCalibrationDate: '',
    calibrationOrg: '',
    certificateNo: '',
    calibrationResult: 'PASS',
    calibrationCost: 0,
    calibrationConclusion: '',
    nonConformanceAction: '',
    affectsPreviousResults: false
  })
  calibrationModal.visible = true
}

// 校准结果变化
const handleCalibrationResultChange = (val: string) => {
  if (val !== 'FAIL') {
    calibrationForm.nonConformanceAction = ''
    calibrationForm.affectsPreviousResults = false
  }
}

// 保存校准记录
const saveCalibration = async () => {
  if (!calibrationFormRef.value) return
  
  await calibrationFormRef.value.validate((valid) => {
    if (!valid) return
    
    const stored = localStorage.getItem('mockCalibrations')
    let list = stored ? JSON.parse(stored) : []
    
    const equipment = equipmentList.value.find(e => e.id === calibrationForm.equipmentId)
    
    const newCalibration = {
      ...calibrationForm,
      id: list.length + 1,
      calibrationCode: 'CAL-' + new Date().getFullYear() + '-' + String(list.length + 1).padStart(3, '0'),
      equipmentName: equipment?.name || ''
    }
    
    list.push(newCalibration)
    localStorage.setItem('mockCalibrations', JSON.stringify(list))
    
    ElMessage.success('校准记录保存成功')
    calibrationModal.visible = false
    loadCalibrations()
  })
}

// 查看校准记录
const viewCalibration = (row: any) => {
  ElMessageBox.alert(`
    记录编号：${row.calibrationCode}
    设备：${row.equipmentName}
    校准类型：${calibrationTypeLabels[row.calibrationType] || row.calibrationType}
    校准日期：${row.calibrationDate}
    下次校准：${row.nextCalibrationDate || '-'}
    校准机构：${row.calibrationOrg || '-'}
    证书编号：${row.certificateNo || '-'}
    结果：${calibrationResultLabels[row.calibrationResult] || row.calibrationResult}
    费用：${row.calibrationCost || 0} 元
    结论：${row.calibrationConclusion || '-'}
  `, '校准记录详情')
}

// 删除校准记录
const deleteCalibration = (row: any) => {
  ElMessageBox.confirm('确定要删除该校准记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const stored = localStorage.getItem('mockCalibrations')
    let list = stored ? JSON.parse(stored) : []
    list = list.filter((c: any) => c.id !== row.id)
    localStorage.setItem('mockCalibrations', JSON.stringify(list))
    ElMessage.success('删除成功')
    loadCalibrations()
  }).catch(() => {})
}

// 打开维护记录弹窗
const openMaintenanceModal = () => {
  Object.assign(maintenanceForm, {
    equipmentId: null,
    maintenanceType: 'ROUTINE',
    maintenanceDate: '',
    serviceProvider: '',
    faultDescription: '',
    maintenanceMeasures: '',
    partsReplaced: '',
    maintenanceResult: 'COMPLETED',
    downtimeHours: 0,
    maintenanceCost: 0,
    affectsResults: false
  })
  maintenanceModal.visible = true
}

// 维护类型变化
const handleMaintenanceTypeChange = (val: string) => {
  maintenanceForm.affectsResults = ['CORRECTIVE', 'EMERGENCY'].includes(val)
}

// 保存维护记录
const saveMaintenance = async () => {
  if (!maintenanceFormRef.value) return
  
  await maintenanceFormRef.value.validate((valid) => {
    if (!valid) return
    
    const stored = localStorage.getItem('mockMaintenance')
    let list = stored ? JSON.parse(stored) : []
    
    const equipment = equipmentList.value.find(e => e.id === maintenanceForm.equipmentId)
    
    const newMaintenance = {
      ...maintenanceForm,
      id: list.length + 1,
      maintenanceCode: 'MNT-' + new Date().getFullYear() + '-' + String(list.length + 1).padStart(3, '0'),
      equipmentName: equipment?.name || ''
    }
    
    list.push(newMaintenance)
    localStorage.setItem('mockMaintenance', JSON.stringify(list))
    
    ElMessage.success('维护记录保存成功')
    maintenanceModal.visible = false
    loadMaintenance()
  })
}

// 查看维护记录
const viewMaintenance = (row: any) => {
  ElMessageBox.alert(`
    记录编号：${row.maintenanceCode}
    设备：${row.equipmentName}
    维护类型：${maintenanceTypeLabels[row.maintenanceType] || row.maintenanceType}
    维护日期：${row.maintenanceDate}
    服务商：${row.serviceProvider || '-'}
    故障描述：${row.faultDescription || '-'}
    维护措施：${row.maintenanceMeasures || '-'}
    更换配件：${row.partsReplaced || '-'}
    结果：${maintenanceResultLabels[row.maintenanceResult] || row.maintenanceResult}
    停机时长：${row.downtimeHours || 0} 小时
    费用：${row.maintenanceCost || 0} 元
    影响检验：${row.affectsResults ? '是' : '否'}
  `, '维护记录详情')
}

// 删除维护记录
const deleteMaintenance = (row: any) => {
  ElMessageBox.confirm('确定要删除该维护记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const stored = localStorage.getItem('mockMaintenance')
    let list = stored ? JSON.parse(stored) : []
    list = list.filter((m: any) => m.id !== row.id)
    localStorage.setItem('mockMaintenance', JSON.stringify(list))
    ElMessage.success('删除成功')
    loadMaintenance()
  }).catch(() => {})
}

// 打开验证记录弹窗
const openVerificationModal = () => {
  verificationModal.title = '新增验证记录'
  Object.assign(verificationForm, {
    id: null,
    equipmentId: null,
    verificationDate: new Date().toISOString().split('T')[0],
    triggerReason: '',
    result: 'PASS',
    remarks: ''
  })
  verificationModal.visible = true
}

// 保存验证记录
const saveVerification = async () => {
  if (!verificationFormRef.value) return
  
  await verificationFormRef.value.validate((valid) => {
    if (!valid) return
    
    const stored = localStorage.getItem('mockVerifications')
    let list = stored ? JSON.parse(stored) : []
    
    const equipment = equipmentList.value.find(e => e.id === verificationForm.equipmentId)
    
    if (verificationForm.id) {
      // 更新
      const index = list.findIndex((v: any) => v.id === verificationForm.id)
      if (index !== -1) {
        list[index] = {
          ...list[index],
          ...verificationForm,
          equipmentName: equipment?.name || list[index].equipmentName
        }
      }
      ElMessage.success('验证记录更新成功')
    } else {
      // 新增
      const newId = list.length > 0 ? Math.max(...list.map((v: any) => v.id)) + 1 : 1
      const recordNo = 'VER-' + new Date().getFullYear() + '-' + String(newId).padStart(3, '0')
      
      list.push({
        ...verificationForm,
        id: newId,
        recordNo,
        equipmentName: equipment?.name || '',
        status: 'PENDING',
        verifier: '当前用户',
        approver: null
      })
      ElMessage.success('验证记录创建成功')
    }
    
    localStorage.setItem('mockVerifications', JSON.stringify(list))
    verificationModal.visible = false
    loadVerifications()
  })
}

// 查看验证记录
const viewVerification = (row: any) => {
  ElMessageBox.alert(`
    记录编号：${row.recordNo}
    设备：${row.equipmentName}
    触发原因：${row.triggerReason}
    验证日期：${row.verificationDate}
    结果：${row.result === 'PASS' ? '通过' : row.result === 'FAIL' ? '失败' : '待定'}
    状态：${row.status === 'APPROVED' ? '已批准' : row.status === 'PENDING' ? '待审批' : '已拒绝'}
    验证人：${row.verifier || '-'}
    备注：${row.remarks || '-'}
  `, '验证记录详情')
}

// 编辑验证记录
const editVerification = (row: any) => {
  verificationModal.title = '编辑验证记录'
  Object.assign(verificationForm, {
    id: row.id,
    equipmentId: row.equipmentId,
    verificationDate: row.verificationDate,
    triggerReason: row.triggerReason,
    result: row.result,
    remarks: row.remarks || ''
  })
  verificationModal.visible = true
}

// 删除验证记录
const deleteVerification = (row: any) => {
  ElMessageBox.confirm('确定要删除该验证记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const stored = localStorage.getItem('mockVerifications')
    let list = stored ? JSON.parse(stored) : []
    list = list.filter((v: any) => v.id !== row.id)
    localStorage.setItem('mockVerifications', JSON.stringify(list))
    ElMessage.success('删除成功')
    loadVerifications()
  }).catch(() => {})
}

// 导出功能
const exportEquipment = () => {
  ElMessage.info('导出功能开发中')
}

const exportReport = () => {
  ElMessage.info('导出统计报表功能开发中')
}

const downloadTemplate = () => {
  ElMessage.info('下载导入模板功能开发中')
}

const exportCalibrations = () => {
  ElMessage.info('导出校准记录功能开发中')
}

const exportMaintenance = () => {
  ElMessage.info('导出维护记录功能开发中')
}

// 初始化MOCK数据
const initMockData = () => {
  // 初始化设备数据
  const stored = localStorage.getItem('mockEquipment')
  if (!stored) {
    // 默认数据
    const defaultData = [
      {
        id: 1,
        asset_code: 'PATH-EQ-001',
        name: '五人共览显微镜',
        equipment_category: 'MICROSCOPE',
        model: 'Olympus BX53',
        manufacturer: 'Olympus',
        status: 'IN_USE',
        location: '病理诊断中心',
        department: '病理科',
        responsible_person: '张医师',
        purchase_date: '2023-06-15',
        warranty_expiry: '2026-06-14',
        nextCalibrationDate: '2025-08-15',
        calibration_cycle: 12,
        maintenance_cycle: 6,
        serial_number: 'SN20230615001',
        technical_params: '放大倍率: 40x-1000x, 视野数: 5人',
        application_scope: '病理切片显微观察',
        remarks: '主要设备'
      },
      {
        id: 2,
        asset_code: 'PATH-EQ-002',
        name: '轮转式切片机',
        equipment_category: 'MICROTOME',
        model: 'Leica RM2235',
        manufacturer: 'Leica',
        status: 'IN_USE',
        location: '病理技术室',
        department: '病理科',
        responsible_person: '李技师',
        purchase_date: '2023-08-20',
        warranty_expiry: '2026-08-19',
        nextCalibrationDate: '2025-09-20',
        calibration_cycle: 12,
        maintenance_cycle: 6,
        serial_number: 'SN20230820002',
        technical_params: '切片厚度: 1-60μm, 标本最大直径: 50mm',
        application_scope: '石蜡包埋组织切片',
        remarks: ''
      },
      {
        id: 3,
        asset_code: 'PATH-EQ-003',
        name: '全自动组织脱水机',
        equipment_category: 'PROCESSOR',
        model: 'Leica ASP300',
        manufacturer: 'Leica',
        status: 'IN_USE',
        location: '病理技术室',
        department: '病理科',
        responsible_person: '王技师',
        purchase_date: '2023-05-10',
        warranty_expiry: '2026-05-09',
        nextCalibrationDate: '2025-06-10',
        calibration_cycle: 12,
        maintenance_cycle: 3,
        serial_number: 'SN20230510003',
        technical_params: '容量: 300件/批, 脱水缸数量: 12个',
        application_scope: '组织脱水处理',
        remarks: ''
      },
      {
        id: 4,
        asset_code: 'PATH-EQ-004',
        name: '全自动染色机',
        equipment_category: 'STAINER',
        model: 'Leica ST5020',
        manufacturer: 'Leica',
        status: 'IN_USE',
        location: '病理技术室',
        department: '病理科',
        responsible_person: '赵技师',
        purchase_date: '2023-07-05',
        warranty_expiry: '2026-07-04',
        nextCalibrationDate: '2025-07-05',
        calibration_cycle: 12,
        maintenance_cycle: 6,
        serial_number: 'SN20230705004',
        technical_params: '染色速度: 约300片/小时',
        application_scope: 'HE染色',
        remarks: ''
      },
      {
        id: 5,
        asset_code: 'PATH-EQ-005',
        name: '石蜡包埋机',
        equipment_category: 'EMBEDDING',
        model: 'Leica EG1160',
        manufacturer: 'Leica',
        status: 'IN_USE',
        location: '病理技术室',
        department: '病理科',
        responsible_person: '钱技师',
        purchase_date: '2023-04-18',
        warranty_expiry: '2026-04-17',
        nextCalibrationDate: '2025-05-18',
        calibration_cycle: 12,
        maintenance_cycle: 6,
        serial_number: 'SN20230418005',
        technical_params: '功率: 2kW, 温度范围: 55-65°C',
        application_scope: '组织包埋',
        remarks: ''
      },
      {
        id: 6,
        asset_code: 'PATH-EQ-006',
        name: '封片机',
        equipment_category: 'COVERSLIPPER',
        model: 'Leica CV5030',
        manufacturer: 'Leica',
        status: 'MAINTENANCE',
        location: '病理技术室',
        department: '病理科',
        responsible_person: '孙技师',
        purchase_date: '2023-09-12',
        warranty_expiry: '2026-09-11',
        nextCalibrationDate: '2025-04-12',
        calibration_cycle: 12,
        maintenance_cycle: 6,
        serial_number: 'SN20230912006',
        technical_params: '封片速度: 约800片/小时',
        application_scope: '自动封片',
        remarks: '待维修'
      },
      {
        id: 7,
        asset_code: 'PATH-EQ-007',
        name: '免疫组化染色机',
        equipment_category: 'IHC',
        model: 'Leica Bond-Max',
        manufacturer: 'Leica',
        status: 'IN_USE',
        location: '免疫组化中心',
        department: '病理科',
        responsible_person: '周技师',
        purchase_date: '2022-11-20',
        warranty_expiry: '2025-11-19',
        nextCalibrationDate: '2025-06-20',
        calibration_cycle: 6,
        maintenance_cycle: 3,
        serial_number: 'SN20221120007',
        technical_params: '通量: 30张载片,自动洗片',
        application_scope: '免疫组化染色',
        remarks: ''
      },
      {
        id: 8,
        asset_code: 'PATH-EQ-008',
        name: '数字图像采集系统',
        equipment_category: 'IMAGING',
        model: 'Olympus DP74',
        manufacturer: 'Olympus',
        status: 'CALIBRATION',
        location: '病理诊断中心',
        department: '病理科',
        responsible_person: '吴医师',
        purchase_date: '2023-03-08',
        warranty_expiry: '2026-03-07',
        nextCalibrationDate: '2025-04-01',
        calibration_cycle: 12,
        maintenance_cycle: 6,
        serial_number: 'SN20230308008',
        technical_params: '分辨率: 4080x3072, 像素尺寸: 4.54μm',
        application_scope: '数字图像采集',
        remarks: '校准中'
      }
    ]
    localStorage.setItem('mockEquipment', JSON.stringify(defaultData))
  }
  
  // 初始化校准记录数据
  const calStored = localStorage.getItem('mockCalibrations')
  if (!calStored) {
    const defaultCalibrations = [
      {
        id: 1,
        calibrationCode: 'CAL-2026-001',
        equipmentId: 1,
        equipmentName: '五人共览显微镜',
        calibrationType: 'INTERNAL',
        calibrationDate: '2025-03-15',
        nextCalibrationDate: '2025-09-15',
        calibrationInstitution: '本院计量室',
        calibrationResult: 'PASS',
        certificateNo: 'CERT-2026-001',
        remarks: '校准合格'
      },
      {
        id: 2,
        calibrationCode: 'CAL-2026-002',
        equipmentId: 2,
        equipmentName: '轮转式切片机',
        calibrationType: 'EXTERNAL',
        calibrationDate: '2025-03-20',
        nextCalibrationDate: '2025-09-20',
        calibrationInstitution: '省计量院',
        calibrationResult: 'PASS',
        certificateNo: 'CERT-2026-002',
        remarks: '第三方校准合格'
      },
      {
        id: 3,
        calibrationCode: 'CAL-2026-003',
        equipmentId: 3,
        equipmentName: '全自动组织脱水机',
        calibrationType: 'INTERNAL',
        calibrationDate: '2025-02-10',
        nextCalibrationDate: '2025-08-10',
        calibrationInstitution: '本院计量室',
        calibrationResult: 'PASS',
        certificateNo: 'CERT-2026-003',
        remarks: '定期校准'
      }
    ]
    localStorage.setItem('mockCalibrations', JSON.stringify(defaultCalibrations))
  }
  
  // 初始化维护记录数据
  const maintStored = localStorage.getItem('mockMaintenance')
  if (!maintStored) {
    const defaultMaintenances = [
      {
        id: 1,
        maintenanceCode: 'MAINT-2026-001',
        equipmentId: 1,
        equipmentName: '五人共览显微镜',
        maintenanceType: 'ROUTINE',
        maintenanceDate: '2025-03-10',
        faultDescription: '定期保养',
        repairResult: '完成',
        affectInspection: false,
        operator: '张技师',
        remarks: '清洁光学系统，调整光源'
      },
      {
        id: 2,
        maintenanceCode: 'MAINT-2026-002',
        equipmentId: 2,
        equipmentName: '轮转式切片机',
        maintenanceType: 'REPAIR',
        maintenanceDate: '2025-02-28',
        faultDescription: '切片厚度不稳定',
        repairResult: '完成',
        affectInspection: true,
        operator: '李技师',
        remarks: '更换刀片固定装置，重新校准'
      },
      {
        id: 3,
        maintenanceCode: 'MAINT-2026-003',
        equipmentId: 3,
        equipmentName: '全自动组织脱水机',
        maintenanceType: 'ROUTINE',
        maintenanceDate: '2025-03-05',
        faultDescription: '定期保养',
        repairResult: '完成',
        affectInspection: false,
        operator: '王技师',
        remarks: '更换试剂，清洁管路'
      }
    ]
    localStorage.setItem('mockMaintenance', JSON.stringify(defaultMaintenances))
  }
}

// ==================== 生命周期 ====================
onMounted(() => {
  initMockData()
  loadEquipmentList()
  loadStatistics()
})

// 监听搜索条件变化
watch([() => searchForm.status, () => searchForm.category, () => searchForm.location], () => {
  searchEquipment()
})
</script>

<style scoped lang="scss">
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;
// Cleveland Clinic 风格配色
$cc-primary: #003366;
$cc-secondary: #0056b3;
$cc-accent: #00a651;
$cc-light: #e8f4f8;
$cc-bg: #f5f8fa;

.equipment-management {
  --primary: #667eea;
  --primary-dark: #6b46c1;
  --secondary: #718096;
  --success: #22c55e;
  --warning: #eab308;
  --danger: #ef4444;
  --info: #667eea;
  background-color: #f8fafc;
  min-height: 100vh;
}

.page-header {
  background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    color: white;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
  }

  p {
    margin: 0.25rem 0 0 0;
    color: white;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.1);
    transform: translateY(-2px);
  }
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #0f172a;
}

.stat-label {
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.content-card {
  background: white;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  overflow: hidden;
  transition: all 0.25s ease;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.1);
  }
}

.card-header {
  background: #f7fafc;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e2e8f0;
  font-weight: 600;
  color: #2d3748;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-top: 1px solid #e2e8f0;
  background: #f7fafc;
}

.table-modern {
  :deep(.el-table__header-wrapper th) {
    background: #f7fafc;
    color: #4a5568;
    font-weight: 600;
    font-size: 0.875rem;
    padding: 1rem;
  }

  :deep(.el-table__body-wrapper td) {
    padding: 1rem;
    color: #2d3748;
  }

  :deep(.el-table__row:hover) {
    background: #f7fafc;
  }
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;

  // 在控-绿色
  &.status-IN_USE { background: #dcfce7; color: #166534; }
  // 警告-黄色（维修、校准）
  &.status-MAINTENANCE { background: #fef9c3; color: #854d0e; }
  &.status-CALIBRATION { background: #fef9c3; color: #854d0e; }
  // 失控-红色（报废）
  &.status-RETIRED { background: #fee2e2; color: #991b1b; }
  // 闲置-灰色
  &.status-STORED { background: #f1f5f9; color: #475569; }
}

.category-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  background: #e2e8f0;
  color: #4a5568;
}

.btn-action {
  background: #667eea;
  border: none;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);
    color: white;
    background: #6b46c1;
  }
}

.alert-clause {
  :deep(.el-alert__title) {
    font-size: 14px;
  }
}

.filter-section {
  margin-bottom: 1rem;
}

.nav-tabs-custom {
  :deep(.el-tabs__header) {
    margin-bottom: 1rem;
    border-bottom: 2px solid #e2e8f0;
  }

  :deep(.el-tabs__item) {
    color: #718096;
    font-weight: 500;
    padding: 0.75rem 1.25rem;

    &.is-active {
      color: var(--primary);
      border-bottom: 2px solid var(--primary);
    }
  }

  :deep(.el-tabs__active-bar) {
    background-color: var(--primary);
    height: 2px;
  }
}

.text-primary {
  color: var(--primary);
}

.text-danger {
  color: var(--danger);
}

.text-muted {
  color: #718096;
}

.text-end {
  text-align: right;
}

.ms-1 {
  margin-left: 0.25rem;
}

.me-1 {
  margin-right: 0.25rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.mt-1 {
  margin-top: 0.25rem;
}

.mt-3 {
  margin-top: 1rem;
}

.mb-3 {
  margin-bottom: 1rem;
}

.mb-4 {
  margin-bottom: 1.5rem;
}

.p-4 {
  padding: 1.5rem;
}

.mx-4 {
  margin-left: 1.5rem;
  margin-right: 1.5rem;
}

.py-4 {
  padding-top: 1.5rem;
  padding-bottom: 1.5rem;
}

.d-flex {
  display: flex;
}

.align-items-start {
  align-items: flex-start;
}

.small {
  font-size: 0.875rem;
}

.alert-item {
  h5 {
    margin: 0 0 0.5rem 0;
    color: #2d3748;
  }
  
  p {
    margin: 0 0 0.5rem 0;
    color: #718096;
  }
}
</style>
