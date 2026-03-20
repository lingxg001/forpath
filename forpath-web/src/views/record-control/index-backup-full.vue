<template>
  <div class="record-control-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon class="header-icon"><FolderChecked /></el-icon> 记录控制</h3>
        <p class="header-subtitle">CNAS-CL02:2023 第8.4条 记录控制</p>
      </div>
      <div class="header-actions">
        <el-button @click="$router.back()">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="openAddModal">
          <el-icon><Plus /></el-icon> 新增记录类型
        </el-button>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="content-wrapper">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stats-row">
        <el-col :span="6">
          <div class="stats-card">
            <div class="stats-icon bg-primary">
              <el-icon><Collection /></el-icon>
            </div>
            <div class="stats-value">{{ stats.recordTypes }}</div>
            <div class="stats-label">记录类型</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card">
            <div class="stats-icon bg-success">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stats-value">{{ stats.totalRecords }}</div>
            <div class="stats-label">总记录数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card">
            <div class="stats-icon bg-warning">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stats-value">{{ stats.pendingArchive }}</div>
            <div class="stats-label">待归档数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stats-card">
            <div class="stats-icon bg-danger">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stats-value">{{ stats.expiring }}</div>
            <div class="stats-label">将过期数</div>
          </div>
        </el-col>
      </el-row>

      <!-- 标签页 -->
      <el-tabs v-model="activeTab" class="record-tabs" type="border-card">
        <!-- 记录类型配置 -->
        <el-tab-pane name="type">
          <template #label>
            <span class="tab-label"><el-icon><Grid /></el-icon> 记录类型配置</span>
          </template>
          
          <!-- 记录类型概览卡片 -->
          <el-row :gutter="16" class="mb-4">
            <el-col :span="12">
              <div class="record-type-card">
                <div class="d-flex justify-between align-start">
                  <div class="record-type-icon record-type-quality">
                    <el-icon><Medal /></el-icon>
                  </div>
                  <span class="retention-badge retention-permanent">
                    <el-icon><Infinite /></el-icon> 永久保存
                  </span>
                </div>
                <h5 class="type-title">质量记录</h5>
                <p class="type-desc">与管理活动相关的记录，包括质量手册、程序文件、审核记录等</p>
                <div class="d-flex justify-between align-center mt-3">
                  <span class="text-muted small">
                    <el-icon><Document /></el-icon> 已配置 <strong>{{ qualityCount }}</strong> 种类
                  </span>
                  <el-button size="small" @click="filterByCategory('QUALITY')">
                    <el-icon><Setting /></el-icon> 配置
                  </el-button>
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="record-type-card">
                <div class="d-flex justify-between align-start">
                  <div class="record-type-icon record-type-technical">
                    <el-icon><Microscope /></el-icon>
                  </div>
                  <span class="retention-badge retention-long">
                    <el-icon><Calendar /></el-icon> 长期保存
                  </span>
                </div>
                <h5 class="type-title">技术记录</h5>
                <p class="type-desc">与技术活动相关的记录，包括检验记录、质控记录、设备记录等</p>
                <div class="d-flex justify-between align-center mt-3">
                  <span class="text-muted small">
                    <el-icon><Document /></el-icon> 已配置 <strong>{{ technicalCount }}</strong> 种类
                  </span>
                  <el-button size="small" type="danger" plain @click="filterByCategory('TECHNICAL')">
                    <el-icon><Setting /></el-icon> 配置
                  </el-button>
                </div>
              </div>
            </el-col>
          </el-row>

          <!-- 记录类型清单表格 -->
          <el-card class="content-card">
            <template #header>
              <div class="card-header">
                <span><el-icon><List /></el-icon> 记录类型清单</span>
                <el-radio-group v-model="categoryFilter" size="small" @change="filterByCategory">
                  <el-radio-button label="ALL">全部</el-radio-button>
                  <el-radio-button label="QUALITY">质量记录</el-radio-button>
                  <el-radio-button label="TECHNICAL">技术记录</el-radio-button>
                </el-radio-group>
              </div>
            </template>
            <el-table :data="filteredRecordTypes" stripe class="table-modern" v-loading="loading">
              <el-table-column prop="code" label="类型编码" min-width="100">
                <template #default="{ row }">
                  <code>{{ row.code }}</code>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="记录名称" min-width="150" />
              <el-table-column prop="category" label="分类" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.category === 'QUALITY' ? 'primary' : row.category === 'TECHNICAL' ? 'danger' : 'info'">
                    {{ formatCategory(row.category) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="retentionPeriod" label="保存期限" width="100">
                <template #default="{ row }">
                  <span v-html="formatRetention(row.retentionPeriod)" />
                </template>
              </el-table-column>
              <el-table-column prop="storageMedium" label="存储介质" width="90">
                <template #default="{ row }">
                  <span v-html="formatMedium(row.storageMedium)" />
                </template>
              </el-table-column>
              <el-table-column prop="location" label="存档位置" width="110">
                <template #default="{ row }">
                  <span v-html="formatLocation(row.location)" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="{ row }">
                  <el-button size="small" class="action-btn-view" @click="viewRecordType(row.id)">
                    <el-icon><View /></el-icon>
                  </el-button>
                  <el-button size="small" class="action-btn-edit" @click="editRecordTypeById(row.id)">
                    <el-icon><Edit /></el-icon>
                  </el-button>
                  <el-button size="small" class="action-btn-delete" @click="deleteRecordType(row.id)">
                    <el-icon><Delete /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <!-- 记录检索 -->
        <el-tab-pane name="search">
          <template #label>
            <span class="tab-label"><el-icon><Search /></el-icon> 记录检索</span>
          </template>
          
          <!-- 搜索筛选区 -->
          <div class="search-filter-card">
            <h6 class="mb-3"><el-icon><Filter /></el-icon> 检索条件</h6>
            <el-row :gutter="16">
              <el-col :span="6">
                <div class="form-item">
                  <label class="form-label">记录编号</label>
                  <el-input v-model="searchForm.code" placeholder="输入记录编号" clearable />
                </div>
              </el-col>
              <el-col :span="6">
                <div class="form-item">
                  <label class="form-label">记录名称</label>
                  <el-input v-model="searchForm.name" placeholder="输入记录名称" clearable />
                </div>
              </el-col>
              <el-col :span="4">
                <div class="form-item">
                  <label class="form-label">记录分类</label>
                  <el-select v-model="searchForm.category" placeholder="全部" clearable style="width: 100%">
                    <el-option label="全部" value="" />
                    <el-option label="质量记录" value="QUALITY" />
                    <el-option label="技术记录" value="TECHNICAL" />
                  </el-select>
                </div>
              </el-col>
              <el-col :span="4">
                <div class="form-item">
                  <label class="form-label">记录状态</label>
                  <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 100%">
                    <el-option label="全部" value="" />
                    <el-option label="在用" value="ACTIVE" />
                    <el-option label="已归档" value="ARCHIVED" />
                    <el-option label="即将过期" value="EXPIRING" />
                    <el-option label="待销毁" value="PENDING_DESTRUCTION" />
                    <el-option label="已销毁" value="DESTROYED" />
                  </el-select>
                </div>
              </el-col>
              <el-col :span="4">
                <div class="form-item">
                  <label class="form-label">创建日期</label>
                  <el-date-picker v-model="searchForm.date" type="date" placeholder="选择日期" style="width: 100%" value-format="YYYY-MM-DD" />
                </div>
              </el-col>
            </el-row>
            <div class="search-actions">
              <el-button @click="resetSearch">
                <el-icon><CircleClose /></el-icon> 重置
              </el-button>
              <el-button type="primary" @click="searchRecords">
                <el-icon><Search /></el-icon> 检索
              </el-button>
            </div>
          </div>

          <!-- 检索结果 -->
          <el-card class="content-card">
            <template #header>
              <div class="card-header">
                <span><el-icon><List /></el-icon> 检索结果</span>
                <span class="text-muted small">共 {{ filteredRecords.length }} 条记录</span>
              </div>
            </template>
            <el-table :data="filteredRecords" stripe class="table-modern" v-loading="searchLoading">
              <el-table-column prop="code" label="记录编号" min-width="130">
                <template #default="{ row }">
                  <code>{{ row.code }}</code>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="记录名称" min-width="150" />
              <el-table-column prop="category" label="类型" width="100">
                <template #default="{ row }">
                  <el-tag :type="row.category === 'QUALITY' ? 'primary' : 'danger'">
                    {{ row.category === 'QUALITY' ? '质量记录' : '技术记录' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="creator" label="创建人" width="100" />
              <el-table-column prop="createDate" label="创建日期" width="110">
                <template #default="{ row }">
                  {{ formatDate(row.createDate) }}
                </template>
              </el-table-column>
              <el-table-column prop="expiryDate" label="保存期限" width="110">
                <template #default="{ row }">
                  {{ formatDate(row.expiryDate) }}
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="100">
                <template #default="{ row }">
                  <span v-html="formatRecordStatus(row.status)" />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" fixed="right">
                <template #default="{ row }">
                  <el-button size="small" class="action-btn-view" @click="viewRecord(row.id)">
                    <el-icon><View /></el-icon>
                  </el-button>
                  <el-button size="small" class="action-btn-archive" @click="archiveRecord(row.id)">
                    <el-icon><Box /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <!-- 电子签名 -->
        <el-tab-pane name="signature">
          <template #label>
            <span class="tab-label"><el-icon><EditPen /></el-icon> 电子签名</span>
          </template>
          
          <el-row :gutter="16">
            <el-col :span="16">
              <!-- 电子签名配置 -->
              <el-card class="content-card mb-4">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><Shield /></el-icon> 电子签名配置</span>
                  </div>
                </template>
                <el-row :gutter="16">
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">签名类型</label>
                      <el-select v-model="signatureConfig.type" style="width: 100%">
                        <el-option label="数字签名" value="DIGITAL" />
                        <el-option label="生物识别签名" value="BIOMETRIC" />
                        <el-option label="图像签名" value="IMAGE" />
                      </el-select>
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">加密算法</label>
                      <el-select v-model="signatureConfig.algorithm" style="width: 100%">
                        <el-option label="RSA-2048" value="RSA2048" />
                        <el-option label="RSA-4096" value="RSA4096" />
                        <el-option label="ECDSA-P256" value="ECDSA" />
                      </el-select>
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">签名有效期(天)</label>
                      <el-input-number v-model="signatureConfig.validity" :min="1" :max="3650" style="width: 100%" />
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">时间戳服务</label>
                      <el-select v-model="signatureConfig.timestampService" style="width: 100%">
                        <el-option label="内部时间戳" value="INTERNAL" />
                        <el-option label="外部TSA服务" value="EXTERNAL" />
                      </el-select>
                    </div>
                  </el-col>
                  <el-col :span="24">
                    <div class="checkbox-group">
                      <el-checkbox v-model="signatureConfig.requirePassword">签名需密码验证</el-checkbox>
                      <el-checkbox v-model="signatureConfig.requireMFA">启用双因素认证</el-checkbox>
                      <el-checkbox v-model="signatureConfig.auditLog">记录审计日志</el-checkbox>
                    </div>
                  </el-col>
                </el-row>
              </el-card>

              <!-- 签名权限管理 -->
              <el-card class="content-card">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><User /></el-icon> 签名权限管理</span>
                  </div>
                </template>
                <el-table :data="signaturePermissions" stripe class="table-modern">
                  <el-table-column prop="role" label="角色" min-width="120" />
                  <el-table-column prop="recordType" label="记录类型" min-width="120" />
                  <el-table-column prop="signatureAuth" label="签名权限" width="100">
                    <template #default="{ row }">
                      <el-tag :type="row.signatureAuth ? 'success' : 'info'">{{ row.signatureAuth ? '是' : '否' }}</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="approvalAuth" label="审批权限" width="100">
                    <template #default="{ row }">
                      <el-tag :type="row.approvalAuth ? 'success' : 'info'">{{ row.approvalAuth ? '是' : '否' }}</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="80">
                    <template #default="{ row }">
                      <el-button size="small" class="action-btn-edit" @click="editSignaturePermission(row.role)">
                        <el-icon><Edit /></el-icon>
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-card>
            </el-col>

            <el-col :span="8">
              <!-- 签名预览 -->
              <div class="e-signature-card mb-4">
                <h6 class="mb-3"><el-icon><EditPen /></el-icon> 签名预览</h6>
                <div class="signature-preview" @click="triggerSignatureUpload">
                  <el-icon v-if="!signatureImage" :size="48" class="signature-icon"><Edit /></el-icon>
                  <img v-else :src="signatureImage" class="signature-image">
                  <p class="signature-text">{{ signatureImage ? signatureFileName : '点击上传签名图像' }}</p>
                </div>
                <input ref="signatureFileInput" type="file" accept="image/*" style="display:none" @change="handleSignatureUpload">
                <el-button style="width: 100%" @click="triggerSignatureUpload">
                  <el-icon><Upload /></el-icon> 上传签名
                </el-button>
                <el-button v-if="signatureImage" type="danger" plain style="width: 100%; margin-top: 8px; margin-left: 0" @click="clearSignature">
                  <el-icon><Delete /></el-icon> 清除签名
                </el-button>
              </div>

              <!-- 签名要求 -->
              <el-card class="content-card">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><InfoFilled /></el-icon> 签名要求</span>
                  </div>
                </template>
                <ul class="requirement-list">
                  <li><el-icon class="text-success"><CircleCheckFilled /></el-icon> 签名与签名人唯一关联</li>
                  <li><el-icon class="text-success"><CircleCheckFilled /></el-icon> 签名时间可追溯</li>
                  <li><el-icon class="text-success"><CircleCheckFilled /></el-icon> 签名后内容不可篡改</li>
                  <li><el-icon class="text-success"><CircleCheckFilled /></el-icon> 符合21 CFR Part 11</li>
                  <li><el-icon class="text-success"><CircleCheckFilled /></el-icon> 符合电子签名法</li>
                </ul>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 销毁审批 -->
        <el-tab-pane name="destruction">
          <template #label>
            <span class="tab-label"><el-icon><DeleteFilled /></el-icon> 销毁审批</span>
          </template>
          
          <el-row :gutter="16">
            <el-col :span="16">
              <!-- 待销毁记录清单 -->
              <el-card class="content-card mb-4">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><DeleteFilled /></el-icon> 待销毁记录清单</span>
                    <el-button type="danger" size="small" @click="batchApproveDestruction">
                      <el-icon><CircleCheck /></el-icon> 批量审批
                    </el-button>
                  </div>
                </template>
                <el-table :data="destructionRequests" stripe class="table-modern" @selection-change="handleDestructionSelectionChange">
                  <el-table-column type="selection" width="50" />
                  <el-table-column prop="recordCode" label="记录编号" min-width="130" />
                  <el-table-column prop="recordName" label="记录名称" min-width="150" />
                  <el-table-column prop="expiryDate" label="到期日期" width="110">
                    <template #default="{ row }">
                      {{ formatDate(row.expiryDate) }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="applicant" label="申请人" width="100" />
                  <el-table-column prop="applyDate" label="申请日期" width="110">
                    <template #default="{ row }">
                      {{ formatDate(row.applyDate) }}
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="120" fixed="right">
                    <template #default="{ row }">
                      <el-button size="small" class="action-btn-view" @click="viewDestructionDetail(row.id)">
                        <el-icon><View /></el-icon>
                      </el-button>
                      <el-button size="small" class="action-btn-edit" @click="openDestructionModal(row.id)">
                        <el-icon><CircleCheck /></el-icon>
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-card>

              <!-- 销毁历史 -->
              <el-card class="content-card">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><Clock /></el-icon> 销毁历史</span>
                  </div>
                </template>
                <el-table :data="destructionHistory" stripe class="table-modern">
                  <el-table-column prop="recordCode" label="记录编号" min-width="130" />
                  <el-table-column prop="recordName" label="记录名称" min-width="150" />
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

            <el-col :span="8">
              <!-- 审批流程 -->
              <el-card class="content-card mb-4">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><Checked /></el-icon> 审批流程</span>
                  </div>
                </template>
                <div class="approval-timeline">
                  <div class="approval-item completed">
                    <h6>记录到期</h6>
                    <p class="text-muted small">系统自动检测保存期限到期记录</p>
                  </div>
                  <div class="approval-item completed">
                    <h6>销毁申请</h6>
                    <p class="text-muted small">档案管理员提交销毁申请</p>
                  </div>
                  <div class="approval-item pending">
                    <h6>质量负责人审批</h6>
                    <p class="text-muted small">质量负责人审核销毁申请</p>
                  </div>
                  <div class="approval-item">
                    <h6>技术负责人审批</h6>
                    <p class="text-muted small">技术负责人审核技术记录销毁</p>
                  </div>
                  <div class="approval-item">
                    <h6>执行销毁</h6>
                    <p class="text-muted small">指定人员执行销毁并记录</p>
                  </div>
                </div>
              </el-card>

              <!-- 销毁注意事项 -->
              <el-card class="content-card">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><WarningFilled /></el-icon> 销毁注意事项</span>
                  </div>
                </template>
                <el-alert type="warning" :closable="false" class="mb-3">
                  <template #title>
                    <el-icon><Warning /></el-icon> 销毁前必须确认记录已超过保存期
                  </template>
                </el-alert>
                <ul class="requirement-list">
                  <li><el-icon class="text-primary"><Check /></el-icon> 质量记录保存≥6年</li>
                  <li><el-icon class="text-primary"><Check /></el-icon> 检验记录保存≥检验报告后2年</li>
                  <li><el-icon class="text-primary"><Check /></el-icon> 人员档案保存≥离职后5年</li>
                  <li><el-icon class="text-primary"><Check /></el-icon> 设备记录保存≥设备寿命</li>
                  <li><el-icon class="text-primary"><Check /></el-icon> 需双人见证销毁过程</li>
                </ul>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 存档位置 -->
        <el-tab-pane name="location">
          <template #label>
            <span class="tab-label"><el-icon><Location /></el-icon> 存档位置</span>
          </template>
          
          <el-row :gutter="16">
            <el-col :span="8">
              <!-- 存储位置列表 -->
              <el-card class="content-card">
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
                    :key="loc.id"
                    class="location-item"
                    :class="{ active: selectedLocation?.id === loc.id }"
                    @click="selectLocation(loc)"
                  >
                    <div class="d-flex justify-between align-center">
                      <div>
                        <el-icon class="me-2">
                          <component :is="loc.icon" />
                        </el-icon>
                        <strong>{{ loc.name }}</strong>
                        <div class="small text-muted">{{ loc.device }} / {{ loc.physical }}</div>
                      </div>
                      <el-tag :type="loc.status === '在线' ? 'success' : 'info'" size="small">{{ loc.status }}</el-tag>
                    </div>
                  </div>
                </div>
              </el-card>
            </el-col>

            <el-col :span="16">
              <!-- 位置详情 -->
              <el-card class="content-card mb-4">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><InfoFilled /></el-icon> 位置详情</span>
                  </div>
                </template>
                <el-row :gutter="16" v-if="selectedLocation">
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">位置名称</label>
                      <el-input v-model="selectedLocation.name" readonly />
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">设备编号</label>
                      <el-input v-model="selectedLocation.device" readonly />
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">物理位置</label>
                      <el-input v-model="selectedLocation.physical" readonly />
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">负责人</label>
                      <el-input v-model="selectedLocation.manager" readonly />
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">存储容量</label>
                      <el-input v-model="selectedLocation.capacity" readonly />
                    </div>
                  </el-col>
                  <el-col :span="12">
                    <div class="form-item">
                      <label class="form-label">已用容量</label>
                      <div class="d-flex align-center">
                        <el-progress :percentage="selectedLocation.usedPercent" style="flex: 1; margin-right: 8px" />
                        <span class="small">{{ selectedLocation.used }}</span>
                      </div>
                    </div>
                  </el-col>
                  <el-col :span="24">
                    <div class="form-item">
                      <label class="form-label">环境条件</label>
                      <el-row :gutter="8">
                        <el-col :span="6">
                          <div class="env-condition">
                            <el-icon class="text-primary"><Odometer /></el-icon>
                            <div class="small">温度: 22°C</div>
                          </div>
                        </el-col>
                        <el-col :span="6">
                          <div class="env-condition">
                            <el-icon class="text-primary"><Drizzling /></el-icon>
                            <div class="small">湿度: 45%</div>
                          </div>
                        </el-col>
                        <el-col :span="6">
                          <div class="env-condition">
                            <el-icon class="text-primary"><Lightning /></el-icon>
                            <div class="small">UPS: 正常</div>
                          </div>
                        </el-col>
                        <el-col :span="6">
                          <div class="env-condition">
                            <el-icon class="text-primary"><Fire-extinguisher /></el-icon>
                            <div class="small">消防: 正常</div>
                          </div>
                        </el-col>
                      </el-row>
                    </div>
                  </el-col>
                  <el-col :span="24">
                    <div class="form-item">
                      <label class="form-label">访问控制</label>
                      <div class="d-flex gap-2 flex-wrap">
                        <span class="location-tag"><el-icon><Key /></el-icon> 生物识别</span>
                        <span class="location-tag"><el-icon><Lock /></el-icon> 门禁</span>
                        <span class="location-tag"><el-icon><VideoCamera /></el-icon> 视频监控</span>
                        <span class="location-tag"><el-icon><Document /></el-icon> 出入登记</span>
                      </div>
                    </div>
                  </el-col>
                </el-row>
              </el-card>

              <!-- 存储位置分布 -->
              <el-card class="content-card">
                <template #header>
                  <div class="card-header">
                    <span><el-icon><Grid /></el-icon> 存储位置分布</span>
                  </div>
                </template>
                <el-row :gutter="16">
                  <el-col :span="6" v-for="dist in locationDistribution" :key="dist.name">
                    <div class="location-dist-card">
                      <el-icon :size="32" :class="dist.iconClass"><component :is="dist.icon" /></el-icon>
                      <div class="mt-2">
                        <div class="fw-bold">{{ dist.name }}</div>
                        <div class="small text-success">{{ dist.status }}</div>
                        <div class="small text-muted">{{ dist.count }} 条记录</div>
                      </div>
                    </div>
                  </el-col>
                </el-row>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑记录类型弹窗 -->
    <el-dialog v-model="typeModalVisible" :title="typeModalTitle" width="700px" :close-on-click-modal="false">
      <el-form :model="typeForm" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="类型编码" required>
              <el-input v-model="typeForm.code" placeholder="如：QR-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="记录名称" required>
              <el-input v-model="typeForm.name" placeholder="输入记录名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="记录分类" required>
              <el-select v-model="typeForm.category" placeholder="请选择" style="width: 100%">
                <el-option label="质量记录" value="QUALITY" />
                <el-option label="技术记录" value="TECHNICAL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保存期限" required>
              <el-select v-model="typeForm.retentionPeriod" placeholder="请选择" style="width: 100%">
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
            <el-form-item label="存储介质" required>
              <el-select v-model="typeForm.storageMedium" placeholder="请选择" style="width: 100%">
                <el-option label="电子" value="ELECTRONIC" />
                <el-option label="纸质" value="PAPER" />
                <el-option label="混合" value="HYBRID" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存档位置" required>
              <el-select v-model="typeForm.location" placeholder="请选择" style="width: 100%">
                <el-option label="主服务器存储" value="MAIN" />
                <el-option label="备份服务器" value="BACKUP" />
                <el-option label="实体档案室" value="PHYSICAL" />
                <el-option label="云存储" value="CLOUD" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述说明">
              <el-input v-model="typeForm.description" type="textarea" :rows="3" placeholder="输入记录类型的描述说明" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="typeModalVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecordType">保存</el-button>
      </template>
    </el-dialog>

    <!-- 销毁审批弹窗 -->
    <el-dialog v-model="destructionModalVisible" title="销毁审批" width="500px">
      <el-alert type="warning" :closable="false" class="mb-4">
        <template #title>
          <el-icon><Warning /></el-icon> 请确认该记录已超过保存期限且无需继续保留
        </template>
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
        <el-button @click="destructionModalVisible = false">取消</el-button>
        <el-button type="danger" @click="submitDestructionApproval">提交审批</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  FolderChecked, ArrowLeft, Plus, Collection, Document, Box, Clock,
  Grid, Medal, Microscope, Infinite, Calendar, Setting, List, Search,
  Filter, CircleClose, View, Edit, Delete, EditPen, Shield, User,
  Upload, InfoFilled, CircleCheckFilled, DeleteFilled, CircleCheck,
  Checked, WarningFilled, Warning, Check, Location, OfficeBuilding,
  Odometer, Drizzling, Lightning, Key, Lock, VideoCamera, FireExtinguisher as FireExtinguisherIcon
} from '@element-plus/icons-vue'

// 常量定义
const USE_MOCK = true

// 状态变量
const activeTab = ref('type')
const loading = ref(false)
const searchLoading = ref(false)
const categoryFilter = ref('ALL')

// 统计数据
const stats = ref({
  recordTypes: 0,
  totalRecords: 0,
  pendingArchive: 3,
  expiring: 2
})

// 记录类型数据
interface RecordType {
  id: number
  code: string
  name: string
  category: string
  retentionPeriod: string | number
  storageMedium: string
  location: string
  description?: string
}

const recordTypes = ref<RecordType[]>([
  { id: 1, code: 'QR-01', name: '质量手册', category: 'QUALITY', retentionPeriod: '10YEARS', storageMedium: 'ELECTRONIC', location: 'MAIN', description: '质量管理体系手册' },
  { id: 2, code: 'QR-02', name: '程序文件', category: 'QUALITY', retentionPeriod: '10YEARS', storageMedium: 'ELECTRONIC', location: 'MAIN', description: '质量管理体系程序文件' },
  { id: 3, code: 'TR-01', name: '检验记录', category: 'TECHNICAL', retentionPeriod: '5YEARS', storageMedium: 'ELECTRONIC', location: 'MAIN', description: '病理检验原始记录' },
  { id: 4, code: 'TR-02', name: '质控记录', category: 'TECHNICAL', retentionPeriod: '5YEARS', storageMedium: 'ELECTRONIC', location: 'MAIN', description: '室内质控和室间质评记录' },
  { id: 5, code: 'AR-01', name: '人员档案', category: 'ADMIN', retentionPeriod: '10YEARS', storageMedium: 'PAPER', location: 'PHYSICAL', description: '人员培训和资质记录' }
])

// 筛选后的记录类型
const filteredRecordTypes = computed(() => {
  if (categoryFilter.value === 'ALL') {
    return recordTypes.value
  }
  return recordTypes.value.filter(t => t.category === categoryFilter.value)
})

// 质量记录和技术记录数量
const qualityCount = computed(() => recordTypes.value.filter(t => t.category === 'QUALITY').length)
const technicalCount = computed(() => recordTypes.value.filter(t => t.category === 'TECHNICAL').length)

// 搜索表单
const searchForm = ref({
  code: '',
  name: '',
  category: '',
  status: '',
  date: ''
})

// 记录实例数据
interface Record {
  id: number
  code: string
  name: string
  category: string
  creator: string
  createDate: string
  expiryDate: string
  status: string
}

const records = ref<Record[]>([
  { id: 1, code: 'REC-2026-001', name: '2026年1月质控记录', category: 'TECHNICAL', creator: '张三', createDate: '2026-01-15', expiryDate: '2031-01-15', status: 'ACTIVE' },
  { id: 2, code: 'REC-2026-002', name: '2026年2月检验报告', category: 'TECHNICAL', creator: '李四', createDate: '2026-02-10', expiryDate: '2031-02-10', status: 'ACTIVE' },
  { id: 3, code: 'REC-2026-003', name: '内部审核记录2026Q1', category: 'QUALITY', creator: '王五', createDate: '2026-03-01', expiryDate: '2031-03-01', status: 'ARCHIVED' },
  { id: 4, code: 'REC-2026-004', name: '管理评审记录2026', category: 'QUALITY', creator: '赵六', createDate: '2026-01-20', expiryDate: '2031-01-20', status: 'ACTIVE' },
  { id: 5, code: 'REC-2025-015', name: '2025年度培训记录', category: 'QUALITY', creator: '钱七', createDate: '2025-12-10', expiryDate: '2030-12-10', status: 'ACTIVE' }
])

// 筛选后的记录
const filteredRecords = ref<Record[]>([])

// 签名配置
const signatureConfig = ref({
  type: 'DIGITAL',
  algorithm: 'RSA2048',
  validity: 365,
  timestampService: 'INTERNAL',
  requirePassword: true,
  requireMFA: false,
  auditLog: true
})

// 签名权限
interface SignaturePermission {
  role: string
  recordType: string
  signatureAuth: boolean
  approvalAuth: boolean
}

const signaturePermissions = ref<SignaturePermission[]>([
  { role: '质量负责人', recordType: '质量记录', signatureAuth: true, approvalAuth: true },
  { role: '技术负责人', recordType: '技术记录', signatureAuth: true, approvalAuth: true },
  { role: '检验人员', recordType: '检验记录', signatureAuth: true, approvalAuth: false }
])

// 签名图片
const signatureImage = ref('')
const signatureFileName = ref('')
const signatureFileInput = ref<HTMLInputElement | null>(null)

// 销毁申请
interface DestructionRequest {
  id: number
  recordCode: string
  recordName: string
  expiryDate: string
  applicant: string
  applyDate: string
}

const destructionRequests = ref<DestructionRequest[]>([
  { id: 1, recordCode: 'QR-2023-001', recordName: '2023年第一季度质量记录', expiryDate: '2026-03-01', applicant: '张三', applyDate: '2026-03-05' },
  { id: 2, recordCode: 'TR-2023-015', recordName: '2023年旧版检验记录', expiryDate: '2026-02-28', applicant: '李四', applyDate: '2026-03-04' }
])

// 销毁历史
interface DestructionHistory {
  id: number
  recordCode: string
  recordName: string
  destructionDate: string
  destructionMethod: string
  executor: string
  witness: string
}

const destructionHistory = ref<DestructionHistory[]>([
  { id: 1, recordCode: 'QR-2022-001', recordName: '2022年质量记录', destructionDate: '2025-12-15', destructionMethod: '碎纸机销毁', executor: '王五', witness: '赵六' },
  { id: 2, recordCode: 'TR-2022-030', recordName: '2022年技术记录', destructionDate: '2025-11-20', destructionMethod: '电子删除', executor: '钱七', witness: '孙八' }
])

// 当前选中的销毁申请
const currentDestructionId = ref<number | null>(null)
const selectedDestructionRequests = ref<DestructionRequest[]>([])

// 销毁审批弹窗
const destructionModalVisible = ref(false)
const destructionForm = ref({
  recordCode: '',
  recordName: '',
  decision: '',
  remark: ''
})

// 存储位置
interface Location {
  id: string
  name: string
  device: string
  physical: string
  manager: string
  capacity: string
  used: string
  usedPercent: number
  status: string
  icon: string
}

const locations = ref<Location[]>([
  { id: 'MAIN', name: '主服务器存储', device: 'NAS-001', physical: '档案室 / 3号楼2层', manager: '张管理员', capacity: '10 TB', used: '6.5TB (65%)', usedPercent: 65, status: '在线', icon: 'Grid' },
  { id: 'BACKUP', name: '备份服务器', device: 'NAS-002', physical: '异地机房', manager: '李管理员', capacity: '10 TB', used: '4.2TB (42%)', usedPercent: 42, status: '在线', icon: 'Grid' },
  { id: 'PHYSICAL', name: '实体档案室', device: 'Room-101', physical: '质量档案室', manager: '王档案员', capacity: '5000份', used: '3200份 (64%)', usedPercent: 64, status: '正常', icon: 'Box' },
  { id: 'CLOUD', name: '云存储', device: '阿里云OSS', physical: '华东1', manager: '云管理员', capacity: '5 TB', used: '1.8TB (36%)', usedPercent: 36, status: '在线', icon: 'Cloudy' }
])

const selectedLocation = ref<Location>(locations.value[0])

// 存储位置分布
const locationDistribution = ref([
  { name: '主存储', icon: 'Grid', iconClass: 'text-primary', status: '运行正常', count: '3,240' },
  { name: '备份存储', icon: 'Grid', iconClass: 'text-info', status: '运行正常', count: '3,240' },
  { name: '实体档案室', icon: 'Box', iconClass: 'text-warning', status: '运行正常', count: '568' },
  { name: '云存储', icon: 'Cloudy', iconClass: 'text-success', status: '运行正常', count: '1,200' }
])

// 记录类型弹窗
const typeModalVisible = ref(false)
const typeModalTitle = ref('新增记录类型')
const typeForm = ref<Partial<RecordType>>({
  id: undefined,
  code: '',
  name: '',
  category: '',
  retentionPeriod: '',
  storageMedium: '',
  location: '',
  description: ''
})

// 加载统计数据
const loadStatistics = () => {
  stats.value = {
    recordTypes: recordTypes.value.length,
    totalRecords: recordTypes.value.length * 15,
    pendingArchive: 3,
    expiring: 2
  }
}

// 按分类筛选
const filterByCategory = (category?: string) => {
  if (category) {
    categoryFilter.value = category
    activeTab.value = 'type'
  }
}

// 打开新增模态框
const openAddModal = () => {
  typeForm.value = {
    id: undefined,
    code: '',
    name: '',
    category: '',
    retentionPeriod: '',
    storageMedium: '',
    location: '',
    description: ''
  }
  typeModalTitle.value = '新增记录类型'
  typeModalVisible.value = true
}

// 编辑记录类型
const editRecordTypeById = (id: number) => {
  const type = recordTypes.value.find(t => t.id === id)
  if (type) {
    typeForm.value = { ...type }
    typeModalTitle.value = '编辑记录类型'
    typeModalVisible.value = true
  } else {
    ElMessage.error('记录类型不存在')
  }
}

// 保存记录类型
const saveRecordType = () => {
  const formData = typeForm.value
  
  if (!formData.code || !formData.name || !formData.category || 
      !formData.retentionPeriod || !formData.storageMedium || !formData.location) {
    ElMessage.warning('请填写所有必填项')
    return
  }

  if (formData.id) {
    // 编辑模式
    const index = recordTypes.value.findIndex(t => t.id === formData.id)
    if (index > -1) {
      recordTypes.value[index] = { ...recordTypes.value[index], ...formData } as RecordType
    }
  } else {
    // 新建模式
    const newId = Math.max(...recordTypes.value.map(t => t.id), 0) + 1
    recordTypes.value.push({ ...formData, id: newId } as RecordType)
  }
  
  typeModalVisible.value = false
  loadStatistics()
  ElMessage.success('保存成功')
}

// 删除记录类型
const deleteRecordType = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除此记录类型吗？', '确认删除', { type: 'warning' })
    const index = recordTypes.value.findIndex(t => t.id === id)
    if (index > -1) {
      recordTypes.value.splice(index, 1)
      loadStatistics()
      ElMessage.success('删除成功')
    }
  } catch {
    // 用户取消
  }
}

// 查看记录类型
const viewRecordType = (id: number) => {
  const type = recordTypes.value.find(t => t.id === id)
  if (type) {
    ElMessageBox.alert(
      `编码: ${type.code}\n名称: ${type.name}\n分类: ${formatCategory(type.category)}\n保存期限: ${type.retentionPeriod}\n存储介质: ${type.storageMedium}\n存档位置: ${type.location}\n描述: ${type.description || '无'}`,
      '记录类型详情'
    )
  }
}

// 记录检索
const searchRecords = () => {
  searchLoading.value = true
  
  let filtered = [...records.value]
  
  if (searchForm.value.code) {
    filtered = filtered.filter(r => r.code.toLowerCase().includes(searchForm.value.code.toLowerCase()))
  }
  if (searchForm.value.name) {
    filtered = filtered.filter(r => r.name.toLowerCase().includes(searchForm.value.name.toLowerCase()))
  }
  if (searchForm.value.category) {
    filtered = filtered.filter(r => r.category === searchForm.value.category)
  }
  if (searchForm.value.status) {
    filtered = filtered.filter(r => r.status === searchForm.value.status)
  }
  
  filteredRecords.value = filtered
  searchLoading.value = false
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = {
    code: '',
    name: '',
    category: '',
    status: '',
    date: ''
  }
  filteredRecords.value = []
}

// 查看记录
const viewRecord = (id: number) => {
  const record = records.value.find(r => r.id === id)
  if (record) {
    ElMessageBox.alert(
      `编号: ${record.code}\n名称: ${record.name}\n分类: ${record.category === 'QUALITY' ? '质量记录' : '技术记录'}\n创建人: ${record.creator}\n状态: ${record.status}`,
      '记录详情'
    )
  }
}

// 归档记录
const archiveRecord = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要归档此记录吗？', '确认归档')
    const index = records.value.findIndex(r => r.id === id)
    if (index > -1) {
      records.value[index].status = 'ARCHIVED'
      ElMessage.success('归档成功')
      searchRecords()
    }
  } catch {
    // 用户取消
  }
}

