<template>
  <div class="record-control-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><i class="el-icon-folder-checked"></i> 记录控制</h3>
        <p>CNAS-CL02:2023 第8.4条 记录控制</p>
      </div>
      <div class="header-right">
        <el-button plain class="btn-back" @click="goBack">
          <i class="el-icon-arrow-left"></i> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <i class="el-icon-plus"></i> 新增记录
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <i class="el-icon-info-filled"></i>
      <span>依据 CNAS-CL02:2023 第8.4条款，实验室应建立和保持记录控制程序，确保记录的标识、存储、保护、检索、保留和处置符合要求。</span>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <div class="stats-card">
            <div class="stats-icon bg-primary">
              <i class="el-icon-collection"></i>
            </div>
            <div class="stats-value">{{ statistics.recordTypes }}</div>
            <div class="stats-label">记录类型</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card">
            <div class="stats-icon bg-success">
              <i class="el-icon-document"></i>
            </div>
            <div class="stats-value">{{ statistics.totalRecords }}</div>
            <div class="stats-label">总记录数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card">
            <div class="stats-icon bg-warning">
              <i class="el-icon-box"></i>
            </div>
            <div class="stats-value">{{ statistics.pendingArchive }}</div>
            <div class="stats-label">待归档数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card">
            <div class="stats-icon bg-danger">
              <i class="el-icon-time"></i>
            </div>
            <div class="stats-value">{{ statistics.expiring }}</div>
            <div class="stats-label">将过期数</div>
          </div>
        </el-col>
      </el-row>

      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" class="record-tabs" type="border-card">
        <!-- 记录列表 -->
        <el-tab-pane name="list">
          <template #label>
            <span><i class="el-icon-list"></i> 记录列表</span>
          </template>
          
          <!-- 筛选栏 -->
          <div class="search-filter-card">
            <h6><i class="el-icon-filter"></i> 检索条件</h6>
            <el-row :gutter="16">
              <el-col :span="4">
                <el-form-item label="记录编号">
                  <el-input v-model="searchForm.code" placeholder="输入记录编号" clearable />
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="记录名称">
                  <el-input v-model="searchForm.name" placeholder="输入记录名称" clearable />
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="记录类型">
                  <el-select v-model="searchForm.type" placeholder="请选择" clearable>
                    <el-option label="质量记录" value="QUALITY" />
                    <el-option label="技术记录" value="TECHNICAL" />
                    <el-option label="行政记录" value="ADMIN" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="所属过程">
                  <el-select v-model="searchForm.process" placeholder="请选择" clearable>
                    <el-option label="管理过程" value="MANAGEMENT" />
                    <el-option label="技术过程" value="TECHNICAL" />
                    <el-option label="支持过程" value="SUPPORT" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="记录状态">
                  <el-select v-model="searchForm.status" placeholder="请选择" clearable>
                    <el-option label="在用" value="ACTIVE" />
                    <el-option label="已归档" value="ARCHIVED" />
                    <el-option label="即将过期" value="EXPIRING" />
                    <el-option label="待销毁" value="PENDING_DESTRUCTION" />
                    <el-option label="已销毁" value="DESTROYED" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="创建日期">
                  <el-date-picker v-model="searchForm.createDate" type="date" placeholder="选择日期" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>
            <div class="search-actions">
              <el-button @click="resetSearch">
                <i class="el-icon-close"></i> 重置
              </el-button>
              <el-button type="primary" @click="searchRecords">
                <i class="el-icon-search"></i> 检索
              </el-button>
            </div>
          </div>

          <!-- 记录列表表格 -->
          <el-table :data="recordList" class="record-table" stripe border>
            <el-table-column prop="code" label="记录编号" min-width="120">
              <template #default="{ row }">
                <code>{{ row.code }}</code>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="记录名称" min-width="150" show-overflow-tooltip />
            <el-table-column prop="type" label="记录类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getTypeTagType(row.type)">{{ formatType(row.type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="process" label="所属过程" width="120">
              <template #default="{ row }">
                {{ formatProcess(row.process) }}
              </template>
            </el-table-column>
            <el-table-column prop="retentionPeriod" label="保存期限" width="100">
              <template #default="{ row }">
                <span :class="['retention-badge', getRetentionClass(row.retentionPeriod)]">
                  <i :class="getRetentionIcon(row.retentionPeriod)"></i>
                  {{ formatRetention(row.retentionPeriod) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="location" label="保存位置" width="120">
              <template #default="{ row }">
                <span class="location-tag">
                  <i :class="getLocationIcon(row.location)"></i>
                  {{ formatLocation(row.location) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="responsible" label="责任人" width="100" />
            <el-table-column prop="createDate" label="创建日期" width="120">
              <template #default="{ row }">
                {{ formatDate(row.createDate) }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="{ row }">
                <span :class="['record-status', getStatusClass(row.status)]">
                  {{ formatStatus(row.status) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button size="small" type="info" plain @click="viewRecord(row)">
                  <i class="el-icon-view"></i>
                </el-button>
                <el-button size="small" type="primary" plain @click="editRecord(row)">
                  <i class="el-icon-edit"></i>
                </el-button>
                <el-button size="small" type="success" plain @click="archiveRecord(row)">
                  <i class="el-icon-box"></i>
                </el-button>
                <el-button size="small" type="danger" plain @click="deleteRecord(row)">
                  <i class="el-icon-delete"></i>
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="pagination.page"
              v-model:page-size="pagination.pageSize"
              :total="pagination.total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handlePageChange"
            />
          </div>
        </el-tab-pane>

        <!-- 记录审批 -->
        <el-tab-pane name="approval">
          <template #label>
            <span><i class="el-icon-s-check"></i> 记录审批</span>
          </template>
          
          <el-row :gutter="16">
            <el-col :span="16">
              <el-card>
                <template #header>
                  <div class="card-header">
                    <span><i class="el-icon-shopping-cart-full"></i> 待销毁记录清单</span>
                    <el-button type="danger" size="small" @click="batchApproveDestruction">
                      <i class="el-icon-check"></i> 批量审批
                    </el-button>
                  </div>
                </template>
                <el-table :data="destructionRequests" stripe border @selection-change="handleSelectionChange">
                  <el-table-column type="selection" width="55" />
                  <el-table-column prop="recordCode" label="记录编号" min-width="120" />
                  <el-table-column prop="recordName" label="记录名称" min-width="150" show-overflow-tooltip />
                  <el-table-column prop="expiryDate" label="到期日期" width="120">
                    <template #default="{ row }">
                      {{ formatDate(row.expiryDate) }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="applicant" label="申请人" width="100" />
                  <el-table-column prop="applyDate" label="申请日期" width="120">
                    <template #default="{ row }">
                      {{ formatDate(row.applyDate) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="150">
                    <template #default="{ row }">
                      <el-button size="small" type="info" plain @click="viewDestructionDetail(row)">
                        <i class="el-icon-view"></i>
                      </el-button>
                      <el-button size="small" type="primary" plain @click="openDestructionModal(row)">
                        <i class="el-icon-check"></i> 审批
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-card>

              <el-card style="margin-top: 16px;">
                <template #header>
                  <span><i class="el-icon-time"></i> 销毁历史</span>
                </template>
                <el-table :data="destructionHistory" stripe border>
                  <el-table-column prop="recordCode" label="记录编号" min-width="120" />
                  <el-table-column prop="recordName" label="记录名称" min-width="150" show-overflow-tooltip />
                  <el-table-column prop="destructionDate" label="销毁日期" width="120">
                    <template #default="{ row }">
                      {{ formatDate(row.destructionDate) }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="destructionMethod" label="销毁方式" width="120" />
                  <el-table-column prop="executor" label="执行人" width="100" />
                  <el-table-column prop="witness" label="见证人" width="100" />
                </el-table>
              </el-card>
            </el-col>
            <el-col :span="8">
              <el-card>
                <template #header>
                  <span><i class="el-icon-check"></i> 审批流程</span>
                </template>
                <div class="approval-timeline">
                  <div class="approval-item completed">
                    <h6>记录到期</h6>
                    <p>系统自动检测保存期限到期记录</p>
                  </div>
                  <div class="approval-item completed">
                    <h6>销毁申请</h6>
                    <p>档案管理员提交销毁申请</p>
                  </div>
                  <div class="approval-item pending">
                    <h6>质量负责人审批</h6>
                    <p>质量负责人审核销毁申请</p>
                  </div>
                  <div class="approval-item">
                    <h6>技术负责人审批</h6>
                    <p>技术负责人审核技术记录销毁</p>
                  </div>
                  <div class="approval-item">
                    <h6>执行销毁</h6>
                    <p>指定人员执行销毁并记录</p>
                  </div>
                </div>
              </el-card>

              <el-card style="margin-top: 16px;">
                <template #header>
                  <span><i class="el-icon-warning"></i> 销毁注意事项</span>
                </template>
                <el-alert type="warning" :closable="false" style="margin-bottom: 12px;">
                  <i class="el-icon-warning"></i>
                  销毁前必须确认记录已超过保存期
                </el-alert>
                <ul class="notice-list">
                  <li><i class="el-icon-check"></i> 质量记录保存≥6年</li>
                  <li><i class="el-icon-check"></i> 检验记录保存≥检验报告后2年</li>
                  <li><i class="el-icon-check"></i> 人员档案保存≥离职后5年</li>
                  <li><i class="el-icon-check"></i> 设备记录保存≥设备寿命</li>
                  <li><i class="el-icon-check"></i> 需双人见证销毁过程</li>
                </ul>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 归档管理 -->
        <el-tab-pane name="archive">
          <template #label>
            <span><i class="el-icon-box"></i> 归档管理</span>
          </template>
          
          <el-row :gutter="16">
            <el-col :span="6">
              <el-card>
                <template #header>
                  <div class="card-header">
                    <span><i class="el-icon-office-building"></i> 存储位置</span>
                    <el-button type="primary" size="small" @click="addLocation">
                      <i class="el-icon-plus"></i> 新增
                    </el-button>
                  </div>
                </template>
                <div class="location-list">
                  <div
                    v-for="loc in locations"
                    :key="loc.code"
                    :class="['location-item', { active: selectedLocation === loc.code }]"
                    @click="selectLocation(loc.code)"
                  >
                    <div class="location-info">
                      <i :class="loc.icon"></i>
                      <div>
                        <strong>{{ loc.name }}</strong>
                        <div class="location-desc">{{ loc.device }} / {{ loc.position }}</div>
                      </div>
                    </div>
                    <el-tag :type="loc.status === 'online' ? 'success' : 'info'" size="small">
                      {{ loc.status === 'online' ? '在线' : '正常' }}
                    </el-tag>
                  </div>
                </div>
              </el-card>
            </el-col>
            <el-col :span="18">
              <el-card>
                <template #header>
                  <span><i class="el-icon-info"></i> 位置详情</span>
                </template>
                <el-row :gutter="16">
                  <el-col :span="8">
                    <el-form-item label="位置名称">
                      <el-input v-model="locationDetail.name" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="设备编号">
                      <el-input v-model="locationDetail.device" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="物理位置">
                      <el-input v-model="locationDetail.physical" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="负责人">
                      <el-input v-model="locationDetail.manager" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="存储容量">
                      <el-input v-model="locationDetail.capacity" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="已用容量">
                      <div class="capacity-progress">
                        <el-progress :percentage="locationDetail.usedPercent" :color="locationDetail.usedPercent > 80 ? '#f56c6c' : '#409eff'" />
                        <span>{{ locationDetail.used }}</span>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-form-item label="环境条件">
                  <el-row :gutter="8">
                    <el-col :span="6">
                      <div class="env-item">
                        <i class="el-icon-odometer"></i>
                        <div class="env-label">温度</div>
                        <div class="env-value">22°C</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="env-item">
                        <i class="el-icon-water-cup"></i>
                        <div class="env-label">湿度</div>
                        <div class="env-value">45%</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="env-item">
                        <i class="el-icon-lightning"></i>
                        <div class="env-label">UPS</div>
                        <div class="env-value">正常</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="env-item">
                        <i class="el-icon-fire-extinguisher"></i>
                        <div class="env-label">消防</div>
                        <div class="env-value">正常</div>
                      </div>
                    </el-col>
                  </el-row>
                </el-form-item>
                <el-form-item label="访问控制">
                  <div class="access-tags">
                    <span class="access-tag"><i class="el-icon-finished"></i> 生物识别</span>
                    <span class="access-tag"><i class="el-icon-key"></i> 门禁</span>
                    <span class="access-tag"><i class="el-icon-video-camera"></i> 视频监控</span>
                    <span class="access-tag"><i class="el-icon-document-checked"></i> 出入登记</span>
                  </div>
                </el-form-item>
              </el-card>

              <el-card style="margin-top: 16px;">
                <template #header>
                  <span><i class="el-icon-grid"></i> 存储位置分布</span>
                </template>
                <el-row :gutter="16">
                  <el-col v-for="dist in distribution" :key="dist.name" :span="6">
                    <div class="dist-item">
                      <i :class="dist.icon" :style="{ color: dist.color, fontSize: '2rem' }"></i>
                      <div class="dist-name">{{ dist.name }}</div>
                      <div class="dist-status" :class="dist.status">{{ dist.statusText }}</div>
                      <div class="dist-count">{{ dist.count }} 条记录</div>
                    </div>
                  </el-col>
                </el-row>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
      class="record-dialog"
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="记录编号" prop="code">
              <el-input v-model="form.code" placeholder="如：REC-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="记录名称" prop="name">
              <el-input v-model="form.name" placeholder="输入记录名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="记录类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择" style="width: 100%">
                <el-option label="质量记录" value="QUALITY" />
                <el-option label="技术记录" value="TECHNICAL" />
                <el-option label="行政记录" value="ADMIN" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属过程" prop="process">
              <el-select v-model="form.process" placeholder="请选择" style="width: 100%">
                <el-option label="管理过程" value="MANAGEMENT" />
                <el-option label="技术过程" value="TECHNICAL_PROC" />
                <el-option label="支持过程" value="SUPPORT" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保存期限" prop="retentionPeriod">
              <el-select v-model="form.retentionPeriod" placeholder="请选择" style="width: 100%">
                <el-option label="永久" value="PERMANENT" />
                <el-option label="15年" value="15YEARS" />
                <el-option label="10年" value="10YEARS" />
                <el-option label="5年" value="5YEARS" />
                <el-option label="3年" value="3YEARS" />
                <el-option label="2年" value="2YEARS" />
                <el-option label="1年" value="1YEAR" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保存位置" prop="location">
              <el-select v-model="form.location" placeholder="请选择" style="width: 100%">
                <el-option label="主服务器存储" value="MAIN" />
                <el-option label="备份服务器" value="BACKUP" />
                <el-option label="实体档案室" value="PHYSICAL" />
                <el-option label="云存储" value="CLOUD" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="责任人" prop="responsible">
              <el-input v-model="form.responsible" placeholder="输入责任人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="创建日期" prop="createDate">
              <el-date-picker v-model="form.createDate" type="date" placeholder="选择日期" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择" style="width: 100%">
                <el-option label="在用" value="ACTIVE" />
                <el-option label="已归档" value="ARCHIVED" />
                <el-option label="即将过期" value="EXPIRING" />
                <el-option label="待销毁" value="PENDING_DESTRUCTION" />
                <el-option label="已销毁" value="DESTROYED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述说明">
              <el-input v-model="form.description" type="textarea" :rows="3" placeholder="输入记录描述说明" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecord">保存</el-button>
      </template>
    </el-dialog>

    <!-- 销毁审批弹窗 -->
    <el-dialog
      v-model="destructionDialogVisible"
      title="销毁审批"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-alert type="warning" :closable="false" style="margin-bottom: 16px;">
        <i class="el-icon-warning"></i>
        请确认该记录已超过保存期限且无需继续保留
      </el-alert>
      <el-form label-width="100px">
        <el-form-item label="记录编号">
          <el-input v-model="destructionForm.recordCode" readonly />
        </el-form-item>
        <el-form-item label="记录名称">
          <el-input v-model="destructionForm.recordName" readonly />
        </el-form-item>
        <el-form-item label="审批意见" required>
          <el-select v-model="destructionForm.decision" placeholder="请选择" style="width: 100%">
            <el-option label="同意销毁" value="APPROVE" />
            <el-option label="拒绝销毁" value="REJECT" />
            <el-option label="延长保存期" value="EXTEND" />
          </el-select>
        </el-form-item>
        <el-form-item label="审批备注">
          <el-input v-model="destructionForm.remark" type="textarea" :rows="3" placeholder="输入审批备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="destructionDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="submitDestructionApproval">提交审批</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="viewDialogVisible" title="记录详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="记录编号">{{ currentRecord.code }}</el-descriptions-item>
        <el-descriptions-item label="记录名称">{{ currentRecord.name }}</el-descriptions-item>
        <el-descriptions-item label="记录类型">{{ formatType(currentRecord.type) }}</el-descriptions-item>
        <el-descriptions-item label="所属过程">{{ formatProcess(currentRecord.process) }}</el-descriptions-item>
        <el-descriptions-item label="保存期限">{{ formatRetention(currentRecord.retentionPeriod) }}</el-descriptions-item>
        <el-descriptions-item label="保存位置">{{ formatLocation(currentRecord.location) }}</el-descriptions-item>
        <el-descriptions-item label="责任人">{{ currentRecord.responsible }}</el-descriptions-item>
        <el-descriptions-item label="创建日期">{{ formatDate(currentRecord.createDate) }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ formatStatus(currentRecord.status) }}</el-descriptions-item>
        <el-descriptions-item label="描述">{{ currentRecord.description || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'

// 统计数据
const statistics = reactive({
  recordTypes: 12,
  totalRecords: 156,
  pendingArchive: 8,
  expiring: 3
})

// Tab 激活项
const activeTab = ref('list')

// 搜索表单
const searchForm = reactive({
  code: '',
  name: '',
  type: '',
  process: '',
  status: '',
  createDate: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 记录列表
const recordList = ref<RecordItem[]>([
  { id: 1, code: 'REC-2026-001', name: '2026年1月质控记录', type: 'TECHNICAL', process: 'TECHNICAL', retentionPeriod: '5YEARS', location: 'MAIN', responsible: '张三', createDate: '2026-01-15', status: 'ACTIVE' },
  { id: 2, code: 'REC-2026-002', name: '2026年2月检验报告', type: 'TECHNICAL', process: 'TECHNICAL', retentionPeriod: '5YEARS', location: 'MAIN', responsible: '李四', createDate: '2026-02-10', status: 'ACTIVE' },
  { id: 3, code: 'REC-2026-003', name: '内部审核记录2026Q1', type: 'QUALITY', process: 'MANAGEMENT', retentionPeriod: '10YEARS', location: 'BACKUP', responsible: '王五', createDate: '2026-03-01', status: 'ARCHIVED' },
  { id: 4, code: 'REC-2026-004', name: '管理评审记录2026', type: 'QUALITY', process: 'MANAGEMENT', retentionPeriod: '10YEARS', location: 'PHYSICAL', responsible: '赵六', createDate: '2026-01-20', status: 'ACTIVE' },
  { id: 5, code: 'REC-2025-015', name: '2025年度培训记录', type: 'QUALITY', process: 'SUPPORT', retentionPeriod: '10YEARS', location: 'CLOUD', responsible: '钱七', createDate: '2025-12-10', status: 'ACTIVE' },
  { id: 6, code: 'REC-2025-016', name: '设备校准记录2025', type: 'TECHNICAL', process: 'SUPPORT', retentionPeriod: 'PERMANENT', location: 'MAIN', responsible: '孙八', createDate: '2025-11-15', status: 'EXPIRING' },
  { id: 7, code: 'REC-2024-008', name: '2024年质量手册', type: 'QUALITY', process: 'MANAGEMENT', retentionPeriod: 'PERMANENT', location: 'PHYSICAL', responsible: '周九', createDate: '2024-01-05', status: 'PENDING_DESTRUCTION' },
  { id: 8, code: 'REC-2023-025', name: '2023年客户投诉记录', type: 'QUALITY', process: 'MANAGEMENT', retentionPeriod: '5YEARS', location: 'BACKUP', responsible: '吴十', createDate: '2023-06-20', status: 'DESTROYED' }
])

// 销毁申请列表
const destructionRequests = ref<DestructionRequest[]>([
  { id: 1, recordCode: 'REC-2023-001', recordName: '2023年第一季度质量记录', expiryDate: '2026-03-01', applicant: '张三', applyDate: '2026-03-05' },
  { id: 2, recordCode: 'REC-2023-015', recordName: '2023年旧版检验记录', expiryDate: '2026-02-28', applicant: '李四', applyDate: '2026-03-04' }
])

// 销毁历史
const destructionHistory = ref<DestructionHistory[]>([
  { id: 1, recordCode: 'REC-2022-001', recordName: '2022年质量记录', destructionDate: '2025-12-15', destructionMethod: '碎纸机销毁', executor: '王五', witness: '赵六' },
  { id: 2, recordCode: 'REC-2022-030', recordName: '2022年技术记录', destructionDate: '2025-11-20', destructionMethod: '电子删除', executor: '钱七', witness: '孙八' }
])

// 选中的销毁申请
const selectedDestructions = ref<DestructionRequest[]>([])

// 存储位置
const locations = ref<Location[]>([
  { code: 'MAIN', name: '主服务器存储', device: 'NAS-001', position: '档案室', status: 'online', icon: 'el-icon-coin' },
  { code: 'BACKUP', name: '备份服务器', device: 'NAS-002', position: '异地机房', status: 'online', icon: 'el-icon-coin' },
  { code: 'PHYSICAL', name: '实体档案室', device: 'Room-101', position: '质量部', status: 'normal', icon: 'el-icon-box' },
  { code: 'CLOUD', name: '云存储', device: '阿里云OSS', position: '华东1', status: 'online', icon: 'el-icon-cloudy' }
])

const selectedLocation = ref('MAIN')

const locationDetail = reactive({
  name: '主服务器存储',
  device: 'NAS-001',
  physical: '档案室 / 3号楼2层',
  manager: '张管理员',
  capacity: '10 TB',
  used: '6.5TB',
  usedPercent: 65
})

// 存储分布
const distribution = ref([
  { name: '主存储', icon: 'el-icon-coin', color: '#409eff', status: 'success', statusText: '运行正常', count: 3240 },
  { name: '备份存储', icon: 'el-icon-coin', color: '#67c23a', status: 'success', statusText: '运行正常', count: 3240 },
  { name: '实体档案室', icon: 'el-icon-box', color: '#e6a23c', status: 'success', statusText: '运行正常', count: 568 },
  { name: '云存储', icon: 'el-icon-cloudy', color: '#909399', status: 'success', statusText: '运行正常', count: 1200 }
])

// 弹窗控制
const dialogVisible = ref(false)
const dialogTitle = ref('新增记录')
const viewDialogVisible = ref(false)
const destructionDialogVisible = ref(false)
const currentRecord = ref<RecordItem>({} as RecordItem)
const formRef = ref<FormInstance>()

// 表单数据
const form = reactive<RecordForm>({
  id: undefined,
  code: '',
  name: '',
  type: '',
  process: '',
  retentionPeriod: '',
  location: '',
  responsible: '',
  createDate: '',
  status: 'ACTIVE',
  description: ''
})

// 销毁审批表单
const destructionForm = reactive({
  id: 0,
  recordCode: '',
  recordName: '',
  decision: '',
  remark: ''
})

// 表单校验规则
const formRules: FormRules = {
  code: [{ required: true, message: '请输入记录编号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入记录名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择记录类型', trigger: 'change' }],
  process: [{ required: true, message: '请选择所属过程', trigger: 'change' }],
  retentionPeriod: [{ required: true, message: '请选择保存期限', trigger: 'change' }],
  location: [{ required: true, message: '请选择保存位置', trigger: 'change' }],
  responsible: [{ required: true, message: '请输入责任人', trigger: 'blur' }],
  createDate: [{ required: true, message: '请选择创建日期', trigger: 'change' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
}

// 类型定义
interface RecordItem {
  id: number
  code: string
  name: string
  type: string
  process: string
  retentionPeriod: string
  location: string
  responsible: string
  createDate: string
  status: string
  description?: string
}

interface RecordForm {
  id?: number
  code: string
  name: string
  type: string
  process: string
  retentionPeriod: string
  location: string
  responsible: string
  createDate: string
  status: string
  description: string
}

interface DestructionRequest {
  id: number
  recordCode: string
  recordName: string
  expiryDate: string
  applicant: string
  applyDate: string
}

interface DestructionHistory {
  id: number
  recordCode: string
  recordName: string
  destructionDate: string
  destructionMethod: string
  executor: string
  witness: string
}

interface Location {
  code: string
  name: string
  device: string
  position: string
  status: string
  icon: string
}

// 格式化方法
const formatType = (type?: string) => {
  const map: Record<string, string> = {
    QUALITY: '质量记录',
    TECHNICAL: '技术记录',
    ADMIN: '行政记录'
  }
  return map[type || ''] || type || '-'
}

const getTypeTagType = (type?: string) => {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    QUALITY: 'success',
    TECHNICAL: 'danger',
    ADMIN: 'info'
  }
  return map[type || ''] || 'info'
}

const formatProcess = (process?: string) => {
  const map: Record<string, string> = {
    MANAGEMENT: '管理过程',
    TECHNICAL: '技术过程',
    TECHNICAL_PROC: '技术过程',
    SUPPORT: '支持过程'
  }
  return map[process || ''] || process || '-'
}

const formatRetention = (period?: string) => {
  const map: Record<string, string> = {
    PERMANENT: '永久',
    '15YEARS': '15年',
    '10YEARS': '10年',
    '5YEARS': '5年',
    '3YEARS': '3年',
    '2YEARS': '2年',
    '1YEAR': '1年'
  }
  return map[period || ''] || period || '-'
}

const getRetentionClass = (period?: string) => {
  const map: Record<string, string> = {
    PERMANENT: 'retention-permanent',
    '15YEARS': 'retention-long',
    '10YEARS': 'retention-long',
    '5YEARS': 'retention-medium',
    '3YEARS': 'retention-medium',
    '2YEARS': 'retention-short',
    '1YEAR': 'retention-short'
  }
  return map[period || ''] || ''
}

const getRetentionIcon = (period?: string) => {
  return period === 'PERMANENT' ? 'el-icon-magic-stick' : 'el-icon-date'
}

const formatLocation = (location?: string) => {
  const map: Record<string, string> = {
    MAIN: '主服务器',
    BACKUP: '备份服务器',
    PHYSICAL: '实体档案',
    CLOUD: '云存储'
  }
  return map[location || ''] || location || '-'
}

const getLocationIcon = (location?: string) => {
  const map: Record<string, string> = {
    MAIN: 'el-icon-coin',
    BACKUP: 'el-icon-coin',
    PHYSICAL: 'el-icon-box',
    CLOUD: 'el-icon-cloudy'
  }
  return map[location || ''] || 'el-icon-location'
}

const formatStatus = (status?: string) => {
  const map: Record<string, string> = {
    ACTIVE: '在用',
    ARCHIVED: '已归档',
    EXPIRING: '即将过期',
    PENDING_DESTRUCTION: '待销毁',
    DESTROYED: '已销毁'
  }
  return map[status || ''] || status || '-'
}

const getStatusClass = (status?: string) => {
  const map: Record<string, string> = {
    ACTIVE: 'status-active',
    ARCHIVED: 'status-archived',
    EXPIRING: 'status-expiring',
    PENDING_DESTRUCTION: 'status-pending-destruction',
    DESTROYED: 'status-destroyed'
  }
  return map[status || ''] || ''
}

const formatDate = (date?: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 方法
const goBack = () => {
  history.back()
}

const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    (searchForm as any)[key] = ''
  })
}

const searchRecords = () => {
  // 实现搜索逻辑
  ElMessage.success('检索完成')
}

const handleSizeChange = (val: number) => {
  pagination.pageSize = val
}

const handlePageChange = (val: number) => {
  pagination.page = val
}

const openAddModal = () => {
  dialogTitle.value = '新增记录'
  Object.keys(form).forEach(key => {
    if (key === 'status') {
      (form as any)[key] = 'ACTIVE'
    } else if (key === 'id') {
      (form as any)[key] = undefined
    } else {
      (form as any)[key] = ''
    }
  })
  dialogVisible.value = true
}

const editRecord = (row: RecordItem) => {
  dialogTitle.value = '编辑记录'
  Object.assign(form, row)
  dialogVisible.value = true
}

const viewRecord = (row: RecordItem) => {
  currentRecord.value = row
  viewDialogVisible.value = true
}

const saveRecord = async () => {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) {
      if (form.id) {
        // 编辑
        const index = recordList.value.findIndex(r => r.id === form.id)
        if (index > -1) {
          recordList.value[index] = { ...recordList.value[index], ...form }
        }
        ElMessage.success('保存成功')
      } else {
        // 新增
        const newId = Math.max(...recordList.value.map(r => r.id), 0) + 1
        recordList.value.push({ ...form, id: newId })
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
    }
  })
}

const deleteRecord = (row: RecordItem) => {
  ElMessageBox.confirm('确定要删除此记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = recordList.value.findIndex(r => r.id === row.id)
    if (index > -1) {
      recordList.value.splice(index, 1)
      ElMessage.success('删除成功')
    }
  })
}

const archiveRecord = (row: RecordItem) => {
  ElMessageBox.confirm('确定要归档此记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    const index = recordList.value.findIndex(r => r.id === row.id)
    if (index > -1) {
      recordList.value[index].status = 'ARCHIVED'
      ElMessage.success('归档成功')
    }
  })
}

const handleSelectionChange = (val: DestructionRequest[]) => {
  selectedDestructions.value = val
}

const openDestructionModal = (row: DestructionRequest) => {
  destructionForm.id = row.id
  destructionForm.recordCode = row.recordCode
  destructionForm.recordName = row.recordName
  destructionForm.decision = ''
  destructionForm.remark = ''
  destructionDialogVisible.value = true
}

const viewDestructionDetail = (row: DestructionRequest) => {
  ElMessageBox.alert(`
    记录编号: ${row.recordCode}
    记录名称: ${row.recordName}
    过期日期: ${formatDate(row.expiryDate)}
    申请人: ${row.applicant}
    申请日期: ${formatDate(row.applyDate)}
    状态: 待审批
  `, '销毁申请详情')
}

const submitDestructionApproval = () => {
  if (!destructionForm.decision) {
    ElMessage.warning('请选择审批意见')
    return
  }
  const index = destructionRequests.value.findIndex(r => r.id === destructionForm.id)
  if (index > -1) {
    const request = destructionRequests.value[index]
    destructionRequests.value.splice(index, 1)
    destructionHistory.value.unshift({
      id: request.id,
      recordCode: request.recordCode,
      recordName: request.recordName,
      destructionDate: new Date().toISOString().split('T')[0],
      destructionMethod: '碎纸机销毁',
      executor: '当前用户',
      witness: destructionForm.remark || '无'
    })
    destructionDialogVisible.value = false
    ElMessage.success('审批提交成功')
  }
}

const batchApproveDestruction = () => {
  if (selectedDestructions.value.length === 0) {
    ElMessage.warning('请至少选择一个申请')
    return
  }
  ElMessageBox.confirm(`确定要批量审批 ${selectedDestructions.value.length} 个销毁申请吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('批量审批成功')
  })
}

const selectLocation = (code: string) => {
  selectedLocation.value = code
  const loc = locations.value.find(l => l.code === code)
  if (loc) {
    locationDetail.name = loc.name
    locationDetail.device = loc.device
    // 模拟不同位置的详情
    const detailMap: Record<string, any> = {
      MAIN: { physical: '档案室 / 3号楼2层', manager: '张管理员', used: '6.5TB', usedPercent: 65 },
      BACKUP: { physical: '异地机房 / 5号楼1层', manager: '李管理员', used: '4.2TB', usedPercent: 42 },
      PHYSICAL: { physical: 'Room-101 / 质量部', manager: '王管理员', used: '568份', usedPercent: 70 },
      CLOUD: { physical: '阿里云 / 华东1', manager: '赵管理员', used: '2.4TB', usedPercent: 24 }
    }
    const detail = detailMap[code]
    if (detail) {
      locationDetail.physical = detail.physical
      locationDetail.manager = detail.manager
      locationDetail.used = detail.used
      locationDetail.usedPercent = detail.usedPercent
    }
  }
}

const addLocation = () => {
  ElMessage.info('新增存储位置')
}

onMounted(() => {
  // 页面加载初始化
  pagination.total = recordList.value.length
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$secondary-color: #6b46c1;
$bg-color: #f8fafc;

.record-control-page {
  min-height: 100vh;
  background-color: $bg-color;
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;

      i {
        margin-right: 0.5rem;
      }
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
      
    }
  }

  .header-right {
    display: flex;
    gap: 0.5rem;

    .btn-back {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.5);
      color: white;

      &:hover {
        background: rgba(255, 255, 255, 0.9);
        color: $primary-color;
      }
    }

    .btn-action {
      background: #667eea;
      border: none;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(14, 165, 233, 0.4);
      }
    }
  }
}

// CNAS条款提示条
.cnas-notice {
  background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
  padding: 12px 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #6b46c1;
  font-size: 14px;
  border-left: 4px solid #5a67d8;

  i {
    font-size: 16px;
    color: #5a67d8;
  }
}

// 页面内容
.page-content {
  padding: 24px;
}

// 统计卡片
.stats-row {
  margin-bottom: 24px;
}

.stats-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border: 1px solid #e0e6ed;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 8px 24px rgba(0,0,0,0.08);
    transform: translateY(-2px);
  }

  .stats-icon {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    margin-bottom: 0.75rem;

    &.bg-primary {
      background: rgba(64, 158, 255, 0.1);
      color: #409eff;
    }

    &.bg-success {
      background: rgba(103, 194, 58, 0.1);
      color: #67c23a;
    }

    &.bg-warning {
      background: rgba(230, 162, 60, 0.1);
      color: #e6a23c;
    }

    &.bg-danger {
      background: rgba(245, 108, 108, 0.1);
      color: #f56c6c;
    }
  }

  .stats-value {
    font-size: 1.75rem;
    font-weight: 700;
    color: #2d3748;
    margin-bottom: 0.25rem;
  }

  .stats-label {
    font-size: 0.85rem;
    color: #718096;
  }
}

// Tab标签页
.record-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__item) {
    font-weight: 500;
    padding: 0 24px;
    height: 48px;
    line-height: 48px;

    &.is-active {
      color: $primary-color;
      font-weight: 600;
    }
  }

  :deep(.el-tabs__active-bar) {
    background-color: $primary-color;
    height: 3px;
  }
}

// 筛选栏
.search-filter-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e0e6ed;
  margin-bottom: 1.5rem;

  h6 {
    margin: 0 0 16px 0;
    font-size: 14px;
    color: #4a5568;
    font-weight: 600;

    i {
      margin-right: 8px;
      color: $primary-color;
    }
  }

  .search-actions {
    text-align: right;
    margin-top: 16px;
  }
}

// 记录表格
.record-table {
  :deep(th) {
    background: #f8f9fa;
    font-weight: 600;
    font-size: 12px;
    color: #546e7a;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding: 12px 16px;
  }

  :deep(td) {
    padding: 14px 16px;
  }

  code {
    background: $bg-color;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: monospace;
    color: $primary-color;
  }
}

// 保存期限标签
.retention-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;

  i {
    margin-right: 4px;
  }

  &.retention-permanent {
    background: #e8f5e9;
    color: #2e7d32;
  }

  &.retention-long {
    background: #e3f2fd;
    color: #6b46c1;
  }

  &.retention-medium {
    background: #fff3e0;
    color: #ef6c00;
  }

  &.retention-short {
    background: #fce4ec;
    color: #c2185b;
  }
}

// 位置标签
.location-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.75rem;
  background: #f0f4ff;
  color: #5a67d8;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 500;
}

// 状态标签
.record-status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;

  &::before {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  &.status-active {
    background: #e8f5e9;
    color: #2e7d32;

    &::before {
      background: #4caf50;
    }
  }

  &.status-archived {
    background: #e3f2fd;
    color: #6b46c1;

    &::before {
      background: #2196f3;
    }
  }

  &.status-expiring {
    background: #fff3e0;
    color: #ef6c00;

    &::before {
      background: #ff9800;
    }
  }

  &.status-pending-destruction {
    background: #fce4ec;
    color: #c2185b;

    &::before {
      background: #e91e63;
    }
  }

  &.status-destroyed {
    background: #f5f5f5;
    color: #616161;

    &::before {
      background: #9e9e9e;
    }
  }
}

// 分页
.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding: 16px 0;
}

// 卡片头部
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  span {
    font-weight: 600;

    i {
      margin-right: 8px;
      color: #5a67d8;
    }
  }
}

// 审批时间线
.approval-timeline {
  position: relative;
  padding-left: 2rem;

  &::before {
    content: '';
    position: absolute;
    left: 0.5rem;
    top: 0;
    bottom: 0;
    width: 2px;
    background: #e0e6ed;
  }

  .approval-item {
    position: relative;
    padding-bottom: 1.5rem;

    &::before {
      content: '';
      position: absolute;
      left: -1.75rem;
      top: 0.25rem;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #c0c4cc;
      border: 2px solid white;
      box-shadow: 0 0 0 2px #c0c4cc;
    }

    &.completed::before {
      background: #67c23a;
      box-shadow: 0 0 0 2px #67c23a;
    }

    &.pending::before {
      background: #e6a23c;
      box-shadow: 0 0 0 2px #e6a23c;
    }

    h6 {
      margin: 0 0 4px 0;
      font-size: 14px;
      font-weight: 600;
    }

    p {
      margin: 0;
      font-size: 12px;
      color: #909399;
    }
  }
}

// 注意事项列表
.notice-list {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    margin-bottom: 8px;
    font-size: 13px;
    color: #606266;

    i {
      color: #409eff;
      margin-right: 8px;
    }

    &:last-child {
      margin-bottom: 0;
    }
  }
}

// 存储位置列表
.location-list {
  .location-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.3s;
    margin-bottom: 8px;

    &:hover {
      background: $bg-color;
    }

    &.active {
      background: #f0f4ff;
      border: 1px solid $primary-color;
    }

    .location-info {
      display: flex;
      align-items: center;
      gap: 12px;

      i {
        font-size: 20px;
        color: #5a67d8;
      }

      strong {
        display: block;
        font-size: 14px;
        color: #303133;
      }

      .location-desc {
        font-size: 12px;
        color: #909399;
        margin-top: 2px;
      }
    }
  }
}

// 容量进度
.capacity-progress {
  display: flex;
  align-items: center;
  gap: 8px;

  .el-progress {
    flex: 1;
  }
}

// 环境条件
.env-item {
  padding: 12px;
  background: $bg-color;
  border-radius: 8px;
  text-align: center;

  i {
    font-size: 20px;
    color: #409eff;
  }

  .env-label {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }

  .env-value {
    font-size: 14px;
    color: #303133;
    font-weight: 500;
    margin-top: 2px;
  }
}

// 访问标签
.access-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  .access-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 6px 12px;
    background: #f0f4ff;
    color: #5a67d8;
    border-radius: 6px;
    font-size: 13px;

    i {
      font-size: 14px;
    }
  }
}

// 分布项
.dist-item {
  padding: 20px;
  border: 1px solid #e0e6ed;
  border-radius: 8px;
  text-align: center;

  .dist-name {
    font-weight: 600;
    margin-top: 8px;
    color: #303133;
  }

  .dist-status {
    font-size: 12px;
    margin-top: 4px;

    &.success {
      color: #67c23a;
    }
  }

  .dist-count {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }
}

// 弹窗样式
.record-dialog {
  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
    padding: 16px 20px;

    .el-dialog__title {
      color: white;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }
}
</style>
