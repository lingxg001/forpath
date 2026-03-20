<template>
  <div class="system-config-page">
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h3><i class="bi bi-gear-wide-connected me-2"></i>系统配置</h3>
        <p>系统参数设置与管理</p>
      </div>
      <div>
        <el-button type="info" plain @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" class="btn-action" @click="saveAllConfig">
          <el-icon><DocumentChecked /></el-icon> 保存配置
        </el-button>
      </div>
    </div>

    <!-- Content -->
    <div class="content-wrapper">
      <!-- 系统授权快捷入口 -->
      <el-card class="license-entry-card" shadow="hover" @click="goToLicenseManagement">
        <div class="license-entry-content">
          <div class="entry-left">
            <div class="entry-icon">
              <el-icon size="32" color="#0077b6"><Key /></el-icon>
            </div>
            <div class="entry-info">
              <h4>系统授权管理</h4>
              <p>管理授权版本、功能模块配置、角色功能权限</p>
            </div>
          </div>
          <div class="entry-right">
            <el-tag v-if="licenseInfo.licenseType" :type="licenseStatusType" size="large" effect="dark">
              {{ licenseInfo.licenseTypeDesc }}
            </el-tag>
            <el-tag v-else type="info" size="large">未激活</el-tag>
            <el-icon class="arrow-icon"><ArrowRight /></el-icon>
          </div>
        </div>
      </el-card>

      <!-- Tabs Navigation -->
      <el-tabs v-model="activeTab" type="border-card" class="config-tabs mt-4">
        <!-- 基本信息标签页 -->
        <el-tab-pane name="basic">
          <template #label>
            <span class="tab-label">
              <el-icon><OfficeBuilding /></el-icon> 基本信息
            </span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <el-icon><FirstAidKit /></el-icon>
              <span>实验室基本信息设置</span>
            </div>
            <div class="card-body">
              <el-form :model="formData" label-position="top" class="config-form">
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="实验室名称">
                      <template #label>
                        <span>实验室名称 <span class="text-danger">*</span></span>
                      </template>
                      <el-input v-model="formData.LAB_NAME" placeholder="请输入实验室名称" />
                      <div class="form-text">显示在系统标题和报告中的名称</div>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <template #label>
                        <span>许可证号 <span class="text-danger">*</span></span>
                      </template>
                      <el-input v-model="formData.LAB_LICENSE_NO" placeholder="请输入许可证号" />
                      <div class="form-text">医疗机构执业许可证上的单位名称</div>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :span="24">
                    <el-form-item label="单位地址">
                      <el-input v-model="formData.LAB_ADDRESS" type="textarea" :rows="2" placeholder="请输入详细地址" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="8" :sm="24">
                    <el-form-item label="实验室主任">
                      <el-input v-model="formData.LAB_DIRECTOR" placeholder="请输入主任姓名" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="8" :sm="24">
                    <el-form-item label="联系电话">
                      <el-input v-model="formData.LAB_DIRECTOR_PHONE" placeholder="请输入联系电话" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="8" :sm="24">
                    <el-form-item label="电子邮箱">
                      <el-input v-model="formData.LAB_EMAIL" placeholder="请输入邮箱地址" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="ISO 15189证书编号">
                      <el-input v-model="formData.ISO_CERTIFICATE_NO" placeholder="如：CNAS MTXXXX" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label="认可范围">
                      <el-input v-model="formData.ISO_SCOPE" placeholder="请输入认可范围" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="体系运行开始日期">
                      <el-date-picker v-model="formData.SYSTEM_START_DATE" type="date" placeholder="请选择日期" style="width: 100%;" value-format="YYYY-MM-DD" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label="ISO申请日期">
                      <el-date-picker v-model="formData.ISO_APPLY_DATE" type="date" placeholder="请选择日期" style="width: 100%;" value-format="YYYY-MM-DD" />
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </div>
        </el-tab-pane>

        <!-- 流程配置标签页 -->
        <el-tab-pane name="process">
          <template #label>
            <span class="tab-label">
              <el-icon><Switch /></el-icon> 流程配置
            </span>
          </template>
          <div class="content-card">
            <div class="card-header">
              <el-icon><SwitchButton /></el-icon>
              <span>功能模块启用设置</span>
            </div>
            <div class="card-body">
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>危急值管理</h6>
                  <p>启用危急值自动识别、通知和追踪管理</p>
                </div>
                <el-switch v-model="formData.FEAT_CRITICAL_VALUE" :active-value="'true'" :inactive-value="'false'" />
              </div>
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>室内质量控制(IQC)</h6>
                  <p>启用室内质控功能，自动生成质控图，支持Westgard规则</p>
                </div>
                <el-switch v-model="formData.FEAT_IQC" :active-value="'true'" :inactive-value="'false'" />
              </div>
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>室间质量评价(EQA)</h6>
                  <p>启用室间质评功能，支持质评结果分析和整改</p>
                </div>
                <el-switch v-model="formData.FEAT_EQA" :active-value="'true'" :inactive-value="'false'" />
              </div>
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>投诉处理</h6>
                  <p>启用患者投诉处理流程，记录投诉、调查和整改</p>
                </div>
                <el-switch v-model="formData.FEAT_COMPLAINT" :active-value="'true'" :inactive-value="'false'" />
              </div>
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>不符合项管理</h6>
                  <p>启用不符合项识别、记录和整改跟踪功能</p>
                </div>
                <el-switch v-model="formData.FEAT_NONCONFORMITY" :active-value="'true'" :inactive-value="'false'" />
              </div>
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>内部审核</h6>
                  <p>启用内部审核计划制定、执行和整改跟踪</p>
                </div>
                <el-switch v-model="formData.FEAT_INTERNAL_AUDIT" :active-value="'true'" :inactive-value="'false'" />
              </div>
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>管理评审</h6>
                  <p>启用管理评审计划、执行和改进措施跟踪</p>
                </div>
                <el-switch v-model="formData.FEAT_MGMT_REVIEW" :active-value="'true'" :inactive-value="'false'" />
              </div>
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>持续改进</h6>
                  <p>启用持续改进流程，支持改进建议收集和实施</p>
                </div>
                <el-switch v-model="formData.FEAT_IMPROVEMENT" :active-value="'true'" :inactive-value="'false'" />
              </div>
              <div class="feature-toggle-card">
                <div class="feature-info">
                  <h6>风险管理</h6>
                  <p>启用风险评估和管理功能</p>
                </div>
                <el-switch v-model="formData.FEAT_RISK" :active-value="'true'" :inactive-value="'false'" />
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 通知配置标签页 -->
        <el-tab-pane name="notification">
          <template #label>
            <span class="tab-label">
              <el-icon><Bell /></el-icon> 通知配置
            </span>
          </template>
          <!-- 邮件服务配置 -->
          <div class="content-card">
            <div class="card-header">
              <el-icon><Message /></el-icon>
              <span>邮件服务配置</span>
            </div>
            <div class="card-body">
              <el-form :model="formData" label-position="top">
                <el-row :gutter="24">
                  <el-col :md="16" :sm="24">
                    <el-form-item label="SMTP服务器地址">
                      <el-input v-model="formData.MAIL_HOST" placeholder="如：smtp.example.com" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="8" :sm="24">
                    <el-form-item label="SMTP端口">
                      <el-input v-model="formData.MAIL_PORT" placeholder="25/465/587" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="邮箱账号">
                      <el-input v-model="formData.MAIL_USERNAME" placeholder="请输入邮箱账号" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label="邮箱密码">
                      <el-input v-model="formData.MAIL_PASSWORD" type="password" placeholder="请输入邮箱密码" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="发件人显示名称">
                      <el-input v-model="formData.MAIL_FROM_NAME" placeholder="如：病理科质量管理系统" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label=" ">
                      <el-checkbox v-model="formData.MAIL_SSL" :true-label="'true'" :false-label="'false'">启用SSL/TLS加密</el-checkbox>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
              <div class="mt-3">
                <el-button type="primary" plain size="small" @click="testMailConfig">
                  <el-icon><Promotion /></el-icon> 测试邮件发送配置
                </el-button>
              </div>
            </div>
          </div>

          <!-- 短信服务配置 -->
          <div class="content-card">
            <div class="card-header">
              <el-icon><ChatDotSquare /></el-icon>
              <span>短信服务配置</span>
            </div>
            <div class="card-body">
              <el-form :model="formData" label-position="top">
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="短信服务商">
                      <el-select v-model="formData.SMS_PROVIDER" placeholder="请选择短信服务商" style="width: 100%;">
                        <el-option label="阿里云短信" value="aliyun" />
                        <el-option label="腾讯云短信" value="tencent" />
                        <el-option label="华为云短信" value="huawei" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label="Access Key ID">
                      <el-input v-model="formData.SMS_KEY_ID" placeholder="请输入Access Key" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="Access Key Secret">
                      <el-input v-model="formData.SMS_KEY_SECRET" type="password" placeholder="请输入Access Key Secret" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label="短信签名">
                      <el-input v-model="formData.SMS_SIGN" placeholder="如：XX病理科" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :span="24">
                    <el-form-item label="危急值通知短信模板ID">
                      <el-input v-model="formData.SMS_TEMPLATE_CRITICAL" placeholder="请输入模板ID" />
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
              <div class="mt-3">
                <el-button type="primary" plain size="small" @click="testSmsConfig">
                  <el-icon><Phone /></el-icon> 测试短信配置
                </el-button>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 安全配置标签页 -->
        <el-tab-pane name="security">
          <template #label>
            <span class="tab-label">
              <el-icon><Lock /></el-icon> 安全配置
            </span>
          </template>
          <!-- 密码安全策略 -->
          <div class="content-card">
            <div class="card-header">
              <el-icon><Key /></el-icon>
              <span>密码安全策略</span>
            </div>
            <div class="card-body">
              <el-form :model="formData" label-position="top">
                <el-row :gutter="24">
                  <el-col :md="8" :sm="24">
                    <el-form-item label="密码最小长度">
                      <el-input-number v-model="pwdMinLength" :min="6" :max="32" style="width: 100%;" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="8" :sm="24">
                    <el-form-item label="密码有效期">
                      <el-input-number v-model="pwdExpireDays" :min="0" style="width: 100%;" />
                      <div class="form-text">0表示永不过期</div>
                    </el-form-item>
                  </el-col>
                  <el-col :md="8" :sm="24">
                    <el-form-item label="密码历史记录数">
                      <el-input-number v-model="pwdHistoryCount" :min="0" style="width: 100%;" />
                      <div class="form-text">不能重复使用最近几次的密码</div>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.PWD_UPPERCASE" :true-label="'true'" :false-label="'false'">必须包含大写字母</el-checkbox>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.PWD_LOWERCASE" :true-label="'true'" :false-label="'false'">必须包含小写字母</el-checkbox>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.PWD_NUMBER" :true-label="'true'" :false-label="'false'">必须包含数字</el-checkbox>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.PWD_SPECIAL" :true-label="'true'" :false-label="'false'">必须包含特殊字符</el-checkbox>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </div>

          <!-- 登录安全设置 -->
          <div class="content-card">
            <div class="card-header">
              <el-icon><CircleCheck /></el-icon>
              <span>登录安全设置</span>
            </div>
            <div class="card-body">
              <el-form :model="formData" label-position="top">
                <el-row :gutter="24">
                  <el-col :md="8" :sm="24">
                    <el-form-item label="登录失败锁定次数">
                      <el-input-number v-model="loginMaxFail" :min="1" style="width: 100%;" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="8" :sm="24">
                    <el-form-item label="锁定时间（分钟）">
                      <el-input-number v-model="loginLockTime" :min="5" style="width: 100%;" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="8" :sm="24">
                    <el-form-item label="会话超时（分钟）">
                      <el-input-number v-model="loginSessionTimeout" :min="10" style="width: 100%;" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.LOGIN_CAPTCHA" :true-label="'true'" :false-label="'false'">启用登录验证码</el-checkbox>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.LOGIN_IP_RESTRICT" :true-label="'true'" :false-label="'false'">启用IP访问限制</el-checkbox>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row v-if="formData.LOGIN_IP_RESTRICT === 'true'" :gutter="24">
                  <el-col :span="24">
                    <el-form-item label="备份文件保留天数（0为永久保留）">
                      <el-input v-model="formData.LOGIN_IP_WHITELIST" type="textarea" :rows="3" placeholder="每行一个IP地址或网段，留空表示允许所有IP&#10;192.168.1.0/24&#10;10.0.0.100" />
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </div>
        </el-tab-pane>

        <!-- 备份配置标签页 -->
        <el-tab-pane name="backup">
          <template #label>
            <span class="tab-label">
              <el-icon><Upload /></el-icon> 备份配置
            </span>
          </template>
          <!-- 数据备份设置 -->
          <div class="content-card">
            <div class="card-header">
              <el-icon><Clock /></el-icon>
              <span>数据备份设置</span>
            </div>
            <div class="card-body">
              <el-form :model="formData" label-position="top">
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.BACKUP_ENABLED" :true-label="'true'" :false-label="'false'">启用自动备份</el-checkbox>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label="备份频率">
                      <el-select v-model="formData.BACKUP_FREQUENCY" placeholder="请选择备份频率" style="width: 100%;">
                        <el-option label="每小时" value="hourly" />
                        <el-option label="每天" value="daily" />
                        <el-option label="每周" value="weekly" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="备份时间">
                      <el-time-picker v-model="backupTime" placeholder="选择时间" style="width: 100%;" format="HH:mm" value-format="HH:mm" />
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label="保留备份数量">
                      <el-input-number v-model="backupKeepCount" :min="1" :max="365" style="width: 100%;" />
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </div>

          <!-- 备份存储位置 -->
          <div class="content-card">
            <div class="card-header">
              <el-icon><Monitor /></el-icon>
              <span>备份存储位置</span>
            </div>
            <div class="card-body">
              <el-form :model="formData" label-position="top">
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item label="备份存储类型">
                      <el-select v-model="formData.BACKUP_STORAGE_TYPE" placeholder="请选择备份存储类型" style="width: 100%;">
                        <el-option label="本地磁盘" value="local" />
                        <el-option label="NFS网络存储" value="nfs" />
                        <el-option label="SMB共享" value="smb" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label="备份路径">
                      <el-input v-model="formData.BACKUP_PATH" placeholder="如：backup/forpep 或 \\server\backup" />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.BACKUP_CLOUD_ENABLED" :true-label="'true'" :false-label="'false'">启用云端备份</el-checkbox>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item label=" ">
                      <el-button type="success" plain size="small" @click="manualBackup">
                        <el-icon><VideoPlay /></el-icon> 立即执行手动备份
                      </el-button>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </div>

          <!-- 自动备份设置 -->
          <div class="content-card">
            <div class="card-header">
              <el-icon><List /></el-icon>
              <span>自动备份设置</span>
            </div>
            <div class="card-body">
              <el-form :model="formData" label-position="top">
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.BACKUP_DB" :true-label="'true'" :false-label="'false'">数据库</el-checkbox>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.BACKUP_FILES" :true-label="'true'" :false-label="'false'">同时备份附件</el-checkbox>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="24">
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.BACKUP_LOGS" :true-label="'true'" :false-label="'false'">系统日志</el-checkbox>
                    </el-form-item>
                  </el-col>
                  <el-col :md="12" :sm="24">
                    <el-form-item>
                      <el-checkbox v-model="formData.BACKUP_REPORTS" :true-label="'true'" :false-label="'false'">报告文件</el-checkbox>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>

      <!-- Save Button -->
      <div class="save-btn-container">
        <el-button @click="resetConfig">
          <el-icon><RefreshLeft /></el-icon> 重置
        </el-button>
        <el-button type="primary" @click="saveAllConfig">
          <el-icon><DocumentChecked /></el-icon> 保存当前设置
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, Key, ArrowRight } from '@element-plus/icons-vue';
const router = useRouter();
const activeTab = ref('basic');
const USE_MOCK = true;