// 编辑签名权限
const editSignaturePermission = (role: string) => {
  console.log('编辑签名权限:', role)
  ElMessage.info(`编辑 ${role} 的签名权限`)
}

// 触发签名上传
const triggerSignatureUpload = () => {
  signatureFileInput.value?.click()
}

// 处理签名文件上传
const handleSignatureUpload = (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  
  if (!file.type.startsWith('image/')) {
    ElMessage.error('请上传图片文件')
    return
  }
  
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过2MB')
    return
  }
  
  const reader = new FileReader()
  reader.onload = (e) => {
    signatureImage.value = e.target?.result as string
    signatureFileName.value = file.name
    
    if (USE_MOCK) {
      localStorage.setItem('mockSignatureImage', signatureImage.value)
    }
    ElMessage.success('签名上传成功')
  }
  reader.readAsDataURL(file)
}

// 清除签名
const clearSignature = () => {
  signatureImage.value = ''
  signatureFileName.value = ''
  if (signatureFileInput.value) {
    signatureFileInput.value.value = ''
  }
  
  if (USE_MOCK) {
    localStorage.removeItem('mockSignatureImage')
  }
  ElMessage.success('签名已清除')
}

// 打开销毁审批弹窗
const openDestructionModal = (id: number) => {
  currentDestructionId.value = id
  const request = destructionRequests.value.find(r => r.id === id)
  if (request) {
    destructionForm.value = {
      recordCode: request.recordCode,
      recordName: request.recordName,
      decision: '',
      remark: ''
    }
    destructionModalVisible.value = true
  }
}

