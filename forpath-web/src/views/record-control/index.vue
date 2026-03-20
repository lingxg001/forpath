<template>
  <div class="record-control-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon><DocumentChecked /></el-icon>
          记录控制
        </h3>
        <p>CNAS-CL02:2023 Clause 7.5 记录管理</p>
      </div>
      <div class="header-actions">
        <el-button class="btn-outline-light" @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增记录
        </el-button>
      </div>
    </div>

    <!-- 页面内容 -->
    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :xs="12" :sm="12" :md="6">
          <div class="stats-card">
            <div class="stats-icon bg-primary">
              <el-icon><Collection /></el-icon>
            </div>
            <div class="stats-value">{{ statistics.totalRecords }}</div>
            <div class="stats-label">记录总数</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6">
          <div class="stats-card">
            <div class="stats-icon bg-success">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stats-value">{{ statistics.activeRecords }}</div>
            <div class="stats-label">保存中</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6">
          <div class="stats-card">
            <div class="stats-icon bg-warning">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stats-value">{{ statistics.pendingArchive }}</div>
            <div class="stats-label">待归档</div>
          </div>
        </el-col>
        <el-col :xs="12" :sm="12" :md="6">
          <div class="stats-card">
            <div class="stats-icon bg-danger">
              <el-icon><Delete /></el-icon>
            </div>
            <div class="stats-value">{{ statistics.destroyedRecords }}</div>
            <div class="stats-label">已销毁</div>
          </div>
        </el-col>
      </el-row>

      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" class="record-tabs" type="border-card">
        <!-- 记录列表 -->
        <el-tab-pane name="list">
          <template #label>
            <span><el-icon><List /></el-icon> 记录列表</span>
          </template>
          
          <!-- 筛选栏 -->
          <div class="search-filter-card">
            <div class="filter-header">
              <h6><el-icon><Filter /></el-icon> 检索条件</h6>
              <div class="search-actions">
                <el-button @click="resetSearch">
                  <el-icon><Close /></el-icon> 重置
                </el-button>
                <el-button type="primary" @click="searchRecords">
                  <el-icon><Search /></el-icon> 检索
                </el-button>
              </div>
            </div>
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="6" :lg="4">
                <el-form-item label="记录编号">
                  <el-input v-model="searchForm.code" placeholder="输入记录编号" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6" :lg="4">
                <el-form-item label="记录名称">
                  <el-input v-model="searchForm.name" placeholder="输入记录名称" clearable />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6" :lg="4">
                <el-form-item label="记录类型">
                  <el-select v-model="searchForm.type" placeholder="请选择" clearable style="width: 100%">
                    <el-option label="质量记录" value="QUALITY" />
                    <el-option label="技术记录" value="TECHNICAL" />
                    <el-option label="管理记录" value="ADMIN" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6" :lg="4">
                <el-form-item label="记录状态">
                  <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 100%">
                    <el-option label="保存中" value="ACTIVE" />
                    <el-option label="已归档" value="ARCHIVED" />
                    <el-option label="即将过期" value="EXPIRING" />
                    <el-option label="待销毁" value="PENDING_DESTRUCTION" />
                    <el-option label="已销毁" value="DESTROYED" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6" :lg="4">
                <el-form-item label="创建日期">
                  <el-date-picker 
                    v-model="searchForm.createDate" 
                    type="date" 
                    placeholder="选择日期" 
                    style="width: 100%" 
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6" :lg="4">
                <el-form-item label="保存期限">
                  <el-select v-model="searchForm.retentionPeriod" placeholder="请选择" clearable style="width: 100%">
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
            </el-row>
          </div>

          <!-- 记录类型分类卡片 -->
          <el-row :gutter="16" class="category-row">
            <el-col :xs="24" :sm="8">
              <div class="category-card quality" @click="filterByCategory('QUALITY')">
                <div class="category-header">
                  <div class="category-icon">
                    <el-icon><Trophy /></el-icon>
                  </div>
                  <el-tag type="success" effect="dark">永久保存</el-tag>
                </div>
                <h5>质量记录</h5>
                <p class="category-desc">与管理活动相关的记录，包括质量手册、程序文件、审核记录等</p>
                <div class="category-footer">
                  <span class="text-muted">
                    <el-icon><Document /></el-icon> 已配置 <strong>{{ categoryCount.quality }}</strong> 条
                  </span>
                  <el-button type="primary" text size="small">
                    <el-icon><Setting /></el-icon> 查看
                  </el-button>
                </div>
              </div>
            </el-col>
            <el-col :xs="24" :sm="8">
              <div class="category-card technical" @click="filterByCategory('TECHNICAL')">
                <div class="category-header">
                  <div class="category-icon">
                    <el-icon><Search /></el-icon>
                  </div>
                  <el-tag type="warning" effect="dark">长期保存</el-tag>
                </div>
                <h5>技术记录</h5>
                <p class="category-desc">与技术活动相关的记录，包括检验记录、质控记录、设备记录等</p>
                <div class="category-footer">
                  <span class="text-muted">
                    <el-icon><Document /></el-icon> 已配置 <strong>{{ categoryCount.technical }}</strong> 条
                  </span>
                  <el-button type="danger" text size="small">
                    <el-icon><Setting /></el-icon> 查看
                  </el-button>
                </div>
              </div>
            </el-col>
            <el-col :xs="24" :sm="8">
              <div class="category-card admin" @click="filterByCategory('ADMIN')">
                <div class="category-header">
                  <div class="category-icon">
                    <el-icon><OfficeBuilding /></el-icon>
                  </div>
                  <el-tag type="info" effect="dark">定期保存</el-tag>
                </div>
                <h5>管理记录</h5>
                <p class="category-desc">与行政管理相关的记录，包括人员档案、培训记录、采购记录等</p>
                <div class="category-footer">
                  <span class="text-muted">
                    <el-icon><Document /></el-icon> 已配置 <strong>{{ categoryCount.admin }}</strong> 条
                  </span>
                  <el-button type="info" text size="small">
                    <el-icon><Setting /></el-icon> 查看
                  </el-button>
                </div>
              </div>
            </el-col>
          </el-row>

          <!-- 记录列表表格 -->
          <el-table :data="filteredRecordList" class="record-table" stripe border v-loading="loading">
            <el-table-column prop="code" label="记录编号" width="130" show-overflow-tooltip>
              <template #default="{ row }">
                <code class="record-code">{{ row.code }}</code>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="记录名称" min-width="180" show-overflow-tooltip />
            <el-table-column prop="type" label="类型" width="150">
              <template #default="{ row }">
                <el-tag :type="getTypeTagType(row.type)" size="small" style="white-space: nowrap;">{{ formatType(row.type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createDate" label="创建日期" width="150">
              <template #default="{ row }">
                <span style="white-space: nowrap;">{{ formatDate(row.createDate) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="retentionPeriod" label="保存期限" width="130">
              <template #default="{ row }">
                <span :class="['retention-badge', getRetentionClass(row.retentionPeriod)]" style="white-space: nowrap;">
                  {{ formatRetention(row.retentionPeriod) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="expiryDate" label="到期日期" width="150">
              <template #default="{ row }">
                <span :class="{ 'text-danger': isExpiringSoon(row.expiryDate), 'text-warning': isNearExpiry(row.expiryDate) }" style="white-space: nowrap;">
                  {{ formatDate(row.expiryDate) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="140">
              <template #default="{ row }">
                <span :class="['record-status', getStatusClass(row.status)]">
                  {{ formatStatus(row.status) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="280" fixed="right">
              <template #default="{ row }">
                <el-button size="small" type="info" plain @click="viewRecord(row)">
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button size="small" type="primary" plain @click="editRecord(row)">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button 
                  size="small" 
                  type="success" 
                  plain 
                  @click="archiveRecord(row)"
                  :disabled="row.status === 'ARCHIVED' || row.status === 'DESTROYED'"
                >
                  <el-icon><Box /></el-icon>
                </el-button>
                <el-button 
                  size="small" 
                  type="danger" 
                  plain 
                  @click="requestDestruction(row)"
                  :disabled="row.status === 'DESTROYED' || row.status === 'PENDING_DESTRUCTION'"
                >
                  <el-icon><Delete /></el-icon>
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

        <!-- 归档管理 -->
        <el-tab-pane name="archive">
          <template #label>
            <span><el-icon><Box /></el-icon> 归档管理</span>
          </template>
          
          <el-row :gutter="16">
            <el-col :xs="24" :lg="8">
              <el-card class="archive-stats-card">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><DataAnalysis /></el-icon> 归档统计</span>
                  </div>
                </template>
                <div class="archive-stat-item">
                  <div class="stat-label">本年度归档</div>
                  <div class="stat-value">{{ archiveStats.yearCount }}</div>
                </div>
                <div class="archive-stat-item">
                  <div class="stat-label">本月归档</div>
                  <div class="stat-value">{{ archiveStats.monthCount }}</div>
                </div>
                <div class="archive-stat-item">
                  <div class="stat-label">待归档</div>
                  <div class="stat-value text-warning">{{ archiveStats.pendingCount }}</div>
                </div>
                <el-divider />
                <div class="archive-progress">
                  <div class="progress-label">
                    <span>归档完成率</span>
                    <span>{{ archiveStats.completionRate }}%</span>
                  </div>
                  <el-progress :percentage="archiveStats.completionRate" :color="archiveProgressColor" :show-text="false" />
                </div>
              </el-card>

              <el-card class="archive-tips-card" style="margin-top: 16px;">
                <template #header>
                  <span><el-icon><InfoFilled /></el-icon> 归档提示</span>
                </template>
                <ul class="tips-list">
                  <li><el-icon><Check /></el-icon> 记录保存期满后可申请归档</li>
                  <li><el-icon><Check /></el-icon> 归档前需确认记录完整性</li>
                  <li><el-icon><Check /></el-icon> 电子记录需备份至档案服务器</li>
                  <li><el-icon><Check /></el-icon> 纸质记录需移交档案室</li>
                </ul>
              </el-card>
            </el-col>
            <el-col :xs="24" :lg="16">
              <el-card>
                <template #header>
                  <div class="card-header">
                    <span><el-icon><Files /></el-icon> 待归档记录</span>
                    <el-button type="primary" size="small" @click="batchArchive">
                      <el-icon><FolderChecked /></el-icon> 批量归档
                    </el-button>
                  </div>
                </template>
                <el-table :data="pendingArchiveList" stripe border @selection-change="handleArchiveSelectionChange">
                  <el-table-column type="selection" width="55" />
                  <el-table-column prop="code" label="记录编号" min-width="130">
                    <template #default="{ row }">
                      <code>{{ row.code }}</code>
                    </template>
                  </el-table-column>
                  <el-table-column prop="name" label="记录名称" min-width="180" show-overflow-tooltip />
                  <el-table-column prop="type" label="类型" width="100">
                    <template #default="{ row }">
                      <el-tag :type="getTypeTagType(row.type)" size="small">{{ formatType(row.type) }}</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="createDate" label="创建日期" width="110">
                    <template #default="{ row }">
                      {{ formatDate(row.createDate) }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="retentionPeriod" label="保存期限" width="100">
                    <template #default="{ row }">
                      {{ formatRetention(row.retentionPeriod) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="120">
                    <template #default="{ row }">
                      <el-button size="small" type="success" @click="archiveRecord(row)">
                        <el-icon><Box /></el-icon> 归档
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 销毁审批 -->
        <el-tab-pane name="destruction">
          <template #label>
            <span><el-icon><Delete /></el-icon> 销毁审批</span>
          </template>
          
          <el-row :gutter="16">
            <el-col :xs="24" :lg="16">
              <el-card>
                <template #header>
                  <div class="card-header">
                    <span><el-icon><ShoppingCartFull /></el-icon> 待销毁记录清单</span>
                    <el-button type="danger" size="small" @click="batchApproveDestruction">
                      <el-icon><CircleCheck /></el-icon> 批量审批
                    </el-button>
                  </div>
                </template>
                <el-table :data="destructionRequests" stripe border @selection-change="handleSelectionChange">
                  <el-table-column type="selection" width="55" />
                  <el-table-column prop="recordCode" label="记录编号" min-width="130">
                    <template #default="{ row }">
                      <code>{{ row.recordCode }}</code>
                    </template>
                  </el-table-column>
                  <el-table-column prop="recordName" label="记录名称" min-width="180" show-overflow-tooltip />
                  <el-table-column prop="expiryDate" label="到期日期" width="110">
                    <template #default="{ row }">
                      <span class="text-danger">{{ formatDate(row.expiryDate) }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="applicant" label="申请人" width="100" />
                  <el-table-column prop="applyDate" label="申请日期" width="110">
                    <template #default="{ row }">
                      {{ formatDate(row.applyDate) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="150">
                    <template #default="{ row }">
                      <el-button size="small" type="info" plain @click="viewDestructionDetail(row)">
                        <el-icon><View /></el-icon>
                      </el-button>
                      <el-button size="small" type="primary" @click="openDestructionModal(row)">
                        <el-icon><Check /></el-icon> 审批
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-card>

              <el-card style="margin-top: 16px;">
                <template #header>
                  <span><el-icon><Timer /></el-icon> 销毁历史</span>
                </template>
                <el-table :data="destructionHistory" stripe border>
                  <el-table-column prop="recordCode" label="记录编号" min-width="130">
                    <template #default="{ row }">
                      <code>{{ row.recordCode }}</code>
                    </template>
                  </el-table-column>
                  <el-table-column prop="recordName" label="记录名称" min-width="180" show-overflow-tooltip />
                  <el-table-column prop="destructionDate" label="销毁日期" width="110">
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
            <el-col :xs="24" :lg="8">
              <el-card>
                <template #header>
                  <span><el-icon><Checked /></el-icon> 审批流程</span>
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
                  <span><el-icon><Warning /></el-icon> 销毁注意事项</span>
                </template>
                <el-alert type="warning" :closable="false" style="margin-bottom: 12px;">
                  <el-icon><Warning /></el-icon>
                  销毁前必须确认记录已超过保存期
                </el-alert>
                <ul class="notice-list">
                  <li><el-icon><Check /></el-icon> 质量记录保存≥6年</li>
                  <li><el-icon><Check /></el-icon> 检验记录保存≥检验报告后2年</li>
                  <li><el-icon><Check /></el-icon> 人员档案保存≥离职后5年</li>
                  <li><el-icon><Check /></el-icon> 设备记录保存≥设备寿命</li>
                  <li><el-icon><Check /></el-icon> 需双人见证销毁过程</li>
                </ul>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 存储位置 -->
        <el-tab-pane name="location">
          <template #label>
            <span><el-icon><Location /></el-icon> 存储位置</span>
          </template>
          
          <el-row :gutter="16">
            <el-col :xs="24" :md="8">
              <el-card>
                <template #header>
                  <div class="card-header">
                    <span><el-icon><OfficeBuilding /></el-icon> 存储位置</span>
                    <el-button type="primary" size="small" @click="addLocation">
                      <el-icon><Plus /></el-icon> 新增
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
                      <el-icon :size="20"><component :is="loc.icon" /></el-icon>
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
            <el-col :xs="24" :md="16">
              <el-card>
                <template #header>
                  <span><el-icon><InfoFilled /></el-icon> 位置详情</span>
                </template>
                <el-row :gutter="16">
                  <el-col :xs="24" :sm="8">
                    <el-form-item label="位置名称">
                      <el-input v-model="locationDetail.name" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="8">
                    <el-form-item label="设备编号">
                      <el-input v-model="locationDetail.device" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="8">
                    <el-form-item label="物理位置">
                      <el-input v-model="locationDetail.physical" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="8">
                    <el-form-item label="负责人">
                      <el-input v-model="locationDetail.manager" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="8">
                    <el-form-item label="存储容量">
                      <el-input v-model="locationDetail.capacity" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :xs="24" :sm="8">
                    <el-form-item label="已用容量">
                      <div class="capacity-progress">
                        <el-progress 
                          :percentage="locationDetail.usedPercent" 
                          :color="locationDetail.usedPercent > 80 ? '#f56c6c' : '#409eff'"
                        />
                        <span>{{ locationDetail.used }}</span>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-form-item label="环境条件">
                  <el-row :gutter="8">
                    <el-col :xs="12" :sm="6">
                      <div class="env-item">
                        <el-icon><Odometer /></el-icon>
                        <div class="env-label">温度</div>
                        <div class="env-value">22°C</div>
                      </div>
                    </el-col>
                    <el-col :xs="12" :sm="6">
                      <div class="env-item">
                        <el-icon><Drizzling /></el-icon>
                        <div class="env-label">湿度</div>
                        <div class="env-value">45%</div>
                      </div>
                    </el-col>
                    <el-col :xs="12" :sm="6">
                      <div class="env-item">
                        <el-icon><Lightning /></el-icon>
                        <div class="env-label">UPS</div>
                        <div class="env-value">正常</div>
                      </div>
                    </el-col>
                    <el-col :xs="12" :sm="6">
                      <div class="env-item">
                        <el-icon><FirstAidKit /></el-icon>
                        <div class="env-label">消防</div>
                        <div class="env-value">正常</div>
                      </div>
                    </el-col>
                  </el-row>
                </el-form-item>
                <el-form-item label="访问控制">
                  <div class="access-tags">
                    <span class="access-tag"><el-icon><Finished /></el-icon> 生物识别</span>
                    <span class="access-tag"><el-icon><Key /></el-icon> 门禁</span>
                    <span class="access-tag"><el-icon><VideoCamera /></el-icon> 视频监控</span>
                    <span class="access-tag"><el-icon><DocumentChecked /></el-icon> 出入登记</span>
                  </div>
                </el-form-item>
              </el-card>

              <el-card style="margin-top: 16px;">
                <template #header>
                  <span><el-icon><Grid /></el-icon> 存储位置分布</span>
                </template>
                <el-row :gutter="16">
                  <el-col v-for="dist in distribution" :key="dist.name" :xs="12" :sm="6">
                    <div class="dist-item">
                      <el-icon :size="32" :color="dist.color"><component :is="dist.icon" /></el-icon>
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
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-row :gutter="16">
          <el-col :xs="24" :sm="12">
            <el-form-item label="记录编号" prop="code">
              <el-input v-model="form.code" placeholder="如：REC-2026-001" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="记录名称" prop="name">
              <el-input v-model="form.name" placeholder="输入记录名称" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="记录类型" prop="type">
              <el-select v-model="form.type" placeholder="请选择" style="width: 100%">
                <el-option label="质量记录" value="QUALITY" />
                <el-option label="技术记录" value="TECHNICAL" />
                <el-option label="管理记录" value="ADMIN" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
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
          <el-col :xs="24" :sm="12">
            <el-form-item label="创建日期" prop="createDate">
              <el-date-picker 
                v-model="form.createDate" 
                type="date" 
                placeholder="选择日期" 
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="责任人" prop="responsible">
              <el-input v-model="form.responsible" placeholder="输入责任人" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="保存位置" prop="location">
              <el-select v-model="form.location" placeholder="请选择" style="width: 100%">
                <el-option label="主服务器存储" value="MAIN" />
                <el-option label="备份服务器" value="BACKUP" />
                <el-option label="实体档案室" value="PHYSICAL" />
                <el-option label="云存储" value="CLOUD" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12">
            <el-form-item label="状态" prop="status">
              <el-select v-model="form.status" placeholder="请选择" style="width: 100%">
                <el-option label="保存中" value="ACTIVE" />
                <el-option label="已归档" value="ARCHIVED" />
                <el-option label="即将过期" value="EXPIRING" />
                <el-option label="待销毁" value="PENDING_DESTRUCTION" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24">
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
      <el-alert type="warning" :closable="false" style="margin-bottom: 16px;" show-icon>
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
    <el-dialog v-model="viewDialogVisible" title="记录详情" width="600px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="记录编号" :span="2">
          <code>{{ currentRecord.code }}</code>
        </el-descriptions-item>
        <el-descriptions-item label="记录名称" :span="2">{{ currentRecord.name }}</el-descriptions-item>
        <el-descriptions-item label="记录类型">{{ formatType(currentRecord.type) }}</el-descriptions-item>
        <el-descriptions-item label="保存期限">{{ formatRetention(currentRecord.retentionPeriod) }}</el-descriptions-item>
        <el-descriptions-item label="创建日期">{{ formatDate(currentRecord.createDate) }}</el-descriptions-item>
        <el-descriptions-item label="到期日期">
          <span :class="{ 'text-danger': isExpiringSoon(currentRecord.expiryDate) }">
            {{ formatDate(currentRecord.expiryDate) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="责任人">{{ currentRecord.responsible }}</el-descriptions-item>
        <el-descriptions-item label="保存位置">{{ formatLocation(currentRecord.location) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentRecord.status)">{{ formatStatus(currentRecord.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述">{{ currentRecord.description || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import {
  DocumentChecked, ArrowLeft, Plus, Collection, Document, Box, Delete,
  List, Filter, Close, Search, Trophy, OfficeBuilding, Setting,
  View, Edit, Timer, Check, InfoFilled, DataAnalysis, Files, FolderChecked,
  ShoppingCartFull, CircleCheck, Checked, Warning, Location, Grid,
  Odometer, Drizzling, Lightning, FirstAidKit, Finished, Key, VideoCamera
} from '@element-plus/icons-vue'

// 统计数据
const statistics = reactive({
  totalRecords: 156,
  activeRecords: 128,
  pendingArchive: 18,
  destroyedRecords: 10
})

// 分类统计
const categoryCount = reactive({
  quality: 45,
  technical: 78,
  admin: 33
})

// 归档统计
const archiveStats = reactive({
  yearCount: 45,
  monthCount: 8,
  pendingCount: 18,
  completionRate: 85
})

const archiveProgressColor = [
  { color: '#67c23a', percentage: 60 },
  { color: '#e6a23c', percentage: 80 },
  { color: '#f56c6c', percentage: 100 }
]

// Tab 激活项
const activeTab = ref('list')

// 加载状态
const loading = ref(false)

// 搜索表单
const searchForm = reactive({
  code: '',
  name: '',
  type: '',
  status: '',
  createDate: '',
  retentionPeriod: ''
})

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 记录列表 - Mock数据
const recordList = ref<RecordItem[]>([
  { id: 1, code: 'REC-2026-001', name: '2026年1月质控记录', type: 'TECHNICAL', createDate: '2026-01-15', expiryDate: '2031-01-15', retentionPeriod: '5YEARS', location: 'MAIN', responsible: '张三', status: 'ACTIVE' },
  { id: 2, code: 'REC-2026-002', name: '2026年2月检验报告', type: 'TECHNICAL', createDate: '2026-02-10', expiryDate: '2031-02-10', retentionPeriod: '5YEARS', location: 'MAIN', responsible: '李四', status: 'ACTIVE' },
  { id: 3, code: 'REC-2026-003', name: '内部审核记录2026Q1', type: 'QUALITY', createDate: '2026-03-01', expiryDate: '2036-03-01', retentionPeriod: '10YEARS', location: 'BACKUP', responsible: '王五', status: 'ARCHIVED' },
  { id: 4, code: 'REC-2026-004', name: '管理评审记录2026', type: 'QUALITY', createDate: '2026-01-20', expiryDate: '2036-01-20', retentionPeriod: '10YEARS', location: 'PHYSICAL', responsible: '赵六', status: 'ACTIVE' },
  { id: 5, code: 'REC-2025-015', name: '2025年度培训记录', type: 'ADMIN', createDate: '2025-12-10', expiryDate: '2035-12-10', retentionPeriod: '10YEARS', location: 'CLOUD', responsible: '钱七', status: 'ACTIVE' },
  { id: 6, code: 'REC-2025-016', name: '设备校准记录2025', type: 'TECHNICAL', createDate: '2025-11-15', expiryDate: '2035-11-15', retentionPeriod: 'PERMANENT', location: 'MAIN', responsible: '孙八', status: 'ACTIVE' },
  { id: 7, code: 'REC-2024-008', name: '2024年质量手册', type: 'QUALITY', createDate: '2024-01-05', expiryDate: '2034-01-05', retentionPeriod: 'PERMANENT', location: 'PHYSICAL', responsible: '周九', status: 'ACTIVE' },
  { id: 8, code: 'REC-2023-025', name: '2023年客户投诉记录', type: 'QUALITY', createDate: '2023-06-20', expiryDate: '2028-06-20', retentionPeriod: '5YEARS', location: 'BACKUP', responsible: '吴十', status: 'PENDING_DESTRUCTION' },
  { id: 9, code: 'REC-2023-026', name: '2023年第一季度的室内质控', type: 'TECHNICAL', createDate: '2023-03-15', expiryDate: '2028-03-15', retentionPeriod: '5YEARS', location: 'MAIN', responsible: '郑十一', status: 'EXPIRING' },
  { id: 10, code: 'REC-2022-001', name: '2022年度管理体系文件', type: 'QUALITY', createDate: '2022-01-10', expiryDate: '2032-01-10', retentionPeriod: 'PERMANENT', location: 'PHYSICAL', responsible: '陈十二', status: 'DESTROYED' },
  { id: 11, code: 'REC-2026-005', name: '员工培训考核记录', type: 'ADMIN', createDate: '2026-02-28', expiryDate: '2031-02-28', retentionPeriod: '5YEARS', location: 'CLOUD', responsible: '林十三', status: 'ACTIVE' },
  { id: 12, code: 'REC-2026-006', name: '试剂采购验收记录', type: 'TECHNICAL', createDate: '2026-03-10', expiryDate: '2029-03-10', retentionPeriod: '3YEARS', location: 'MAIN', responsible: '黄十四', status: 'ACTIVE' }
])

// 计算属性：过滤后的记录列表
const filteredRecordList = computed(() => {
  let result = [...recordList.value]
  
  if (searchForm.code) {
    result = result.filter(r => r.code.toLowerCase().includes(searchForm.code.toLowerCase()))
  }
  if (searchForm.name) {
    result = result.filter(r => r.name.toLowerCase().includes(searchForm.name.toLowerCase()))
  }
  if (searchForm.type) {
    result = result.filter(r => r.type === searchForm.type)
  }
  if (searchForm.status) {
    result = result.filter(r => r.status === searchForm.status)
  }
  if (searchForm.createDate) {
    result = result.filter(r => r.createDate === searchForm.createDate)
  }
  if (searchForm.retentionPeriod) {
    result = result.filter(r => r.retentionPeriod === searchForm.retentionPeriod)
  }
  
  pagination.total = result.length
  return result
})

// 待归档记录列表
const pendingArchiveList = computed(() => {
  return recordList.value.filter(r => r.status === 'ACTIVE' && isNearExpiry(r.expiryDate))
})

// 销毁申请列表
const destructionRequests = ref<DestructionRequest[]>([
  { id: 1, recordCode: 'REC-2023-025', recordName: '2023年客户投诉记录', expiryDate: '2028-06-20', applicant: '张三', applyDate: '2026-03-05' },
  { id: 2, recordCode: 'REC-2023-015', recordName: '2023年旧版检验记录', expiryDate: '2028-03-15', applicant: '李四', applyDate: '2026-03-04' }
])

// 销毁历史
const destructionHistory = ref<DestructionHistory[]>([
  { id: 1, recordCode: 'REC-2022-001', recordName: '2022年质量记录', destructionDate: '2025-12-15', destructionMethod: '碎纸机销毁', executor: '王五', witness: '赵六' },
  { id: 2, recordCode: 'REC-2022-030', recordName: '2022年技术记录', destructionDate: '2025-11-20', destructionMethod: '电子删除', executor: '钱七', witness: '孙八' }
])

// 选中的销毁申请
const selectedDestructions = ref<DestructionRequest[]>([])
const selectedArchives = ref<RecordItem[]>([])

// 存储位置
const locations = ref<Location[]>([
  { code: 'MAIN', name: '主服务器存储', device: 'NAS-001', position: '档案室', status: 'online', icon: 'Coin' },
  { code: 'BACKUP', name: '备份服务器', device: 'NAS-002', position: '异地机房', status: 'online', icon: 'Coin' },
  { code: 'PHYSICAL', name: '实体档案室', device: 'Room-101', position: '质量部', status: 'normal', icon: 'Box' },
  { code: 'CLOUD', name: '云存储', device: '阿里云OSS', position: '华东1', status: 'online', icon: 'Cloudy' }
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
  { name: '主存储', icon: 'Coin', color: '#409eff', status: 'success', statusText: '运行正常', count: 3240 },
  { name: '备份存储', icon: 'Coin', color: '#67c23a', status: 'success', statusText: '运行正常', count: 3240 },
  { name: '实体档案室', icon: 'Box', color: '#e6a23c', status: 'success', statusText: '运行正常', count: 568 },
  { name: '云存储', icon: 'Cloudy', color: '#909399', status: 'success', statusText: '运行正常', count: 1200 }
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
  createDate: string
  expiryDate: string
  retentionPeriod: string
  location: string
  responsible: string
  status: string
  description?: string
}

interface RecordForm {
  id?: number
  code: string
  name: string
  type: string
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
    ADMIN: '管理记录'
  }
  return map[type || ''] || type || '-'
}

const getTypeTagType = (type?: string): '' | 'success' | 'warning' | 'danger' | 'info' => {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    QUALITY: 'success',
    TECHNICAL: 'warning',
    ADMIN: 'info'
  }
  return map[type || ''] || 'info'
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

const formatLocation = (location?: string) => {
  const map: Record<string, string> = {
    MAIN: '主服务器',
    BACKUP: '备份服务器',
    PHYSICAL: '实体档案',
    CLOUD: '云存储'
  }
  return map[location || ''] || location || '-'
}

const formatStatus = (status?: string) => {
  const map: Record<string, string> = {
    ACTIVE: '保存中',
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

const getStatusTagType = (status?: string): '' | 'success' | 'warning' | 'danger' | 'info' => {
  const map: Record<string, '' | 'success' | 'warning' | 'danger' | 'info'> = {
    ACTIVE: 'success',
    ARCHIVED: 'info',
    EXPIRING: 'warning',
    PENDING_DESTRUCTION: 'danger',
    DESTROYED: 'info'
  }
  return map[status || ''] || 'info'
}

const formatDate = (date?: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

// 检查是否即将过期（30天内）
const isExpiringSoon = (date?: string) => {
  if (!date) return false
  const expiryDate = new Date(date)
  const today = new Date()
  const diffTime = expiryDate.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays <= 30 && diffDays >= 0
}

// 检查是否接近归档时间（90天内）
const isNearExpiry = (date?: string) => {
  if (!date) return false
  const expiryDate = new Date(date)
  const today = new Date()
  const diffTime = expiryDate.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays <= 90 && diffDays > 30
}

// 方法
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    (searchForm as any)[key] = ''
  })
  ElMessage.success('已重置搜索条件')
}

const searchRecords = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success(`检索完成，共找到 ${filteredRecordList.value.length} 条记录`)
  }, 300)
}

const filterByCategory = (category: string) => {
  searchForm.type = category
  searchRecords()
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
      // 计算到期日期
      const createDate = new Date(form.createDate)
      let expiryDate = new Date(createDate)
      
      switch (form.retentionPeriod) {
        case 'PERMANENT':
          expiryDate = new Date(createDate.getFullYear() + 100, createDate.getMonth(), createDate.getDate())
          break
        case '15YEARS':
          expiryDate = new Date(createDate.getFullYear() + 15, createDate.getMonth(), createDate.getDate())
          break
        case '10YEARS':
          expiryDate = new Date(createDate.getFullYear() + 10, createDate.getMonth(), createDate.getDate())
          break
        case '5YEARS':
          expiryDate = new Date(createDate.getFullYear() + 5, createDate.getMonth(), createDate.getDate())
          break
        case '3YEARS':
          expiryDate = new Date(createDate.getFullYear() + 3, createDate.getMonth(), createDate.getDate())
          break
        case '2YEARS':
          expiryDate = new Date(createDate.getFullYear() + 2, createDate.getMonth(), createDate.getDate())
          break
        case '1YEAR':
          expiryDate = new Date(createDate.getFullYear() + 1, createDate.getMonth(), createDate.getDate())
          break
      }
      
      if (form.id) {
        // 编辑
        const index = recordList.value.findIndex(r => r.id === form.id)
        if (index > -1) {
          recordList.value[index] = { 
            ...recordList.value[index], 
            ...form,
            expiryDate: expiryDate.toISOString().split('T')[0]
          }
        }
        ElMessage.success('保存成功')
      } else {
        // 新增
        const newId = Math.max(...recordList.value.map(r => r.id), 0) + 1
        recordList.value.push({ 
          ...form, 
          id: newId,
          expiryDate: expiryDate.toISOString().split('T')[0]
        })
        statistics.totalRecords++
        statistics.activeRecords++
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
    }
  })
}

const archiveRecord = (row: RecordItem) => {
  if (row.status === 'ARCHIVED' || row.status === 'DESTROYED') {
    ElMessage.warning('该记录状态不允许归档')
    return
  }
  
  ElMessageBox.confirm('确定要归档此记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    const index = recordList.value.findIndex(r => r.id === row.id)
    if (index > -1) {
      recordList.value[index].status = 'ARCHIVED'
      statistics.activeRecords--
      archiveStats.yearCount++
      archiveStats.monthCount++
      ElMessage.success('归档成功')
    }
  })
}

const batchArchive = () => {
  if (selectedArchives.value.length === 0) {
    ElMessage.warning('请至少选择一条记录')
    return
  }
  ElMessageBox.confirm(`确定要批量归档 ${selectedArchives.value.length} 条记录吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(() => {
    selectedArchives.value.forEach(row => {
      const index = recordList.value.findIndex(r => r.id === row.id)
      if (index > -1 && recordList.value[index].status !== 'ARCHIVED') {
        recordList.value[index].status = 'ARCHIVED'
        statistics.activeRecords--
      }
    })
    archiveStats.yearCount += selectedArchives.value.length
    archiveStats.monthCount += selectedArchives.value.length
    ElMessage.success('批量归档成功')
  })
}

const requestDestruction = (row: RecordItem) => {
  if (row.status === 'DESTROYED' || row.status === 'PENDING_DESTRUCTION') {
    ElMessage.warning('该记录已申请销毁或已销毁')
    return
  }
  
  ElMessageBox.confirm('确定要申请销毁此记录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = recordList.value.findIndex(r => r.id === row.id)
    if (index > -1) {
      recordList.value[index].status = 'PENDING_DESTRUCTION'
      // 添加到销毁申请列表
      destructionRequests.value.push({
        id: Date.now(),
        recordCode: row.code,
        recordName: row.name,
        expiryDate: row.expiryDate,
        applicant: '当前用户',
        applyDate: new Date().toISOString().split('T')[0]
      })
      statistics.pendingArchive++
      ElMessage.success('销毁申请已提交')
    }
  })
}

const handleSelectionChange = (val: DestructionRequest[]) => {
  selectedDestructions.value = val
}

const handleArchiveSelectionChange = (val: RecordItem[]) => {
  selectedArchives.value = val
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
    
    if (destructionForm.decision === 'APPROVE') {
      // 更新记录状态
      const recordIndex = recordList.value.findIndex(r => r.code === request.recordCode)
      if (recordIndex > -1) {
        recordList.value[recordIndex].status = 'DESTROYED'
      }
      
      // 添加到历史记录
      destructionHistory.value.unshift({
        id: request.id,
        recordCode: request.recordCode,
        recordName: request.recordName,
        destructionDate: new Date().toISOString().split('T')[0],
        destructionMethod: '碎纸机销毁',
        executor: '当前用户',
        witness: destructionForm.remark || '无'
      })
      
      statistics.destroyedRecords++
      statistics.pendingArchive--
      ElMessage.success('审批通过，记录已销毁')
    } else if (destructionForm.decision === 'REJECT') {
      const recordIndex = recordList.value.findIndex(r => r.code === request.recordCode)
      if (recordIndex > -1) {
        recordList.value[recordIndex].status = 'ACTIVE'
      }
      statistics.pendingArchive--
      ElMessage.info('已拒绝销毁申请')
    } else {
      const recordIndex = recordList.value.findIndex(r => r.code === request.recordCode)
      if (recordIndex > -1) {
        recordList.value[recordIndex].status = 'ACTIVE'
        // 延长保存期限
        const currentExpiry = new Date(recordList.value[recordIndex].expiryDate)
        recordList.value[recordIndex].expiryDate = new Date(currentExpiry.getFullYear() + 2, currentExpiry.getMonth(), currentExpiry.getDate()).toISOString().split('T')[0]
      }
      statistics.pendingArchive--
      ElMessage.success('已延长保存期限')
    }
    
    destructionDialogVisible.value = false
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
    selectedDestructions.value.forEach(request => {
      const index = destructionRequests.value.findIndex(r => r.id === request.id)
      if (index > -1) {
        destructionRequests.value.splice(index, 1)
        destructionHistory.value.unshift({
          id: request.id,
          recordCode: request.recordCode,
          recordName: request.recordName,
          destructionDate: new Date().toISOString().split('T')[0],
          destructionMethod: '碎纸机销毁',
          executor: '当前用户',
          witness: '批量审批'
        })
        
        const recordIndex = recordList.value.findIndex(r => r.code === request.recordCode)
        if (recordIndex > -1) {
          recordList.value[recordIndex].status = 'DESTROYED'
        }
      }
    })
    statistics.destroyedRecords += selectedDestructions.value.length
    statistics.pendingArchive -= selectedDestructions.value.length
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
  ElMessage.info('新增存储位置功能开发中')
}

onMounted(() => {
  // 页面加载初始化
  pagination.total = recordList.value.length
  
  // 更新分类统计
  categoryCount.quality = recordList.value.filter(r => r.type === 'QUALITY').length
  categoryCount.technical = recordList.value.filter(r => r.type === 'TECHNICAL').length
  categoryCount.admin = recordList.value.filter(r => r.type === 'ADMIN').length
})
</script>

<style scoped lang="scss">
// 紫色主题配色
$primary-color: #5a67d8;
$secondary-color: #6b46c1;
$bg-color: #f8fafc;

.record-control-page {
  min-height: 100vh;
  background-color: $bg-color;
}

// 渐变头部 - 新亮医疗科技风格
.page-header {
  background: linear-gradient(135deg, #00c9ff 0%, #92fe9d 100%);
  color: #1a365d;
  padding: 2rem 2.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(0, 201, 255, 0.3);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -10%;
    width: 500px;
    height: 500px;
    background: radial-gradient(circle, rgba(255,255,255,0.3) 0%, transparent 70%);
    border-radius: 50%;
  }

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    p {
      margin: 0.25rem 0 0 0;
      opacity: 0.95;
      font-size: 0.9rem;
    }
  }

  .header-actions {
    display: flex;
    gap: 0.75rem;

    .btn-outline-light {
      background: rgba(255, 255, 255, 0.2);
      border-color: rgba(255, 255, 255, 0.8);
      color: #1a365d;
      font-weight: 500;

      &:hover {
        background: rgba(255, 255, 255, 0.95);
        color: #00c9ff;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }
    }

    .btn-action {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      font-weight: 500;
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);

      &:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
      }
    }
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
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid #e0e6ed;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  animation: slideUp 0.5s ease-out;
  animation-fill-mode: both;
  
  &:nth-child(1) { animation-delay: 0.1s; }
  &:nth-child(2) { animation-delay: 0.2s; }
  &:nth-child(3) { animation-delay: 0.3s; }
  &:nth-child(4) { animation-delay: 0.4s; }

  &:hover {
    box-shadow: 0 12px 32px rgba(90, 103, 216, 0.15);
    transform: translateY(-4px);
    border-color: rgba(90, 103, 216, 0.3);
  }

  .stats-icon {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.75rem;
    margin-bottom: 1rem;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;

    &:hover {
      transform: scale(1.1) rotate(5deg);
    }

    &.bg-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
    }

    &.bg-success {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      color: white;
      box-shadow: 0 8px 20px rgba(17, 153, 142, 0.4);
    }

    &.bg-warning {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
      box-shadow: 0 8px 20px rgba(240, 147, 251, 0.4);
    }

    &.bg-danger {
      background: linear-gradient(135deg, #fc466b 0%, #3f5efb 100%);
      color: white;
      box-shadow: 0 8px 20px rgba(252, 70, 107, 0.4);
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
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid #e8ecf4;
  margin-bottom: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);

  .filter-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f2f5;
  }

  h6 {
    margin: 0;
    font-size: 16px;
    color: #1a365d;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;

    .el-icon {
      color: #667eea;
      font-size: 18px;
    }
  }

  .search-actions {
    display: flex;
    gap: 12px;

    .el-button {
      border-radius: 10px;
      padding: 10px 20px;
      font-weight: 500;
      transition: all 0.3s ease;

      &:first-child {
        border-color: #e2e8f0;
        color: #64748b;

        &:hover {
          border-color: #667eea;
          color: #667eea;
          background: rgba(102, 126, 234, 0.05);
        }
      }

      &:last-child {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
        }
      }
    }
  }

  :deep(.el-form-item__label) {
    color: #4a5568;
    font-weight: 500;
    font-size: 13px;
  }

  :deep(.el-input__wrapper),
  :deep(.el-select .el-input__wrapper) {
    border-radius: 10px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    border: 1px solid #e2e8f0;

    &:hover,
    &:focus {
      border-color: #667eea;
      box-shadow: 0 2px 12px rgba(102, 126, 234, 0.1);
    }
  }
}

// 分类卡片
.category-row {
  margin-bottom: 24px;
}

.category-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e0e6ed;
  transition: all 0.3s ease;
  cursor: pointer;
  height: 100%;

  &:hover {
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  .category-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
  }

  .category-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    color: white;
  }

  &.quality .category-icon {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  &.technical .category-icon {
    background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  }

  &.admin .category-icon {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  }

  h5 {
    margin: 0 0 8px 0;
    font-size: 1.1rem;
  }

  .category-desc {
    color: #718096;
    font-size: 0.85rem;
    margin-bottom: 1rem;
    min-height: 40px;
  }

  .category-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .text-muted {
      color: #718096;
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      gap: 4px;

      strong {
        color: $primary-color;
      }
    }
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

  .record-code {
    background: $bg-color;
    padding: 2px 8px;
    border-radius: 4px;
    font-family: monospace;
    color: $primary-color;
    font-size: 0.85rem;
  }
}

// 保存期限标签
.retention-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  min-width: 50px;

  &.retention-permanent {
    background: #e8f5e9;
    color: #2e7d32;
  }

  &.retention-long {
    background: #e3f2fd;
    color: $primary-color;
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

// 状态标签
.record-status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.25rem 0.5rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 500;
  white-space: nowrap;
  min-width: 60px;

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
    color: $primary-color;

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
    display: flex;
    align-items: center;
    gap: 8px;

    .el-icon {
      color: $primary-color;
    }
  }
}

// 归档统计
.archive-stats-card {
  .archive-stat-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid #ebeef5;

    &:last-child {
      border-bottom: none;
    }

    .stat-label {
      color: #606266;
    }

    .stat-value {
      font-size: 1.25rem;
      font-weight: 600;
      color: $primary-color;

      &.text-warning {
        color: #e6a23c;
      }
    }
  }

  .archive-progress {
    margin-top: 16px;

    .progress-label {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 14px;
      color: #606266;
    }
  }
}

// 归档提示
.archive-tips-card {
  .tips-list {
    list-style: none;
    padding: 0;
    margin: 0;

    li {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
      color: #606266;
      font-size: 14px;

      .el-icon {
        color: #67c23a;
      }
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
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    color: #606266;
    font-size: 13px;

    .el-icon {
      color: $primary-color;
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

      .el-icon {
        font-size: 20px;
        color: $primary-color;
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

  .el-icon {
    font-size: 20px;
    color: $primary-color;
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
    color: $primary-color;
    border-radius: 6px;
    font-size: 13px;

    .el-icon {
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
    background: linear-gradient(135deg, $primary-color 0%, $secondary-color 100%);
    padding: 16px 20px;
    margin-right: 0;

    .el-dialog__title {
      color: white;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }
}

// 文字颜色
.text-danger {
  color: #f56c6c;
}

.text-warning {
  color: #e6a23c;
}

// 关键帧动画
@keyframes slideUp {
  from { 
    opacity: 0; 
    transform: translateY(20px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4); }
  70% { box-shadow: 0 0 0 12px rgba(102, 126, 234, 0); }
  100% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0); }
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 5px rgba(103, 194, 58, 0.5); }
  50% { box-shadow: 0 0 20px rgba(103, 194, 58, 0.8); }
}

// 响应式调整
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;

    .header-actions {
      width: 100%;
      justify-content: center;
    }
  }

  .stats-card {
    margin-bottom: 16px;
  }
}

// ========== 新亮医疗科技风格增强样式 ==========

// 页面淡入动画
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.record-control-page {
  animation: fadeIn 0.5s ease-out;
}

// 按钮脉冲效果
.btn-action {
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4);
    animation: pulse 2s infinite;
  }
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(102, 126, 234, 0); }
  100% { box-shadow: 0 0 0 0 rgba(102, 126, 234, 0); }
}

// Tab标签下划线动画
.record-tabs {
  :deep(.el-tabs__item) {
    position: relative;
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 50%;
      width: 0;
      height: 3px;
      background: linear-gradient(90deg, $primary-color, $secondary-color);
      transition: all 0.3s;
      transform: translateX(-50%);
    }
    
    &:hover::after {
      width: 30%;
    }
    
    &.is-active::after {
      width: 100%;
    }
  }
}

// 表格行悬停增强
.record-table {
  :deep(tr) {
    transition: all 0.2s;
    
    &:hover {
      transform: scale(1.001);
      box-shadow: 0 2px 8px rgba(90, 103, 216, 0.1);
      z-index: 1;
      position: relative;
    }
  }
}

// 分类卡片左边框
.category-card {
  &.quality {
    border-left: 3px solid #667eea;
  }
  
  &.technical {
    border-left: 3px solid #f5576c;
  }
  
  &.admin {
    border-left: 3px solid #00f2fe;
  }
}

// 审批时间线发光
.approval-timeline {
  .approval-item {
    &.completed::before {
      animation: glow 2s infinite;
    }
  }
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(103, 194, 58, 0.4); }
  50% { box-shadow: 0 0 0 6px rgba(103, 194, 58, 0.1); }
}

// 对话框入场动画
.record-dialog {
  :deep(.el-dialog) {
    animation: slideUp 0.3s ease-out;
  }
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(-20px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

// 即将过期闪烁提醒
.status-expiring {
  animation: blink 2s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

// 分页器美化
.pagination-wrapper {
  :deep(.el-pager li) {
    border-radius: 6px;
    transition: all 0.2s;
    
    &:hover,
    &.active {
      background: linear-gradient(135deg, $primary-color, $secondary-color);
      color: white;
      box-shadow: 0 2px 8px rgba(90, 103, 216, 0.3);
    }
  }
}

// 滚动条美化
.page-content {
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  
  ::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }
  
  ::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #c5cae9, #9fa8da);
    border-radius: 4px;
    
    &:hover {
      background: linear-gradient(135deg, $primary-color, $secondary-color);
    }
  }
}
</style>