// 授权信息（简化版）
const licenseInfo = ref({
  licenseType: '',
  licenseTypeDesc: '试用版',
  remainingDays: 30,
  valid: true
});

const licenseStatusType = computed(() => {
  if (!licenseInfo.value.valid) return 'danger';
  if (licenseInfo.value.remainingDays <= 7) return 'warning';
  return 'success';
});

const goToLicenseManagement = () => {
  router.push('/license-management');
};

// Mock settings data
const mockSettings = [
  { settingCode: 'LAB_NAME', settingValue: '某某医学检验实验室' },
  { settingCode: 'LAB_ADDRESS', settingValue: '北京市朝阳区xxx路xxx号' },
  { settingCode: 'LAB_LICENSE_NO', settingValue: '许可证号123456' },
  { settingCode: 'LAB_DIRECTOR', settingValue: '王主任' },
  { settingCode: 'LAB_DIRECTOR_PHONE', settingValue: '010-12345678' },
  { settingCode: 'LAB_EMAIL', settingValue: 'lab@example.com' },
  { settingCode: 'ISO_CERTIFICATE_NO', settingValue: 'CNAS L1234' },
  { settingCode: 'ISO_SCOPE', settingValue: '医学检验领域' },
  { settingCode: 'SYSTEM_START_DATE', settingValue: '2024-01-01' },
  { settingCode: 'ISO_APPLY_DATE', settingValue: '2024-03-01' },
  { settingCode: 'FEAT_CRITICAL_VALUE', settingValue: 'true' },
  { settingCode: 'FEAT_IQC', settingValue: 'true' },
  { settingCode: 'FEAT_EQA', settingValue: 'true' },
  { settingCode: 'FEAT_COMPLAINT', settingValue: 'true' },
  { settingCode: 'FEAT_NONCONFORMITY', settingValue: 'true' },
  { settingCode: 'FEAT_INTERNAL_AUDIT', settingValue: 'true' },
  { settingCode: 'FEAT_MGMT_REVIEW', settingValue: 'true' },
  { settingCode: 'FEAT_IMPROVEMENT', settingValue: 'true' },
  { settingCode: 'FEAT_RISK', settingValue: 'true' },
  { settingCode: 'MAIL_HOST', settingValue: '' },
  { settingCode: 'MAIL_PORT', settingValue: '587' },
  { settingCode: 'MAIL_USERNAME', settingValue: '' },
  { settingCode: 'MAIL_PASSWORD', settingValue: '' },
  { settingCode: 'MAIL_FROM_NAME', settingValue: '病理科质量管理系统' },
  { settingCode: 'MAIL_SSL', settingValue: 'true' },
  { settingCode: 'SMS_PROVIDER', settingValue: '' },
  { settingCode: 'SMS_KEY_ID', settingValue: '' },
  { settingCode: 'SMS_KEY_SECRET', settingValue: '' },
  { settingCode: 'SMS_SIGN', settingValue: '' },
  { settingCode: 'SMS_TEMPLATE_CRITICAL', settingValue: '' },
  { settingCode: 'PWD_MIN_LENGTH', settingValue: '8' },
  { settingCode: 'PWD_EXPIRE_DAYS', settingValue: '90' },
  { settingCode: 'PWD_HISTORY_COUNT', settingValue: '5' },
  { settingCode: 'PWD_UPPERCASE', settingValue: 'true' },
  { settingCode: 'PWD_LOWERCASE', settingValue: 'true' },
  { settingCode: 'PWD_NUMBER', settingValue: 'true' },
  { settingCode: 'PWD_SPECIAL', settingValue: 'true' },
  { settingCode: 'LOGIN_MAX_FAIL', settingValue: '5' },
  { settingCode: 'LOGIN_LOCK_TIME', settingValue: '30' },
  { settingCode: 'LOGIN_SESSION_TIMEOUT', settingValue: '120' },
  { settingCode: 'LOGIN_CAPTCHA', settingValue: 'true' },
  { settingCode: 'LOGIN_IP_RESTRICT', settingValue: 'false' },
  { settingCode: 'LOGIN_IP_WHITELIST', settingValue: '' },
  { settingCode: 'BACKUP_ENABLED', settingValue: 'true' },
  { settingCode: 'BACKUP_FREQUENCY', settingValue: 'daily' },
  { settingCode: 'BACKUP_TIME', settingValue: '02:00' },
  { settingCode: 'BACKUP_KEEP_COUNT', settingValue: '30' },
  { settingCode: 'BACKUP_STORAGE_TYPE', settingValue: 'local' },
  { settingCode: 'BACKUP_PATH', settingValue: '' },
  { settingCode: 'BACKUP_CLOUD_ENABLED', settingValue: 'false' },
  { settingCode: 'BACKUP_DB', settingValue: 'true' },
  { settingCode: 'BACKUP_FILES', settingValue: 'true' },
  { settingCode: 'BACKUP_LOGS', settingValue: 'false' },
  { settingCode: 'BACKUP_REPORTS', settingValue: 'true' }
];