// 提交销毁审批
const submitDestructionApproval = () => {
  if (!destructionForm.value.decision) {
    ElMessage.warning('请选择审批意见')
    return
  }

  const index = destructionRequests.value.findIndex(r => r.id === currentDestructionId.value)
  if (index > -1) {
    const request = destructionRequests.value[index]
    // 从申请列表移除
    destructionRequests.value.splice(index, 1)
    // 添加到历史记录
    destructionHistory.value.unshift({
      id: request.id,
      recordCode: request.recordCode,
      recordName: request.recordName,
      destructionDate: new Date().toISOString().split('T')[0],
      destructionMethod: '碎纸机销毁',
      executor: '当前用户',
      witness: destructionForm.value.remark || '无'
    })
    destructionModalVisible.value = false
    ElMessage.success('审批提交成功')
  }
}

// 查看销毁详情
const viewDestructionDetail = (id: number) => {
  const request = destructionRequests.value.find(r => r.id === id)
  if (request) {
    ElMessageBox.alert(
      `记录编号: ${request.recordCode}\n记录名称: ${request.recordName}\n过期日期: ${formatDate(request.expiryDate)}\n申请人: ${request.applicant}\n申请日期: ${formatDate(request.applyDate)}\n状态: 待审批`,
      '销毁申请详情'
    )
  }
}

