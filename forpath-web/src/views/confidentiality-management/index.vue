<template>
  <div class="confidentiality-management">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3><el-icon><Lock /></el-icon> 保密协议管理</h3>
        <p class="header-subtitle">CNAS-CL02:2023 人员保密要求管理</p>
      </div>
      <div class="header-right">
        <el-button
          @click="openAddModal"
          style="background: #ffffff !important; border: 2px solid #ffffff !important; color: #000000 !important; font-weight: 700; box-shadow: 0 4px 15px rgba(0,0,0,0.4) !important; font-size: 14px; padding: 10px 20px;"
        >
          <el-icon style="margin-right: 6px; font-weight: bold; color: #000000 !important;"><Plus /></el-icon>
          <span style="color: #000000 !important;">新增协议</span>
        </el-button>
      </div>
    </div>

    <div class="page-content">
      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="6">
          <div class="stat-card border-secondary">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.totalAgreements }}</div>
                <div class="stat-label">协议总数</div>
              </div>
              <el-icon class="stat-icon"><Lock /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.activeCount }}</div>
                <div class="stat-label">有效协议</div>
              </div>
              <el-icon class="stat-icon success"><Check /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.pendingCount }}</div>
                <div class="stat-label">待签署</div>
              </div>
              <el-icon class="stat-icon warning"><Clock /></el-icon>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-danger">
            <div class="stat-content">
              <div class="stat-info">
                <div class="stat-value">{{ statistics.expiringCount }}</div>
                <div class="stat-label">即将到期</div>
              </div>
              <el-icon class="stat-icon danger"><Calendar /></el-icon>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- CNAS条款提示条 -->
      <el-alert
        type="info"
        :closable="false"
        class="cnas-alert"
      >
        <template #title>
          <div class="cnas-title">
            <el-icon><InfoFilled /></el-icon>
            <span>CNAS-CL02:2023 保密要求条款</span>
          </div>
        </template>
        <div class="cnas-content">
          根据CNAS-CL02:2023《医学实验室质量和能力认可准则》要求，实验室应确保所有人员（包括聘用人员、实习生、进修人员等）
          签署保密协议，承诺对患者的个人信息、检验结果及其他敏感信息严格保密。保密协议应明确保密范围、保密期限及违约责任。
        </div>
      </el-alert>

      <!-- 保密协议记录列表 -->
      <el-card class="agreement-list-card">
        <template #header>
          <div class="card-header">
            <div class="header-title">
              <el-icon><List /></el-icon>
              <span>保密协议记录</span>
            </div>
            <div class="header-search">
              <el-input
                v-model="searchKeyword"
                placeholder="搜索人员姓名"
                clearable
                @keyup.enter="loadAgreements"
              >
                <template #append>
                  <el-button @click="loadAgreements">
                    <el-icon><Search /></el-icon> 查询
                  </el-button>
                </template>
              </el-input>
            </div>
          </div>
        </template>

        <el-table
          :data="agreementList"
          stripe
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column prop="agreementNo" label="协议编号" min-width="140" />
          <el-table-column prop="personnelName" label="人员" min-width="120" />
          <el-table-column prop="agreementType" label="协议类型" min-width="160">
            <template #default="{ row }">
              <span :class="getAgreementTypeClass(row.agreementType)">
                {{ getAgreementTypeLabel(row.agreementType) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="signDate" label="签署日期" min-width="120" />
          <el-table-column prop="expiryDate" label="有效期至" min-width="120" />
          <el-table-column prop="status" label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row)">{{ getStatusLabel(row) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" fixed="right" min-width="100">
            <template #default="{ row }">
              <el-button
                type="primary"
                link
                size="small"
                @click="viewAgreement(row)"
                style="color: #667eea;"
              >
                <el-icon><View /></el-icon> 查看
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 空数据提示 -->
        <el-empty v-if="!loading && agreementList.length === 0" description="暂无数据" />
      </el-card>
    </div>

    <!-- 新增/编辑协议弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="协议编号" prop="agreementNo" required>
          <el-input
            v-model="formData.agreementNo"
            placeholder="如：NDA-2024-001"
          />
        </el-form-item>

        <el-form-item label="人员" prop="personnelId" required>
          <el-select
            v-model="formData.personnelId"
            placeholder="请选择"
            style="width: 100%"
          >
            <el-option
              v-for="person in personnelList"
              :key="person.id"
              :label="person.name + ' (' + person.position + ')'"
              :value="person.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="协议类型" prop="agreementType" required>
          <el-select
            v-model="formData.agreementType"
            placeholder="请选择"
            style="width: 100%"
          >
            <el-option
              v-for="type in AGREEMENT_TYPE_OPTIONS"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="有效期类型" prop="validityType" required>
          <el-select
            v-model="formData.validityType"
            placeholder="请选择"
            style="width: 100%"
          >
            <el-option
              v-for="type in VALIDITY_TYPE_OPTIONS"
              :key="type.value"
              :label="type.label"
              :value="type.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="签署日期" prop="signDate" required>
          <el-date-picker
            v-model="formData.signDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="有效期至">
          <el-date-picker
            v-model="formData.expiryDate"
            type="date"
            placeholder="选择日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveAgreement" :loading="saving">保存</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看协议详情弹窗 -->
    <el-dialog
      v-model="viewDialogVisible"
      title="保密协议详情"
      width="600px"
    >
      <el-descriptions :column="1" border v-if="currentAgreement">
        <el-descriptions-item label="协议编号">
          {{ currentAgreement.agreementNo }}
        </el-descriptions-item>
        <el-descriptions-item label="人员">
          {{ currentAgreement.personnelName }}
        </el-descriptions-item>
        <el-descriptions-item label="协议类型">
          {{ getAgreementTypeLabel(currentAgreement.agreementType) }}
        </el-descriptions-item>
        <el-descriptions-item label="有效期类型">
          {{ getValidityTypeLabel(currentAgreement.validityType || '') }}
        </el-descriptions-item>
        <el-descriptions-item label="签署日期">
          {{ currentAgreement.signDate }}
        </el-descriptions-item>
        <el-descriptions-item label="有效期至">
          {{ currentAgreement.expiryDate || '永久有效' }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentAgreement)">
            {{ getStatusLabel(currentAgreement) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注">
          {{ currentAgreement.remarks || '无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { Lock, Plus, InfoFilled, List, Search, View, Check, Clock, Calendar } from '@element-plus/icons-vue'

// Composables
import { useConfidentialityData, useConfidentialityForm, useConfidentialityDetail } from './composables'

// Utils
import {
  AGREEMENT_TYPE_OPTIONS,
  VALIDITY_TYPE_OPTIONS,
  getAgreementTypeClass,
  getAgreementTypeLabel,
  getValidityTypeLabel,
  getStatusType,
  getStatusLabel
} from './utils'

// ===== 数据管理 =====
const {
  loading,
  personnelList,
  agreementList,
  statistics,
  searchKeyword,
  loadPersonnel,
  loadStatistics,
  loadAgreements
} = useConfidentialityData()

// ===== 表单管理 =====
const {
  dialogVisible,
  saving,
  dialogTitle,
  formRef,
  formData,
  formRules,
  openAddModal,
  saveAgreement
} = useConfidentialityForm(
  personnelList.value,
  loadAgreements,
  loadStatistics
)

// ===== 详情管理 =====
const {
  viewDialogVisible,
  currentAgreement,
  viewAgreement
} = useConfidentialityDetail()

// ===== 初始化 =====
onMounted(() => {
  loadPersonnel()
  loadAgreements()
  loadStatistics()
})
</script>

<style scoped lang="scss">
// 明亮新医疗科技风格配色
$primary: var(--medical-blue);
$primary-dark: #005a8d;
$primary-light: var(--medical-blue-light);
$bg-color: #f0f5f9;

.confidentiality-management {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

// 渐变头部
.page-header {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 50%, var(--medical-blue-lighter) 100%);
  color: white;
  padding: 1.5rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 20px rgba(var(--medical-blue-rgb), 0.3);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -10%;
    width: 400px;
    height: 400px;
    background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);
    border-radius: 50%;
    pointer-events: none;
  }

  .header-left {
    position: relative;
    z-index: 1;

    h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.6rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      text-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .header-subtitle {
      margin: 0;
      opacity: 0.95;
      font-size: 0.9rem;
      font-weight: 400;
      letter-spacing: 0.3px;
    }
  }

  .header-right {
    position: relative;
    z-index: 1;

    :deep(.el-button.el-button--primary.btn-add) {
      background: #ffffff !important;
      border: 2px solid #ffffff !important;
      color: #005a8d !important;
      font-weight: 700;
      font-size: 14px;
      padding: 10px 20px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.25) !important;
      text-shadow: none;

      &:hover,
      &:focus {
        background: #f0f9ff !important;
        border-color: #ffffff !important;
        color: #004c75 !important;
        transform: translateY(-2px);
        box-shadow: 0 6px 20px rgba(0,0,0,0.3) !important;
      }

      &:active {
        background: #e0f2fe !important;
        transform: translateY(0);
      }

      .el-icon {
        margin-right: 6px;
        font-size: 16px;
        font-weight: bold;
      }
    }
  }
}

// 页面内容
.page-content {
  padding: 1.5rem;
}

// 统计卡片
.stat-cards {
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
  box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.06);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(90deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  }

  &:hover {
    border-color: rgba(var(--medical-blue-rgb), 0.15);
    box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.12);
    transform: translateY(-4px);
  }

  &.border-success::before {
    background: linear-gradient(90deg, #00b894 0%, #00d4aa 100%);
  }
  &.border-warning::before {
    background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
  }
  &.border-danger::before {
    background: linear-gradient(90deg, #ef4444 0%, #f87171 100%);
  }

  &.border-success .stat-value {
    background: linear-gradient(135deg, #00b894 0%, #00d4aa 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  &.border-warning .stat-value {
    background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  &.border-danger .stat-value {
    background: linear-gradient(135deg, #ef4444 0%, #f87171 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .stat-content {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .stat-info {
      .stat-value {
        font-size: 2.2rem;
        font-weight: 700;
        background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .stat-label {
        color: #64748b;
        font-size: 0.9rem;
        margin-top: 0.25rem;
        font-weight: 500;
      }
    }

    .stat-icon {
      font-size: 2.5rem;
      color: #64748b;
      opacity: 0.8;

      &.success {
        color: #10b981;
      }

      &.warning {
        color: #f59e0b;
      }

      &.danger {
        color: #ef4444;
      }
    }
  }
}

// CNAS条款提示条
.cnas-alert {
  margin-bottom: 1.5rem;
  border-radius: 12px;
  overflow: hidden;

  :deep(.el-alert) {
    background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.08) 0%, rgba(var(--medical-blue-light-rgb), 0.08) 100%);
    border: 1px solid rgba(var(--medical-blue-rgb), 0.15);
    padding: 1rem 1.25rem;

    .el-alert__icon {
      color: var(--medical-blue-light);
      font-size: 1.2rem;
    }
  }

  .cnas-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;
    color: var(--medical-blue);

    .el-icon {
      color: var(--medical-blue-light);
    }
  }

  .cnas-content {
    line-height: 1.6;
    color: #4a5568;
    margin-top: 0.5rem;
  }
}

// 协议列表卡片
.agreement-list-card {
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
  box-shadow: 0 4px 16px rgba(var(--medical-blue-rgb), 0.05);

  :deep(.el-card__header) {
    background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
    border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.1);
    padding: 1rem 1.25rem;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      font-size: 1rem;
      color: var(--medical-blue);

      .el-icon {
        color: var(--medical-blue-light);
      }
    }

    .header-search {
      width: 300px;

      :deep(.el-input__wrapper) {
        box-shadow: 0 0 0 1px rgba(var(--medical-blue-rgb), 0.2) inset;

        &.is-focus {
          box-shadow: 0 0 0 1px var(--medical-blue) inset, 0 0 0 3px rgba(var(--medical-blue-rgb), 0.1);
        }
      }

      :deep(.el-button) {
        background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
        border: none;
        color: white;

        &:hover {
          background: linear-gradient(135deg, #005a8d 0%, var(--medical-blue) 100%);
        }
      }
    }
  }
}

// 协议类型样式
.agreement-type-comprehensive {
  color: #8b5cf6;
}

.agreement-type-patient {
  color: #06b6d4;
}

.agreement-type-data {
  color: #f59e0b;
}

.agreement-type-ip {
  color: #ec4899;
}

.agreement-type-employee {
  color: #22c55e;
}

// 状态样式
.status-active {
  color: #22c55e;
  font-weight: 600;
}

.status-expired {
  color: #ef4444;
  font-weight: 600;
}

// Element Plus 按钮主题色覆盖 - 医疗科技蓝
:deep(.el-button--primary:not(.el-button--plain)) {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.3);

  &:hover,
  &:focus {
    background: linear-gradient(135deg, #005a8d 0%, var(--medical-blue) 100%);
    box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.4);
    transform: translateY(-1px);
  }

  &:active {
    background: linear-gradient(135deg, #004c75 0%, #005a8d 100%);
    transform: translateY(0);
  }
}

:deep(.el-button--primary.is-plain) {
  color: var(--medical-blue);
  background: rgba(var(--medical-blue-light-rgb), 0.1);
  border: 1px solid var(--medical-blue-light);

  &:hover,
  &:focus {
    color: #fff;
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    border-color: transparent;
  }
}

// 弹窗样式
:deep(.el-dialog) {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(var(--medical-blue-rgb), 0.2);
}

:deep(.el-dialog__header) {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  margin-right: 0;
  padding: 1rem 1.5rem;

  .el-dialog__title {
    font-weight: 600;
    color: white;
    font-size: 1.1rem;
  }

  .el-dialog__headerbtn .el-dialog__close {
    color: white;

    &:hover {
      color: #f0f9ff;
      transform: rotate(90deg);
      transition: all 0.3s ease;
    }
  }
}

:deep(.el-dialog__body) {
  padding: 1.5rem;
  background: linear-gradient(180deg, #f8fafc 0%, #f0f5f9 100%);
}

:deep(.el-dialog__footer) {
  border-top: 1px solid rgba(var(--medical-blue-rgb), 0.1);
  padding: 1rem 1.5rem;
  background: white;
}

// 表单输入框样式
:deep(.el-input__wrapper) {
  border-radius: 8px;
  box-shadow: 0 0 0 1px rgba(var(--medical-blue-rgb), 0.2) inset;

  &:hover {
    box-shadow: 0 0 0 1px rgba(var(--medical-blue-light-rgb), 0.5) inset;
  }

  &.is-focus {
    box-shadow: 0 0 0 1px var(--medical-blue) inset, 0 0 0 3px rgba(var(--medical-blue-rgb), 0.1);
  }
}

// 分页样式
:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.3);
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled):hover) {
  color: var(--medical-blue);
}

// 响应式适配
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .stat-cards .el-col {
    margin-bottom: 1rem;
  }

  .agreement-list-card .card-header {
    flex-direction: column;
    gap: 1rem;

    .header-search {
      width: 100%;
    }
  }
}
</style>