// Form data reactive object
const formData = reactive<Record<string, string>>({
  LAB_NAME: '',
  LAB_ADDRESS: '',
  LAB_LICENSE_NO: '',
  LAB_DIRECTOR: '',
  LAB_DIRECTOR_PHONE: '',
  LAB_EMAIL: '',
  ISO_CERTIFICATE_NO: '',
  ISO_SCOPE: '',
  SYSTEM_START_DATE: '',
  ISO_APPLY_DATE: '',
  FEAT_CRITICAL_VALUE: 'true',
  FEAT_IQC: 'true',
  FEAT_EQA: 'true',
  FEAT_COMPLAINT: 'true',
  FEAT_NONCONFORMITY: 'true',
  FEAT_INTERNAL_AUDIT: 'true',
  FEAT_MGMT_REVIEW: 'true',
  FEAT_IMPROVEMENT: 'true',
  FEAT_RISK: 'true',
  MAIL_HOST: '',
  MAIL_PORT: '',
  MAIL_USERNAME: '',
  MAIL_PASSWORD: '',
  MAIL_FROM_NAME: '',
  MAIL_SSL: 'true',
  SMS_PROVIDER: '',
  SMS_KEY_ID: '',
  SMS_KEY_SECRET: '',
  SMS_SIGN: '',
  SMS_TEMPLATE_CRITICAL: '',
  PWD_MIN_LENGTH: '8',
  PWD_EXPIRE_DAYS: '90',
  PWD_HISTORY_COUNT: '5',
  PWD_UPPERCASE: 'true',
  PWD_LOWERCASE: 'true',
  PWD_NUMBER: 'true',
  PWD_SPECIAL: 'true',
  LOGIN_MAX_FAIL: '5',
  LOGIN_LOCK_TIME: '30',
  LOGIN_SESSION_TIMEOUT: '120',
  LOGIN_CAPTCHA: 'true',
  LOGIN_IP_RESTRICT: 'false',
  LOGIN_IP_WHITELIST: '',
  BACKUP_ENABLED: 'true',
  BACKUP_FREQUENCY: 'daily',
  BACKUP_TIME: '02:00',
  BACKUP_KEEP_COUNT: '30',
  BACKUP_STORAGE_TYPE: 'local',
  BACKUP_PATH: '',
  BACKUP_CLOUD_ENABLED: 'false',
  BACKUP_DB: 'true',
  BACKUP_FILES: 'true',
  BACKUP_LOGS: 'false',
  BACKUP_REPORTS: 'true'
});