// 批量审批销毁申请
const batchApproveDestruction = () => {
  if (selectedDestructionRequests.value.length === 0) {
    ElMessage.warning('请至少选择一个申请')
    return
  }
  ElMessageBox.confirm(`确定要批量审批 ${selectedDestructionRequests.value.length} 个销毁申请吗？`, '确认批量审批')
    .then(() => {
      // 批量审批逻辑
      ElMessage.success('批量审批成功')
    })
    .catch(() => {})
}

// 处理销毁申请选择变化
const handleDestructionSelectionChange = (selection: DestructionRequest[]) => {
  selectedDestructionRequests.value = selection
}

// 选择存储位置
const selectLocation = (loc: Location) => {
  selectedLocation.value = loc
}

// 新增存储位置
const addLocation = () => {
  ElMessage.info('新增存储位置功能')
}

// 格式化分类
const formatCategory = (category: string) => {
  const map: Record<string, string> = {
    'QUALITY': '质量记录',
    'TECHNICAL': '技术记录',
    'ADMIN': '行政记录'
  }
  return map[category] || category
}

// 格式化保存期限
const formatRetention = (period: string | number) => {
  const map: Record<string, string> = {
    'PERMANENT': '<span class="retention-badge retention-permanent"><el-icon><Infinite /></el-icon> 永久</span>',
    '15YEARS': '<span class="retention-badge retention-long"><el-icon><Calendar /></el-icon> 15年</span>',
    '10YEARS': '<span class="retention-badge retention-long"><el-icon><Calendar /></el-icon> 10年</span>',
    '5YEARS': '<span class="retention-badge retention-medium"><el-icon><Calendar /></el-icon> 5年</span>',
    '3YEARS': '<span class="retention-badge retention-medium"><el-icon><Calendar /></el-icon> 3年</span>',
    '2YEARS': '<span class="retention-badge retention-short"><el-icon><Calendar /></el-icon> 2年</span>',
    '1YEAR': '<span class="retention-badge retention-short"><el-icon><Calendar /></el-icon> 1年</span>'
  }
  return map[String(period)] || String(period)
}

