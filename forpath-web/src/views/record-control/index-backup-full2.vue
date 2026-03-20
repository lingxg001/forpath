<template>
  <div class="record-control">
    <!-- 渐变标题栏 - 新亮医疗科技风格 -->
    <div class="page-header">
      <div class="header-content">
        <div class="header-title">
          <el-icon size="26"><FolderChecked /></el-icon>
          <div>
            <h2>记录控制</h2>
            <p class="subtitle">CNAS-CL02:2023 第8.4条 记录控制</p>
          </div>
        </div>
        <div class="header-actions">
          <el-button type="info" plain @click="$router.back()">
            <el-icon><ArrowLeft /></el-icon> 返回
          </el-button>
          <el-button type="primary" class="btn-action" @click="openAddModal()">
            <el-icon><Plus /></el-icon> 新增记录类型
          </el-button>
        </div>
      </div>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <div class="stats-row">
        <el-card class="stats-card" shadow="hover">
          <div class="stats-icon" style="background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);">
            <el-icon size="24"><Collection /></el-icon>
          </div>
          <div class="stats-value">{{ stats.recordTypes }}</div>
          <div class="stats-label">记录类型</div>
        </el-card>
        <el-card class="stats-card" shadow="hover">
          <div class="stats-icon" style="background: linear-gradient(135deg, #10b981 0%, #22c55e 100%);">
            <el-icon size="24"><Document /></el-icon>
          </div>
          <div class="stats-value" style="color: #10b981;">{{ stats.totalRecords }}</div>
          <div class="stats-label">总记录数</div>
        </el-card>
        <el-card class="stats-card" shadow="hover">
          <div class="stats-icon" style="background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);">
            <el-icon size="24"><Box /></el-icon>
          </div>
          <div class="stats-value" style="color: #f59e0b;">{{ stats.pendingArchive }}</div>
          <div class="stats-label">待归档数</div>
        </el-card>
        <el-card class="stats-card" shadow="hover">
          <div class="stats-icon" style="background: linear-gradient(135deg, #ef4444 0%, #f87171 100%);">
            <el-icon size="24"><Clock /></el-icon>
          </div>
          <div class="stats-value" style="color: #ef4444;">{{ stats.expiring }}</div>
          <div class="stats-label">将过期数</div>
        </el-card>
      </div>

      <!-- 标签页 -->
      <el-tabs v-model="activeTab" type="border-card" class="record-tabs">
        <!-- 记录类型配置 -->
        <el-tab-pane name="type">
          <template #label>
            <span class="tab-label">
              <el-icon><Grid /></el-icon> 记录类型配置
            </span>
          </template>
          
          <!-- 记录类型卡片 -->
          <div class="type-cards-row">
            <el-card class="type-card quality-card" shadow="hover" @click="filterByCategory('QUALITY')">
              <div class="type-card-header">
                <div class="type-icon quality-icon">
                  <el-icon size="28"><Trophy /></el-icon>
                </div>
                <el-tag type="primary" effect="dark" class="retention-badge">
                  <el-icon><Link /></el-icon> 永久保存
                </el-tag>
              </div>
              <h4>质量记录</h4>
              <p class="type-desc">与管理活动相关的记录，包括质量手册、程序文件、审核记录等</p>
              <div class="type-footer">
                <span class="type-count">
                  <el-icon><Document /></el-icon> 已配置 <strong>{{ stats.qualityCount }}</strong> 种
                </span>
                <el-button type="primary" plain size="small">
                  <el-icon><Setting /></el-icon> 配置
                </el-button>
              </div>
            </el-card>

            <el-card class="type-card technical-card" shadow="hover" @click="filterByCategory('TECHNICAL')">
              <div class="type-card-header">
                <div class="type-icon technical-icon">
                  <el-icon size="28"><Monitor /></el-icon>
                </div>
                <el-tag type="danger" effect="dark" class="retention-badge">
                  <el-icon><Calendar /></el-icon> 长期保存
                </el-tag>
              </div>
              <h4>技术记录</h4>
              <p class="type-desc">与技术活动相关的记录，包括检验记录、质控记录、设备记录等</p>
              <div class="type-footer">
                <span class="type-count">
                  <el-icon><Document /></el-icon> 已配置 <strong>{{ stats.technicalCount }}</strong> 种
                </span>
                <el-button type="danger" plain size="small">
                  <el-icon><Setting /></el-icon> 配置
                </el-button>
              </div>
            </el-card>
          </div>

          <!-- 记录类型表格 -->
          <el-card class="table-card" shadow="never">
            <template #header>
              <div class="card-header">
                <div class="header-left">
                  <el-icon><List /></el-icon>
                  <span>记录类型清单</span>
                </div>
                <div class="header-right">
                  <el-radio-group v-model="categoryFilter" size="small" @change="filterRecordTypes">
                    <el-radio-button label="ALL">全部</el-radio-button>
                    <el-radio-button label="QUALITY">质量记录</el-radio-button>
                    <el-radio-button label="TECHNICAL">技术记录</el-radio-button>
                  </el-radio-group>
                </div>
              </div>
            </template>

            <el-table :data="filteredRecordTypes" stripe class="modern-table">
              <el-table-column prop="code" label="类型编码" min-width="100">
                <template #default="scope">
                  <code class="code-badge">{{ scope.row.code }}</code>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="记录名称" min-width="150" />
              <el-table-column prop="category" label="分类" width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.category === 'QUALITY' ? 'primary' : 'danger'" size="small">
                    {{ scope.row.category === 'QUALITY' ? '质量' : '技术' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="retentionPeriod" label="保存期限" width="100">
                <template #default="scope">
                  <el-tag :type="getRetentionBadgeType(scope.row.retentionPeriod)" size="small" effect="dark">
                    {{ getRetentionBadgeText(scope.row.retentionPeriod) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="storageMedium" label="存储介质" width="100" />
              <el-table-column prop="location" label="存档位置" width="120" />
              <el-table-column label="操作" width="150" align="center">
                <template #default="scope">
                  <el-button type="primary" link size="small" @click="editRecordType(scope.row)">
                    <el-icon><Edit /></el-icon> 编辑
                  </el-button>
                  <el-button type="danger" link size="small" @click="deleteRecordType(scope.row.id)">
                    <el-icon><Delete /></el-icon> 删除
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-tab-pane>

        <!-- 记录检索 -->
        <el-tab-pane name="search">
          <template #label>
            <span class="tab-label">
              <el-icon><Search /></el-icon> 记录检索
            </span>
          </template>

          <el-card class="filter-card" shadow="never">
            <template #header>
              <div class="filter-header">
                <el-icon><Filter /></el-icon>
                <span>检索条件</span>
              </div>
            </template>
            <el-row :gutter="20">
              <el-col :span="6">
                <el-form-item label="记录编号">
                  <el-input v-model="searchForm.code" placeholder="输入记录编号" clearable />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="记录名称">
                  <el-input v-model="searchForm.name" placeholder="输入记录名称" clearable />
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="记录分类">
                  <el-select v-model="searchForm.category" placeholder="全部" clearable style="width: 100%">
                    <el-option label="质量记录" value="QUALITY" />
                    <el-option label="技术记录" value="TECHNICAL" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="4">
                <el-form-item label="记录状态">
                  <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 100%">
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
                  <el-date-picker v-model="searchForm.date" type="date" placeholder="选择日期" style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24" class="search-actions">
                <el-button @click="resetSearch">
                  <el-icon><CircleClose /></el-icon> 重置
                </el-button>
                <el-button type="primary" @click="searchRecords">
                  <el-icon><Search /></el-icon> 检索
                </el-button>
              </el-col>
            </el-row>
          </el-card>

          <el-card class="table-card" shadow="never">
            <template #header>
              <div class="card-header">
                <div class="header-left">
                  <el-icon><List /></el-icon>
                  <span>检索结果</span>
                </div>
                <span class="result-count">共 {{ filteredRecords.length }} 条记录</span>
              </div>
            </template>

            <el-table :data="filteredRecords" stripe class="modern-table">
              <el-table-column prop="code" label="记录编号" min-width="120">
                <template #default="scope">
                  <code class="code-badge">{{ scope.row.code }}</code>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="记录名称" min-width="180" />
              <el-table-column prop="category" label="类型" width="90">
                <template #default="scope">
                  <el-tag :type="scope.row.category === 'QUALITY' ? 'primary' : 'danger'" size="small">
                    {{ scope.row.category === 'QUALITY' ? '质量' : '技术' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="creator" label="创建人" width="100" />
              <el-table-column prop="createDate" label="创建日期" width="110" />
              <el-table-column label="保存期限" width="100">
                <template #default="scope">
                  <el-tag :type="getRetentionBadgeType(calculateRetentionYears(scope.row.expiryDate))" size="small" effect="dark">
                    {{ getRetentionBadgeText(calculateRetentionYears(scope.row.expiryDate)) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="status" label="状态" width="90">
                <template #default="scope">
                  <el-tag :type="getRecordStatusType(scope.row.status)" size="small">
                    {{ getRecordStatusText(scope.row.status) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" align="center">
                <template #default="scope">
                  <el-button type="primary" link size="small">
                    <el-icon><View /></el-icon> 查看
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <div class="table-footer">
              <el-pagination 
                layout="prev, pager, next" 
                :total="filteredRecords.length"
                small
              />
            </div>
          </el-card>
        </el-tab-pane>

        <!-- 电子签名 -->
        <el-tab-pane name="signature">
          <template #label>
            <span class="tab-label">
              <el-icon><EditPen /></el-icon> 电子签名
            </span>
          </template>

          <el-row :gutter="24">
            <el-col :span="16">
              <el-card class="config-card" shadow="never">
                <template #header>
                  <div class="card-header">
                    <el-icon><Shield /></el-icon>
                    <span>电子签名配置</span>
                  </div>
                </template>
                <el-form label-width="140px">
                  <el-row :gutter="20">
                    <el-col :span="12">
                      <el-form-item label="签名类型">
                        <el-select v-model="signatureConfig.type" style="width: 100%">
                          <el-option label="数字签名" value="DIGITAL" />
                          <el-option label="生物识别签名" value="BIOMETRIC" />
                          <el-option label="图像签名" value="IMAGE" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="加密算法">
                        <el-select v-model="signatureConfig.algorithm" style="width: 100%">
                          <el-option label="RSA-2048" value="RSA2048" />
                          <el-option label="RSA-4096" value="RSA4096" />
                          <el-option label="ECDSA-P256" value="ECDSA" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-row :gutter="20">
                    <el-col :span="12">
                      <el-form-item label="签名有效期(天)">
                        <el-input-number v-model="signatureConfig.validity" :min="1" :max="3650" style="width: 100%" />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item label="时间戳服务">
                        <el-select v-model="signatureConfig.timestamp" style="width: 100%">
                          <el-option label="内部时间戳" value="INTERNAL" />
                          <el-option label="外部TSA服务" value="EXTERNAL" />
                        </el-select>
                      </el-form-item>
                    </el-col>
                  </el-row>
                  <el-form-item>
                    <el-checkbox v-model="signatureConfig.requirePassword">签名需密码验证</el-checkbox>
                    <el-checkbox v-model="signatureConfig.requireMfa">启用双因素认证</el-checkbox>
                    <el-checkbox v-model="signatureConfig.auditLog">记录审计日志</el-checkbox>
                  </el-form-item>
                </el-form>
              </el-card>

              <el-card class="permission-card" shadow="never" style="margin-top: 20px;">
                <template #header>
                  <div class="card-header">
                    <el-icon><UserFilled /></el-icon>
                    <span>签名权限管理</span>
                  </div>
                </template>
                <el-table :data="signaturePermissions" stripe class="modern-table">
                  <el-table-column prop="role" label="角色" min-width="120" />
                  <el-table-column prop="recordType" label="记录类型" min-width="120" />
                  <el-table-column prop="signPermission" label="签名权限" width="100" align="center">
                    <template #default="scope">
                      <el-tag :type="scope.row.signPermission ? 'success' : 'info'" size="small">
                        {{ scope.row.signPermission ? '是' : '否' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="approvePermission" label="审批权限" width="100" align="center">
                    <template #default="scope">
                      <el-tag :type="scope.row.approvePermission ? 'success' : 'info'" size="small">
                        {{ scope.row.approvePermission ? '是' : '否' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="80" align="center">
                    <template #default="scope">
                      <el-button type="primary" link size="small" @click="editSignaturePermission(scope.row.role)">
                        <el-icon><Edit /></el-icon>
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-card>
            </el-col>

            <el-col :span="8">
              <el-card class="signature-preview-card" shadow="never">
                <template #header>
                  <div class="card-header">
                    <el-icon><Edit /></el-icon>
                    <span>签名预览</span>
                  </div>
                </template>
                <div class="signature-preview" @click="triggerUpload">
                  <el-icon v-if="!signatureImage" size="48" color="#cbd5e1"><Edit /></el-icon>
                  <img v-else :src="signatureImage" alt="签名预览" />
                  <p v-if="!signatureImage" class="upload-hint">点击上传签名图像</p>
                </div>
                <input ref="fileInput" type="file" accept="image/*" style="display:none" @change="handleSignatureUpload" />
                <el-button type="primary" plain class="upload-btn" @click="triggerUpload">
                  <el-icon><Upload /></el-icon> 上传签名
                </el-button>
                <el-button v-if="signatureImage" type="danger" plain class="upload-btn" @click="clearSignature">
                  <el-icon><Delete /></el-icon> 清除签名
                </el-button>
              </el-card>

              <el-card class="requirements-card" shadow="never" style="margin-top: 20px;">
                <template #header>
                  <div class="card-header">
                    <el-icon><InfoFilled /></el-icon>
                    <span>签名要求</span>
                  </div>
                </template>
                <ul class="requirements-list">
                  <li><el-icon color="#10b981"><CircleCheckFilled /></el-icon> 签名与签名人唯一关联</li>
                  <li><el-icon color="#10b981"><CircleCheckFilled /></el-icon> 签名时间可追溯</li>
                  <li><el-icon color="#10b981"><CircleCheckFilled /></el-icon> 签名后内容不可篡改</li>
                  <li><el-icon color="#10b981"><CircleCheckFilled /></el-icon> 符合21 CFR Part 11</li>
                  <li><el-icon color="#10b981"><CircleCheckFilled /></el-icon> 符合电子签名法</li>
                </ul>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 销毁审批 -->
        <el-tab-pane name="destruction">
          <template #label>
            <span class="tab-label">
              <el-icon><DeleteFilled /></el-icon> 销毁审批
            </span>
          </template>

          <el-row :gutter="24">
            <el-col :span="16">
              <el-card class="table-card" shadow="never">
                <template #header>
                  <div class="card-header">
                    <div class="header-left">
                      <el-icon><Delete /></el-icon>
                      <span>待销毁记录清单</span>
                    </div>
                    <el-button type="danger" size="small" @click="batchApproveDestruction">
                      <el-icon><Check /></el-icon> 批量审批
                    </el-button>
                  </div>
                </template>
                <el-table :data="destructionRequests" stripe class="modern-table">
                  <el-table-column type="selection" width="50" />
                  <el-table-column prop="recordCode" label="记录编号" min-width="120">
                    <template #default="scope">
                      <code class="code-badge">{{ scope.row.recordCode }}</code>
                    </template>
                  </el-table-column>
                  <el-table-column prop="recordName" label="记录名称" min-width="180" />
                  <el-table-column prop="expiryDate" label="到期日期" width="110" />
                  <el-table-column prop="applicant" label="申请人" width="90" />
                  <el-table-column prop="applyDate" label="申请日期" width="110" />
                  <el-table-column label="操作" width="100" align="center">
                    <template #default="scope">
                      <el-button type="primary" size="small" @click="approveDestruction(scope.row)">
                        审批
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </el-card>

              <el-card class="table-card" shadow="never" style="margin-top: 20px;">
                <template #header>
                  <div class="card-header">
                    <el-icon><Clock /></el-icon>
                    <span>销毁历史</span>
                  </div>
                </template>
                <el-table :data="destructionHistory" stripe class="modern-table">
                  <el-table-column prop="recordCode" label="记录编号" min-width="120">
                    <template #default="scope">
                      <code class="code-badge">{{ scope.row.recordCode }}</code>
                    </template>
                  </el-table-column>
                  <el-table-column prop="recordName" label="记录名称" min-width="180" />
                  <el-table-column prop="destructionDate" label="销毁日期" width="110" />
                  <el-table-column prop="destructionMethod" label="销毁方式" width="120" />
                  <el-table-column prop="executor" label="执行人" width="90" />
                  <el-table-column prop="witness" label="见证人" width="90" />
                </el-table>
              </el-card>
            </el-col>

            <el-col :span="8">
              <el-card class="timeline-card" shadow="never">
                <template #header>
                  <div class="card-header">
                    <el-icon><Check /></el-icon>
                    <span>审批流程</span>
                  </div>
                </template>
                <div class="approval-timeline">
                  <div class="timeline-item completed">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                      <h5>记录到期</h5>
                      <p class="text-muted">系统自动检测保存期限到期记录</p>
                    </div>
                  </div>
                  <div class="timeline-item completed">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                      <h5>销毁申请</h5>
                      <p class="text-muted">档案管理员提交销毁申请</p>
                    </div>
                  </div>
                  <div class="timeline-item pending">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                      <h5>质量负责人审批</h5>
                      <p class="text-muted">质量负责人审核销毁申请</p>
                    </div>
                  </div>
                  <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                      <h5>技术负责人审批</h5>
                      <p class="text-muted">技术负责人审核技术记录销毁</p>
                    </div>
                  </div>
                  <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                      <h5>执行销毁</h5>
                      <p class="text-muted">指定人员执行销毁并记录</p>
                    </div>
                  </div>
                </div>
              </el-card>

              <el-card class="notice-card" shadow="never" style="margin-top: 20px;">
                <template #header>
                  <div class="card-header">
                    <el-icon><WarningFilled /></el-icon>
                    <span>销毁注意事项</span>
                  </div>
                </template>
                <el-alert type="warning" :closable="false" class="notice-alert">
                  <template #title>
                    <el-icon><Warning /></el-icon> 销毁前必须确认记录已超过保存期
                  </template>
                </el-alert>
                <ul class="notice-list">
                  <li><el-icon color="#3b82f6"><Check /></el-icon> 质量记录保存≥6年</li>
                  <li><el-icon color="#3b82f6"><Check /></el-icon> 检验记录保存≥检验报告后2年</li>
                  <li><el-icon color="#3b82f6"><Check /></el-icon> 人员档案保存≥离职后5年</li>
                  <li><el-icon color="#3b82f6"><Check /></el-icon> 设备记录保存≥设备寿命</li>
                  <li><el-icon color="#3b82f6"><Check /></el-icon> 需双人见证销毁过程</li>
                </ul>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>

        <!-- 存档位置 -->
        <el-tab-pane name="location">
          <template #label>
            <span class="tab-label">
              <el-icon><Location /></el-icon> 存档位置
            </span>
          </template>

          <el-row :gutter="24">
            <el-col :span="8">
              <el-card class="location-list-card" shadow="never">
                <template #header>
                  <div class="card-header">
                    <el-icon><OfficeBuilding /></el-icon>
                    <span>存储位置</span>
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
                    <div class="location-main">
                      <el-icon size="18"><component :is="loc.icon" /></el-icon>
                      <div class="location-info">
                        <strong>{{ loc.name }}</strong>
                        <div class="location-sub">{{ loc.code }} / {{ loc.location }}</div>
                      </div>
                    </div>
                    <el-tag :type="loc.status === '在线' ? 'success' : 'info'" size="small">
                      {{ loc.status }}
                    </el-tag>
                  </div>
                </div>
              </el-card>
            </el-col>

            <el-col :span="16">
              <el-card class="location-detail-card" shadow="never">
                <template #header>
                  <div class="card-header">
                    <el-icon><InfoFilled /></el-icon>
                    <span>位置详情</span>
                  </div>
                </template>
                <el-row :gutter="20" v-if="selectedLocation">
                  <el-col :span="12">
                    <el-form-item label="位置名称">
                      <el-input v-model="selectedLocation.name" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="设备编号">
                      <el-input v-model="selectedLocation.code" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="物理位置">
                      <el-input v-model="selectedLocation.physicalLocation" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="负责人">
                      <el-input v-model="selectedLocation.manager" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="存储容量">
                      <el-input v-model="selectedLocation.capacity" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="已用容量">
                      <div class="capacity-bar">
                        <el-progress 
                          :percentage="selectedLocation.usedPercent" 
                          :color="selectedLocation.usedPercent > 80 ? '#ef4444' : '#3b82f6'"
                        />
                        <span>{{ selectedLocation.used }}</span>
                      </div>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item label="环境条件">
                      <el-row :gutter="10">
                        <el-col :span="6">
                          <div class="env-item">
                            <el-icon color="#3b82f6"><Odometer /></el-icon>
                            <span>温度: {{ selectedLocation.temperature }}</span>
                          </div>
                        </el-col>
                        <el-col :span="6">
                          <div class="env-item">
                            <el-icon color="#3b82f6"><Drizzling /></el-icon>
                            <span>湿度: {{ selectedLocation.humidity }}</span>
                          </div>
                        </el-col>
                        <el-col :span="6">
                          <div class="env-item">
                            <el-icon color="#3b82f6"><Lightning /></el-icon>
                            <span>UPS: {{ selectedLocation.ups }}</span>
                          </div>
                        </el-col>
                        <el-col :span="6">
                          <div class="env-item">
                            <el-icon color="#3b82f6"><FirstAidKit /></el-icon>
                            <span>消防: {{ selectedLocation.fire }}</span>
                          </div>
                        </el-col>
                      </el-row>
                    </el-form-item>
                  </el-col>
                  <el-col :span="24">
                    <el-form-item label="访问控制">
                      <div class="access-tags">
                        <el-tag v-for="tag in selectedLocation.access" :key="tag" class="access-tag">
                          <el-icon><Lock /></el-icon> {{ tag }}
                        </el-tag>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-card>

              <el-card class="distribution-card" shadow="never" style="margin-top: 20px;">
                <template #header>
                  <div class="card-header">
                    <el-icon><Grid /></el-icon>
                    <span>存储位置分布</span>
                  </div>
                </template>
                <el-row :gutter="20">
                  <el-col :span="6" v-for="dist in distributionData" :key="dist.name">
                    <div class="distribution-item">
                      <el-icon size="32" :color="dist.color"><component :is="dist.icon" /></el-icon>
                      <div class="dist-name">{{ dist.name }}</div>
                      <div class="dist-status" :style="{ color: dist.color }">{{ dist.status }}</div>
                      <div class="dist-count">{{ dist.count }}</div>
                    </div>
                  </el-col>
                </el-row>
              </el-card>
            </el-col>
          </el-row>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 新增/编辑记录类型对话框 -->
    <el-dialog
      v-model="typeDialogVisible"
      :title="isEditType ? '编辑记录类型' : '新增记录类型'"
      width="700px"
      destroy-on-close
    >
      <el-form ref="typeFormRef" :model="typeForm" :rules="typeRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="类型编码" prop="code">
              <el-input v-model="typeForm.code" placeholder="如：QR-001" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="记录名称" prop="name">
              <el-input v-model="typeForm.name" placeholder="输入记录名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="记录分类" prop="category">
              <el-select v-model="typeForm.category" placeholder="请选择" style="width: 100%">
                <el-option label="质量记录" value="QUALITY" />
                <el-option label="技术记录" value="TECHNICAL" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保存期限" prop="retentionPeriod">
              <el-select v-model="typeForm.retentionPeriod" placeholder="请选择" style="width: 100%">
                <el-option label="永久" :value="999" />
                <el-option label="15年" :value="15" />
                <el-option label="10年" :value="10" />
                <el-option label="5年" :value="5" />
                <el-option label="3年" :value="3" />
                <el-option label="2年" :value="2" />
                <el-option label="1年" :value="1" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="存储介质" prop="storageMedium">
              <el-select v-model="typeForm.storageMedium" placeholder="请选择" style="width: 100%">
                <el-option label="电子" value="电子" />
                <el-option label="纸质" value="纸质" />
                <el-option label="混合" value="混合" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="存档位置" prop="location">
              <el-select v-model="typeForm.location" placeholder="请选择" style="width: 100%">
                <el-option label="服务器" value="服务器" />
                <el-option label="LIS系统" value="LIS系统" />
                <el-option label="质控系统" value="质控系统" />
                <el-option label="档案室" value="档案室" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="描述说明">
          <el-input v-model="typeForm.description" type="textarea" :rows="3" placeholder="输入记录类型的描述说明" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="typeDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRecordType" :loading="savingType">
          {{ isEditType ? '更新' : '保存' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 销毁审批对话框 -->
    <el-dialog v-model="destructionDialogVisible" title="销毁审批" width="500px">
      <el-alert type="warning" :closable="false" style="margin-bottom: 16px;">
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
        <el-button @click="destructionDialogVisible = false">取消</el-button>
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
  Grid, Trophy, Link, Calendar, Setting, List, Search, Filter,
  Edit, Delete, View, EditPen, Shield, UserFilled, Check, InfoFilled,
  CircleCheckFilled, Upload, CircleClose, DeleteFilled, WarningFilled,
  Warning, Location, OfficeBuilding, Odometer, Drizzling, Lightning,
  FirstAidKit, Lock, Monitor
} from '@element-plus/icons-vue'

// 辅助函数
const getRetentionBadgeType = (period: number): string => {
  if (period >= 999) return 'danger'
  if (period >= 10) return 'warning'
  if (period >= 5) return 'primary'
  return 'success'
}

const getRetentionBadgeText = (period: number): string => {
  if (period >= 999) return '永久'
  return `${period}年`
}

const getRecordStatusType = (status: string): string => {
  const map: Record<string, string> = {
    'ACTIVE': 'success',
    'ARCHIVED': 'info',
    'EXPIRING': 'warning',
    'PENDING_DESTRUCTION': 'danger',
    'DESTROYED': 'info'
  }
  return map[status] || 'info'
}

const getRecordStatusText = (status: string): string => {
  const map: Record<string, string> = {
    'ACTIVE': '在用',
    'ARCHIVED': '已归档',
    'EXPIRING': '即将过期',
    'PENDING_DESTRUCTION': '待销毁',
    'DESTROYED': '已销毁'
  }
  return map[status] || status
}

// 类型定义
interface RecordType {
  id: number
  code: string
  name: string
  category: string
  retentionPeriod: number
  storageMedium: string
  location: string
  description: string
}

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

interface DestructionRequest {
  id: number
  recordCode: string
  recordName: string
  expiryDate: string
  applicant: string
  applyDate: string
}

interface Location {
  id: string
  name: string
  code: string
  location: string
  status: string
  icon: any
  physicalLocation: string
  manager: string
  capacity: string
  used: string
  usedPercent: number
  temperature: string
  humidity: string
  ups: string
  fire: string
  access: string[]
}

// 状态
const activeTab = ref('type')
const loading = ref(false)
const categoryFilter = ref('ALL')

// 统计数据
const stats = ref({
  recordTypes: 5,
  totalRecords: 75,
  pendingArchive: 3,
  expiring: 2,
  qualityCount: 2,
  technicalCount: 2
})

// Mock 数据 - 记录类型
const mockRecordTypes = ref<RecordType[]>([
  { id: 1, code: 'QR-01', name: '质量手册', category: 'QUALITY', retentionPeriod: 10, storageMedium: '电子', location: '服务器', description: '质量管理体系手册' },
  { id: 2, code: 'QR-02', name: '程序文件', category: 'QUALITY', retentionPeriod: 10, storageMedium: '电子', location: '服务器', description: '质量管理体系程序文件' },
  { id: 3, code: 'TR-01', name: '检验记录', category: 'TECHNICAL', retentionPeriod: 5, storageMedium: '电子', location: 'LIS系统', description: '病理检验原始记录' },
  { id: 4, code: 'TR-02', name: '质控记录', category: 'TECHNICAL', retentionPeriod: 5, storageMedium: '电子', location: '质控系统', description: '室内质控和室间质评记录' },
  { id: 5, code: 'AR-01', name: '人员档案', category: 'ADMIN', retentionPeriod: 10, storageMedium: '纸质', location: '档案室', description: '人员培训和资质记录' }
])

// Mock 数据 - 记录实例
const mockRecords = ref<Record[]>([
  { id: 1, code: 'REC-2026-001', name: '2026年1月质控记录', category: 'TECHNICAL', creator: '张三', createDate: '2026-01-15', expiryDate: '2031-01-15', status: 'ACTIVE' },
  { id: 2, code: 'REC-2026-002', name: '2026年2月检验报告', category: 'TECHNICAL', creator: '李四', createDate: '2026-02-10', expiryDate: '2031-02-10', status: 'ACTIVE' },
  { id: 3, code: 'REC-2026-003', name: '内部审核记录2026Q1', category: 'QUALITY', creator: '王五', createDate: '2026-03-01', expiryDate: '2031-03-01', status: 'ARCHIVED' },
  { id: 4, code: 'REC-2026-004', name: '管理评审记录2026', category: 'QUALITY', creator: '赵六', createDate: '2026-01-20', expiryDate: '2031-01-20', status: 'ACTIVE' },
  { id: 5, code: 'REC-2025-015', name: '2025年度培训记录', category: 'QUALITY', creator: '钱七', createDate: '2025-12-10', expiryDate: '2030-12-10', status: 'ACTIVE' }
])

// Mock 数据 - 销毁申请
const destructionRequests = ref<DestructionRequest[]>([
  { id: 1, recordCode: 'QR-2023-001', recordName: '2023年第一季度质量记录', expiryDate: '2026-03-01', applicant: '张三', applyDate: '2026-03-05' },
  { id: 2, recordCode: 'TR-2023-015', recordName: '2023年旧版检验记录', expiryDate: '2026-02-28', applicant: '李四', applyDate: '2026-03-04' }
])

// Mock 数据 - 销毁历史
const destructionHistory = ref([
  { id: 1, recordCode: 'QR-2022-001', recordName: '2022年质量记录', destructionDate: '2025-12-15', destructionMethod: '碎纸机销毁', executor: '王五', witness: '赵六' },
  { id: 2, recordCode: 'TR-2022-030', recordName: '2022年技术记录', destructionDate: '2025-11-20', destructionMethod: '电子删除', executor: '钱七', witness: '孙八' }
])

// 电子签名配置
const signatureConfig = ref({
  type: 'DIGITAL',
  algorithm: 'RSA2048',
  validity: 365,
  timestamp: 'INTERNAL',
  requirePassword: true,
  requireMfa: false,
  auditLog: true
})

// 签名权限
const signaturePermissions = ref([
  { role: '质量负责人', recordType: '质量记录', signPermission: true, approvePermission: true },
  { role: '技术负责人', recordType: '技术记录', signPermission: true, approvePermission: true },
  { role: '检验人员', recordType: '检验记录', signPermission: true, approvePermission: false }
])

// 签名图片
const signatureImage = ref('')
const fileInput = ref<HTMLInputElement | null>(null)

// 存储位置
const locations = ref<Location[]>([
  {
    id: 'MAIN',
    name: '主服务器存储',
    code: 'NAS-001',
    location: '档案',
    status: '在线',
    icon: 'Monitor',
    physicalLocation: '档案室 / 3号楼2F',
    manager: '张管理员',
    capacity: '10 TB',
    used: '6.5TB (65%)',
    usedPercent: 65,
    temperature: '22°C',
    humidity: '45%',
    ups: '正常',
    fire: '正常',
    access: ['生物识别', '门禁', '视频监控', '出入登记']
  },
  {
    id: 'BACKUP',
    name: '备份服务器',
    code: 'NAS-002',
    location: '异地机房',
    status: '在线',
    icon: 'Monitor',
    physicalLocation: 'B栋机房 / 1号楼1F',
    manager: '李管理员',
    capacity: '10 TB',
    used: '6.5TB (65%)',
    usedPercent: 65,
    temperature: '21°C',
    humidity: '48%',
    ups: '正常',
    fire: '正常',
    access: ['门禁', '视频监控']
  },
  {
    id: 'PHYSICAL',
    name: '实体档案室',
    code: 'Room-101',
    location: '质量',
    status: '正常',
    icon: 'Box',
    physicalLocation: '主楼1F',
    manager: '王管理员',
    capacity: '1000份',
    used: '568份 (57%)',
    usedPercent: 57,
    temperature: '20°C',
    humidity: '50%',
    ups: 'N/A',
    fire: '正常',
    access: ['生物识别', '门禁', '出入登记']
  },
  {
    id: 'CLOUD',
    name: '云存储',
    code: '阿里云OSS',
    location: '华东1',
    status: '在线',
    icon: 'Cloudy',
    physicalLocation: '阿里云',
    manager: '云管理员',
    capacity: '5 TB',
    used: '1.2TB (24%)',
    usedPercent: 24,
    temperature: 'N/A',
    humidity: 'N/A',
    ups: 'N/A',
    fire: 'N/A',
    access: ['API密钥', '双因素认证']
  }
])

const selectedLocation = ref<Location>(locations.value[0])

// 分布数据
const distributionData = ref([
  { name: '主存储', icon: 'Monitor', color: '#3b82f6', status: '运行正常', count: '3,240 条记录' },
  { name: '备份存储', icon: 'Monitor', color: '#06b6d4', status: '运行正常', count: '3,240 条记录' },
  { name: '实体档案室', icon: 'Box', color: '#f59e0b', status: '运行正常', count: '568 份文件' },
  { name: '云存储', icon: 'Cloudy', color: '#10b981', status: '运行正常', count: '1,200 条记录' }
])

// 搜索表单
const searchForm = ref({
  code: '',
  name: '',
  category: '',
  status: '',
  date: null
})

// 对话框状态
const typeDialogVisible = ref(false)
const isEditType = ref(false)
const savingType = ref(false)
const destructionDialogVisible = ref(false)

// 表单
const typeFormRef = ref()
const typeForm = ref<Partial<RecordType>>({
  code: '',
  name: '',
  category: 'QUALITY',
  retentionPeriod: 5,
  storageMedium: '电子',
  location: '服务器',
  description: ''
})

const typeRules = {
  code: [{ required: true, message: '请输入类型编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入记录名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  retentionPeriod: [{ required: true, message: '请选择保存期限', trigger: 'change' }],
  storageMedium: [{ required: true, message: '请选择存储介质', trigger: 'change' }],
  location: [{ required: true, message: '请选择存档位置', trigger: 'change' }]
}

const destructionForm = ref({
  recordCode: '',
  recordName: '',
  decision: '',
  remark: ''
})

// 过滤后的记录类型
const filteredRecordTypes = computed(() => {
  if (categoryFilter.value === 'ALL') return mockRecordTypes.value
  return mockRecordTypes.value.filter(t => t.category === categoryFilter.value)
})

// 过滤后的记录
const filteredRecords = computed(() => {
  return mockRecords.value.filter(r => {
    if (searchForm.value.code && !r.code.includes(searchForm.value.code)) return false
    if (searchForm.value.name && !r.name.includes(searchForm.value.name)) return false
    if (searchForm.value.category && r.category !== searchForm.value.category) return false
    if (searchForm.value.status && r.status !== searchForm.value.status) return false
    return true
  })
})

// 计算保存年限
const calculateRetentionYears = (expiryDate: string) => {
  const years = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (365 * 24 * 60 * 60 * 1000))
  return Math.max(1, years)
}

// 按分类过滤
const filterByCategory = (category: string) => {
  categoryFilter.value = category
  activeTab.value = 'type'
}

const filterRecordTypes = () => {
  // 过滤逻辑已在computed中处理
}

// 新增/编辑记录类型
const openAddModal = () => {
  isEditType.value = false
  typeForm.value = {
    code: '',
    name: '',
    category: 'QUALITY',
    retentionPeriod: 5,
    storageMedium: '电子',
    location: '服务器',
    description: ''
  }
  typeDialogVisible.value = true
}

const editRecordType = (row: RecordType) => {
  isEditType.value = true
  typeForm.value = { ...row }
  typeDialogVisible.value = true
}

const saveRecordType = async () => {
  const valid = await typeFormRef.value?.validate().catch(() => false)
  if (!valid) return

  savingType.value = true
  setTimeout(() => {
    if (isEditType.value && typeForm.value.id) {
      const index = mockRecordTypes.value.findIndex(t => t.id === typeForm.value.id)
      if (index > -1) {
        mockRecordTypes.value[index] = { ...typeForm.value } as RecordType
      }
      ElMessage.success('记录类型更新成功')
    } else {
      const newId = Math.max(...mockRecordTypes.value.map(t => t.id)) + 1
      mockRecordTypes.value.push({ ...typeForm.value, id: newId } as RecordType)
      ElMessage.success('记录类型创建成功')
    }
    updateStats()
    typeDialogVisible.value = false
    savingType.value = false
  }, 300)
}

const deleteRecordType = (id: number) => {
  ElMessageBox.confirm('确定要删除这个记录类型吗？', '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = mockRecordTypes.value.findIndex(t => t.id === id)
    if (index > -1) {
      mockRecordTypes.value.splice(index, 1)
      updateStats()
      ElMessage.success('删除成功')
    }
  }).catch(() => {})
}

// 搜索
const resetSearch = () => {
  searchForm.value = {
    code: '',
    name: '',
    category: '',
    status: '',
    date: null
  }
}

const searchRecords = () => {
  ElMessage.success('检索完成')
}

// 电子签名
const triggerUpload = () => {
  fileInput.value?.click()
}

const handleSignatureUpload = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      signatureImage.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

const clearSignature = () => {
  signatureImage.value = ''
}

const editSignaturePermission = (role: string) => {
  ElMessage.info(`编辑 ${role} 的签名权限`)
}

// 销毁审批
const batchApproveDestruction = () => {
  ElMessage.info('批量审批功能')
}

const approveDestruction = (row: DestructionRequest) => {
  destructionForm.value = {
    recordCode: row.recordCode,
    recordName: row.recordName,
    decision: '',
    remark: ''
  }
  destructionDialogVisible.value = true
}

const submitDestructionApproval = () => {
  if (!destructionForm.value.decision) {
    ElMessage.warning('请选择审批意见')
    return
  }
  ElMessage.success('审批提交成功')
  destructionDialogVisible.value = false
}

// 存档位置
const addLocation = () => {
  ElMessage.info('新增存储位置功能')
}

const selectLocation = (loc: Location) => {
  selectedLocation.value = loc
}

// 更新统计
const updateStats = () => {
  stats.value = {
    recordTypes: mockRecordTypes.value.length,
    totalRecords: mockRecordTypes.value.length * 15,
    pendingArchive: 3,
    expiring: 2,
    qualityCount: mockRecordTypes.value.filter(t => t.category === 'QUALITY').length,
    technicalCount: mockRecordTypes.value.filter(t => t.category === 'TECHNICAL').length
  }
}

onMounted(() => {
  updateStats()
})
</script>

<style scoped>
.record-control {
  min-height: 100vh;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #dbeafe 100%);
}

/* 渐变标题栏 - 新亮医疗科技风格 */
.page-header {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%);
  padding: 24px 32px;
  color: white;
  box-shadow: 0 4px 20px rgba(99, 102, 241, 0.3);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-title h2 {
  margin: 0;
  font-size: 1.75rem;
  font-weight: 600;
}

.subtitle {
  margin: 4px 0 0 0;
  opacity: 0.9;
  font-size: 0.9rem;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.btn-action {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border: none;
  box-shadow: 0 4px 14px rgba(16, 185, 129, 0.4);
}

.btn-action:hover {
  background: linear-gradient(135deg, #059669 0%, #047857 100%);
}

/* 页面内容 */
.page-content {
  padding: 24px 32px;
  max-width: 1400px;
  margin: 0 auto;
}

/* 统计卡片 */
.stats-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stats-card {
  border-radius: 16px;
  border: none;
  background: white;
  transition: all 0.3s ease;
}

.stats-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.1);
}

.stats-card :deep(.el-card__body) {
  padding: 20px;
}

.stats-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-bottom: 16px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.stats-value {
  font-size: 2.25rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
  line-height: 1;
}

.stats-label {
  font-size: 0.9rem;
  color: #64748b;
  font-weight: 500;
}

/* 标签页 */
.record-tabs {
  border-radius: 16px;
  overflow: hidden;
  background: white;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
}

.record-tabs :deep(.el-tabs__header) {
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  margin: 0;
}

.record-tabs :deep(.el-tabs__item) {
  padding: 16px 24px;
  font-size: 0.95rem;
  font-weight: 500;
  color: #64748b;
  transition: all 0.3s;
}

.record-tabs :deep(.el-tabs__item.is-active) {
  color: #6366f1;
  background: white;
  border-top: 3px solid #6366f1;
}

.record-tabs :deep(.el-tabs__content) {
  padding: 24px;
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 记录类型卡片 */
.type-cards-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.type-card {
  border-radius: 16px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.type-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.1);
}

.quality-card :deep(.el-card__body) {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border-left: 4px solid #3b82f6;
}

.technical-card :deep(.el-card__body) {
  background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
  border-left: 4px solid #ef4444;
}

.type-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.type-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.quality-icon {
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);
}

.technical-icon {
  background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);
  box-shadow: 0 8px 20px rgba(239, 68, 68, 0.3);
}

.retention-badge {
  font-weight: 500;
  padding: 6px 12px;
}

.type-card h4 {
  margin: 0 0 8px 0;
  font-size: 1.25rem;
  color: #1e293b;
}

.type-desc {
  color: #64748b;
  font-size: 0.9rem;
  margin: 0 0 16px 0;
  line-height: 1.5;
}

.type-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.type-count {
  color: #64748b;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 4px;
}

.type-count strong {
  color: #3b82f6;
  font-size: 1.1rem;
}

/* 表格卡片 */
.table-card, .filter-card, .config-card, .permission-card, .signature-preview-card,
.requirements-card, .timeline-card, .notice-card, .location-list-card,
.location-detail-card, .distribution-card {
  border-radius: 12px;
  border: none;
  background: white;
}

.table-card :deep(.el-card__header),
.filter-card :deep(.el-card__header),
.config-card :deep(.el-card__header),
.permission-card :deep(.el-card__header),
.signature-preview-card :deep(.el-card__header),
.requirements-card :deep(.el-card__header),
.timeline-card :deep(.el-card__header),
.notice-card :deep(.el-card__header),
.location-list-card :deep(.el-card__header),
.location-detail-card :deep(.el-card__header),
.distribution-card :deep(.el-card__header) {
  padding: 14px 18px;
  border-bottom: 1px solid #f1f5f9;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1e293b;
}

.card-header .header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.code-badge {
  background: #f1f5f9;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 0.85rem;
  color: #475569;
}

.modern-table {
  --el-table-header-bg-color: #f8fafc;
  --el-table-header-text-color: #475569;
}

.modern-table :deep(th) {
  font-weight: 600;
}

.table-footer {
  padding: 16px;
  border-top: 1px solid #f1f5f9;
  display: flex;
  justify-content: center;
}

/* 搜索卡片 */
.filter-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #1e293b;
}

.search-actions {
  text-align: right;
  padding-top: 16px;
  border-top: 1px solid #f1f5f9;
  margin-top: 16px;
}

.result-count {
  color: #64748b;
  font-size: 0.85rem;
}

/* 签名预览 */
.signature-preview {
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  padding: 40px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 16px;
}

.signature-preview:hover {
  border-color: #6366f1;
  background: #f8fafc;
}

.signature-preview img {
  max-width: 100%;
  max-height: 150px;
}

.upload-hint {
  color: #94a3b8;
  margin-top: 12px;
  font-size: 0.9rem;
}

.upload-btn {
  width: 100%;
  margin-bottom: 8px;
}

/* 签名要求 */
.requirements-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.requirements-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 0;
  font-size: 0.9rem;
  color: #475569;
  border-bottom: 1px solid #f1f5f9;
}

.requirements-list li:last-child {
  border-bottom: none;
}

/* 审批时间线 */
.approval-timeline {
  position: relative;
  padding-left: 24px;
}

.approval-timeline::before {
  content: '';
  position: absolute;
  left: 6px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  background: #e2e8f0;
}

.timeline-item {
  position: relative;
  padding-bottom: 24px;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-dot {
  position: absolute;
  left: -22px;
  top: 4px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #e2e8f0;
  border: 2px solid white;
  box-shadow: 0 0 0 2px #e2e8f0;
}

.timeline-item.completed .timeline-dot {
  background: #10b981;
  box-shadow: 0 0 0 2px #10b981;
}

.timeline-item.pending .timeline-dot {
  background: #f59e0b;
  box-shadow: 0 0 0 2px #f59e0b;
}

.timeline-content h5 {
  margin: 0 0 4px 0;
  font-size: 0.95rem;
  color: #1e293b;
}

.timeline-content p {
  margin: 0;
  font-size: 0.85rem;
}

.text-muted {
  color: #64748b;
}

/* 注意事项 */
.notice-alert {
  margin-bottom: 16px;
}

.notice-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.notice-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  font-size: 0.9rem;
  color: #475569;
}

/* 存储位置 */
.location-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.location-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
}

.location-item:hover {
  background: #f8fafc;
}

.location-item.active {
  background: #eff6ff;
  border-color: #3b82f6;
}

.location-main {
  display: flex;
  align-items: center;
  gap: 12px;
}

.location-info strong {
  display: block;
  color: #1e293b;
  font-size: 0.95rem;
}

.location-sub {
  font-size: 0.8rem;
  color: #64748b;
  margin-top: 2px;
}

/* 位置详情 */
.capacity-bar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.capacity-bar :deep(.el-progress) {
  flex: 1;
}

.env-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 8px;
  font-size: 0.85rem;
  color: #475569;
}

.access-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.access-tag {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 分布数据 */
.distribution-item {
  text-align: center;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  transition: all 0.3s;
}

.distribution-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.dist-name {
  font-weight: 600;
  margin-top: 12px;
  color: #1e293b;
}

.dist-status {
  font-size: 0.85rem;
  margin-top: 4px;
}

.dist-count {
  font-size: 0.8rem;
  color: #64748b;
  margin-top: 4px;
}

@media (max-width: 1200px) {
  .stats-row {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .type-cards-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .stats-row {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }
  
  .page-content {
    padding: 16px;
  }
  
  .record-tabs :deep(.el-tabs__item) {
    padding: 12px 16px;
    font-size: 0.85rem;
  }
}
</style>