// Computed properties for numeric inputs
const pwdMinLength = computed({
  get: () => parseInt(formData.PWD_MIN_LENGTH) || 8,
  set: (val: number) => { formData.PWD_MIN_LENGTH = String(val); }
});

const pwdExpireDays = computed({
  get: () => parseInt(formData.PWD_EXPIRE_DAYS) || 90,
  set: (val: number) => { formData.PWD_EXPIRE_DAYS = String(val); }
});

const pwdHistoryCount = computed({
  get: () => parseInt(formData.PWD_HISTORY_COUNT) || 5,
  set: (val: number) => { formData.PWD_HISTORY_COUNT = String(val); }
});

const loginMaxFail = computed({
  get: () => parseInt(formData.LOGIN_MAX_FAIL) || 5,
  set: (val: number) => { formData.LOGIN_MAX_FAIL = String(val); }
});

const loginLockTime = computed({
  get: () => parseInt(formData.LOGIN_LOCK_TIME) || 30,
  set: (val: number) => { formData.LOGIN_LOCK_TIME = String(val); }
});

const loginSessionTimeout = computed({
  get: () => parseInt(formData.LOGIN_SESSION_TIMEOUT) || 120,
  set: (val: number) => { formData.LOGIN_SESSION_TIMEOUT = String(val); }
});