// 格式化存储介质
const formatMedium = (medium: string) => {
  const map: Record<string, string> = {
    'ELECTRONIC': '<el-tag type="info">电子</el-tag>',
    'PAPER': '<el-tag type="info" effect="plain">纸质</el-tag>',
    'HYBRID': '<el-tag type="primary">混合</el-tag>'
  }
  return map[medium] || medium
}

// 格式化存档位置
const formatLocation = (location: string) => {
  const map: Record<string, string> = {
    'MAIN': '<span class="location-tag"><el-icon><Grid /></el-icon> 主服务器</span>',
    'BACKUP': '<span class="location-tag"><el-icon><Grid /></el-icon> 备份服务</span>',
    'PHYSICAL': '<span class="location-tag"><el-icon><Box /></el-icon> 实体档案</span>',
    'CLOUD': '<span class="location-tag"><el-icon><Cloudy /></el-icon> 云存</span>'
  }
  return map[location] || location
}

// 格式化记录状态
const formatRecordStatus = (status: string) => {
  const map: Record<string, string> = {
    'ACTIVE': '<span class="record-status status-active"><span class="status-dot"></span>在用</span>',
    'ARCHIVED': '<span class="record-status status-archived"><span class="status-dot"></span>已归档</span>',
    'EXPIRING': '<span class="record-status status-expiring"><span class="status-dot"></span>即将过期</span>',
    'PENDING_DESTRUCTION': '<span class="record-status status-pending-destruction"><span class="status-dot"></span>待销毁</span>',
    'DESTROYED': '<span class="record-status status-destroyed"><span class="status-dot"></span>已销毁</span>'
  }
  return map[status] || status
}

