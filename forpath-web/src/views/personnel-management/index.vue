<template>
  <div class="personnel-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div>
        <h3><el-icon><User /></el-icon> 人员管理</h3>
        <p>CNAS-CL02:2023 Clause 6.2 - 人员资质、培训与授权管理</p>
      </div>
      <div class="header-actions">
        <el-button type="default" @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="default" @click="openAddDialog">
          <el-icon><Plus /></el-icon> 新增人员
        </el-button>
      </div>
    </div>

    <!-- CNAS条款提示条 -->
    <el-alert
      type="info"
      :closable="false"
      class="cnas-alert"
    >
      <template #title>
        <div class="cnas-title">
          <el-icon><Collection /></el-icon>
          <span><strong>CNAS-CL02:2023 Clause 6.2 人员</strong> - 所有人员应具备相应资质，定期培训并授权上岗</span>
        </div>
      </template>
      <div class="cnas-files">
        <el-icon><Document /></el-icon>
        <span>关联文件: 《人员管理程序》《培训管理程序》《人员授权表》《能力比对程序》</span>
      </div>
    </el-alert>

    <!-- 统计卡片 -->
    <div class="stats-row">
      <el-row :gutter="12">
        <el-col :span="4">
          <div class="stat-card border-primary" @click="filterStatus('all')">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">人员总数</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-success" @click="filterStatus('active')">
            <div class="stat-value">{{ stats.active }}</div>
            <div class="stat-label">在职授权</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-info" @click="filterStatus('training')">
            <div class="stat-value">{{ stats.training }}</div>
            <div class="stat-label">培训中</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-warning" @click="filterStatus('expiring')">
            <div class="stat-value">{{ stats.expiring }}</div>
            <div class="stat-label">即将到期</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-danger" @click="filterStatus('expired')">
            <div class="stat-value">{{ stats.expired }}</div>
            <div class="stat-label">已过期</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="stat-card border-secondary" @click="filterStatus('inactive')">
            <div class="stat-value">{{ stats.inactive }}</div>
            <div class="stat-label">已离职</div>
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-row :gutter="12">
        <el-col :span="6">
          <el-input
            v-model="filterForm.name"
            placeholder="搜索姓名/工号..."
            clearable
            @input="debounceSearch"
          />
        </el-col>
        <el-col :span="4">
          <el-select v-model="filterForm.dept" placeholder="全部部门" clearable @change="applyFilter">
            <el-option
              v-for="opt in DEPT_OPTIONS"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filterForm.position" placeholder="全部职称" clearable @change="applyFilter">
            <el-option
              v-for="opt in POSITION_OPTIONS"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select v-model="filterForm.status" placeholder="全部状态" clearable @change="applyFilter">
            <el-option
              v-for="opt in STATUS_OPTIONS"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-col>
        <el-col :span="6">
          <el-button type="primary" @click="applyFilter">
            <el-icon><Search /></el-icon> 查询
          </el-button>
          <el-button @click="resetFilter">
            <el-icon><RefreshLeft /></el-icon> 重置
          </el-button>
        </el-col>
      </el-row>
    </div>

    <!-- 人员列表 -->
    <div class="content-card">
      <div class="card-header">
        <span><el-icon><List /></el-icon> 人员列表</span>
        <el-button size="small" @click="exportData">
          <el-icon><Download /></el-icon> 导出
        </el-button>
      </div>
      <el-table
        :data="personnelList"
        stripe
        class="personnel-table"
        v-loading="loading"
      >
        <el-table-column type="index" label="#" width="50" />
        <el-table-column label="姓名" min-width="120">
          <template #default="{ row }">
            <div class="person-name-cell">
              <div class="person-avatar">{{ row.name ? row.name.charAt(0) : '?' }}</div>
              <span class="fw-medium">{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="工号" min-width="80" />
        <el-table-column label="部门/岗位" min-width="140">
          <template #default="{ row }">
            <div>{{ row.dept || '-' }}</div>
            <div class="text-muted">{{ row.post || '-' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="学历/学位" min-width="120">
          <template #default="{ row }">
            <div>{{ row.education || '-' }}</div>
            <div class="text-muted">{{ row.degree || '' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="授权项目" min-width="160">
          <template #default="{ row }">
            <span v-if="row.authItems && row.authItems.length > 0">
              {{ row.authItems.slice(0, 2).join('、') }}
              <span v-if="row.authItems.length > 2">...</span>
            </span>
            <span v-else class="text-muted">未授权</span>
          </template>
        </el-table-column>
        <el-table-column label="资质有效期" min-width="100">
          <template #default="{ row }">
            <span :class="getExpiryClass(row.authExpiry)">{{ getExpiryText(row.authExpiry) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="editPerson(row.id)" title="编辑">
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button size="small" type="info" @click="viewDetail(row.id)" title="查看">
              <el-icon><View /></el-icon>
            </el-button>
            <el-button size="small" type="danger" @click="deletePerson(row.id)" title="删除">
              <el-icon><Delete /></el-icon>
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <span class="total-text">共 {{ total }} 条记录</span>
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          layout="sizes, prev, pager, next"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 新增/编辑人员弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="900px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" label-width="100px" class="person-form">
        <!-- 基本信息 -->
        <div class="form-section">
          <h6 class="section-title">基本信息</h6>
        </div>

        <!-- 第一行：身份信息 - 均衡布局 -->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="姓名" required>
              <el-input v-model="form.name" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="工号" required>
              <el-input v-model="form.code" placeholder="请输入工号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="性别" required>
              <el-select v-model="form.gender" placeholder="请选择" style="width: 100%">
                <el-option
                  v-for="opt in GENDER_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第二行：身份证信息 -->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="出生年月">
              <el-input v-model="form.birthMonth" type="month" placeholder="如：1985-06" />
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item label="身份证号">
              <el-input v-model="form.idCard" placeholder="18位身份证号码" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第二行：入职信息 -->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="入职日期" required>
              <el-date-picker
                v-model="form.entryDate"
                type="date"
                placeholder="请选择入职日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="部门" required>
              <el-select v-model="form.dept" placeholder="请选择部门" style="width: 100%">
                <el-option
                  v-for="opt in DEPT_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="岗位" required>
              <el-select v-model="form.post" placeholder="请选择岗位" style="width: 100%">
                <el-option
                  v-for="opt in POST_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第三行：学历信息 -->
        <el-row :gutter="24">
          <el-col :span="8">
            <el-form-item label="学历">
              <el-select v-model="form.education" placeholder="请选择学历" style="width: 100%">
                <el-option
                  v-for="opt in EDUCATION_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="学位">
              <el-select v-model="form.degree" placeholder="请选择学位" style="width: 100%">
                <el-option
                  v-for="opt in DEGREE_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="职称">
              <el-select v-model="form.position" placeholder="请选择职称" style="width: 100%">
                <el-option
                  v-for="opt in POSITION_OPTIONS"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第四行：院校专业 -->
        <el-row :gutter="24">
          <el-col :span="12">
            <el-form-item label="毕业院校">
              <el-input v-model="form.school" placeholder="如：北京协和医学院" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="专业">
              <el-input v-model="form.major" placeholder="如：临床医学" />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 资质证书 -->
        <div class="form-section">
          <div class="section-header">
            <h6 class="section-title">资质证书</h6>
            <el-button size="small" type="primary" plain @click="addCertRow">
              <el-icon><Plus /></el-icon> 添加证书
            </el-button>
          </div>
        </div>
        <div class="cert-list">
          <div v-for="(cert, idx) in form.certs" :key="idx" class="cert-row">
            <el-row :gutter="8">
              <el-col :span="5">
                <el-input v-model="cert.name" size="small" placeholder="证书名称" />
              </el-col>
              <el-col :span="5">
                <el-input v-model="cert.number" size="small" placeholder="证书编号" />
              </el-col>
              <el-col :span="4"></el-col>
              <el-col :span="4">
                <el-date-picker
                  v-model="cert.issueDate"
                  type="date"
                  size="small"
                  placeholder="发证日期"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-col>
              <el-col :span="4">
                <el-date-picker
                  v-model="cert.expiryDate"
                  type="date"
                  size="small"
                  placeholder="有效期"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-col>
              <el-col :span="2">
                <el-button size="small" type="danger" plain @click="removeCertRow(idx)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </el-col>
            </el-row>
          </div>
          <div v-if="form.certs.length === 0" class="empty-certs">
            <el-text type="info">暂无证书，点击上方按钮添加</el-text>
          </div>
        </div>

        <!-- 岗位授权 -->
        <div class="form-section">
          <h6 class="section-title">岗位授权</h6>
        </div>
        <el-form-item label="授权检测项目">
          <el-row :gutter="8">
            <el-col :span="6" v-for="item in AUTH_ITEMS" :key="item.value">
              <el-checkbox v-model="form.authItems" :label="item.value">
                {{ item.label }}
              </el-checkbox>
            </el-col>
          </el-row>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="授权日期">
              <el-date-picker
                v-model="form.authDate"
                type="date"
                placeholder=""
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="授权有效期">
              <el-date-picker
                v-model="form.authExpiry"
                type="date"
                placeholder=""
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 其他 -->
        <div class="form-section">
          <h6 class="section-title">其他</h6>
        </div>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="form.phone" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱">
              <el-input v-model="form.email" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePerson">
          <el-icon><Check /></el-icon> 保存
        </el-button>
      </template>
    </el-dialog>

    <!-- 查看详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      :title="detailTitle"
      width="700px"
      destroy-on-close
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="姓名">{{ detailData.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ detailData.gender || '-' }}</el-descriptions-item>
        <el-descriptions-item label="出生年月">{{ detailData.birthMonth || '-' }}</el-descriptions-item>
        <el-descriptions-item label="工号">{{ detailData.code || '-' }}</el-descriptions-item>
        <el-descriptions-item label="部门">{{ detailData.dept || '-' }}</el-descriptions-item>
        <el-descriptions-item label="岗位">{{ detailData.post || '-' }}</el-descriptions-item>
        <el-descriptions-item label="职称">{{ detailData.position || '-' }}</el-descriptions-item>
        <el-descriptions-item label="入职日期">{{ detailData.entryDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="学历">{{ detailData.education || '-' }}</el-descriptions-item>
        <el-descriptions-item label="学位">{{ detailData.degree || '-' }}</el-descriptions-item>
        <el-descriptions-item label="毕业院校" :span="2">{{ detailData.school || '-' }}</el-descriptions-item>
        <el-descriptions-item label="专业" :span="2">{{ detailData.major || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ detailData.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ detailData.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="授权项目" :span="2">
          {{ detailData.authItems && detailData.authItems.length > 0 ? detailData.authItems.join('、') : '未授权' }}
        </el-descriptions-item>
        <el-descriptions-item label="授权有效期">{{ detailData.authExpiry || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(detailData.status)" size="small">
            {{ getStatusLabel(detailData.status) }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <div class="detail-certs">
        <h6 class="section-title">资质证书</h6>
        <el-table :data="detailData.certs || []" size="small" border>
          <el-table-column prop="name" label="证书名称" />
          <el-table-column prop="number" label="证书编号" />
          <el-table-column prop="issueDate" label="发证日期" />
          <el-table-column prop="expiryDate" label="有效期">
            <template #default="{ row }">
              {{ row.expiryDate || '长期' }}
            </template>
          </el-table-column>
        </el-table>
        <div v-if="!detailData.certs || detailData.certs.length === 0" class="empty-certs">
          <el-text type="info">暂无证书</el-text>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  ArrowLeft, Plus, List, Search, View, Edit, Delete, Download,
  User, Collection, Document, RefreshLeft, Check
} from '@element-plus/icons-vue'

// Composables
import { usePersonnelData, usePersonnelForm, usePersonnelDetail } from './composables'

// Utils
import {
  AUTH_ITEMS, DEPT_OPTIONS, POST_OPTIONS, POSITION_OPTIONS,
  EDUCATION_OPTIONS, DEGREE_OPTIONS, GENDER_OPTIONS, STATUS_OPTIONS,
  getStatusType, getStatusLabel, getExpiryClass, getExpiryText, exportToCSV
} from './utils'

const router = useRouter()

// ===== 数据管理 =====
const {
  loading,
  currentPage,
  pageSize,
  total,
  stats,
  filterForm,
  personnelList,
  loadData,
  updateStats,
  applyFilter,
  resetFilter,
  filterStatus,
  debounceSearch,
  handleSizeChange,
  handleCurrentChange
} = usePersonnelData()

// ===== 表单管理 =====
const {
  dialogVisible,
  dialogTitle,
  formRef,
  form,
  openAddDialog,
  addCertRow,
  removeCertRow,
  editPerson,
  savePerson,
  deletePerson
} = usePersonnelForm(loadData, updateStats)

// ===== 详情管理 =====
const {
  detailVisible,
  detailTitle,
  detailData,
  viewDetail
} = usePersonnelDetail()

// ===== 导出数据 =====
const exportData = () => {
  exportToCSV(personnelList.value)
  ElMessage.success('导出成功')
}

// ===== 导航 =====
const goBack = () => {
  router.push('/iso15189-wizard')
}

// ===== 初始化 =====
onMounted(() => {
  loadData()
  updateStats()
})
</script>

<style scoped lang="scss">
// 明亮新医疗科技风格配色
$primary-color: var(--medical-blue);
$primary-dark: #005a8d;
$primary-light: var(--medical-blue-light);
$success-color: #10b981;
$info-color: #06b6d4;
$warning-color: #f59e0b;
$danger-color: #ef4444;
$secondary-color: #6b7280;
$bg-color: #f0f5f9;

.personnel-management {
  padding: 0;
  background: $bg-color;
  min-height: 100vh;
}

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

  h3 {
    margin: 0;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.6rem;
    text-shadow: 0 2px 4px rgba(0,0,0,0.1);
    position: relative;
    z-index: 1;
  }

  p {
    margin: 0.5rem 0 0 0;
    opacity: 0.95;
    font-size: 0.95rem;
    font-weight: 400;
    letter-spacing: 0.3px;
    position: relative;
    z-index: 1;
  }

  .header-actions {
    display: flex;
    gap: 12px;
    position: relative;
    z-index: 1;

    :deep(.el-button--default) {
      background: white;
      border-color: white;
      color: var(--medical-blue);
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);

      &:hover {
        background: #f8fafc;
        border-color: white;
        color: #005a8d;
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(0,0,0,0.2);
      }
    }
  }
}

.cnas-alert {
  margin: 1.5rem 2rem 0;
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
    gap: 8px;
    color: var(--medical-blue);
    font-weight: 600;

    strong {
      color: var(--medical-blue);
    }
  }

  .cnas-files {
    margin-top: 8px;
    font-size: 0.875rem;
    display: flex;
    align-items: center;
    gap: 6px;
    color: #4a5568;

    .el-icon {
      color: var(--medical-blue-light);
    }
  }
}

.stats-row {
  padding: 1.5rem 2rem;
  background: linear-gradient(180deg, #e8f4f8 0%, #f0f5f9 100%);
}

.stat-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
  box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.06);
  transition: all 0.3s ease;
  cursor: pointer;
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
    box-shadow: 0 8px 24px rgba(var(--medical-blue-rgb), 0.12);
    border-color: rgba(var(--medical-blue-rgb), 0.15);
  }

  &.border-primary::before {
    background: linear-gradient(90deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  }

  &.border-success::before {
    background: linear-gradient(90deg, #00b894 0%, #00d4aa 100%);
  }

  &.border-info::before {
    background: linear-gradient(90deg, var(--medical-blue-lighter) 0%, #90e0ef 100%);
  }

  &.border-warning::before {
    background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%);
  }

  &.border-danger::before {
    background: linear-gradient(90deg, #ef4444 0%, #f87171 100%);
  }

  &.border-secondary::before {
    background: linear-gradient(90deg, #6b7280 0%, #9ca3af 100%);
  }
}

.stat-value {
  font-size: 2.2rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
}

.stat-label {
  color: #64748b;
  font-size: 0.9rem;
  font-weight: 500;
}

.filter-bar {
  background: white;
  padding: 1.25rem;
  margin: 0 2rem;
  border-radius: 12px;
  border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
  box-shadow: 0 4px 12px rgba(var(--medical-blue-rgb), 0.04);
}

.content-card {
  background: white;
  border-radius: 16px;
  border: 1px solid rgba(var(--medical-blue-rgb), 0.08);
  box-shadow: 0 4px 16px rgba(var(--medical-blue-rgb), 0.05);
  transition: all 0.25s ease;
  margin: 1rem 2rem;
  overflow: hidden;

  .card-header {
    background: linear-gradient(135deg, #f8fafc 0%, #f0f5f9 100%);
    padding: 1rem 1.25rem;
    border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.1);
    font-weight: 600;
    color: var(--medical-blue);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}

.personnel-table {
  .person-name-cell {
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
  }

  .person-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 600;
    font-size: 0.9rem;
    box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.3);
    flex-shrink: 0;
  }

  :deep(.el-table__cell) {
    white-space: nowrap;

    .cell {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  :deep(.el-table__cell .cell > div) {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.text-muted {
  color: #6c757d;
  font-size: 0.875rem;
}

.fw-medium {
  font-weight: 500;
}

.expiry-warning {
  color: #dc3545;
  font-weight: 600;
}

.expiry-soon {
  color: #ffc107;
  font-weight: 600;
}

.expiry-ok {
  color: #28a745;
}

.pagination-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-top: 1px solid #e9ecef;

  .total-text {
    color: #6c757d;
    font-size: 0.875rem;
  }
}

.person-form {
  :deep(.el-input__wrapper) {
    border-radius: 8px;
    box-shadow: 0 0 0 1px rgba(var(--medical-blue-rgb), 0.2) inset;
    padding: 0 12px;
    height: 40px;

    &:hover {
      box-shadow: 0 0 0 1px rgba(var(--medical-blue-light-rgb), 0.5) inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 1px var(--medical-blue) inset, 0 0 0 3px rgba(var(--medical-blue-rgb), 0.1);
    }
  }

  :deep(.el-select .el-input__wrapper) {
    height: 40px;
  }

  :deep(.el-date-editor.el-input) {
    width: 100%;

    .el-input__wrapper {
      height: 40px;
    }
  }

  :deep(.el-form-item) {
    margin-bottom: 20px;
  }

  :deep(.el-form-item__label) {
    color: #475569;
    font-weight: 500;
    padding-right: 12px;
  }

  :deep(.el-form-item.is-required .el-form-item__label::before) {
    content: '* ';
    color: #ef4444;
  }

  .form-section {
    margin-top: 1.5rem;
    margin-bottom: 1rem;

    &:first-child {
      margin-top: 0;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(var(--medical-blue-rgb), 0.15);
      padding-bottom: 0.5rem;
    }
  }

  .section-title {
    font-size: 1rem;
    font-weight: 600;
    color: var(--medical-blue);
    margin: 0;
    padding-bottom: 0.5rem;
    border-bottom: 2px solid rgba(var(--medical-blue-rgb), 0.15);
  }
}

.cert-list {
  margin-bottom: 1rem;

  .cert-row {
    margin-bottom: 8px;
  }

  .empty-certs {
    text-align: center;
    padding: 1rem;
    color: #909399;
  }
}

.detail-certs {
  margin-top: 1.5rem;

  .section-title {
    font-size: 1rem;
    font-weight: 600;
    color: #495057;
    margin-bottom: 0.75rem;
  }

  .empty-certs {
    text-align: center;
    padding: 1rem;
    color: #909399;
  }
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-form-item.is-required .el-form-item__label::before) {
  content: '* ';
  color: #f56c6c;
}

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

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled).is-active) {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  box-shadow: 0 2px 8px rgba(var(--medical-blue-rgb), 0.3);
}

:deep(.el-pagination.is-background .el-pager li:not(.is-disabled):hover) {
  color: var(--medical-blue);
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--medical-blue) inset, 0 0 0 3px rgba(var(--medical-blue-rgb), 0.1);
}

:deep(.el-select .el-input.is-focus .el-input__wrapper) {
  box-shadow: 0 0 0 1px var(--medical-blue) inset;
}

:deep(.el-tag--success) {
  background-color: #d1fae5;
  border-color: #a7f3d0;
  color: #047857;
}

:deep(.el-tag--info) {
  background-color: rgba(var(--medical-blue-light-rgb), 0.1);
  border-color: rgba(var(--medical-blue-light-rgb), 0.3);
  color: var(--medical-blue);
}

:deep(.el-tag--warning) {
  background-color: #fef3c7;
  border-color: #fde68a;
  color: #b45309;
}

:deep(.el-tag--danger) {
  background-color: #fee2e2;
  border-color: #fecaca;
  color: #b91c1c;
}

:deep(.el-dialog) {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(var(--medical-blue-rgb), 0.2);
}

:deep(.el-dialog__header) {
  background: linear-gradient(135deg, var(--medical-blue) 0%, var(--medical-blue-light) 100%);
  margin-right: 0;
  padding: 1rem 1.5rem;
  position: relative;

  .el-dialog__title {
    font-weight: 600;
    color: white;
    font-size: 1.1rem;
  }

  .el-dialog__headerbtn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    top: 50%;
    transform: translateY(-50%);
    right: 1rem;

    .el-dialog__close {
      color: white;
      font-size: 16px;

      &:hover {
        color: #f0f9ff;
        transform: rotate(90deg);
        transition: all 0.3s ease;
      }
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
</style>