const backupTime = computed({
  get: () => formData.BACKUP_TIME || '02:00',
  set: (val: string) => { formData.BACKUP_TIME = val; }
});

const backupKeepCount = computed({
  get: () => parseInt(formData.BACKUP_KEEP_COUNT) || 30,
  set: (val: number) => { formData.BACKUP_KEEP_COUNT = String(val); }
});

// Load config on mount
onMounted(() => {
  loadConfig();
});

// Load config function
const loadConfig = async () => {
  if (USE_MOCK) {
    const saved = localStorage.getItem('mockSystemSettings');
    if (saved) {
      try {
        const savedSettings = JSON.parse(saved);
        applyConfigToForm(savedSettings);
        return;
      } catch (e) {
        console.error('Failed to parse saved settings', e);
      }
    }
    applyConfigToForm(mockSettings);
    return;
  }

  try {
    const response = await fetch('/api/system-settings', {
      credentials: 'include'
    });

    if (!response.ok) {
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      throw new Error('加载流程配置失败');
    }

    const result = await response.json();
    if (result.success && result.data) {
      applyConfigToForm(result.data);
    }
  } catch (error) {
    console.error('加载流程配置失败', error);
    applyConfigToForm(mockSettings);
  }
};

// Apply config to form
const applyConfigToForm = (settings: Array<{ settingCode: string; settingValue: string }>) => {
  settings.forEach(setting => {
    const code = setting.settingCode;
    if (code in formData) {
      formData[code] = setting.settingValue || '';
    }
  });
};