// 格式化日期
const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

// 加载已保存的签名
const loadSavedSignature = () => {
  if (USE_MOCK) {
    const savedSignature = localStorage.getItem('mockSignatureImage')
    if (savedSignature) {
      signatureImage.value = savedSignature
      signatureFileName.value = '已上传的签名'
    }
  }
}

// 页面加载完成后初始化
onMounted(() => {
  loadStatistics()
  loadSavedSignature()
})
</script>

<style scoped lang="scss">
.record-control-page {
  min-height: 100vh;
  background: #f8fafc;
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
    text-shadow: 0 1px 3px rgba(0,0,0,0.2);
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .header-subtitle {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    text-shadow: 0 1px 2px rgba(0,0,0,0.15);
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }
}

.btn-action {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    color: white;
  }
}

.content-wrapper {
  padding: 1.5rem;
}

// 统计卡片
.stats-row {
  margin-bottom: 1.5rem;
}

.stats-card {
  background: white;
  border-radius: 12px;
  padding: 1.25rem;
  border: 1px solid #e0e6ed;
  transition: all 0.3s ease;
  text-align: center;

  &:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  }

  .stats-icon {
    width: 48px;
    height: 48px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
    margin: 0 auto 0.75rem;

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

// 标签页样式
.record-tabs {
  :deep(.el-tabs__header) {
    background: white;
    border-radius: 8px 8px 0 0;
    margin: 0;
    border-bottom: none;
  }

  :deep(.el-tabs__content) {
    background: white;
    border-radius: 0 0 8px 8px;
    padding: 1.5rem;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  }

  .tab-label {
    display: flex;
    align-items: center;
    gap: 6px;
  }
}

// 记录类型卡片
.record-type-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e0e6ed;
  transition: all 0.3s ease;
  height: 100%;

  &:hover {
    box-shadow: 0 8px 24px rgba(0,0,0,0.08);
    transform: translateY(-2px);
  }

  .record-type-icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;

    &.record-type-quality {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    &.record-type-technical {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
    }
  }

  .type-title {
    margin: 1rem 0 0.5rem;
    font-weight: 600;
  }

  .type-desc {
    color: #718096;
    font-size: 0.875rem;
    margin-bottom: 0;
  }
}

