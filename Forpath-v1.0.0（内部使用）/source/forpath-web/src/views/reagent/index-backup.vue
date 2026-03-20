<template>
  <div class="reagent-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon class="header-icon"><Delete /></el-icon>试剂耗材管理</h3>
        <p>CNAS-CL02:2023 Clause 6.6 - 试剂和耗材的验收与储存</p>
      </div>
      <div class="header-right">
        <el-button class="btn-outline-light" @click="goBack">
          <el-icon><ArrowLeft /></el-icon>返回
        </el-button>
        <el-button class="btn-action" type="primary" @click="openAddModal">
          <el-icon><Plus /></el-icon>新增批号
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <div class="cnas-notice">
      <el-alert
        title="CNAS-CL02:2023 条款6.6要求"
        description="实验室应建立试剂和耗材的验收、储存和库存管理系统，确保试剂和耗材在有效期内使用，并监控库存水平。"
        type="info"
        :closable="false"
        show-icon
      />
    </div>

    <!-- 内容区域 -->
    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-primary">
            <div class="stat-value">{{ statistics.total }}</div>
            <div class="stat-label">总库中</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-success">
            <div class="stat-value">{{ statistics.valid }}</div>
            <div class="stat-label">在效期内</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-warning">
            <div class="stat-value">{{ statistics.expiring }}</div>
            <div class="stat-label">即将过期</div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="12" :md="6">
          <div class="stat-card border-danger">
            <div class="stat-value">{{ statistics.expired }}</div>
            <div class="stat-label">已过期</div>
          </div>
        </el-col>
      </el-row>

      <!-- Tab标签页 -->
      <el-tabs v-model="activeTab" type="border-card" class="main-tabs">
        <!-- 试剂管理 -->
        <el-tab-pane label="试剂管理" name="reagent">
          <!-- 筛选栏 -->
          <div class="filter-bar">
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="8">
                <el-input
                  v-model="filters.keyword"
                  placeholder="搜索批号/试剂名称/CAS号"
                  clearable
                  @keyup.enter="applyFilters"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                <el-select v-model="filters.supplier" placeholder="全部供应商" clearable @change="applyFilters">
                  <el-option label="全部供应商" value="" />
                  <el-option
                    v-for="item in supplierOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                <el-select v-model="filters.status" placeholder="全部状态" clearable @change="applyFilters">
                  <el-option label="全部状态" value="" />
                  <el-option label="在效期内" value="VALID" />
                  <el-option label="即将过期" value="EXPIRING" />
                  <el-option label="已过期" value="EXPIRED" />
                  <el-option label="库存不足" value="LOW_STOCK" />
                </el-select>
              </el-col>
              <el-col :xs="24" :sm="12" :md="4">
                <el-button type="primary" @click="applyFilters" class="w-100">
                  <el-icon><Search /></el-icon>查询
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 试剂列表表格 -->
          <el-table
            :data="filteredReagentList"
            stripe
            border
            v-loading="loading"
            class="data-table"
          >
            <el-table-column prop="batch_number" label="批次号" min-width="120" />
            <el-table-column prop="type" label="类型" width="90" align="center">
              <template #default="{ row }">
                <el-tag :type="typeDisplayMap[row.type]?.tagType || 'info'" size="small">
                  {{ typeDisplayMap[row.type]?.label || row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="name" label="试剂名称" min-width="150" />
            <el-table-column prop="code" label="试剂编号" min-width="120" />
            <el-table-column prop="cas_number" label="CAS号" min-width="120" />
            <el-table-column prop="specification" label="规格型号" min-width="120" />
            <el-table-column prop="manufacturer" label="生产厂家" min-width="150" />
            <el-table-column prop="storage_condition" label="存储条件" min-width="120" />
            <el-table-column prop="expiry_date" label="有效期" min-width="120">
              <template #default="{ row }">
                <span :class="getExpiryClass(row)">{{ row.expiry_date || '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="stock_quantity" label="库存数量" min-width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="row.stock_quantity <= row.min_stock ? 'danger' : 'success'" effect="plain">
                  {{ row.stock_quantity }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="unit" label="单位" width="80" align="center" />
            <el-table-column prop="in_date" label="入库日期" min-width="120" />
            <el-table-column prop="storage_location" label="存放位置" min-width="120" />
            <el-table-column label="状态" width="100" align="center" fixed="right">
              <template #default="{ row }">
                <el-tag :type="getStatusType(row)" effect="dark" size="small">
                  {{ getStatusText(row) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" align="center" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="viewDetail(row)">
                  <el-icon><View /></el-icon>查看
                </el-button>
                <el-button type="primary" link size="small" @click="editItem(row)">
                  <el-icon><Edit /></el-icon>编辑
                </el-button>
                <el-button type="danger" link size="small" @click="deleteItem(row)">
                  <el-icon><Delete /></el-icon>删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            class="pagination"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </el-tab-pane>

        <!-- 耗材管理 -->
        <el-tab-pane label="耗材管理" name="consumable">
          <!-- 筛选栏 -->
          <div class="filter-bar">
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="10">
                <el-input
                  v-model="consumableFilters.keyword"
                  placeholder="搜索耗材名称/耗材编号"
                  clearable
                  @keyup.enter="applyConsumableFilters"
                >
                  <template #prefix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <el-select v-model="consumableFilters.manufacturer" placeholder="全部生产厂家" clearable @change="applyConsumableFilters">
                  <el-option label="全部生产厂家" value="" />
                  <el-option
                    v-for="item in manufacturerOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                  />
                </el-select>
              </el-col>
              <el-col :xs="24" :sm="12" :md="6">
                <el-button type="primary" @click="applyConsumableFilters" class="w-100">
                  <el-icon><Search /></el-icon>查询
                </el-button>
              </el-col>
            </el-row>
          </div>

          <!-- 耗材列表表格 -->
          <el-table
            :data="filteredConsumableList"
            stripe
            border
            v-loading="consumableLoading"
            class="data-table"
          >
            <el-table-column prop="name" label="耗材名称" min-width="180" />
            <el-table-column prop="code" label="耗材编号" min-width="120" />
            <el-table-column prop="specification" label="规格型号" min-width="150" />
            <el-table-column prop="manufacturer" label="生产厂家" min-width="180" />
            <el-table-column prop="unit" label="单位" width="100" align="center" />
            <el-table-column prop="stock_quantity" label="库存数量" min-width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="row.stock_quantity <= row.min_stock ? 'danger' : 'success'" effect="plain">
                  {{ row.stock_quantity }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="min_stock" label="库存预警值" min-width="100" align="center">
              <template #default="{ row }">
                <span class="warning-value">{{ row.min_stock }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" align="center" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="viewConsumableDetail(row)">
                  <el-icon><View /></el-icon>查看
                </el-button>
                <el-button type="primary" link size="small" @click="editConsumable(row)">
                  <el-icon><Edit /></el-icon>编辑
                </el-button>
                <el-button type="danger" link size="small" @click="deleteConsumable(row)">
                  <el-icon><Delete /></el-icon>删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <!-- 分页 -->
          <el-pagination
            v-model:current-page="consumablePagination.currentPage"
            v-model:page-size="consumablePagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="consumablePagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            class="pagination"
            @size-change="handleConsumableSizeChange"
            @current-change="handleConsumableCurrentChange"
          />
        </el-tab-pane>

        <!-- 入库记录 -->
        <el-tab-pane label="入库记录" name="inbound">
          <div class="filter-bar">
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="8">
                <el-date-picker
                  v-model="inboundFilters.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                  @change="applyInboundFilters"
                />
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <el-input
                  v-model="inboundFilters.keyword"
                  placeholder="搜索试剂/耗材名称"
                  clearable
                  @keyup.enter="applyInboundFilters"
                />
              </el-col>
              <el-col :xs="24" :sm="12" :md="4">
                <el-button type="primary" @click="applyInboundFilters" class="w-100">
                  <el-icon><Search /></el-icon>查询
                </el-button>
              </el-col>
              <el-col :xs="24" :sm="12" :md="4">
                <el-button type="success" @click="exportInbound" class="w-100">
                  <el-icon><Download /></el-icon>导出
                </el-button>
              </el-col>
            </el-row>
          </div>

          <el-table :data="inboundList" stripe border v-loading="inboundLoading" class="data-table">
            <el-table-column type="index" label="序号" width="70" align="center" />
            <el-table-column prop="batch_number" label="批次号" min-width="120" />
            <el-table-column prop="name" label="名称" min-width="150" />
            <el-table-column prop="type" label="类型" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="typeDisplayMap[row.type]?.tagType || 'info'" size="small">
                  {{ typeDisplayMap[row.type]?.label || row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="入库数量" width="100" align="center" />
            <el-table-column prop="unit" label="单位" width="80" align="center" />
            <el-table-column prop="supplier" label="供应商" min-width="150" />
            <el-table-column prop="in_date" label="入库日期" min-width="120" />
            <el-table-column prop="operator" label="操作人" width="100" align="center" />
            <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
          </el-table>

          <el-pagination
            v-model:current-page="inboundPagination.currentPage"
            v-model:page-size="inboundPagination.pageSize"
            :total="inboundPagination.total"
            layout="total, prev, pager, next"
            class="pagination"
          />
        </el-tab-pane>

        <!-- 出库记录 -->
        <el-tab-pane label="出库记录" name="outbound">
          <div class="filter-bar">
            <el-row :gutter="16">
              <el-col :xs="24" :sm="12" :md="8">
                <el-date-picker
                  v-model="outboundFilters.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始日期"
                  end-placeholder="结束日期"
                  value-format="YYYY-MM-DD"
                  @change="applyOutboundFilters"
                />
              </el-col>
              <el-col :xs="24" :sm="12" :md="8">
                <el-input
                  v-model="outboundFilters.keyword"
                  placeholder="搜索试剂/耗材名称"
                  clearable
                  @keyup.enter="applyOutboundFilters"
                />
              </el-col>
              <el-col :xs="24" :sm="12" :md="4">
                <el-button type="primary" @click="applyOutboundFilters" class="w-100">
                  <el-icon><Search /></el-icon>查询
                </el-button>
              </el-col>
              <el-col :xs="24" :sm="12" :md="4">
                <el-button type="success" @click="exportOutbound" class="w-100">
                  <el-icon><Download /></el-icon>导出
                </el-button>
              </el-col>
            </el-row>
          </div>

          <el-table :data="outboundList" stripe border v-loading="outboundLoading" class="data-table">
            <el-table-column type="index" label="序号" width="70" align="center" />
            <el-table-column prop="batch_number" label="批次号" min-width="120" />
            <el-table-column prop="name" label="名称" min-width="150" />
            <el-table-column prop="type" label="类型" width="100" align="center">
              <template #default="{ row }">
                <el-tag :type="typeDisplayMap[row.type]?.tagType || 'info'" size="small">
                  {{ typeDisplayMap[row.type]?.label || row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="出库数量" width="100" align="center" />
            <el-table-column prop="unit" label="单位" width="80" align="center" />
            <el-table-column prop="purpose" label="用途" min-width="150" />
            <el-table-column prop="out_date" label="出库日期" min-width="120" />
            <el-table-column prop="operator" label="操作人" width="100" align="center" />
            <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
          </el-table>

          <el-pagination
            v-model:current-page="outboundPagination.currentPage"
            v-model:page-size="outboundPagination.pageSize"
            :total="outboundPagination.total"
            layout="total, prev, pager, next"
            class="pagination"
          />
        </el-tab-pane>

        <!-- 库存预警 -->
        <el-tab-pane label="库存预警" name="warning">
          <div class="warning-tabs">
            <el-tabs type="card">
              <el-tab-pane label="库存不足预警">
                <el-table :data="lowStockList" stripe border v-loading="warningLoading">
                  <el-table-column type="index" label="序号" width="70" align="center" />
                  <el-table-column prop="name" label="名称" min-width="180" />
                  <el-table-column prop="code" label="编号" min-width="120" />
                  <el-table-column prop="type" label="类型" width="100" align="center">
                    <template #default="{ row }">
                      <el-tag :type="typeDisplayMap[row.type]?.tagType || 'info'" size="small">
                        {{ typeDisplayMap[row.type]?.label || row.type }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="stock_quantity" label="当前库存" width="100" align="center">
                    <template #default="{ row }">
                      <span class="danger-text">{{ row.stock_quantity }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="min_stock" label="预警值" width="100" align="center" />
                  <el-table-column prop="unit" label="单位" width="80" align="center" />
                  <el-table-column label="缺口" width="100" align="center">
                    <template #default="{ row }">
                      <span class="danger-text">{{ row.min_stock - row.stock_quantity }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="120" align="center">
                    <template #default="{ row }">
                      <el-button type="primary" link size="small" @click="openInboundModal(row)">
                        <el-icon><Plus /></el-icon>入库
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>

              <el-tab-pane label="即将过期预警">
                <el-table :data="expiringList" stripe border v-loading="warningLoading">
                  <el-table-column type="index" label="序号" width="70" align="center" />
                  <el-table-column prop="batch_number" label="批次号" min-width="120" />
                  <el-table-column prop="name" label="试剂名称" min-width="180" />
                  <el-table-column prop="expiry_date" label="有效期至" min-width="120">
                    <template #default="{ row }">
                      <span class="warning-text">{{ row.expiry_date }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="剩余天数" width="100" align="center">
                    <template #default="{ row }">
                      <el-tag :type="getRemainingDays(row) <= 7 ? 'danger' : 'warning'" effect="dark" size="small">
                        {{ getRemainingDays(row) }}天
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="stock_quantity" label="库存数量" width="100" align="center" />
                  <el-table-column prop="unit" label="单位" width="80" align="center" />
                  <el-table-column prop="storage_location" label="存放位置" min-width="120" />
                  <el-table-column label="操作" width="120" align="center">
                    <template #default="{ row }">
                      <el-button type="danger" link size="small" @click="disposeItem(row)">
                        <el-icon><CircleClose /></el-icon>报废
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>

              <el-tab-pane label="已过期清单">
                <el-table :data="expiredList" stripe border v-loading="warningLoading">
                  <el-table-column type="index" label="序号" width="70" align="center" />
                  <el-table-column prop="batch_number" label="批次号" min-width="120" />
                  <el-table-column prop="name" label="试剂名称" min-width="180" />
                  <el-table-column prop="expiry_date" label="过期日期" min-width="120">
                    <template #default="{ row }">
                      <span class="danger-text">{{ row.expiry_date }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column label="已过期天数" width="100" align="center">
                    <template #default="{ row }">
                      <span class="danger-text">{{ Math.abs(getRemainingDays(row)) }}天</span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="stock_quantity" label="库存数量" width="100" align="center" />
                  <el-table-column prop="unit" label="单位" width="80" align="center" />
                  <el-table-column prop="storage_location" label="存放位置" min-width="120" />
                  <el-table-column label="操作" width="120" align="center">
                    <template #default="{ row }">
                      <el-button type="danger" link size="small" @click="disposeItem(row)">
                        <el-icon><CircleClose /></el-icon>报废
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-tab-pane>
            </el-tabs>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑弹窗 - 试剂 -->
    <el-dialog
      v-model="reagentModal.visible"
      :title="reagentModal.isEdit ? '编辑试剂' : '新增试剂'"
      width="800px"
      destroy-on-close
    >
      <el-form
        ref="reagentFormRef"
        :model="reagentForm"
        :rules="reagentRules"
        label-width="100px"
        class="reagent-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="试剂名称" prop="name">
              <el-input v-model="reagentForm.name" placeholder="请输入试剂名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="试剂编号" prop="code">
              <el-input v-model="reagentForm.code" placeholder="请输入试剂编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="类型" prop="type">
              <el-select v-model="reagentForm.type" placeholder="请选择类型" style="width: 100%">
                <el-option label="试剂" value="REAGENT" />
                <el-option label="标准品" value="STANDARD" />
                <el-option label="质控品" value="CONTROL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="CAS号" prop="cas_number">
              <el-input v-model="reagentForm.cas_number" placeholder="请输入CAS号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="批次号" prop="batch_number">
              <el-input v-model="reagentForm.batch_number" placeholder="请输入批次号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格型号" prop="specification">
              <el-input v-model="reagentForm.specification" placeholder="请输入规格型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="reagentForm.unit" placeholder="请选择单位" style="width: 100%">
                <el-option label="瓶" value="瓶" />
                <el-option label="盒" value="盒" />
                <el-option label="支" value="支" />
                <el-option label="包" value="包" />
                <el-option label="套" value="套" />
                <el-option label="g" value="g" />
                <el-option label="mg" value="mg" />
                <el-option label="L" value="L" />
                <el-option label="mL" value="mL" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生产厂家" prop="manufacturer">
              <el-input v-model="reagentForm.manufacturer" placeholder="请输入生产厂家" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商" prop="supplier">
              <el-input v-model="reagentForm.supplier" placeholder="请输入供应商" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="存储条件" prop="storage_condition">
              <el-select v-model="reagentForm.storage_condition" placeholder="请选择存储条件" style="width: 100%">
                <el-option label="常温" value="常温" />
                <el-option label="2-8°C冷藏" value="2-8°C冷藏" />
                <el-option label="-20°C冷冻" value="-20°C冷冻" />
                <el-option label="-80°C超低温" value="-80°C超低温" />
                <el-option label="避光保存" value="避光保存" />
                <el-option label="干燥保存" value="干燥保存" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存放位置" prop="storage_location">
              <el-input v-model="reagentForm.storage_location" placeholder="请输入存放位置" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="有效期" prop="expiry_date">
              <el-date-picker
                v-model="reagentForm.expiry_date"
                type="date"
                placeholder="请选择有效期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入库日期" prop="in_date">
              <el-date-picker
                v-model="reagentForm.in_date"
                type="date"
                placeholder="请选择入库日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="库存数量" prop="stock_quantity">
              <el-input-number v-model="reagentForm.stock_quantity" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存预警值" prop="min_stock">
              <el-input-number v-model="reagentForm.min_stock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="reagentModal.visible = false">取消</el-button>
        <el-button type="primary" @click="saveReagent" :loading="reagentModal.loading">保存</el-button>
      </template>
    </el-dialog>

    <!-- 新增/编辑弹窗 - 耗材 -->
    <el-dialog
      v-model="consumableModal.visible"
      :title="consumableModal.isEdit ? '编辑耗材' : '新增耗材'"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="consumableFormRef"
        :model="consumableForm"
        :rules="consumableRules"
        label-width="100px"
        class="consumable-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="耗材名称" prop="name">
              <el-input v-model="consumableForm.name" placeholder="请输入耗材名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="耗材编号" prop="code">
              <el-input v-model="consumableForm.code" placeholder="请输入耗材编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格型号" prop="specification">
              <el-input v-model="consumableForm.specification" placeholder="请输入规格型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="consumableForm.unit" placeholder="请选择单位" style="width: 100%">
                <el-option label="个" value="个" />
                <el-option label="包" value="包" />
                <el-option label="盒" value="盒" />
                <el-option label="箱" value="箱" />
                <el-option label="卷" value="卷" />
                <el-option label="套" value="套" />
                <el-option label="片" value="片" />
                <el-option label="支" value="支" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="生产厂家" prop="manufacturer">
              <el-input v-model="consumableForm.manufacturer" placeholder="请输入生产厂家" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="库存数量" prop="stock_quantity">
              <el-input-number v-model="consumableForm.stock_quantity" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="库存预警值" prop="min_stock">
              <el-input-number v-model="consumableForm.min_stock" :min="0" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="consumableModal.visible = false">取消</el-button>
        <el-button type="primary" @click="saveConsumable" :loading="consumableModal.loading">保存</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailModal.visible"
      title="详情信息"
      width="600px"
      destroy-on-close
    >
      <el-descriptions :column="2" border v-if="detailModal.data">
        <el-descriptions-item label="名称">{{ detailModal.data.name }}</el-descriptions-item>
        <el-descriptions-item label="编号">{{ detailModal.data.code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="批次号">{{ (detailModal.data as any).batch_number || '-' }}</el-descriptions-item>
        <el-descriptions-item label="CAS号">{{ (detailModal.data as any).cas_number || '-' }}</el-descriptions-item>
        <el-descriptions-item label="规格型号">{{ detailModal.data.specification || '-' }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ detailModal.data.unit || '-' }}</el-descriptions-item>
        <el-descriptions-item label="生产厂家">{{ detailModal.data.manufacturer || '-' }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ (detailModal.data as any).supplier || '-' }}</el-descriptions-item>
        <el-descriptions-item label="存储条件">{{ (detailModal.data as any).storage_condition || '-' }}</el-descriptions-item>
        <el-descriptions-item label="存放位置">{{ (detailModal.data as any).storage_location || '-' }}</el-descriptions-item>
        <el-descriptions-item label="有效期">{{ (detailModal.data as any).expiry_date || '-' }}</el-descriptions-item>
        <el-descriptions-item label="入库日期">{{ (detailModal.data as any).in_date || '-' }}</el-descriptions-item>
        <el-descriptions-item label="库存数量">
          <el-tag :type="detailModal.data.stock_quantity <= detailModal.data.min_stock ? 'danger' : 'success'">
            {{ detailModal.data.stock_quantity }} {{ detailModal.data.unit }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="库存预警值">{{ detailModal.data.min_stock }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <!-- 入库弹窗 -->
    <el-dialog
      v-model="inboundModal.visible"
      title="入库操作"
      width="500px"
      destroy-on-close
    >
      <el-form ref="inboundFormRef" :model="inboundForm" :rules="inboundRules" label-width="100px">
        <el-form-item label="名称">
          <el-input v-model="inboundModal.itemName" disabled />
        </el-form-item>
        <el-form-item label="入库数量" prop="quantity">
          <el-input-number v-model="inboundForm.quantity" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="供应商" prop="supplier">
          <el-input v-model="inboundForm.supplier" placeholder="请输入供应商" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="inboundForm.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="inboundModal.visible = false">取消</el-button>
        <el-button type="primary" @click="confirmInbound">确认入库</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { ArrowLeft, Plus, Search, View, Edit, Delete, Download } from '@element-plus/icons-vue'
const router = useRouter()

// ==================== 响应式数据 ====================

// 当前激活的Tab
const activeTab = ref('reagent')

// 加载状态
const loading = ref(false)
const consumableLoading = ref(false)
const inboundLoading = ref(false)
const outboundLoading = ref(false)
const warningLoading = ref(false)

// 统计信息
const statistics = reactive({
  total: 0,
  valid: 0,
  expiring: 0,
  expired: 0
})

// 试剂筛选条件
const filters = reactive({
  keyword: '',
  supplier: '',
  status: ''
})

// 耗材筛选条件
const consumableFilters = reactive({
  keyword: '',
  manufacturer: ''
})

// 入库筛选条件
const inboundFilters = reactive({
  dateRange: [] as string[],
  keyword: ''
})

// 出库筛选条件
const outboundFilters = reactive({
  dateRange: [] as string[],
  keyword: ''
})

// 选项数据
const supplierOptions = ref<string[]>([])
const manufacturerOptions = ref<string[]>([])

// 数据列表
const reagentList = ref<ReagentItem[]>([])
const consumableList = ref<ConsumableItem[]>([])
const inboundList = ref<StockRecord[]>([])
const outboundList = ref<StockRecord[]>([])
const lowStockList = ref<(ReagentItem | ConsumableItem)[]>([])
const expiringList = ref<ReagentItem[]>([])
const expiredList = ref<ReagentItem[]>([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const consumablePagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const inboundPagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

const outboundPagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// ==================== 类型定义 ====================

interface ReagentItem {
  id: number
  name: string
  code: string
  cas_number?: string
  batch_number: string
  specification?: string
  manufacturer?: string
  supplier?: string
  storage_condition?: string
  storage_location?: string
  expiry_date?: string
  in_date?: string
  stock_quantity: number
  unit: string
  min_stock: number
  type: 'REAGENT' | 'STANDARD' | 'CONTROL'
}

interface ConsumableItem {
  id: number
  name: string
  code: string
  specification?: string
  manufacturer?: string
  stock_quantity: number
  unit: string
  min_stock: number
  type: 'CONSUMABLE'
}

// 类型显示映射
const typeDisplayMap: Record<string, { label: string; tagType: any }> = {
  'REAGENT': { label: '试剂', tagType: 'primary' },
  'CONSUMABLE': { label: '耗材', tagType: 'success' },
  'STANDARD': { label: '标准品', tagType: 'warning' },
  'CONTROL': { label: '质控品', tagType: 'danger' }
}

interface StockRecord {
  id: number
  batch_number?: string
  name: string
  type: 'REAGENT' | 'CONSUMABLE' | 'STANDARD' | 'CONTROL'
  quantity: number
  unit: string
  supplier?: string
  purpose?: string
  in_date?: string
  out_date?: string
  operator: string
  remark?: string
}

// ==================== 计算属性 ====================

// 筛选后的试剂列表
const filteredReagentList = computed(() => {
  let result = [...reagentList.value]
  
  if (filters.keyword) {
    const keyword = filters.keyword.toLowerCase()
    result = result.filter(r => 
      r.name.toLowerCase().includes(keyword) ||
      r.batch_number.toLowerCase().includes(keyword) ||
      (r.cas_number && r.cas_number.toLowerCase().includes(keyword))
    )
  }
  
  if (filters.supplier) {
    result = result.filter(r => r.supplier === filters.supplier)
  }
  
  if (filters.status) {
    const today = new Date()
    result = result.filter(r => {
      if (!r.expiry_date) return false
      const days = Math.ceil((new Date(r.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
      
      switch (filters.status) {
        case 'EXPIRED':
          return days < 0
        case 'EXPIRING':
          return days >= 0 && days <= 30
        case 'VALID':
          return days > 30 && r.stock_quantity > r.min_stock
        case 'LOW_STOCK':
          return r.stock_quantity <= r.min_stock
        default:
          return true
      }
    })
  }
  
  return result
})

// 筛选后的耗材列表
const filteredConsumableList = computed(() => {
  let result = [...consumableList.value]
  
  if (consumableFilters.keyword) {
    const keyword = consumableFilters.keyword.toLowerCase()
    result = result.filter(c => 
      c.name.toLowerCase().includes(keyword) ||
      c.code.toLowerCase().includes(keyword)
    )
  }
  
  if (consumableFilters.manufacturer) {
    result = result.filter(c => c.manufacturer === consumableFilters.manufacturer)
  }
  
  return result
})

// ==================== 弹窗相关 ====================

// 试剂弹窗
const reagentModal = reactive({
  visible: false,
  isEdit: false,
  loading: false,
  editId: 0
})

const reagentFormRef = ref<FormInstance>()
const reagentForm = reactive<Partial<ReagentItem>>({
  name: '',
  code: '',
  type: 'REAGENT',
  cas_number: '',
  batch_number: '',
  specification: '',
  unit: '瓶',
  manufacturer: '',
  supplier: '',
  storage_condition: '常温',
  storage_location: '',
  expiry_date: '',
  in_date: '',
  stock_quantity: 0,
  min_stock: 5
})

const reagentRules: FormRules = {
  name: [{ required: true, message: '请输入试剂名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入试剂编号', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  batch_number: [{ required: true, message: '请输入批次号', trigger: 'blur' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  expiry_date: [{ required: true, message: '请选择有效期', trigger: 'change' }],
  stock_quantity: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  min_stock: [{ required: true, message: '请输入库存预警值', trigger: 'blur' }]
}

// 耗材弹窗
const consumableModal = reactive({
  visible: false,
  isEdit: false,
  loading: false,
  editId: 0
})

const consumableFormRef = ref<FormInstance>()
const consumableForm = reactive<Partial<ConsumableItem>>({
  name: '',
  code: '',
  specification: '',
  unit: '个',
  manufacturer: '',
  stock_quantity: 0,
  min_stock: 10
})

const consumableRules: FormRules = {
  name: [{ required: true, message: '请输入耗材名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入耗材编号', trigger: 'blur' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }],
  stock_quantity: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  min_stock: [{ required: true, message: '请输入库存预警值', trigger: 'blur' }]
}

// 详情弹窗
const detailModal = reactive({
  visible: false,
  data: null as (ReagentItem | ConsumableItem | null)
})

// 入库弹窗
const inboundModal = reactive({
  visible: false,
  itemName: '',
  itemId: 0,
  itemType: '' as 'REAGENT' | 'CONSUMABLE' | 'STANDARD' | 'CONTROL'
})

const inboundFormRef = ref<FormInstance>()
const inboundForm = reactive({
  quantity: 1,
  supplier: '',
  remark: ''
})

const inboundRules: FormRules = {
  quantity: [{ required: true, message: '请输入入库数量', trigger: 'blur' }],
  supplier: [{ required: true, message: '请输入供应商', trigger: 'blur' }]
}

// ==================== 方法 ====================

// 返回上一页
const goBack = () => {
  router.back()
}

// 打开新增弹窗
const openAddModal = () => {
  if (activeTab.value === 'reagent') {
    reagentModal.isEdit = false
    reagentModal.editId = 0
    Object.assign(reagentForm, {
      name: '',
      code: '',
      type: 'REAGENT',
      cas_number: '',
      batch_number: '',
      specification: '',
      unit: '瓶',
      manufacturer: '',
      supplier: '',
      storage_condition: '常温',
      storage_location: '',
      expiry_date: '',
      in_date: new Date().toISOString().split('T')[0],
      stock_quantity: 0,
      min_stock: 5
    })
    reagentModal.visible = true
  } else if (activeTab.value === 'consumable') {
    consumableModal.isEdit = false
    consumableModal.editId = 0
    Object.assign(consumableForm, {
      name: '',
      code: '',
      specification: '',
      unit: '个',
      manufacturer: '',
      stock_quantity: 0,
      min_stock: 10
    })
    consumableModal.visible = true
  }
}

// 保存试剂
const saveReagent = async () => {
  if (!reagentFormRef.value) return
  
  await reagentFormRef.value.validate((valid) => {
    if (valid) {
      reagentModal.loading = true
      
      setTimeout(() => {
        if (reagentModal.isEdit) {
          const index = reagentList.value.findIndex(r => r.id === reagentModal.editId)
          if (index !== -1) {
            reagentList.value[index] = { 
              ...reagentList.value[index], 
              ...reagentForm 
            } as ReagentItem
          }
          ElMessage.success('更新成功')
        } else {
          const newReagent: ReagentItem = {
            id: Date.now(),
            ...reagentForm,
            type: reagentForm.type || 'REAGENT'
          } as ReagentItem
          reagentList.value.unshift(newReagent)
          ElMessage.success('新增成功')
        }
        
        reagentModal.visible = false
        reagentModal.loading = false
        updateStatistics()
        loadSupplierOptions()
      }, 500)
    }
  })
}

// 保存耗材
const saveConsumable = async () => {
  if (!consumableFormRef.value) return
  
  await consumableFormRef.value.validate((valid) => {
    if (valid) {
      consumableModal.loading = true
      
      setTimeout(() => {
        if (consumableModal.isEdit) {
          const index = consumableList.value.findIndex(c => c.id === consumableModal.editId)
          if (index !== -1) {
            consumableList.value[index] = { 
              ...consumableList.value[index], 
              ...consumableForm 
            } as ConsumableItem
          }
          ElMessage.success('更新成功')
        } else {
          const newConsumable: ConsumableItem = {
            id: Date.now(),
            ...consumableForm,
            type: 'CONSUMABLE'
          } as ConsumableItem
          consumableList.value.unshift(newConsumable)
          ElMessage.success('新增成功')
        }
        
        consumableModal.visible = false
        consumableModal.loading = false
        updateStatistics()
        loadManufacturerOptions()
      }, 500)
    }
  })
}

// 编辑试剂
const editItem = (row: ReagentItem) => {
  reagentModal.isEdit = true
  reagentModal.editId = row.id
  Object.assign(reagentForm, { ...row })
  reagentModal.visible = true
}

// 编辑耗材
const editConsumable = (row: ConsumableItem) => {
  consumableModal.isEdit = true
  consumableModal.editId = row.id
  Object.assign(consumableForm, { ...row })
  consumableModal.visible = true
}

// 查看详情
const viewDetail = (row: ReagentItem) => {
  detailModal.data = row
  detailModal.visible = true
}

// 查看耗材详情
const viewConsumableDetail = (row: ConsumableItem) => {
  detailModal.data = row
  detailModal.visible = true
}

// 删除试剂
const deleteItem = (row: ReagentItem) => {
  ElMessageBox.confirm('确定要删除该试剂吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    reagentList.value = reagentList.value.filter(r => r.id !== row.id)
    ElMessage.success('删除成功')
    updateStatistics()
  })
}

// 删除耗材
const deleteConsumable = (row: ConsumableItem) => {
  ElMessageBox.confirm('确定要删除该耗材吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    consumableList.value = consumableList.value.filter(c => c.id !== row.id)
    ElMessage.success('删除成功')
    updateStatistics()
  })
}

// 打开入库弹窗
const openInboundModal = (row: ReagentItem | ConsumableItem) => {
  inboundModal.itemName = row.name
  inboundModal.itemId = row.id
  inboundModal.itemType = row.type
  inboundForm.quantity = 1
  inboundForm.supplier = ''
  inboundForm.remark = ''
  inboundModal.visible = true
}

// 确认入库
const confirmInbound = async () => {
  if (!inboundFormRef.value) return
  
  await inboundFormRef.value.validate((valid) => {
    if (valid) {
      // 更新库存
      if (inboundModal.itemType === 'REAGENT') {
        const item = reagentList.value.find(r => r.id === inboundModal.itemId)
        if (item) {
          item.stock_quantity += inboundForm.quantity
        }
      } else {
        const item = consumableList.value.find(c => c.id === inboundModal.itemId)
        if (item) {
          item.stock_quantity += inboundForm.quantity
        }
      }
      
      // 添加入库记录
      const record: StockRecord = {
        id: Date.now(),
        name: inboundModal.itemName,
        type: inboundModal.itemType,
        quantity: inboundForm.quantity,
        unit: inboundModal.itemType === 'REAGENT' 
          ? reagentList.value.find(r => r.id === inboundModal.itemId)?.unit || ''
          : consumableList.value.find(c => c.id === inboundModal.itemId)?.unit || '',
        supplier: inboundForm.supplier,
        in_date: new Date().toISOString().split('T')[0],
        operator: '当前用户',
        remark: inboundForm.remark
      }
      inboundList.value.unshift(record)
      
      ElMessage.success('入库成功')
      inboundModal.visible = false
      updateStatistics()
      loadWarningData()
    }
  })
}

// 报废物品
const disposeItem = (row: ReagentItem) => {
  ElMessageBox.confirm(`确定要报废 ${row.name} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 添加出库记录
    const record: StockRecord = {
      id: Date.now(),
      batch_number: row.batch_number,
      name: row.name,
      type: 'REAGENT',
      quantity: row.stock_quantity,
      unit: row.unit,
      purpose: '过期报废',
      out_date: new Date().toISOString().split('T')[0],
      operator: '当前用户',
      remark: '已过期报废'
    }
    outboundList.value.unshift(record)
    
    // 从列表中移除
    reagentList.value = reagentList.value.filter(r => r.id !== row.id)
    ElMessage.success('报废成功')
    updateStatistics()
    loadWarningData()
  })
}

// 应用筛选
const applyFilters = () => {
  pagination.currentPage = 1
}

const applyConsumableFilters = () => {
  consumablePagination.currentPage = 1
}

const applyInboundFilters = () => {
  inboundPagination.currentPage = 1
}

const applyOutboundFilters = () => {
  outboundPagination.currentPage = 1
}

// 导出
const exportInbound = () => {
  ElMessage.success('入库记录导出成功')
}

const exportOutbound = () => {
  ElMessage.success('出库记录导出成功')
}

// 分页处理
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
}

const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
}

const handleConsumableSizeChange = (size: number) => {
  consumablePagination.pageSize = size
}

const handleConsumableCurrentChange = (page: number) => {
  consumablePagination.currentPage = page
}

// 获取状态类型
const getStatusType = (row: ReagentItem): string => {
  const today = new Date()
  if (!row.expiry_date) return 'info'
  const days = Math.ceil((new Date(row.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  
  if (days < 0) return 'danger'
  if (days <= 30) return 'warning'
  if (row.stock_quantity <= row.min_stock) return 'warning'
  return 'success'
}

// 获取状态文本
const getStatusText = (row: ReagentItem): string => {
  const today = new Date()
  if (!row.expiry_date) return '未知'
  const days = Math.ceil((new Date(row.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  
  if (days < 0) return '已过期'
  if (days <= 30) return '即将过期'
  if (row.stock_quantity <= row.min_stock) return '库存不足'
  return '在效期内'
}

// 获取过期样式
const getExpiryClass = (row: ReagentItem): string => {
  const today = new Date()
  if (!row.expiry_date) return ''
  const days = Math.ceil((new Date(row.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  
  if (days < 0) return 'expired'
  if (days <= 30) return 'expiring'
  return ''
}

// 获取剩余天数
const getRemainingDays = (row: ReagentItem): number => {
  const today = new Date()
  if (!row.expiry_date) return 0
  return Math.ceil((new Date(row.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

// 更新统计
const updateStatistics = () => {
  const allItems = [...reagentList.value, ...consumableList.value]
  const today = new Date()
  
  statistics.total = allItems.length
  statistics.valid = allItems.filter(r => {
    if (r.type === 'CONSUMABLE') return r.stock_quantity > r.min_stock
    if (!('expiry_date' in r) || !r.expiry_date) return true
    const days = Math.ceil((new Date(r.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return days > 30 && r.stock_quantity > r.min_stock
  }).length
  statistics.expiring = reagentList.value.filter(r => {
    if (!r.expiry_date) return false
    const days = Math.ceil((new Date(r.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return days >= 0 && days <= 30
  }).length
  statistics.expired = reagentList.value.filter(r => {
    if (!r.expiry_date) return false
    const days = Math.ceil((new Date(r.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return days < 0
  }).length
}

// 加载供应商选项
const loadSupplierOptions = () => {
  const suppliers = new Set<string>()
  reagentList.value.forEach(r => {
    if (r.supplier) suppliers.add(r.supplier)
  })
  supplierOptions.value = Array.from(suppliers)
}

// 加载生产厂家选项
const loadManufacturerOptions = () => {
  const manufacturers = new Set<string>()
  consumableList.value.forEach(c => {
    if (c.manufacturer) manufacturers.add(c.manufacturer)
  })
  manufacturerOptions.value = Array.from(manufacturers)
}

// 加载预警数据
const loadWarningData = () => {
  const today = new Date()
  
  // 库存不足
  lowStockList.value = [...reagentList.value, ...consumableList.value].filter(
    r => r.stock_quantity <= r.min_stock
  )
  
  // 即将过期
  expiringList.value = reagentList.value.filter(r => {
    if (!r.expiry_date) return false
    const days = Math.ceil((new Date(r.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return days >= 0 && days <= 30
  })
  
  // 已过期
  expiredList.value = reagentList.value.filter(r => {
    if (!r.expiry_date) return false
    const days = Math.ceil((new Date(r.expiry_date).getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return days < 0
  })
}

// 初始化数据
const initData = () => {
  // 初始化试剂数据
  reagentList.value = [
    {
      id: 1,
      name: '氯化钠',
      code: 'RE-2024-001',
      cas_number: '7647-14-5',
      batch_number: 'LOT202401001',
      specification: '分析纯, 500g/瓶',
      manufacturer: '国药集团化学试剂有限公司',
      supplier: '国药集团',
      storage_condition: '常温',
      storage_location: 'A1-01-01',
      expiry_date: '2026-12-31',
      in_date: '2024-01-15',
      stock_quantity: 50,
      unit: '瓶',
      min_stock: 10,
      type: 'REAGENT'
    },
    {
      id: 2,
      name: '乙醇',
      code: 'RE-2024-002',
      cas_number: '64-17-5',
      batch_number: 'LOT202402001',
      specification: '无水乙醇, 500mL/瓶',
      manufacturer: '西陇科学股份有限公司',
      supplier: '西陇科学',
      storage_condition: '避光保存',
      storage_location: 'A1-02-03',
      expiry_date: '2025-06-30',
      in_date: '2024-02-20',
      stock_quantity: 30,
      unit: '瓶',
      min_stock: 5,
      type: 'REAGENT'
    },
    {
      id: 3,
      name: '盐酸',
      code: 'RE-2024-003',
      cas_number: '7647-01-0',
      batch_number: 'LOT202403001',
      specification: '优级纯, 500mL/瓶',
      manufacturer: '广东光华科技股份有限公司',
      supplier: '光华科技',
      storage_condition: '常温',
      storage_location: 'A1-03-02',
      expiry_date: '2025-12-31',
      in_date: '2024-03-10',
      stock_quantity: 20,
      unit: '瓶',
      min_stock: 5,
      type: 'REAGENT'
    },
    {
      id: 4,
      name: 'PBS缓冲液',
      code: 'RE-2024-004',
      cas_number: '-',
      batch_number: 'LOT202404001',
      specification: '1X, 500mL/瓶',
      manufacturer: '赛默飞世尔科技',
      supplier: '赛默飞',
      storage_condition: '2-8°C冷藏',
      storage_location: 'B1-01-01',
      expiry_date: '2024-12-31',
      in_date: '2024-04-05',
      stock_quantity: 15,
      unit: '瓶',
      min_stock: 5,
      type: 'REAGENT'
    },
    {
      id: 5,
      name: '胎牛血清',
      code: 'RE-2024-005',
      cas_number: '-',
      batch_number: 'LOT202405001',
      specification: '优级, 100mL/瓶',
      manufacturer: 'Gibco',
      supplier: '赛默飞',
      storage_condition: '-20°C冷冻',
      storage_location: 'C1-01-01',
      expiry_date: '2025-03-15',
      in_date: '2024-05-20',
      stock_quantity: 8,
      unit: '瓶',
      min_stock: 3,
      type: 'REAGENT'
    },
    {
      id: 6,
      name: '标准血清',
      code: 'STD-2024-001',
      cas_number: '-',
      batch_number: 'STD202401001',
      specification: '人源标准血清, 5mL/支',
      manufacturer: '国家标准物质中心',
      supplier: '国家标准物质中心',
      storage_condition: '-20°C冷冻',
      storage_location: 'C2-01-01',
      expiry_date: '2026-06-30',
      in_date: '2024-01-10',
      stock_quantity: 12,
      unit: '支',
      min_stock: 3,
      type: 'STANDARD'
    },
    {
      id: 7,
      name: '质控血清 Level 1',
      code: 'QC-2024-001',
      cas_number: '-',
      batch_number: 'QC202401001',
      specification: '生化质控品水平1, 5mL/支',
      manufacturer: '伯乐生命医学产品',
      supplier: '伯乐',
      storage_condition: '2-8°C冷藏',
      storage_location: 'B2-01-01',
      expiry_date: '2025-09-30',
      in_date: '2024-02-15',
      stock_quantity: 20,
      unit: '支',
      min_stock: 5,
      type: 'CONTROL'
    },
    {
      id: 8,
      name: '质控血清 Level 2',
      code: 'QC-2024-002',
      cas_number: '-',
      batch_number: 'QC202402001',
      specification: '生化质控品水平2, 5mL/支',
      manufacturer: '伯乐生命医学产品',
      supplier: '伯乐',
      storage_condition: '2-8°C冷藏',
      storage_location: 'B2-01-02',
      expiry_date: '2025-09-30',
      in_date: '2024-02-15',
      stock_quantity: 18,
      unit: '支',
      min_stock: 5,
      type: 'CONTROL'
    }
  ]
  
  // 初始化耗材数据
  consumableList.value = [
    {
      id: 101,
      name: '移液器吸头',
      code: 'CO-2024-001',
      specification: '1000μL, 蓝色, 无菌',
      manufacturer: 'Eppendorf',
      stock_quantity: 5000,
      unit: '个',
      min_stock: 1000,
      type: 'CONSUMABLE'
    },
    {
      id: 102,
      name: '离心管',
      code: 'CO-2024-002',
      specification: '15mL, 锥形底, 无菌',
      manufacturer: 'Corning',
      stock_quantity: 800,
      unit: '个',
      min_stock: 200,
      type: 'CONSUMABLE'
    },
    {
      id: 103,
      name: '培养皿',
      code: 'CO-2024-003',
      specification: '90mm, 无菌',
      manufacturer: 'BD Falcon',
      stock_quantity: 300,
      unit: '个',
      min_stock: 100,
      type: 'CONSUMABLE'
    },
    {
      id: 104,
      name: 'PCR管',
      code: 'CO-2024-004',
      specification: '0.2mL, 平盖, 透明',
      manufacturer: 'Axygen',
      stock_quantity: 2000,
      unit: '个',
      min_stock: 500,
      type: 'CONSUMABLE'
    },
    {
      id: 105,
      name: '乳胶手套',
      code: 'CO-2024-005',
      specification: '中号, 无粉, 一次性',
      manufacturer: '爱马斯',
      stock_quantity: 50,
      unit: '盒',
      min_stock: 20,
      type: 'CONSUMABLE'
    }
  ]
  
  // 初始化入库记录
  inboundList.value = [
    {
      id: 1,
      batch_number: 'LOT202401001',
      name: '氯化钠',
      type: 'REAGENT',
      quantity: 100,
      unit: '瓶',
      supplier: '国药集团',
      in_date: '2024-01-15',
      operator: '张三',
      remark: '常规采购'
    },
    {
      id: 2,
      batch_number: 'LOT202402001',
      name: '乙醇',
      type: 'REAGENT',
      quantity: 50,
      unit: '瓶',
      supplier: '西陇科学',
      in_date: '2024-02-20',
      operator: '李四',
      remark: '实验用'
    },
    {
      id: 3,
      name: '移液器吸头',
      type: 'CONSUMABLE',
      quantity: 10000,
      unit: '个',
      supplier: 'Eppendorf代理商',
      in_date: '2024-03-01',
      operator: '王五',
      remark: '季度采购'
    }
  ]
  
  // 初始化出库记录
  outboundList.value = [
    {
      id: 1,
      batch_number: 'LOT202401001',
      name: '氯化钠',
      type: 'REAGENT',
      quantity: 10,
      unit: '瓶',
      purpose: '生理盐水配制',
      out_date: '2024-03-10',
      operator: '张三',
      remark: '常规实验'
    },
    {
      id: 2,
      name: '移液器吸头',
      type: 'CONSUMABLE',
      quantity: 2000,
      unit: '个',
      purpose: 'PCR实验',
      out_date: '2024-03-15',
      operator: '李四',
      remark: '批量使用'
    }
  ]
  
  pagination.total = reagentList.value.length
  consumablePagination.total = consumableList.value.length
  inboundPagination.total = inboundList.value.length
  outboundPagination.total = outboundList.value.length
}

// ==================== 生命周期 ====================

onMounted(() => {
  loading.value = true
  
  setTimeout(() => {
    initData()
    updateStatistics()
    loadSupplierOptions()
    loadManufacturerOptions()
    loadWarningData()
    loading.value = false
  }, 500)
})
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$sky-primary: #667eea;
$sky-secondary: #6b46c1;
$sky-accent: #8b5cf6;
$sky-light: #ede9fe;
$sky-bg: #f8fafc;

.reagent-management {
  min-height: 100vh;
  background-color: $sky-bg;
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
  
  &:hover {
    box-shadow: 0 4px 12px rgba(14, 165, 233, 0.3);
  }

  .header-left {
    h3 {
      margin: 0;
      font-weight: 600;
      font-size: 1.5rem;
      
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .header-icon {
        font-size: 1.5rem;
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
    gap: 0.75rem;

    .btn-outline-light {
      background: rgba(255,255,255,0.2);
      border: 1px solid rgba(255,255,255,0.3);
      color: white;

      &:hover {
        background: rgba(255,255,255,0.3);
        color: white;
      }
    }

    .btn-action {
      background: #667eea;
      border: 1px solid #667eea;
      color: white;

      &:hover {
        background: #6b46c1;
        border-color: #6b46c1;
      }
    }
  }
}

// CNAS条款提示条
.cnas-notice {
  padding: 1rem 2rem 0;

  :deep(.el-alert) {
    margin-bottom: 0;
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem 2rem;
}

// 统计卡片
.stat-cards {
  margin-bottom: 1.5rem;

  .stat-card {
    background: white;
    border-radius: 12px;
    padding: 1.5rem;
    border-left: 4px solid;
    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    transition: all 0.3s ease;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    
    &.border-primary { border-left-color: #667eea; }
    &.border-success { border-left-color: #28a745; }
    &.border-warning { border-left-color: #ffc107; }
    &.border-danger { border-left-color: #dc3545; }
  }

  .stat-value {
    font-size: 2rem;
    font-weight: 700;
    color: #333;
  }

  .stat-label {
    color: #666;
    font-size: 0.875rem;
    margin-top: 0.25rem;
  }
}

// Tab标签页
.main-tabs {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;

  :deep(.el-tabs__header) {
    margin: 0;
    background: #f8f9fa;
    border-bottom: 1px solid #e9ecef;
  }

  :deep(.el-tabs__item) {
    font-weight: 500;
    color: #666;

    &.is-active {
      color: #667eea;
      background: white;
    }

    &:hover {
      color: #667eea;
    }
  }

  :deep(.el-tabs__content) {
    padding: 1.25rem;
  }
}

// 筛选栏
.filter-bar {
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 12px;

  .el-input,
  .el-select {
    width: 100%;
  }
}

// 数据表格
.data-table {
  margin-bottom: 1rem;
  border-radius: 12px;
  overflow: hidden;

  :deep(.el-table__header) {
    th {
      background: #f8fafc;
      font-weight: 600;
      color: #495057;
    }
  }

  :deep(.el-table__row) {
    &:hover {
      background: #f8fafc;
    }
  }
}

// 分页
.pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 1rem;
}

// 预警子标签页
.warning-tabs {
  :deep(.el-tabs__header) {
    background: transparent;
    border-bottom: 1px solid #e4e7ed;
    margin-bottom: 1rem;
  }
}

// 表单
.reagent-management-form,
.consumable-form {
  .el-select {
    width: 100%;
  }
}

// 文本样式
.expired {
  color: #dc3545;
  font-weight: 600;
}

.expiring {
  color: #ffc107;
  font-weight: 600;
}

.warning-value {
  color: #ffc107;
  font-weight: 600;
}

.danger-text {
  color: #dc3545;
  font-weight: 600;
}

.warning-text {
  color: #ffc107;
  font-weight: 600;
}

// 工具类
.w-100 {
  width: 100%;
}

// 响应式
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;

    .header-right {
      width: 100%;
      justify-content: center;
    }
  }

  .content-wrapper {
    padding: 1rem;
  }

  .stat-cards {
    .el-col {
      margin-bottom: 0.75rem;
    }
  }
}
</style>