// Save all config
const saveAllConfig = async () => {
  const settings = Object.keys(formData).map(code => ({
    settingCode: code,
    settingValue: formData[code] || ''
  }));

  if (USE_MOCK) {
    localStorage.setItem('mockSystemSettings', JSON.stringify(settings));
    ElMessage.success('配置保存成功（MOCK模式）');
    return;
  }

  try {
    const response = await fetch('/api/system-settings/batch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify(settings)
    });

    if (!response.ok) {
      if (response.status === 401) {
        router.push('/login');
        return;
      }
      throw new Error('保存失败');
    }

    const result = await response.json();
    if (result.success) {
      ElMessage.success('配置保存成功');
    } else {
      ElMessage.error(result.message || '保存失败');
    }
  } catch (error) {
    console.error('保存配置出错', error);
    ElMessage.error('保存配置出错: ' + (error as Error).message);
  }
};

// Reset config
const resetConfig = async () => {
  try {
    await ElMessageBox.confirm('您已修改了配置，直接离开将丢失修改内容。是否继续？', '确认重置', {
      confirmButtonText: '继续',
      cancelButtonText: '取消',
      type: 'warning'
    });
    await loadConfig();
    ElMessage.info('配置已重置');
  } catch {
    // User cancelled
  }
};

// Test mail config
const testMailConfig = async () => {
  const config = {
    host: formData.MAIL_HOST,
    port: formData.MAIL_PORT,
    username: formData.MAIL_USERNAME,
    password: formData.MAIL_PASSWORD,
    ssl: formData.MAIL_SSL === 'true'
  };

  if (!config.host || !config.username) {
    ElMessage.warning('请先配置SMTP服务器地址');
    return;
  }

  try {
    const response = await fetch('/api/system-settings/test-mail', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify(config)
    });

    const result = await response.json();
    if (result.success) {
      ElMessage.success('邮件发送成功，请检查收件箱');
    } else {
      ElMessage.error(result.message || '邮件发送失败');
    }
  } catch (error) {
    ElMessage.error('邮件发送失败: ' + (error as Error).message);
  }
};