// 保存期限徽章
.retention-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;

  &.retention-permanent {
    background: #e8f5e9;
    color: #2e7d32;
  }

  &.retention-long {
    background: #e3f2fd;
    color: #1565c0;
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

// 内容卡片
.content-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  border: 1px solid #e0e6ed;

  :deep(.el-card__header) {
    background: linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%);
    color: white;
    padding: 12px 20px;
    border-radius: 8px 8px 0 0;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
  }
}

// 表格样式
.table-modern {
  :deep(th) {
    background: #f8f9fa;
    font-weight: 600;
    font-size: 12px;
    color: #546e7a;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  :deep(td) {
    vertical-align: middle;
  }
}

// 操作按钮
.action-btn-view {
  background: #e3f2fd;
  color: #1565c0;
  border: none;
}

.action-btn-edit {
  background: #e8f5e9;
  color: #2e7d32;
  border: none;
}

.action-btn-delete {
  background: #fce4ec;
  color: #c2185b;
  border: none;
}

.action-btn-archive {
  background: #f3e5f5;
  color: #7b1fa2;
  border: none;
}

// 搜索筛选卡片
.search-filter-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e0e6ed;
  margin-bottom: 1.5rem;

  .form-item {
    margin-bottom: 1rem;
  }

  .form-label {
    font-weight: 500;
    color: #4a5568;
    font-size: 0.9rem;
    display: block;
    margin-bottom: 0.5rem;
  }

  .search-actions {
    text-align: right;
    margin-top: 1rem;
  }
}

