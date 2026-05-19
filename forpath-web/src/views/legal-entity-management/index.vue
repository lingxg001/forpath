<template>
  <div class="legal-entity-page">
    <!-- 渐变头部 -->
    <div class="page-header">
      <div class="header-left">
        <h3>
          <el-icon class="header-icon"><OfficeBuilding /></el-icon>
          法律实体管理
        </h3>
        <p>CNAS-CL02:2023 Clause 5.1 - 法律实体与组织结构</p>
      </div>
      <div class="header-right">
        <el-button @click="goBack" plain class="back-btn">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" @click="showLegalEntityModal()" class="add-btn">
          <el-icon><Plus /></el-icon> 新增法律实体
        </el-button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="content-wrapper">
      <!-- CNAS条款提示条 -->
      <el-alert
        title="CNAS-CL02:2023 条款5.1 要求"
        description="实验室或其所属的组织应是法律上可识别、可负责的实体，具有明确的法律地位和责任。实验室应明确其组织结构、管理架构和隶属关系。"
        type="info"
        show-icon
        :closable="false"
        class="cnas-alert"
      />

      <!-- 统计卡片 -->
      <el-row :gutter="16" class="stat-cards">
        <el-col :span="6">
          <div class="stat-card border-primary" @click="handleStatClick('total')">
            <div class="stat-value">{{ statTotal }}</div>
            <div class="stat-label">法律实体总数</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-success" @click="handleStatClick('active')">
            <div class="stat-value">{{ statActive }}</div>
            <div class="stat-label">正常运营</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-warning" @click="handleStatClick('expiring')">
            <div class="stat-value">{{ statExpiring }}</div>
            <div class="stat-label">即将过期许可</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card border-info" @click="handleStatClick('medical')">
            <div class="stat-value">{{ statMedical }}</div>
            <div class="stat-label">医疗机构许可</div>
          </div>
        </el-col>
      </el-row>

      <!-- 筛选栏 -->
      <el-card class="filter-card" shadow="never">
        <el-row :gutter="16" align="middle">
          <el-col :span="6">
            <el-input
              v-model="searchForm.keyword"
              placeholder="搜索名称/统一代码/法人..."
              clearable
              :prefix-icon="Search"
            />
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.entityType" placeholder="实体类型" clearable>
              <el-option label="医疗机构" value="MEDICAL_INSTITUTION" />
              <el-option label="第三方实验室" value="THIRD_PARTY_LAB" />
              <el-option label="独立法人" value="INDEPENDENT_LEGAL" />
              <el-option label="分支机构" value="BRANCH" />
            </el-select>
          </el-col>
          <el-col :span="4">
            <el-select v-model="searchForm.status" placeholder="状态" clearable>
              <el-option label="正常" value="ACTIVE" />
              <el-option label="停用" value="INACTIVE" />
            </el-select>
          </el-col>
          <el-col :span="10">
            <el-button type="primary" @click="loadLegalEntities(searchForm)">
              <el-icon><Search /></el-icon> 查询
            </el-button>
            <el-button @click="resetFilters">
              <el-icon><RefreshRight /></el-icon> 重置
            </el-button>
          </el-col>
        </el-row>
      </el-card>

      <!-- 数据表格 -->
      <el-card class="table-card" shadow="never">
        <template #header>
          <div class="table-header">
            <span>
              <el-icon><List /></el-icon>
              法律实体列表
            </span>
            <span class="pagination-info">共 {{ totalElements }} 条记录</span>
          </div>
        </template>

        <div class="table-responsive-wrapper">
          <el-table
            :data="legalEntityList"
            v-loading="loading"
            stripe
            class="legal-entity-table"
          >
            <el-table-column prop="entityName" label="实体名称" show-overflow-tooltip>
              <template #default="{ row }">
                <strong>{{ row.entityName }}</strong>
              </template>
            </el-table-column>
            <el-table-column prop="unifiedCode" label="统一社会信用代码">
              <template #default="{ row }">
                <code>{{ row.unifiedCode }}</code>
              </template>
            </el-table-column>
            <el-table-column prop="entityType" label="类型" align="center">
              <template #default="{ row }">
                <span class="badge-light">{{ getEntityTypeText(row.entityType) }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="legalRepresentative" label="法定代表人" align="center" />
            <el-table-column prop="medicalLicenseNo" label="医疗机构许可证" align="center">
              <template #default="{ row }">
                {{ row.medicalLicenseNo || '-' }}
              </template>
            </el-table-column>
            <el-table-column prop="licenseExpiryDate" label="许可有效期" align="center">
              <template #default="{ row }">
                <span v-if="row.licenseExpiryDate" :class="getExpiryClass(row.licenseExpiryDate)">
                  <el-icon v-if="isExpiringSoon(row.licenseExpiryDate)"><WarningFilled /></el-icon>
                  {{ row.licenseExpiryDate }}
                </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" align="center">
              <template #default="{ row }">
                <span :class="['badge-status', row.status === 'ACTIVE' ? 'bg-success' : 'bg-secondary']">
                  {{ row.status === 'ACTIVE' ? '正常' : '停用' }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="操作" fixed="right" align="center">
              <template #default="{ row }">
                <el-button size="small" class="btn-outline-primary" @click="viewEntity(row)">
                  <el-icon><View /></el-icon>
                </el-button>
                <el-button size="small" class="btn-outline-secondary" @click="editEntity(row)">
                  <el-icon><Edit /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="totalElements"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="(val: number) => handleSizeChange(val, searchForm)"
            @current-change="(val: number) => handleCurrentChange(val, searchForm)"
          />
        </div>
      </el-card>
    </div>

    <!-- 新增/编辑法律实体弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
      :close-on-click-modal="false"
      class="legal-entity-dialog"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="legal-entity-form"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="实体名称" prop="entityName">
              <el-input v-model="formData.entityName" placeholder="请输入实体名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="实体类型" prop="entityType">
              <el-select v-model="formData.entityType" placeholder="请选择实体类型" style="width: 100%">
                <el-option label="医疗机构" value="MEDICAL_INSTITUTION" />
                <el-option label="第三方实验室" value="THIRD_PARTY_LAB" />
                <el-option label="独立法人" value="INDEPENDENT_LEGAL" />
                <el-option label="分支机构" value="BRANCH" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="统一社会信用代码" prop="unifiedCode">
              <el-input v-model="formData.unifiedCode" placeholder="请输入统一社会信用代码" maxlength="18" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="法定代表人" prop="legalRepresentative">
              <el-input v-model="formData.legalRepresentative" placeholder="请输入法定代表人" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="注册地址" prop="registeredAddress">
          <el-input v-model="formData.registeredAddress" placeholder="请输入注册地址" />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="经营地址">
              <el-input v-model="formData.businessAddress" placeholder="请输入经营地址" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="formData.contactPhone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="电子邮箱">
              <el-input v-model="formData.email" placeholder="请输入电子邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="诊疗科目">
              <el-input v-model="formData.medicalSubjects" placeholder="多个科目用逗号分隔" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="医疗机构许可证号">
              <el-input v-model="formData.medicalLicenseNo" placeholder="请输入医疗机构许可证号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="许可证有效期">
              <el-date-picker
                v-model="formData.licenseExpiryDate"
                type="date"
                placeholder="请选择许可证有效期"
                style="width: 100%"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="实验室隶属关系">
              <el-select v-model="formData.labAffiliation" placeholder="请选择隶属关系" style="width: 100%" clearable>
                <el-option label="独立" value="INDEPENDENT" />
                <el-option label="医院科室" value="HOSPITAL_DEPARTMENT" />
                <el-option label="第三方" value="THIRD_PARTY" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="实验室独立性">
              <el-select v-model="formData.labIndependence" placeholder="请选择独立性" style="width: 100%" clearable>
                <el-option label="完全独立" value="FULLY_INDEPENDENT" />
                <el-option label="部分独立" value="PARTIALLY_INDEPENDENT" />
                <el-option label="非独立" value="NON_INDEPENDENT" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="备注">
          <el-input
            v-model="formData.remarks"
            type="textarea"
            :rows="2"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveLegalEntity" :loading="saving">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="法律实体详情"
      width="800px"
      class="detail-dialog"
    >
      <el-descriptions :column="2" border v-if="currentEntity">
        <el-descriptions-item label="实体名称" :span="2">
          <strong>{{ currentEntity.entityName }}</strong>
        </el-descriptions-item>
        <el-descriptions-item label="实体类型">
          {{ getEntityTypeText(currentEntity.entityType) }}
        </el-descriptions-item>
        <el-descriptions-item label="统一社会信用代码">
          {{ currentEntity.unifiedCode }}
        </el-descriptions-item>
        <el-descriptions-item label="法定代表人">
          {{ currentEntity.legalRepresentative }}
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">
          {{ currentEntity.contactPhone || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="电子邮箱">
          {{ currentEntity.email || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="注册地址" :span="2">
          {{ currentEntity.registeredAddress }}
        </el-descriptions-item>
        <el-descriptions-item label="经营地址" :span="2">
          {{ currentEntity.businessAddress || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="诊疗科目" :span="2">
          {{ currentEntity.medicalSubjects || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="医疗机构许可证号">
          {{ currentEntity.medicalLicenseNo || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="许可证有效期">
          <span :class="getExpiryClass(currentEntity.licenseExpiryDate)">
            {{ currentEntity.licenseExpiryDate || '-' }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="实验室隶属关系">
          {{ getLabAffiliationText(currentEntity.labAffiliation) }}
        </el-descriptions-item>
        <el-descriptions-item label="实验室独立性">
          {{ getLabIndependenceText(currentEntity.labIndependence) }}
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentEntity.status === 'ACTIVE' ? 'success' : 'info'">
            {{ currentEntity.status === 'ACTIVE' ? '正常' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ currentEntity.createTime || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ currentEntity.remarks || '-' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { OfficeBuilding, ArrowLeft, Plus, List, Search, RefreshRight, View, Edit, Check, WarningFilled } from '@element-plus/icons-vue'

// Composables
import { useMockData, useStatistics, useEntityList, useEntityForm, useFilters } from './composables'

// Utils
import {
  getEntityTypeText,
  getLabAffiliationText,
  getLabIndependenceText,
  isExpiringSoon,
  getExpiryClass
} from './utils/helpers'

const router = useRouter()

// ===== Mock 数据管理 =====
const { getMockData, setMockData, initMockData } = useMockData()

// ===== 统计管理 =====
const { statTotal, statActive, statExpiring, statMedical, loadStatistics } = useStatistics(getMockData)

// ===== 实体列表管理 =====
const {
  loading,
  currentPage,
  pageSize,
  totalElements,
  legalEntityList,
  currentEntity,
  detailVisible,
  loadLegalEntities,
  viewEntity,
  handleSizeChange,
  handleCurrentChange
} = useEntityList(getMockData)

// ===== 表单管理 =====
const {
  dialogVisible,
  dialogTitle,
  saving,
  formRef,
  formData,
  formRules,
  showLegalEntityModal,
  saveLegalEntity,
  editEntity
} = useEntityForm(getMockData, setMockData, () => loadLegalEntities(searchForm), loadStatistics)

// ===== 筛选管理 =====
const { searchForm, resetFilters, handleStatClick } = useFilters(loadLegalEntities)

// ===== 导航 =====
const goBack = () => {
  router.back()
}

// ===== 初始化 =====
onMounted(() => {
  loadLegalEntities(searchForm)
  loadStatistics()
})
</script>

<style scoped lang="scss">
// 明亮医疗科技风格配色
$primary: var(--medical-blue);
$primary-dark: #005a8d;
$primary-light: var(--medical-blue-light);
$secondary: var(--medical-blue-lighter);
$bg-color: #f0f5f9;

.legal-entity-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #f0f5f9 0%, #e8f4f8 100%);
}

// Element Plus 主题色覆盖
:deep(.el-button--primary) {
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
  background: rgba(var(--medical-blue-light-rgb), 0.1);
  border: 1px solid var(--medical-blue-light);
  color: var(--medical-blue);

  &:hover,
  &:focus {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    border-color: transparent;
    color: white;
  }
}

:deep(.el-pagination.is-background .el-pager li.is-active) {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
}

:deep(.el-tabs__item.is-active) {
  color: var(--medical-blue);
  font-weight: 600;
}

:deep(.el-tabs__active-bar) {
  background: linear-gradient(90deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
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
      margin: 0;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 1.6rem;
      text-shadow: 0 2px 4px rgba(0,0,0,0.1);

      .header-icon {
        font-size: 1.6rem;
        filter: drop-shadow(0 2px 2px rgba(0,0,0,0.1));
      }
    }

    p {
      margin: 0.5rem 0 0 0;
      opacity: 0.95;
      font-size: 0.95rem;
      font-weight: 400;
      letter-spacing: 0.3px;
    }
  }

  .header-right {
    display: flex;
    gap: 12px;
    position: relative;
    z-index: 1;

    .back-btn {
      background: rgba(255, 255, 255, 0.15);
      border: 1px solid rgba(255, 255, 255, 0.4);
      color: white;
      backdrop-filter: blur(8px);

      &:hover {
        background: rgba(255, 255, 255, 0.9);
        color: var(--medical-blue);
        border-color: white;
      }
    }

    .add-btn {
      background: white;
      border: none;
      color: var(--medical-blue);
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);

      &:hover {
        background: #f8fafc;
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(0,0,0,0.2);
      }
    }
  }
}

// 内容区域
.content-wrapper {
  padding: 1.5rem;
  max-width: 1600px;
  margin: 0 auto;
}

// CNAS条款提示条
.cnas-alert {
  margin-bottom: 1.5rem;
  border-radius: 12px;
  overflow: hidden;

  :deep(.el-alert) {
    background: linear-gradient(135deg, rgba(var(--medical-blue-rgb), 0.08) 0%, rgba(var(--medical-blue-light-rgb), 0.08) 100%);
    border: 1px solid rgba(var(--medical-blue-rgb), 0.15);
  }

  :deep(.el-alert__title) {
    font-weight: 600;
    color: var(--medical-blue);
  }

  :deep(.el-alert__description) {
    margin-top: 8px;
    line-height: 1.6;
    color: #4a5568;
  }

  :deep(.el-alert__icon) {
    color: var(--medical-blue-light);
    font-size: 1.2rem;
  }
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
  box-shadow: 
    0 4px 12px rgba(var(--medical-blue-rgb), 0.06),
    0 1px 3px rgba(0, 0, 0, 0.04);
  cursor: pointer;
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
    transform: translateY(-4px);
    box-shadow: 
      0 8px 24px rgba(var(--medical-blue-rgb), 0.12),
      0 2px 8px rgba(0, 0, 0, 0.06);
    border-color: rgba(var(--medical-blue-rgb), 0.15);
  }

  &.border-primary::before {
    background: linear-gradient(90deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  }

  &.border-success::before {
    background: linear-gradient(90deg, #00b894 0%, #00d4aa 100%);
  }

  &.border-warning::before {
    background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
  }

  &.border-info::before {
    background: linear-gradient(90deg, var(--medical-blue-lighter) 0%, #90e0ef 100%);
  }
}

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
  margin-top: 0.5rem;
  font-weight: 500;
}

// 筛选卡片
.filter-card {
  margin-bottom: 1rem;
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
  box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.04);

  :deep(.el-card__body) {
    padding: 1.25rem;
  }
}

// 表格卡片
.table-card {
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
  box-shadow: 0 4px 16px rgba(var(--medical-blue-rgb), 0.05);

  :deep(.el-card__header) {
    padding: 1rem 1.5rem;
    background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
    border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.1);
    border-radius: 16px 16px 0 0;
  }

  .table-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    color: var(--medical-blue);

    .el-icon {
      margin-right: 8px;
      color: var(--medical-blue-light);
    }

    .pagination-info {
      font-weight: normal;
      color: #64748b;
      font-size: 0.875rem;
    }
  }
}

// 表格响应式容器 - Bootstrap 风格
.table-responsive-wrapper {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  
  :deep(.el-table) {
    min-width: 1100px;
  }
  
  :deep(.el-table .cell) {
    white-space: nowrap;
  }
}

// 表格样式 - 完全复制 Tomcat Bootstrap 风格
.legal-entity-table {
  :deep(thead th) {
    background: #f8f9fa;
    font-weight: 600;
    color: #495057;
    border-bottom: 2px solid #dee2e6;
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
  }

  :deep(tbody td) {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
    vertical-align: middle;
    border-bottom: 1px solid #e9ecef;
  }

  :deep(.el-table__row:hover) {
    background: #f8f9fa;
  }

  :deep(.el-table__row.striped) {
    background: #f8f9fa;
  }

  code {
    background: #f4f4f5;
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'Courier New', monospace;
    font-size: 0.85em;
    color: var(--medical-blue);
  }

  // 类型 badge - Bootstrap bg-light 风格
  .badge-light {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    color: #212529;
    background: #f8f9fa;
    border-radius: 4px;
    border: 1px solid #dee2e6;
  }

  // 有效期样式 - Tomcat 原始风格
  .expiry-warning {
    color: #dc3545;
    font-weight: 600;
    
    .el-icon {
      margin-right: 4px;
    }
  }

  .expiry-soon {
    color: #ffc107;
    font-weight: 600;
    
    .el-icon {
      margin-right: 4px;
    }
  }

  .expiry-ok {
    color: #28a745;
  }

  // 状态 badge - Bootstrap 风格
  .badge-status {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    font-weight: 500;
    border-radius: 4px;
    
    &.bg-success {
      color: white;
      background: #28a745;
    }
    
    &.bg-secondary {
      color: white;
      background: #6c757d;
    }
  }

  // 操作按钮 - Bootstrap outline 风格
  .btn-outline-primary {
    color: var(--medical-blue);
    background: transparent;
    border: 1px solid var(--medical-blue);
    
    &:hover {
      color: white;
      background: var(--medical-blue);
    }
  }

  .btn-outline-secondary {
    color: #6c757d;
    background: transparent;
    border: 1px solid #6c757d;
    margin-left: 4px;
    
    &:hover {
      color: white;
      background: #6c757d;
    }
  }
}

// 分页
.pagination-wrapper {
  padding-top: 1rem;
  display: flex;
  justify-content: flex-end;
}

// 弹窗样式
.legal-entity-dialog {
  :deep(.el-dialog) {
    border-radius: 20px;
    overflow: hidden;
  }

  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    margin-right: 0;
    padding: 1.25rem 1.5rem;

    .el-dialog__title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: white;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }

  :deep(.el-dialog__body) {
    padding: 1.5rem;
    background: #fafbfc;
  }

  :deep(.el-dialog__footer) {
    border-top: 1px solid rgba(var(--medical-blue-rgb), 0.1);
    padding: 1rem 1.5rem;
    background: white;
  }
}

.detail-dialog {
  :deep(.el-dialog) {
    border-radius: 20px;
    overflow: hidden;
  }

  :deep(.el-dialog__header) {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    margin-right: 0;
    padding: 1.25rem 1.5rem;

    .el-dialog__title {
      font-weight: 600;
      color: white;
    }

    .el-dialog__headerbtn .el-dialog__close {
      color: white;
    }
  }

  :deep(.el-dialog__body) {
    padding: 1.5rem;
  }
}

// 操作按钮样式
:deep(.el-button--primary.is-link) {
  color: var(--medical-blue);
  
  &:hover {
    color: var(--medical-blue-light);
  }
}

// 表单样式优化
.legal-entity-form {
  :deep(.el-form-item__label) {
    color: #475569;
    font-weight: 500;
  }

  :deep(.el-input__wrapper),
  :deep(.el-textarea__inner) {
    box-shadow: 0 0 0 1px rgba(var(--medical-blue-rgb), 0.2) inset;
    
    &:hover, &:focus {
      box-shadow: 0 0 0 1px var(--medical-blue) inset;
    }
  }

  :deep(.el-select .el-input.is-focus .el-input__wrapper) {
    box-shadow: 0 0 0 1px var(--medical-blue) inset;
  }
}

// 详情描述列表样式
.detail-dialog {
  :deep(.el-descriptions__label) {
    color: var(--medical-blue);
    font-weight: 600;
    background: rgba(var(--medical-blue-rgb), 0.05);
  }

  :deep(.el-descriptions__content) {
    color: #334155;
  }
}

// 标签样式优化
:deep(.el-tag) {
  border-radius: 6px;
  font-weight: 500;
  
  &.el-tag--success {
    background: rgba(0, 184, 148, 0.1);
    border-color: rgba(0, 184, 148, 0.3);
    color: #00b894;
  }
  
  &.el-tag--info {
    background: rgba(100, 116, 139, 0.1);
    border-color: rgba(100, 116, 139, 0.3);
    color: #64748b;
  }
}

// 输入框聚焦效果
:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--medical-blue) inset, 0 0 0 3px rgba(var(--medical-blue-rgb), 0.1);
}

// 分页按钮样式
:deep(.el-pagination.is-background .el-pager li) {
  border-radius: 8px;
  
  &:hover {
    color: var(--medical-blue);
  }
  
  &.is-active {
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.3);
  }
}

// 响应式
@media (max-width: 1200px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;

    .header-right {
      width: 100%;
      justify-content: flex-end;
    }
  }

  .stat-cards .el-col {
    margin-bottom: 1rem;
  }
}
</style>