// Test SMS config
const testSmsConfig = async () => {
  const config = {
    provider: formData.SMS_PROVIDER,
    keyId: formData.SMS_KEY_ID,
    keySecret: formData.SMS_KEY_SECRET
  };

  if (!config.provider || !config.keyId) {
    ElMessage.warning('请先配置短信服务商参数');
    return;
  }

  try {
    const { value: testPhone } = await ElMessageBox.prompt('请输入接收测试短信的手机号码：', '测试短信', {
      confirmButtonText: '发送',
      cancelButtonText: '取消',
      inputPattern: /^1[3-9]\d{9}$/,
      inputErrorMessage: '请输入正确的手机号码'
    });

    if (!testPhone) return;

    const response = await fetch('/api/system-settings/test-sms', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ ...config, phone: testPhone })
    });

    const result = await response.json();
    if (result.success) {
      ElMessage.success('短信发送成功，请检查手机');
    } else {
      ElMessage.error(result.message || '短信发送失败');
    }
  } catch (error) {
    if ((error as Error).message !== 'cancel') {
      ElMessage.error('短信发送失败: ' + (error as Error).message);
    }
  }
};

// Manual backup
const manualBackup = async () => {
  try {
    await ElMessageBox.confirm('确定要立即执行手动备份吗？备份过程可能需要几分钟。', '确认备份', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    });

    const response = await fetch('/api/system-settings/backup', {
      method: 'POST',
      credentials: 'include'
    });

    const result = await response.json();
    if (result.success) {
      ElMessage.success('备份计划已保存');
    } else {
      ElMessage.error(result.message || '备份计划保存失败');
    }
  } catch (error) {
    if ((error as Error).message !== 'cancel') {
      ElMessage.error('备份计划保存失败: ' + (error as Error).message);
    }
  }
};