// 记录状态
.record-status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
  }

  &.status-active {
    background: #e8f5e9;
    color: #2e7d32;
    .status-dot { background: #4caf50; }
  }

  &.status-archived {
    background: #e3f2fd;
    color: #1565c0;
    .status-dot { background: #2196f3; }
  }

  &.status-expiring {
    background: #fff3e0;
    color: #ef6c00;
    .status-dot { background: #ff9800; }
  }

  &.status-pending-destruction {
    background: #fce4ec;
    color: #c2185b;
    .status-dot { background: #e91e63; }
  }

  &.status-destroyed {
    background: #f5f5f5;
    color: #616161;
    .status-dot { background: #9e9e9e; }
  }
}

// 电子签名卡片
.e-signature-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%);
  border-radius: 12px;
  padding: 1.5rem;
  border: 2px dashed #5a67d8;

  .signature-preview {
    border: 2px dashed #cbd5e0;
    border-radius: 8px;
    padding: 2rem;
    text-align: center;
    background: #f7fafc;
    cursor: pointer;
    margin-bottom: 1rem;

    .signature-icon {
      color: #a0aec0;
    }

    .signature-image {
      max-width: 100%;
      max-height: 150px;
    }

    .signature-text {
      color: #718096;
      font-size: 0.875rem;
      margin-top: 0.5rem;
      margin-bottom: 0;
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
      background: #5a67d8;
      border: 2px solid white;
      box-shadow: 0 0 0 2px #5a67d8;
    }

    &.completed::before {
      background: #43a047;
      box-shadow: 0 0 0 2px #43a047;
    }

    &.pending::before {
      background: #fb8c00;
      box-shadow: 0 0 0 2px #fb8c00;
    }

    h6 {
      margin: 0 0 0.25rem;
      font-weight: 600;
    }

    p {
      margin: 0;
    }
  }
}

// 位置列表
.location-list {
  .location-item {
    padding: 1rem;
    border-bottom: 1px solid #e0e6ed;
    cursor: pointer;
    transition: all 0.2s;

    &:hover, &.active {
      background: #f0f4ff;
    }

    &:last-child {
      border-bottom: none;
    }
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

// 环境条件
.env-condition {
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 6px;
  text-align: center;
}

// 存储位置分布卡片
.location-dist-card {
  padding: 1rem;
  border: 1px solid #e0e6ed;
  border-radius: 8px;
  text-align: center;

  .text-primary { color: #409eff; }
  .text-info { color: #67c23a; }
  .text-warning { color: #e6a23c; }
  .text-success { color: #67c23a; }
}

// 要求列表
.requirement-list {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
  }
}

// 复选框组
.checkbox-group {
  display: flex;
  gap: 1.5rem;
  margin-top: 1rem;
}

// 通用工具类
.d-flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.align-start {
  align-items: flex-start;
}

.align-center {
  align-items: center;
}

.flex-wrap {
  flex-wrap: wrap;
}

.gap-2 {
  gap: 0.5rem;
}

.me-2 {
  margin-right: 0.5rem;
}

.mt-2 {
  margin-top: 0.5rem;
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

.text-muted {
  color: #718096;
}

.small {
  font-size: 0.875rem;
}

.fw-bold {
  font-weight: 600;
}

.text-success {
  color: #67c23a;
}

.text-primary {
  color: #409eff;
}

code {
  background: #f1f5f9;
  padding: 0.2rem 0.4rem;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.875rem;
}
</style>