// Go back
const goBack = () => {
  router.back();
};
</script>

<style scoped lang="scss">
// 天蓝色主题配色
$primary-color: #667eea;
$primary-dark: #6b46c1;
$primary-light: #8b5cf6;
$bg-color: #f8fafc;
$card-bg: #ffffff;
$text-primary: #1e293b;
$text-secondary: #64748b;

.system-config-page {
  min-height: 100vh;
  background-color: $bg-color;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #6b46c1 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);

  h3 {
    margin: 0;
    font-weight: 600;
    color: white;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  p {
    margin: 0.25rem 0 0 0;
    opacity: 0.95;
    font-size: 0.9rem;
    color: white;
  }
}

.btn-action {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    color: white;
    transform: translateY(-1px);
  }
}

.content-wrapper {
  padding: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.config-tabs {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__content) {
    padding: 1.5rem;
    background: white;
    border: 1px solid #e4e7ed;
    border-top: none;
    border-radius: 0 0 4px 4px;
  }
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.content-card {
  background: $card-bg;
  border-radius: 12px;
  border: 1px solid #e8ecf1;
  transition: all 0.25s ease;
  overflow: hidden;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  
  &:hover {
    border-color: $primary-color;
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.15);
  }
}

.card-header {
  background: #f8f9fa;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #e9ecef;
  font-weight: 600;
  color: #495057;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  .el-icon {
    color: $primary-color;
  }
}

.card-body {
  padding: 1.5rem;
}

.config-form {
  .el-form-item {
    margin-bottom: 1.5rem;
  }
}

.text-danger {
  color: #dc3545;
}

.form-text {
  font-size: 0.75rem;
  color: #6c757d;
  margin-top: 0.25rem;
}

.feature-toggle-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s ease;

  &:hover {
    background: #e9ecef;
  }

  .feature-info {
    h6 {
      margin: 0;
      font-size: 0.9rem;
      color: #343a40;
      font-weight: 600;
    }

    p {
      margin: 0.25rem 0 0 0;
      font-size: 0.75rem;
      color: #6c757d;
    }
  }
}

.save-btn-container {
  position: sticky;
  bottom: 0;
  background: white;
  padding: 1rem;
  border-top: 1px solid #e9ecef;
  margin: 1.5rem -1.5rem -1.5rem -1.5rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #495057;
}

:deep(.el-checkbox) {
  margin-right: 0;
}

:deep(.el-input__wrapper),
:deep(.el-textarea__inner) {
  &:focus {
    box-shadow: 0 0 0 1px $primary-color inset;
  }
}

// 按钮主色调
:deep(.el-button--primary) {
  background-color: $primary-color;
  border-color: $primary-color;

  &:hover {
    background-color: $primary-dark;
    border-color: $primary-dark;
  }
}

// 授权管理入口卡片
.license-entry-card {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border: 1px solid #0ea5e9;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 1.5rem;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(14, 165, 233, 0.2);
    border-color: #0284c7;
  }

  .license-entry-content {
    display: flex;
    align-items: center;
    gap: 1rem;

    .license-icon {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #0ea5e9, #0284c7);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 24px;
    }

    .license-info {
      h4 {
        margin: 0 0 0.25rem 0;
        color: #0f172a;
        font-size: 1.1rem;
      }

      p {
        margin: 0;
        color: #64748b;
        font-size: 0.9rem;
      }
    }
  }

  .license-arrow {
    color: #0ea5e9;
    font-size: 1.5rem;
  }
}

// Tab 选中颜色
:deep(.el-tabs__item.is-active) {
  color: $primary-color;
}

:deep(.el-tabs__active-bar) {
  background-color: $primary-color;
}

:deep(.el-tabs__item:hover) {
  color: $primary-color;
}
</style>
